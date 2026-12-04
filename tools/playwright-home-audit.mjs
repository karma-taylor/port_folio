import { chromium } from "playwright";
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.resolve(ROOT_DIR, "tmp-playwright-audit");
const CHROME_PATH = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const HOST = "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

async function ensureOutputDir() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
}

async function capture(page, name) {
  await page.screenshot({ path: path.join(OUTPUT_DIR, `${name}.png`) });
}

function createStaticServer() {
  return http.createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url || "/", `http://${HOST}`).pathname);
    let target = path.resolve(ROOT_DIR, `.${pathname}`);
    const relative = path.relative(ROOT_DIR, target);
    if (relative.startsWith("..") || path.isAbsolute(relative) || pathname.includes("\0")) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("forbidden");
      return;
    }

    try {
      let stat = await fs.stat(target);
      if (stat.isDirectory()) {
        target = path.join(target, "index.html");
        stat = await fs.stat(target);
      }
      if (!stat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("not found");
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      createReadStream(target).pipe(res);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("not found");
    }
  });
}

async function startServer() {
  const server = createStaticServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, HOST, () => resolve());
  });
  return server;
}

async function main() {
  await ensureOutputDir();
  const server = await startServer();
  const { port } = server.address();
  const baseUrl = `http://${HOST}:${port}`;

  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ["--no-proxy-server"],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });

    const consoleErrors = [];
    const pageErrors = [];
    const failedResponses = [];

    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400 && response.url().startsWith(baseUrl)) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    // 1. Opening Stage (#home) + Notch nav
    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#home.is-active");
    await page.waitForTimeout(450);
    await capture(page, "01-stage-home");

    await page.locator("#navwrap").hover();
    await page.waitForTimeout(450);
    await capture(page, "02-stage-notch-open");

    // 2. About (#about) & Tool Cloud
    await page.goto(`${baseUrl}/#about`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#about.is-active");
    await page.waitForTimeout(450);
    const toolCount = await page.locator("#toolCloud li").count();
    if (toolCount < 4) throw new Error(`Expected tool cloud chips, got ${toolCount}`);

    // 3. Proof (#proof) & Evidence Table
    await page.goto(`${baseUrl}/#proof`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#proof.is-active");
    await page.waitForTimeout(350);
    const evidenceCount = await page.locator("#evidenceTable .evidence__row").count();
    if (evidenceCount !== 6) throw new Error(`Expected 6 evidence rows, got ${evidenceCount}`);

    // 4. Work (#work) — List view
    await page.goto(`${baseUrl}/#work`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#work.is-active");
    await page.waitForTimeout(500);
    const coreCount = await page.locator("#coreCases .case-panel").count();
    const moreCount = await page.locator("#moreCases .more-row").count();
    if (coreCount !== 3 || moreCount !== 3) {
      throw new Error(`Expected 3 core + 3 more cases, got ${coreCount} + ${moreCount}`);
    }
    await capture(page, "03-stage-work-list");

    // 5. Work (#work) — Horizontal Drag + Hover-Blur Gallery mode
    await page.click("#workGalleryBtn");
    await page.waitForTimeout(450);
    const galleryCount = await page.locator("#galleryTrack .gallery-card").count();
    if (galleryCount !== 6) throw new Error(`Expected 6 gallery cards, got ${galleryCount}`);

    await page.locator("#galleryTrack .gallery-card").first().hover();
    await page.waitForTimeout(300);
    const hasFocus = await page.locator("#galleryTrack").evaluate((node) => node.classList.contains("has-focus"));
    if (!hasFocus) throw new Error("Gallery hover spotlight (.has-focus) did not activate");
    await capture(page, "04-stage-work-gallery-hover");

    // Verify next arrow button scrolls the track horizontally
    const beforeScroll = await page.locator("#galleryTrack").evaluate((node) => node.scrollLeft);
    await page.click("#galleryNext");
    await page.waitForTimeout(550);
    const afterScroll = await page.locator("#galleryTrack").evaluate((node) => node.scrollLeft);
    if (afterScroll <= beforeScroll) {
      throw new Error(`Gallery horizontal scroll did not advance: ${beforeScroll} -> ${afterScroll}`);
    }

    // Verify keyboard ArrowRight inside focused gallery does not switch Stage view away from #work
    await page.locator("#galleryTrack").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(350);
    const activeViewAfterArrow = await page.evaluate(() => document.body.dataset.view);
    if (activeViewAfterArrow !== "work") {
      throw new Error(`ArrowRight inside gallery switched view to ${activeViewAfterArrow}`);
    }

    // Verify 0 desktop horizontal overflow
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (desktopOverflow > 2) throw new Error(`Desktop horizontal overflow: ${desktopOverflow}px`);

    // 6. Contact (#contact)
    await page.goto(`${baseUrl}/#contact`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#contact.is-active");
    await page.waitForTimeout(350);
    const demoCount = await page.locator("#demoList li").count();
    if (demoCount !== 6) throw new Error(`Expected 6 contact demo rows, got ${demoCount}`);

    // 7. Case detail page
    await page.goto(`${baseUrl}/cases/work-calendar/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const caseFav = await page.locator('link[rel="icon"]').getAttribute("href");
    if (!caseFav || !caseFav.includes("favicon.svg")) {
      throw new Error(`Missing case favicon: ${caseFav}`);
    }

    // 8. Mobile viewport (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/#work`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#work.is-active");
    await page.waitForTimeout(400);
    await page.click("#workGalleryBtn");
    await page.waitForTimeout(400);
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (mobileOverflow > 2) throw new Error(`Mobile horizontal overflow: ${mobileOverflow}px`);
    await capture(page, "05-mobile-work-gallery");

    // Verify no broken images on mobile work view
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll("img"))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
    );
    if (brokenImages.length) throw new Error(`Broken images: ${brokenImages.join(", ")}`);

    if (consoleErrors.length || pageErrors.length || failedResponses.length) {
      throw new Error(JSON.stringify({ consoleErrors, pageErrors, failedResponses }));
    }

    console.log(
      JSON.stringify({
        status: "PASS",
        toolCount,
        evidenceCount,
        coreCount,
        moreCount,
        galleryCount,
        demoCount,
        scrollAdvance: `${Math.round(beforeScroll)}->${Math.round(afterScroll)}`,
        desktopOverflow,
        mobileOverflow,
        caseFav,
      })
    );
  } finally {
    await browser.close();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
