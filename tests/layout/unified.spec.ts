import { test, expect } from "@playwright/test";

test("unified navigation preserves deep links and marks the current customer journey", async ({
  page,
  isMobile,
}) => {
  for (const [path, current] of [
    ["/market?q=&category=&brand=&min=&max=&stock=&sort=price&page=1&saved=&lang=en", "/market"],
    ["/stores/request?intent=ship&lang=ckb", "/stores/request"],
    ["/track?lang=en", "/track"],
    ["/account?lang=en", "/account"],
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const nav = page.locator(
      isMobile && page.viewportSize()!.width < 1024
        ? '[data-layout="bottom-bar"]'
        : ".rl-ta-topnav",
    );
    // The Test App top navigation (≥1024px) carries the same five routes as the bottom bar.
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      new RegExp(`^${current}`),
    );
    await expect(page.locator('[data-layout="category-strip"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});

test("a page module that fails to load recovers with its navigation in every browser", async ({
  page,
  isMobile,
}) => {
  // A dropped module request (or a deploy that replaced the files) once left this test's /track
  // on the route error page, which has no header or bottom bar: the router reloads once per
  // error message per tab, WebKit gives every failed module the same message, and a plain
  // script reload in WebKit reuses the failed module. /market fails once; /track fails on load
  // and again on its first recovery.
  const failures: Record<string, number> = { "market.index": 1, track: 2 };
  await page.route(/\/assets\/(market\.index|track)-[\w-]+\.js$/, (route) => {
    const chunk = /\/assets\/(market\.index|track)-/.exec(route.request().url())![1];
    if (failures[chunk] === 0) return route.continue();
    failures[chunk]--;
    return route.abort("connectionreset");
  });
  for (const [path, current] of [
    ["/market?lang=en", "/market"],
    ["/track?lang=en", "/track"],
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const nav = page.locator(
      isMobile && page.viewportSize()!.width < 1024
        ? '[data-layout="bottom-bar"]'
        : ".rl-ta-topnav",
    );
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      new RegExp(`^${current}`),
    );
  }
  // Every planned failure happened, so the recovery above was really exercised.
  expect(failures).toEqual({ "market.index": 0, track: 0 });
});

test("Bring For Me preserves input, progressively discloses details and focuses field errors", async ({
  page,
}) => {
  await page.goto("/stores/request?lang=en&intent=buy", { waitUntil: "networkidle" });
  const form = page.locator("form.rl-request-form");
  await expect(form.locator('input[type="url"]')).toHaveCount(1);
  const optional = form.locator("details");
  await expect(optional.locator("input")).toHaveCount(2);
  for (const input of await optional.locator("input").all()) await expect(input).not.toBeVisible();
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[name="url"]')).toBeFocused();
  await expect(form.locator('[name="url"]')).toHaveAttribute("aria-invalid", "true");
  await form.locator('[name="url"]').fill("https://www.zalando.de/shoes");
  await form.locator('[name="qty"]').fill("21");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[name="qty"]')).toBeFocused();
  await expect(form.locator('[name="url"]')).toHaveValue("https://www.zalando.de/shoes");
  await form.locator('[name="qty"]').fill("2");
  // A guest gives a name first, then a phone number or an email address.
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[name="name"]')).toBeFocused();
  await form.locator('[name="name"]').fill("Test");
  await form.locator('[name="phone"]').fill("invalid");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[name="phone"]')).toBeFocused();
  await optional.locator("summary").click();
  await optional.locator("input").first().fill("42");
  await optional.locator("summary").click();
  await optional.locator("summary").click();
  await expect(optional.locator("input").first()).toHaveValue("42");
  await form.locator('a[href*="intent=ship"]').click();
  await expect(page).toHaveURL(/intent=ship/);
  await expect(form.locator('[name="url"]')).toHaveValue("https://www.zalando.de/shoes");
  // No API call or production record is needed to verify safe client-side recovery.
});

test("homepage search uses internal marketplace and displays honest data states", async ({
  page,
}) => {
  await page.goto("/?lang=en", { waitUntil: "networkidle" });
  // Network idle can precede hydration, and a value typed before it is reset (WebKit iPad
  // projects lost "kettle" this way in CI): the footer theme button stays disabled until
  // its click handler is hydrated.
  await expect(page.locator("footer button.rl-button").first()).toBeEnabled();
  // The Test App header keeps search in its own pill row; it opens the existing store search.
  const search = page.locator('header input[type="search"]').first();
  await search.fill("kettle");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/stores\?.*q=kettle/);
  await expect(page.locator("main")).not.toContainText(/Guaranteed delivery|Official partner/);
});

test("Bring For Me cannot lose a first submission while its client module loads", async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/assets/stores.request-*.js", async (route) => {
    await delayed;
    await route.continue();
  });
  await page.goto("/stores/request?lang=en", { waitUntil: "domcontentloaded" });
  const form = page.locator("form.rl-request-form");
  await expect(form.locator('[name="url"]')).toBeDisabled();
  await expect(form.locator('button[type="submit"]')).toBeDisabled();
  release();
  await expect(form.locator('[name="url"]')).toBeEnabled();
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
});

test("Bring For Me retries a failed submission and confirms only a backend-issued reference", async ({
  page,
}) => {
  // Mock only transport responses in this local test; no records, payment or retailer calls.
  await page.route("**/api/ai/challenge", (route) =>
    route.fulfill({ json: { mode: "token", token: "local-test-token" } }),
  );
  let attempts = 0;
  let sent = "";
  await page.route("**/_serverFn/*", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    attempts++;
    sent = route.request().postData() ?? "";
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        result:
          attempts === 1 ? { error: "unavailable" } : { id: "RG-TEST-TEST-TEST", estimate: true },
        context: {},
      }),
    });
  });
  await page.goto("/stores/request?lang=en&intent=ship", { waitUntil: "networkidle" });
  const form = page.locator("form.rl-request-form");
  await form.locator('[name="url"]').fill("https://www.zalando.de/shoes");
  await form.locator('[name="name"]').fill("Test");
  await form.locator('[name="phone"]').fill("+9647501234567");
  await form.locator('[name="declared"]').check();
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole("link", { name: /2233rega/ })).toBeVisible();
  await expect(form.locator('[name="url"]')).toHaveValue("https://www.zalando.de/shoes");
  await form.locator('button[type="submit"]').click();
  await expect(page.getByRole("status")).toHaveText("RG-TEST-TEST-TEST");
  await expect(page.locator("main")).toContainText("R&L received your request and will review it");
  await expect(page.locator('main a[href*="id=RG-TEST-TEST-TEST"]')).toHaveAttribute(
    "href",
    /\/track/,
  );
  expect(attempts).toBe(2);
  expect(sent).toContain("https://www.zalando.de/shoes");
  expect(sent).toContain("ship");
  expect(sent).toContain("+9647501234567");
});

test("catalogue opens filters on the first click after a delayed client module", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile || page.viewportSize()!.width >= 1024, "Mobile filter sheet only");
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/assets/bazaar-page-*.js", async (route) => {
    await delayed;
    await route.continue();
  });
  await page.goto("/stores?lang=en", { waitUntil: "domcontentloaded" });
  const filters = page.locator(".rl-mobile-filters");
  await expect(filters).toBeDisabled();
  await expect(page.locator(".rl-store-search button[type=submit]")).toBeDisabled();
  await expect(page.locator(".rl-audience-chips button").first()).toBeDisabled();
  release();
  await expect(filters).toBeEnabled();
  await filters.click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(filters).toBeFocused();
});
