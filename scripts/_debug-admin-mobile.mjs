import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
await page.goto("http://localhost:3000/admin/login", { waitUntil: "networkidle" });
await page.locator("#admin-password").fill("aayush-admin");
await page.locator(".login-form button[type=submit]").click();
await page.waitForURL("**/admin"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500);
const info = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width > 390 || r.right > 391) out.push({ tag: el.tagName, cls: String(el.className).slice(0, 45), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), sw: el.scrollWidth, cw: el.clientWidth, ox: getComputedStyle(el).overflowX, pos: getComputedStyle(el).position });
  }
  return out.slice(0, 40);
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
