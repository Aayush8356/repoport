// End-to-end UI check for the portfolio.
//
// Run with:  npm run test:ui
// - Starts the dev server itself if one isn't already running on port 3000.
// - Drives the public site + admin panel in real Chrome via Playwright.
// - Saves screenshots to ./screenshots for a visual once-over.
// - Restores data/content.json, data/messages.json and uploads when finished.
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const screenshots = path.join(root, "screenshots");
const contentFile = path.join(root, "data", "content.json");
const messagesFile = path.join(root, "data", "messages.json");
const uploadsDir = path.join(root, "public", "uploads");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function check(condition, label) {
  if (!condition) throw new Error(`Check failed: ${label}`);
  console.log(`  ✓ ${label}`);
}

async function readAdminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const env = await fs.readFile(path.join(root, ".env.local"), "utf8").catch(() => "");
  const match = env.match(/^ADMIN_PASSWORD=(.*)$/m);
  return (match?.[1] || "aayush-admin").trim().replace(/^["']|["']$/g, "");
}

async function ensureServer() {
  try {
    const response = await fetch(BASE_URL);
    if (response.ok) return null;
  } catch {
    // Nothing listening yet — start one below.
  }
  console.log("Starting dev server…");
  const child = spawn("npm", ["run", "dev"], { cwd: root, detached: true, stdio: "ignore" });
  for (let attempt = 0; attempt < 120; attempt++) {
    await sleep(500);
    try {
      const response = await fetch(BASE_URL);
      if (response.ok) return child;
    } catch {
      // Still booting.
    }
  }
  throw new Error("Dev server did not start within 60 seconds.");
}

function watchErrors(page, bucket) {
  page.on("pageerror", (error) => bucket.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    // A wrong-password login and unauthenticated API probes legitimately log 401s.
    if (text.includes("401")) return;
    bucket.push(`console: ${text}`);
  });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return chromium.launch();
  }
}

async function settle(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
}

async function overflowOf(page) {
  return page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
}

async function scrollToSelector(page, selector) {
  await page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!element) return;
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 8, behavior: "instant" });
  }, selector);
  await page.waitForTimeout(550);
}

const failures = [];
let serverChild = null;
let browser = null;
let backupDir = null;
let uploadsBefore = [];

try {
  await fs.mkdir(screenshots, { recursive: true });
  const adminPassword = await readAdminPassword();

  backupDir = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-ui-"));
  await fs.copyFile(contentFile, path.join(backupDir, "content.json"));
  await fs.copyFile(messagesFile, path.join(backupDir, "messages.json"));
  uploadsBefore = await fs.readdir(uploadsDir);
  const originalMessages = JSON.parse(await fs.readFile(messagesFile, "utf8"));
  const messagesBefore = originalMessages.length;

  serverChild = await ensureServer();
  browser = await launchBrowser();

  // ------------------------------------------------------------------
  console.log("\nPublic site — desktop (1440 × 900)");
  // ------------------------------------------------------------------
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  const publicErrors = [];
  watchErrors(page, publicErrors);

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await settle(page);

  let dims = await overflowOf(page);
  check(dims.scroll <= dims.inner, `no horizontal overflow (${dims.scroll}px / ${dims.inner}px)`);
  check((await page.locator("h1").innerText()).includes("Good interfaces"), "hero headline is visible");
  check((await page.locator(".projects .project").count()) === 3, "three seeded projects render");

  await page.screenshot({ path: path.join(screenshots, "desktop-hero.png") });
  await page.screenshot({ path: path.join(screenshots, "desktop-full.png"), fullPage: true });

  for (const [name, selector] of [
    ["work", "#work"],
    ["about", "#about"],
    ["experience", "#experience"],
    ["contact", "#contact"],
  ]) {
    await scrollToSelector(page, selector);
    await page.screenshot({ path: path.join(screenshots, `desktop-${name}.png`) });
  }

  // Résumé download + preview dialog
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const resumeHref = await page.locator("a.hero__download").getAttribute("href");
  const resumeResponse = await page.request.get(new URL(resumeHref, BASE_URL).href);
  check(resumeResponse.status() === 200, "résumé download URL responds with 200");
  check((resumeResponse.headers()["content-type"] || "").includes("pdf"), "résumé is served as a PDF");

  await page.locator(".hero__actions [data-resume-open]").click();
  await page.locator("dialog.resume-dialog[open]").waitFor();
  await page.waitForTimeout(1200);
  const previewSrc = await page.locator("dialog.resume-dialog iframe").getAttribute("src");
  check(Boolean(previewSrc && previewSrc.includes(resumeHref)), "résumé dialog embeds the PDF");
  await page.screenshot({ path: path.join(screenshots, "desktop-resume-dialog.png") });
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.resume-dialog")?.open);
  check(true, "Escape closes the résumé dialog");

  await page.locator(".header-resume").click();
  await page.locator("dialog.resume-dialog[open]").waitFor();
  await page.locator(".resume-dialog .icon-btn[aria-label='Close résumé preview']").click();
  await page.waitForFunction(() => !document.querySelector("dialog.resume-dialog")?.open);
  check(true, "header résumé button opens and close button closes the preview");

  // Contact form
  await scrollToSelector(page, "#contact");
  await page.locator("#cf-name").fill("QA Bot");
  await page.locator("#cf-email").fill("qa@example.com");
  await page.locator("#cf-message").fill("Hello! This is an automated UI check message to verify the contact form and inbox.");
  await page.locator(".contact-form button[type=submit]").click();
  await page.locator(".contact-form--sent").waitFor();
  check((await page.locator(".contact-form--sent").innerText()).includes("Message received"), "contact form shows success state");
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(screenshots, "desktop-contact-sent.png") });

  check(publicErrors.length === 0, `no public console errors${publicErrors.length ? `: ${publicErrors.join(" | ")}` : ""}`);

  // ------------------------------------------------------------------
  console.log("\nPublic site — mobile (390 × 844)");
  // ------------------------------------------------------------------
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobilePage = await mobile.newPage();
  const mobileErrors = [];
  watchErrors(mobilePage, mobileErrors);

  await mobilePage.goto(BASE_URL, { waitUntil: "networkidle" });
  await settle(mobilePage);

  dims = await overflowOf(mobilePage);
  check(dims.inner === 390 && dims.scroll <= 390, `mobile page fits the viewport (${dims.scroll}px)`);
  await mobilePage.screenshot({ path: path.join(screenshots, "mobile-hero.png") });
  await mobilePage.screenshot({ path: path.join(screenshots, "mobile-full.png"), fullPage: true });

  for (const [name, selector] of [
    ["work", "#work"],
    ["about", "#about"],
    ["experience", "#experience"],
    ["contact", "#contact"],
  ]) {
    await scrollToSelector(mobilePage, selector);
    await mobilePage.screenshot({ path: path.join(screenshots, `mobile-${name}.png`) });
  }

  await mobilePage.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobilePage.locator(".nav-toggle").click();
  await mobilePage.locator(".mobile-menu").waitFor();
  await mobilePage.waitForTimeout(350);
  const menuBox = await mobilePage.locator(".mobile-menu").boundingBox();
  check(Boolean(menuBox && menuBox.height > 600 && menuBox.y <= 70), "mobile menu covers the viewport below the header");
  await mobilePage.screenshot({ path: path.join(screenshots, "mobile-menu.png") });

  await mobilePage.locator(".mobile-menu nav a", { hasText: "Work" }).click();
  await mobilePage.waitForTimeout(700);
  check((await mobilePage.locator(".mobile-menu").count()) === 0, "mobile menu closes after choosing a link");
  check((await mobilePage.evaluate(() => window.scrollY)) > 500, "mobile menu link scrolls to the section");

  await mobilePage.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobilePage.locator(".nav-toggle").click();
  await mobilePage.locator(".mobile-menu [data-resume-open]").click();
  await mobilePage.locator("dialog.resume-dialog[open]").waitFor();
  await mobilePage.waitForTimeout(1200);
  const mobileDialog = await mobilePage.locator("dialog.resume-dialog").boundingBox();
  check(Boolean(mobileDialog && mobileDialog.width <= 390), "résumé dialog fits on mobile");
  await mobilePage.screenshot({ path: path.join(screenshots, "mobile-resume-dialog.png") });
  await mobilePage.locator(".resume-dialog .icon-btn[aria-label='Close résumé preview']").click();
  await mobilePage.waitForFunction(() => !document.querySelector("dialog.resume-dialog")?.open);

  check(mobileErrors.length === 0, `no mobile console errors${mobileErrors.length ? `: ${mobileErrors.join(" | ")}` : ""}`);

  // ------------------------------------------------------------------
  console.log("\nAdmin — auth & content editing");
  // ------------------------------------------------------------------
  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const admin = await adminContext.newPage();
  const adminErrors = [];
  watchErrors(admin, adminErrors);
  const publicPage = await desktop.newPage();
  watchErrors(publicPage, publicErrors);

  const unauthPut = await adminContext.request.put(`${BASE_URL}/api/content`, { data: {} });
  check(unauthPut.status() === 401, "unauthenticated content save is rejected (401)");
  const unauthInbox = await adminContext.request.get(`${BASE_URL}/api/messages`);
  check(unauthInbox.status() === 401, "unauthenticated inbox read is rejected (401)");

  await admin.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
  check(admin.url().includes("/admin/login"), "visiting /admin while logged out redirects to login");
  await admin.evaluate(() => document.fonts.ready);
  await admin.waitForTimeout(500);
  await admin.screenshot({ path: path.join(screenshots, "admin-login.png") });

  await admin.locator("#admin-password").fill("definitely-wrong");
  await admin.locator(".login-form button[type=submit]").click();
  await admin.locator(".admin-error").waitFor();
  check((await admin.locator(".admin-error").innerText()).includes("doesn't look right"), "wrong password shows an error");

  await admin.locator("#admin-password").fill(adminPassword);
  await admin.locator(".login-form button[type=submit]").click();
  await admin.waitForURL("**/admin", { timeout: 10000 });
  await admin.waitForLoadState("networkidle");
  await admin.evaluate(() => document.fonts.ready);
  await admin.waitForTimeout(600);
  await admin.screenshot({ path: path.join(screenshots, "admin-profile.png") });

  async function saveAndWait() {
    const responsePromise = admin.waitForResponse(
      (response) => response.url().endsWith("/api/content") && response.request().method() === "PUT",
    );
    await admin.locator(".admin-save").click();
    const response = await responsePromise;
    check(response.ok(), `save request succeeds (${response.status()})`);
    await admin.waitForFunction(() => document.querySelector(".admin-save")?.textContent?.trim() === "Saved");
    await admin.waitForTimeout(200);
  }

  async function openPublic() {
    await publicPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await publicPage.waitForLoadState("domcontentloaded");
  }

  // Edit hero headline → reflects on the public site → restore.
  await admin.locator("#hero-headline").fill("Crafted interfaces");
  await admin.waitForFunction(() => document.querySelector(".admin-status")?.textContent?.includes("Unsaved changes"));
  check(true, "editing marks the form as dirty");
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator("h1").innerText()).includes("Crafted interfaces"), "saved headline appears on the public site");
  await publicPage.screenshot({ path: path.join(screenshots, "desktop-hero-edited.png") });

  await admin.locator("#hero-headline").fill("Good interfaces");
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator("h1").innerText()).includes("Good interfaces"), "restoring the headline works");

  // Projects: edit, upload a cover, add & delete.
  await admin.locator(".admin-nav__btn", { hasText: "Projects" }).click();
  await admin.waitForTimeout(400);
  await admin.screenshot({ path: path.join(screenshots, "admin-projects.png") });

  const projectTitle = admin.locator("input[id^='project-title-']");
  const originalProjectTitle = await projectTitle.inputValue();
  const editedProjectTitle = `${originalProjectTitle} Edited`;
  await projectTitle.fill(editedProjectTitle);
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator("#work").innerText()).includes(editedProjectTitle), "project title edit appears on the public site");
  await admin.locator("input[id^='project-title-']").fill(originalProjectTitle);
  await saveAndWait();

  const projectCover = admin.locator("input[id^='project-cover-']");
  const originalCover = await projectCover.inputValue();

  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
    "base64",
  );
  await admin.locator(".project-editor input[type=file]").setInputFiles({ name: "qa-cover.png", mimeType: "image/png", buffer: tinyPng });
  await admin.waitForFunction(() => document.querySelector("input[id^='project-cover-']")?.value.startsWith("/uploads/image-"));
  check(true, "project cover image uploads and updates the URL field");
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator(".projects img[src^='/uploads/image-']").count()) === 1, "uploaded project cover renders on the public site");
  await admin.locator("input[id^='project-cover-']").fill(originalCover);
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator(".projects img[src^='/uploads/image-']").count()) === 0, "removing the uploaded cover restores the original artwork");

  await admin.getByRole("button", { name: "Add project" }).click();
  await admin.waitForFunction(() => document.querySelector("input[id^='project-title-']")?.value === "New project");
  await admin.locator("input[id^='project-title-']").fill("Test Project");
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator("#work").innerText()).includes("Test Project"), "newly added project appears on the public site");

  admin.once("dialog", (dialog) => dialog.accept());
  await admin.locator(".project-editor .admin-btn--danger").click();
  await admin.waitForFunction(() => !document.querySelector("input[id^='project-title-']")?.value.includes("Test Project"));
  await saveAndWait();
  await openPublic();
  check(!(await publicPage.locator("#work").innerText()).includes("Test Project"), "deleted project disappears from the public site");

  // Résumé upload → public link and dialog update → restore.
  await admin.locator(".admin-nav__btn", { hasText: "Profile" }).click();
  await admin.waitForTimeout(300);
  const resumePath = "/aayush_gupta_resume.pdf";
  const pdfBuffer = await fs.readFile(path.join(root, "public", resumePath.slice(1)));
  await admin.locator("input[type=file][accept*='.pdf']").setInputFiles({ name: "qa-resume.pdf", mimeType: "application/pdf", buffer: pdfBuffer });
  await admin.waitForFunction(() => document.querySelector("#hero-resume")?.value.startsWith("/uploads/resume-"));
  check(true, "résumé upload updates the URL field");
  await saveAndWait();
  await openPublic();
  const uploadedResumeHref = await publicPage.locator("a.hero__download").getAttribute("href");
  check(Boolean(uploadedResumeHref?.startsWith("/uploads/resume-")), "uploaded résumé is linked on the public site");
  await publicPage.locator(".hero__actions [data-resume-open]").click();
  await publicPage.locator("dialog.resume-dialog[open]").waitFor();
  const uploadedPreviewSrc = await publicPage.locator("dialog.resume-dialog iframe").getAttribute("src");
  check(Boolean(uploadedPreviewSrc?.includes(uploadedResumeHref)), "preview dialog uses the uploaded résumé");
  await publicPage.keyboard.press("Escape");
  await publicPage.waitForFunction(() => !document.querySelector("dialog.resume-dialog")?.open);

  await admin.locator("#hero-resume").fill("/aayush_gupta_resume.pdf");
  await saveAndWait();
  await openPublic();
  check((await publicPage.locator("a.hero__download").getAttribute("href")) === "/aayush_gupta_resume.pdf", "original résumé link restored");

  // Inbox: message from the contact form, read toggle, delete.
  await admin.locator(".admin-nav__btn", { hasText: "Inbox" }).click();
  const testMessage = admin.locator(".message", { hasText: "QA Bot" });
  await testMessage.waitFor({ timeout: 8000 });
  check((await testMessage.innerText()).includes("automated UI check message"), "contact form message arrives in the admin inbox");
  check((await testMessage.locator(".message__state").textContent())?.trim() === "New", "new message is marked unread");
  await admin.waitForTimeout(300);
  await admin.screenshot({ path: path.join(screenshots, "admin-inbox.png") });

  await testMessage.getByRole("button", { name: "Mark as read" }).click();
  await admin.waitForFunction(() => {
    const cards = [...document.querySelectorAll(".message")];
    const card = cards.find((item) => item.textContent?.includes("QA Bot"));
    return card?.querySelector(".message__state")?.textContent?.trim() === "Read";
  });
  check(true, "message can be marked as read");

  admin.once("dialog", (dialog) => dialog.accept());
  await testMessage.getByRole("button", { name: "Delete" }).click();
  await admin.waitForFunction(() => ![...document.querySelectorAll(".message")].some((item) => item.textContent?.includes("QA Bot")));
  check((await admin.locator(".message").count()) === messagesBefore, "message can be deleted");
  await admin.screenshot({ path: path.join(screenshots, "admin-inbox.png") });

  check(adminErrors.length === 0, `no admin console errors${adminErrors.length ? `: ${adminErrors.join(" | ")}` : ""}`);

  // Logout
  await admin.locator(".admin-side-link--button").click();
  await admin.waitForURL("**/admin/login**", { timeout: 10000 });
  check(admin.url().includes("/admin/login"), "logging out returns to the login page");
  await admin.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
  check(admin.url().includes("/admin/login"), "admin is protected again after logout");

  // ------------------------------------------------------------------
  console.log("\nAdmin — mobile (390 × 844)");
  // ------------------------------------------------------------------
  const adminMobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const adminMobile = await adminMobileContext.newPage();
  const adminMobileErrors = [];
  watchErrors(adminMobile, adminMobileErrors);
  await adminMobile.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle" });
  await adminMobile.evaluate(() => document.fonts.ready);
  await adminMobile.waitForTimeout(500);
  await adminMobile.screenshot({ path: path.join(screenshots, "admin-login-mobile.png") });
  dims = await overflowOf(adminMobile);
  check(dims.inner === 390 && dims.scroll <= 390, `mobile login fits the viewport (${dims.scroll}px)`);

  await adminMobile.locator("#admin-password").fill(adminPassword);
  await adminMobile.locator(".login-form button[type=submit]").click();
  await adminMobile.waitForURL("**/admin", { timeout: 10000 });
  await adminMobile.waitForLoadState("networkidle");
  await adminMobile.waitForTimeout(600);
  dims = await overflowOf(adminMobile);
  check(dims.inner === 390 && dims.scroll <= 390, `mobile admin fits the viewport (${dims.scroll}px)`);
  await adminMobile.screenshot({ path: path.join(screenshots, "admin-profile-mobile.png") });

  await adminMobile.locator(".admin-nav__btn", { hasText: "Projects" }).click();
  await adminMobile.waitForTimeout(450);
  dims = await overflowOf(adminMobile);
  check(dims.inner === 390 && dims.scroll <= 390, `mobile projects editor fits the viewport (${dims.scroll}px)`);
  await adminMobile.screenshot({ path: path.join(screenshots, "admin-projects-mobile.png") });
  check(adminMobileErrors.length === 0, `no mobile admin console errors${adminMobileErrors.length ? `: ${adminMobileErrors.join(" | ")}` : ""}`);

  check(publicErrors.length === 0, "public pages stayed error-free during editing");
} catch (error) {
  failures.push(error);
  console.error(`\n✗ ${error instanceof Error ? error.message : error}`);
} finally {
  // Put everything back exactly as it was before the test.
  if (backupDir) {
    await fs.copyFile(path.join(backupDir, "content.json"), contentFile).catch(() => {});
    await fs.copyFile(path.join(backupDir, "messages.json"), messagesFile).catch(() => {});
    for (const file of await fs.readdir(uploadsDir).catch(() => [])) {
      if (!uploadsBefore.includes(file)) await fs.unlink(path.join(uploadsDir, file)).catch(() => {});
    }
    await fs.rm(backupDir, { recursive: true, force: true }).catch(() => {});
  }
  if (browser) await browser.close().catch(() => {});
  if (serverChild) {
    try {
      process.kill(-serverChild.pid, "SIGTERM");
    } catch {
      // Already stopped.
    }
  }
  console.log("\nRestored data/content.json, data/messages.json and uploads.");
}

if (failures.length > 0) {
  process.exit(1);
}
console.log("\nAll UI checks passed. Screenshots are in ./screenshots.\n");
