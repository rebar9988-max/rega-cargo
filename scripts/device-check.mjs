// Read-only production check on phone, tablet and desktop. Non-GET requests are blocked,
// so it never writes anything to the live site.
import { chromium, webkit, devices } from "playwright";

const BASE = "https://www.rlgo.net";
const PAGES = ["/", "/market", "/stores", "/stores/request", "/track", "/account", "/contact"];
const DEVICES = [
  ["phone", webkit, devices["iPhone 13"]],
  ["tablet", webkit, devices["iPad (gen 7)"]],
  ["desktop", chromium, { viewport: { width: 1440, height: 900 } }],
];
const failures = [];
const links = new Set();

for (const [name, engine, options] of DEVICES) {
  const browser = await engine.launch();
  const context = await browser.newContext(options);
  await context.route("**/*", (route) =>
    ["GET", "HEAD", "OPTIONS"].includes(route.request().method()) ? route.continue() : route.abort(),
  );
  for (const path of PAGES) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(`script error: ${error.message.slice(0, 160)}`));
    page.on("response", (r) => {
      if (r.url().startsWith(BASE) && r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
    });
    try {
      const response = await page.goto(BASE + path, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2000);
      if (!response || response.status() >= 400) errors.push(`status ${response?.status()}`);
      const view = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        text: document.body.innerText.trim().length,
        links: [...document.querySelectorAll("a[href]")].map((a) => a.href),
      }));
      if (view.overflow > 1) errors.push(`horizontal overflow ${view.overflow}px`);
      if (view.text < 40) errors.push("page is almost empty");
      for (const href of view.links)
        if (href.startsWith(BASE + "/")) links.add(href.split("#")[0]);
    } catch (error) {
      errors.push(error.message.split("\n")[0]);
    }
    console.log(`${errors.length ? "FAIL" : "ok  "} ${name} ${path} ${errors.join(" | ")}`);
    if (errors.length) failures.push(`${name} ${path}`);
    await page.close();
  }
  await browser.close();
}

const checked = [...links].slice(0, 80);
for (const url of checked) {
  const status = await fetch(url).then((r) => r.status, () => 0);
  if (status === 0 || status === 404 || status >= 500) {
    console.log(`FAIL link ${status} ${url}`);
    failures.push(url);
  }
}
console.log(`links checked: ${checked.length}; failures: ${failures.length}`);
process.exit(failures.length ? 1 : 0);
