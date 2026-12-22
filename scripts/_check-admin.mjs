import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(e.message));

await page.goto("http://localhost:3000/admin", { waitUntil: "networkidle" });
console.log("redirected to:", page.url());
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.screenshot({ path: "screenshots/admin-login.png" });

await page.locator("#admin-password").fill("wrong-password");
await page.locator(".login-form button[type=submit]").click();
await page.waitForTimeout(500);
console.log("error after wrong pw:", await page.locator(".admin-error").textContent());
await page.screenshot({ path: "screenshots/admin-login-error.png" });

await page.locator("#admin-password").fill("aayush-admin");
await page.locator(".login-form button[type=submit]").click();
await page.waitForURL("**/admin", { timeout: 10000 });
await page.waitForLoadState("networkidle");
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
console.log("admin url:", page.url());
await page.screenshot({ path: "screenshots/admin-profile.png" });

for (const label of ["About", "Projects", "Experience", "Skills", "Contact", "Inbox"]) {
  await page.locator(".admin-nav__btn", { hasText: label }).click();
  await page.waitForTimeout(450);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `screenshots/admin-${label.toLowerCase()}.png` });
}

// measure overflow on each tab
const layout = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
console.log("layout", layout);

// mobile admin
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await mobile.goto("http://localhost:3000/admin/login", { waitUntil: "networkidle" });
await mobile.evaluate(() => document.fonts.ready);
await mobile.waitForTimeout(500);
await mobile.screenshot({ path: "screenshots/admin-login-mobile.png" });
await mobile.locator("#admin-password").fill("aayush-admin");
await mobile.locator(".login-form button[type=submit]").click();
await mobile.waitForURL("**/admin", { timeout: 10000 });
await mobile.waitForLoadState("networkidle");
await mobile.waitForTimeout(600);
await mobile.screenshot({ path: "screenshots/admin-profile-mobile.png" });
console.log("mobile layout", await mobile.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth })));
console.log("ERRORS:", errors);
await browser.close();
