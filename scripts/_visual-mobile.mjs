import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(e.message));
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1400);
const metrics = await page.evaluate(() => ({
  scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
  height: document.documentElement.scrollHeight,
  sections: [...document.querySelectorAll("section, footer")].map(el => ({ id: el.id || el.className, top: Math.round(el.getBoundingClientRect().top + scrollY), h: Math.round(el.getBoundingClientRect().height) })),
  overflows: [...document.querySelectorAll("body *")].filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed"; }).slice(0, 15).map(el => `${el.tagName}.${el.className} L${Math.round(el.getBoundingClientRect().left)} R${Math.round(el.getBoundingClientRect().right)}`),
}));
console.log(JSON.stringify(metrics, null, 2));
await page.screenshot({ path: "screenshots/mobile-hero.png" });
for (const [name, sel] of [["work","#work"],["about","#about"],["experience","#experience"],["contact","#contact"],["footer",".site-footer"]]) {
  await page.evaluate((s) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); }, sel);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `screenshots/mobile-${name}.png` });
}
// mobile menu
await page.evaluate(() => window.scrollTo(0, 0));
await page.locator(".nav-toggle").click();
await page.waitForTimeout(400);
await page.screenshot({ path: "screenshots/mobile-menu.png" });
await page.keyboard.press("Escape");
// full page mobile
await page.screenshot({ path: "screenshots/mobile-full.png", fullPage: true });
console.log("ERRORS:", errors);
await browser.close();
