import { expect, test } from "@playwright/test";

// Observe actual draw calls, not React state; a paused canvas must stop doing GPU work.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const probe = {
      draws: 0,
      capture: false,
      pixels: new Uint8Array(0),
      width: 0,
      height: 0,
      transparentPixels: 0,
      transparentColorLeaks: 0,
      transparentReference: false,
    };
    Object.assign(window, { silkProbe: probe });
    const original = WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays = function (...args) {
      original.apply(this, args);
      if (!(this.canvas as HTMLCanvasElement).classList.contains("rl-ref-hero-silk")) return;
      if (probe.transparentReference) {
        this.clearColor(0, 0, 0, 0);
        this.clear(this.COLOR_BUFFER_BIT);
      }
      probe.draws++;
      if (probe.capture) {
        const pixels = new Uint8Array(this.drawingBufferWidth * this.drawingBufferHeight * 4);
        this.readPixels(
          0,
          0,
          this.drawingBufferWidth,
          this.drawingBufferHeight,
          this.RGBA,
          this.UNSIGNED_BYTE,
          pixels,
        );
        // Transfer a fixed grid instead of megabytes per frame; read back only on request.
        const columns = Math.ceil(this.drawingBufferWidth / 4);
        probe.pixels = new Uint8Array(columns * Math.ceil(this.drawingBufferHeight / 4) * 3);
        let sample = 0;
        probe.transparentPixels = 0;
        probe.transparentColorLeaks = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] !== 0) continue;
          probe.transparentPixels++;
          if (pixels[i] || pixels[i + 1] || pixels[i + 2]) probe.transparentColorLeaks++;
        }
        for (let y = 0; y < this.drawingBufferHeight; y += 4) {
          for (let x = 0; x < this.drawingBufferWidth; x += 4) {
            const i = (y * this.drawingBufferWidth + x) * 4;
            probe.pixels[sample++] = pixels[i];
            probe.pixels[sample++] = pixels[i + 1];
            probe.pixels[sample++] = pixels[i + 2];
          }
        }
        probe.width = this.drawingBufferWidth;
        probe.height = this.drawingBufferHeight;
        probe.capture = false;
      }
    };
  });
});

test.use({ reducedMotion: "no-preference" });

// TEMPORARY diagnostics: why does WebKit stop drawing on CI runners?
test.beforeEach(async ({ page }) => {
  page.on("crash", () => console.log("DIAG page crashed"));
  page.on("console", (m) => m.text().startsWith("DIAG") && console.log(m.text()));
  await page.addInitScript(() => {
    for (const type of ["webglcontextlost", "visibilitychange"])
      addEventListener(type, () => console.log(`DIAG ${type} hidden=${document.hidden}`), true);
  });
});
test.afterEach(async ({ page }, info) => {
  if (info.status === info.expectedStatus) return;
  const state = await Promise.race([
    page.evaluate(async () => {
      const probe = (window as any).silkProbe;
      const draws = probe.draws;
      let ticks = 0;
      const tick = () => {
        ticks++;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      await new Promise((r) => setTimeout(r, 1500));
      const stage = document.querySelector(".rl-ref-hero-stage") as HTMLElement | null;
      const canvas = document.querySelector(".rl-ref-hero-silk") as HTMLCanvasElement | null;
      const rect = stage?.getBoundingClientRect();
      return JSON.stringify({
        draws,
        drawsIn1500ms: probe.draws - draws,
        rafTicksIn1500ms: ticks,
        hidden: document.hidden,
        silk: stage?.dataset.silk ?? null,
        lost: canvas?.getContext("webgl")?.isContextLost() ?? null,
        buffer: canvas && [canvas.width, canvas.height],
        rect: rect && [rect.top, rect.height],
        scrollY,
        innerHeight,
        url: location.pathname,
      });
    }),
    new Promise<string>((r) => setTimeout(() => r("main thread unresponsive"), 8000)),
  ]).catch((e) => String(e).slice(0, 200));
  console.log(`DIAG ${info.project.name} "${info.title}" ${state}`);
});

async function ready(page: import("@playwright/test").Page) {
  await page.goto("/?lang=ckb", { waitUntil: "networkidle" });
  await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
  const supported = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl"),
  );
  test.skip(!supported, "WebGL unavailable: matching static fallback is checked separately");
  await expect(page.locator(".rl-ref-hero-stage")).toHaveAttribute("data-silk", "on");
}

async function drawCount(page: import("@playwright/test").Page) {
  return page.evaluate(() => (window as any).silkProbe.draws as number);
}

// @gpu: WebGL readbacks run alone (see quality.yml); WebKit crashes when they share the runner.
test("silk pixels visibly flow while product edges, podium and page geometry stay stationary", { tag: "@gpu" }, async ({
  page,
}) => {
  // Two full WebGL readbacks are slow on software-rendered WebKit CI runners (36-42 s seen).
  test.slow();
  // Classify source pixels with the real foreground matte, independently from the shader.
  // Decoded before the silk starts, in the same page: no second page and no extra work
  // while it animates.
  await page.goto("/home/hero-fg.webp");
  const alpha = await page.evaluate(async () => {
    const image = new Image();
    image.src = "/home/hero-fg.webp";
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 504;
    canvas.height = 496;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, 504, 496).data;
    let binary = "";
    for (let i = 3; i < pixels.length; i += 4) binary += String.fromCharCode(pixels[i]);
    canvas.width = canvas.height = 0;
    return btoa(binary);
  });
  await ready(page);
  const geometry = () =>
    page
      .locator(".rl-ref-hero, .rl-ref-hero-copy, .rl-ref-hero-art, .rl-ref-actions")
      .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().toJSON()));
  const beforeGeometry = await geometry();
  // The frames stay in the browser and only totals come back: transferring both pixel
  // grids to the test process crashed the WebKit page on CI runners.
  const capture = async (name: "before" | "after") => {
    await page.evaluate(() => {
      (window as any).silkProbe.capture = true;
    });
    await expect.poll(() => page.evaluate(() => (window as any).silkProbe.capture)).toBe(false);
    await page.evaluate((name) => {
      const probe = (window as any).silkProbe;
      probe[name] = {
        width: probe.width,
        height: probe.height,
        pixels: probe.pixels,
        transparentPixels: probe.transparentPixels,
        transparentColorLeaks: probe.transparentColorLeaks,
      };
    }, name);
  };
  await capture("before");
  await page.waitForTimeout(3000);
  await capture("after");
  const result = await page.evaluate((alpha) => {
    const { before, after } = (window as any).silkProbe;
    const mask = atob(alpha);
    const desktop = matchMedia("(min-width: 48rem)").matches;
    const scale = Math.max(before.width / 504, before.height / 496);
    const offsetX = desktop ? 0 : before.width - 504 * scale;
    const offsetY = (before.height - 496 * scale) / 2;
    const totals = {
      maskLength: mask.length,
      transparentPixels: before.transparentPixels as number,
      leaksBefore: before.transparentColorLeaks as number,
      leaksAfter: after.transparentColorLeaks as number,
      sameSize: before.width === after.width && before.height === after.height,
      productPixels: 0,
      changedProduct: 0,
      silkPixels: 0,
      changedSilk: 0,
      visibleSilkChanges: 0,
    };
    for (let y = 0; y < before.height; y += 4) {
      for (let x = 0; x < before.width; x += 4) {
        const artX = Math.floor((x + 0.5 - offsetX) / scale);
        const artY = Math.floor((before.height - y - 0.5 - offsetY) / scale);
        if (artX < 1 || artX >= 503 || artY < 1 || artY >= 495) continue;
        const i = ((y / 4) * Math.ceil(before.width / 4) + x / 4) * 3;
        const changed = [0, 1, 2].some((c) => before.pixels[i + c] !== after.pixels[i + c]);
        if (mask.charCodeAt(artY * 504 + artX) > 0) {
          totals.productPixels++;
          if (changed) totals.changedProduct++;
        } else {
          totals.silkPixels++;
          if (changed) totals.changedSilk++;
          // A one-level colour change can pass a draw test while looking stationary.
          // Require visible fold/highlight travel during an ordinary short viewing.
          if ([0, 1, 2].some((c) => Math.abs(before.pixels[i + c] - after.pixels[i + c]) >= 12)) {
            totals.visibleSilkChanges++;
          }
        }
      }
    }
    return totals;
  }, alpha);
  expect(result.maskLength).toBe(504 * 496);
  expect(result.transparentPixels).toBeGreaterThan(500);
  expect(result.leaksBefore).toBe(0);
  expect(result.leaksAfter).toBe(0);
  expect(result.sameSize).toBe(true);
  await test.info().attach("silk-motion", {
    body: JSON.stringify({
      intervalMs: 3000,
      ...result,
      visibleFraction: result.visibleSilkChanges / result.silkPixels,
    }),
    contentType: "application/json",
  });
  expect(result.productPixels).toBeGreaterThan(500);
  expect(result.changedProduct).toBe(0);
  expect(result.changedSilk).toBeGreaterThan(100);
  expect(result.visibleSilkChanges / result.silkPixels).toBeGreaterThan(0.08);
  expect(await geometry()).toEqual(beforeGeometry);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test("offscreen and hidden tabs stop drawing and resume without resetting", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  const offscreen = await drawCount(page);
  await page.waitForTimeout(300);
  expect(await drawCount(page)).toBe(offscreen);
  await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
  await expect.poll(() => drawCount(page)).toBeGreaterThan(offscreen);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const hidden = await drawCount(page);
  await page.waitForTimeout(250);
  expect(await drawCount(page)).toBe(hidden);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => drawCount(page)).toBeGreaterThan(hidden);
});

test("unrelated pending images do not prevent visible silk startup", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/silk-unrelated-hold.png", async (route) => {
    await held;
    await route.fulfill({ status: 404, body: "" });
  });
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const image = new Image();
      image.hidden = true;
      image.src = "/silk-unrelated-hold.png";
      document.body.append(image);
    });
  });
  try {
    await page.goto("/?lang=ckb", { waitUntil: "domcontentloaded" });
    await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
    const supported = await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl"),
    );
    test.skip(!supported, "WebGL unavailable; static fallback is covered separately");
    await expect(page.locator(".rl-ref-hero-stage")).toHaveAttribute("data-silk", "on");
    expect(await page.evaluate(() => document.readyState)).not.toBe("complete");
  } finally {
    release();
  }
});

test("sustained slow frames adapt resolution while silk keeps moving", async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame;
    window.requestAnimationFrame = (callback) =>
      original.call(window, (time) => callback(time * 6));
  });
  await ready(page);
  const before = await drawCount(page);
  await expect.poll(() => drawCount(page)).toBeGreaterThan(before + 65);
  await expect(page.locator(".rl-ref-hero-stage")).toHaveAttribute("data-silk", "on");
  const continued = await drawCount(page);
  await expect.poll(() => drawCount(page)).toBeGreaterThan(continued + 10);
});

test.describe("high-density mobile compositing", () => {
  test.use({ deviceScaleFactor: 3 });

  test("the displayed product retains the original poster colours", async ({ page }) => {
    await ready(page);
    const stage = page.locator(".rl-ref-hero-stage");
    const animated = await stage.screenshot();
    // Keep the same compositing layer and fractional pixel alignment. Hiding the
    // canvas can rerasterize its masked parent and change antialiasing on desktop.
    const draws = await drawCount(page);
    await page.evaluate(() => {
      (window as any).silkProbe.transparentReference = true;
    });
    await expect.poll(() => drawCount(page)).toBeGreaterThan(draws);
    const original = await stage.screenshot();
    // Compare on a still page: decoding three large images beside the running WebGL
    // loop crashed the WebKit page on CI runners (3x density, iPad landscape).
    await page.goto("/home/hero-fg.webp");
    const result = await page.evaluate(
      async ({ animated, original }) => {
        const decode = async (src: string) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(image, 0, 0);
          const decoded = {
            width: canvas.width,
            height: canvas.height,
            pixels: ctx.getImageData(0, 0, canvas.width, canvas.height).data,
          };
          canvas.width = canvas.height = 0; // release the backing store at once
          return decoded;
        };
        const a = await decode(animated);
        const b = await decode(original);
        const mask = await decode("/home/hero-fg.webp");
        const scale = Math.max(a.width / 504, a.height / 496);
        const offsetX = matchMedia("(min-width:48rem)").matches ? 0 : a.width - 504 * scale;
        const offsetY = (a.height - 496 * scale) / 2;
        let samples = 0;
        let maxDelta = 0;
        for (let y = 0; y < a.height; y += 3)
          for (let x = 0; x < a.width; x += 3) {
            const sx = Math.floor((x - offsetX) / scale);
            const sy = Math.floor((y - offsetY) / scale);
            if (
              sx < 0 ||
              sx >= 504 ||
              sy < 0 ||
              sy >= 496 ||
              mask.pixels[(sy * 504 + sx) * 4 + 3] < 250
            )
              continue;
            samples++;
            const i = (y * a.width + x) * 4;
            for (let c = 0; c < 3; c++)
              maxDelta = Math.max(maxDelta, Math.abs(a.pixels[i + c] - b.pixels[i + c]));
          }
        return { samples, maxDelta };
      },
      {
        animated: `data:image/png;base64,${animated.toString("base64")}`,
        original: `data:image/png;base64,${original.toString("base64")}`,
      },
    );
    expect(result.samples).toBeGreaterThan(1000);
    expect(result.maxDelta).toBe(0);
    await test.info().attach("displayed-product-colours", {
      body: JSON.stringify(result),
      contentType: "application/json",
    });
  });
});

test("reduced motion avoids WebGL and the mask request, including live preference changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const maskRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("hero-fg.webp")) maskRequests.push(request.url());
  });
  await page.goto("/?lang=ckb", { waitUntil: "networkidle" });
  await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect(await drawCount(page)).toBe(0);
  expect(maskRequests).toHaveLength(0);
  await expect(page.locator(".rl-ref-hero-poster")).toBeVisible();
  await expect(page.locator(".rl-ref-hero-silk")).toBeHidden();
  const supported = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl"),
  );
  test.skip(
    !supported,
    "Static reduced-motion checks completed; WebGL unavailable for live resume",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".rl-ref-hero-stage")).toHaveAttribute("data-silk", "on");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".rl-ref-hero-stage")).not.toHaveAttribute("data-silk", "on");
  const stopped = await drawCount(page);
  await page.waitForTimeout(250);
  expect(await drawCount(page)).toBe(stopped);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => drawCount(page)).toBeGreaterThan(stopped);
});

test("a lost WebGL context restores the original poster", async ({ page }) => {
  await ready(page);
  await page.locator(".rl-ref-hero-silk").evaluate((canvas) => {
    (canvas as HTMLCanvasElement)
      .getContext("webgl")!
      .getExtension("WEBGL_lose_context")!
      .loseContext();
  });
  await expect(page.locator(".rl-ref-hero-stage")).not.toHaveAttribute("data-silk", "on");
  const stopped = await drawCount(page);
  await page.waitForTimeout(300);
  expect(await drawCount(page)).toBe(stopped);
  await expect(page.locator(".rl-ref-hero-poster")).toBeVisible();
});

test("unavailable WebGL or a failed mask keeps the matching static artwork", async ({ page }) => {
  await page.route("**/home/hero-fg.webp", (route) => route.abort());
  await page.goto("/?lang=ckb", { waitUntil: "networkidle" });
  await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(await drawCount(page)).toBe(0);
  await expect(page.locator(".rl-ref-hero-stage")).not.toHaveAttribute("data-silk", "on");
  await expect(page.locator(".rl-ref-hero-poster")).toBeVisible();
  await page.unroute("**/home/hero-fg.webp");
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: any,
      ...args: any[]
    ) {
      if (type === "webgl") return null;
      return (original as any).call(this, type, ...args);
    } as any;
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator(".rl-ref-hero-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(await drawCount(page)).toBe(0);
  await expect(page.locator(".rl-ref-hero-stage")).not.toHaveAttribute("data-silk", "on");
  await expect(page.locator(".rl-ref-hero-poster")).toBeVisible();
});
