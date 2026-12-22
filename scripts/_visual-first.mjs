import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(e.message));
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1600);
const metrics = await page.evaluate(() => ({
  scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
  height: document.documentElement.scrollHeight,
  font: getComputedStyle(document.body).fontFamily,
  h1: document.querySelector("h1")?.getBoundingClientRect().toJSON(),
  sections: [...document.querySelectorAll("section, footer")].map(el => ({ id: el.id || el.className, top: Math.round(el.getBoundingClientRect().top + scrollY), h: Math.round(el.getBoundingClientRect().height) })),
}));
console.log(JSON.stringify(metrics, null, 2));
await page.screenshot({ path: "screenshots/desktop-hero.png" });
for (const [name, sel] of [["work","#work"],["about","#about"],["experience","#experience"],["contact","#contact"],["footer",".site-footer"]]) {
  const el = page.locator(sel);
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await el.screenshot({ path: `screenshots/desktop-${name}.png` });
}
console.log("ERRORS:", errors);
await browser.close();
