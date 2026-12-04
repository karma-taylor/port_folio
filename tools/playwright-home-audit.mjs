import { chromium } from "playwright";
import fs from "node:fs/promises";
import { createReadStream, existsSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.resolve(ROOT_DIR, "tmp-playwright-audit");
const DEFAULT_WIN_CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const CHROME_PATH = process.env.CHROME_PATH || (existsSync(DEFAULT_WIN_CHROME) ? DEFAULT_WIN_CHROME : undefined);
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
    ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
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

    // 1. Opening Stage (#home) — WebGL abstract fluid light + strictly 2-line title
    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#home.is-active");
    await page.waitForTimeout(700);
    const ambientReady = await page.locator("#heroAmbient").evaluate((el) => el.classList.contains("is-ready") && el.width > 0);
    const heroLineCheck = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".hero__line-row")];
      return rows.map((el) => {
        const lh = parseFloat(getComputedStyle(el).lineHeight);
        return Math.round(el.getBoundingClientRect().height / lh);
      });
    });
    if (heroLineCheck.length !== 2 || heroLineCheck.some((n) => n > 1)) {
      throw new Error(`Desktop hero title wrapped beyond 2 lines: ${JSON.stringify(heroLineCheck)}`);
    }
    await capture(page, "01-stage-home-webgl");
    if (await page.locator("#ambientToggle").isVisible()) {
      await page.click("#ambientToggle");
      const paused = await page.locator("#ambientToggle").getAttribute("aria-pressed");
      if (paused !== "true") throw new Error("Ambient toggle did not pause");
      await page.click("#ambientToggle");
    }

    // 2. About (#about)
    await page.goto(`${baseUrl}/#about`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#about.is-active");
    await page.waitForTimeout(350);
    const toolCount = await page.locator("#toolCloud li").count();
    if (toolCount < 4) throw new Error(`Expected tool cloud chips, got ${toolCount}`);

    // 3. Proof (#proof) — Bento Dashboard + Filterable Expandable Evidence Matrix
    await page.goto(`${baseUrl}/#proof`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#proof.is-active");
    await page.waitForTimeout(450);
    const bentoCount = await page.locator(".proof-bento .bento-card").count();
    const evidenceCount = await page.locator("#evidenceTable .ev-card").count();
    if (bentoCount !== 4 || evidenceCount !== 6) {
      throw new Error(`Expected 4 bento cards & 6 evidence cards, got ${bentoCount} & ${evidenceCount}`);
    }
    await capture(page, "02-stage-proof-bento");
    await page.click('[data-proof-filter="replay"]');
    await page.waitForTimeout(200);
    const replayCount = await page.locator("#evidenceTable .ev-card").count();
    if (replayCount !== 3) throw new Error(`Expected 3 replay evidence cards, got ${replayCount}`);
    await page.click('[data-proof-filter="all"]');

    // 4. Experience (#experience) — Editorial Chronicle + Problem-to-Tool Accordion
    await page.goto(`${baseUrl}/#experience`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#experience.is-active");
    await page.waitForTimeout(450);
    const chronicleEntries = await page.locator(".xp-chronicle .xp-entry").count();
    const mapItems = await page.locator("#xpMapList .xp-map__item").count();
    if (chronicleEntries !== 4 || mapItems !== 4) {
      throw new Error(`Expected 4 chronicle entries & 4 map items, got ${chronicleEntries} & ${mapItems}`);
    }
    await page.locator("#xpMapList .xp-map__btn").nth(1).click();
    await page.waitForTimeout(250);
    await capture(page, "03-stage-experience-interactive");

    // 5. Work (#work) — List + Horizontal Gallery
    await page.goto(`${baseUrl}/#work`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#work.is-active");
    await page.waitForTimeout(400);
    const coreCount = await page.locator("#coreCases .case-panel").count();
    const moreCount = await page.locator("#moreCases .more-row").count();
    if (coreCount !== 3 || moreCount !== 3) throw new Error(`Unexpected work counts: ${coreCount}+${moreCount}`);
    await page.click("#workGalleryBtn");
    await page.waitForTimeout(350);
    const galleryCount = await page.locator("#galleryTrack .gallery-card").count();
    if (galleryCount !== 6) throw new Error(`Expected 6 gallery cards, got ${galleryCount}`);

    // 6. Approach (#approach) — 5-Step Pipeline Workbench + 4 Guardrail Simulators
    await page.goto(`${baseUrl}/#approach`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#approach.is-active");
    await page.waitForTimeout(450);
    const stepNodes = await page.locator("#pipelineRail .pipeline-node").count();
    if (stepNodes !== 5) throw new Error(`Expected 5 pipeline nodes, got ${stepNodes}`);
    await page.click('[data-step-idx="2"]');
    await page.waitForTimeout(250);
    await page.locator("#guardrailGrid .guard-btn").first().click();
    await page.locator("#guardrailGrid .guard-btn").nth(1).click();
    await page.waitForTimeout(250);
    const triggeredGuards = await page.locator("#guardrailGrid .guard-card.is-triggered").count();
    if (triggeredGuards !== 2) throw new Error(`Expected 2 triggered guardrails, got ${triggeredGuards}`);
    await capture(page, "04-stage-approach-workbench");

    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (desktopOverflow > 2) throw new Error(`Desktop horizontal overflow: ${desktopOverflow}px`);

    // 7. Mobile checks (390x844) across #home, #proof, #experience, #approach
    await page.setViewportSize({ width: 390, height: 844 });
    for (const hash of ["", "#proof", "#experience", "#approach"]) {
      await page.goto(`${baseUrl}/${hash}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(350);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (ov > 2) throw new Error(`Mobile overflow on ${hash || "#home"}: ${ov}px`);
    }
    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(450);
    const mobileHeroLines = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".hero__line-row")];
      return rows.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    });
    if (mobileHeroLines.length !== 2 || mobileHeroLines.some((n) => n > 1)) {
      throw new Error(`Mobile hero title wrapped beyond 2 lines: ${JSON.stringify(mobileHeroLines)}`);
    }
    await capture(page, "05-mobile-home-webgl");

    if (consoleErrors.length || pageErrors.length || failedResponses.length) {
      throw new Error(JSON.stringify({ consoleErrors, pageErrors, failedResponses }));
    }

    console.log(
      JSON.stringify({
        status: "PASS",
        ambientReady,
        heroLineCheck,
        mobileHeroLines,
        bentoCount,
        evidenceCount,
        replayCount,
        chronicleEntries,
        mapItems,
        stepNodes,
        triggeredGuards,
        galleryCount,
        desktopOverflow,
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
