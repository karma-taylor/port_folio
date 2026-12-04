// Renders the site share card (assets/og/site.jpg) and apple-touch-icon from HTML,
// using the self-hosted fonts. Run from the repo root: node tools/render-brand-assets.mjs
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("..", import.meta.url));
const fontData = {};
for (const file of ["manrope-var.woff2", "dm-mono-500.woff2", "instrument-serif-italic.woff2", "instrument-serif-regular.woff2"]) {
  fontData[file] = `data:font/woff2;base64,${(await readFile(join(root, "assets/fonts", file))).toString("base64")}`;
}
const font = (file) => fontData[file];
const faces = `
@font-face { font-family: Manrope; font-weight: 400 700; src: url(${font("manrope-var.woff2")}); }
@font-face { font-family: "DM Mono"; font-weight: 500; src: url(${font("dm-mono-500.woff2")}); }
@font-face { font-family: "Instrument Serif"; font-style: italic; src: url(${font("instrument-serif-italic.woff2")}); }
@font-face { font-family: "Instrument Serif"; src: url(${font("instrument-serif-regular.woff2")}); }`;
const cjk = `"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif`;

const card = `<!doctype html><html><head><meta charset="utf-8"><style>${faces}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #000; padding: 18px; }
.frame { position: relative; height: 100%; border-radius: 30px; overflow: hidden; color: #eef1f5;
  background: radial-gradient(80% 90% at 85% 10%, rgba(70, 96, 150, .38), transparent 60%), radial-gradient(60% 70% at 10% 100%, rgba(214, 74, 47, .22), transparent 60%), #06080f; padding: 64px 72px; display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; align-items: center; font: 500 15px/1 "DM Mono", monospace; letter-spacing: .2em; text-transform: uppercase; color: rgba(238, 241, 245, .62); }
.logo { font: 400 40px/1 "Instrument Serif", serif; letter-spacing: .06em; color: #fff; text-transform: none; }
h1 { margin-top: auto; font: 600 76px/1.1 Manrope, ${cjk}; letter-spacing: -.01em; }
h1 em { font: italic 400 64px "Instrument Serif", serif; color: rgba(238, 241, 245, .7); margin-left: 18px; }
p { margin-top: 22px; font: 500 30px/1.4 Manrope, ${cjk}; color: rgba(238, 241, 245, .82); }
.chips { display: flex; gap: 14px; margin-top: 40px; }
.chips span { padding: 12px 20px; border: 1px solid rgba(238, 241, 245, .22); border-radius: 999px; font: 500 20px/1 "DM Mono", ${cjk}; color: rgba(238, 241, 245, .82); }
.chips b { color: #fff; font-weight: 500; }
</style></head><body><div class="frame">
<div class="top"><span class="logo">Vinan</span><span>vinanverse.com</span></div>
<h1>郭伟南<em>Karma Taylor</em></h1>
<p>解决方案工程师 · Agent 开发工程师</p>
<div class="chips"><span>日报 <b>4h → 6min</b></span><span>RAG <b>Hit@5 97.5%</b></span><span><b>6</b> 个完整案例</span></div>
</div></body></html>`;

const svg = await readFile(join(root, "favicon.svg"), "utf8");
const icon = `<!doctype html><html><body style="margin:0;background:#000">${svg.replace("<svg ", '<svg width="180" height="180" ')}</body></html>`;

const defaultWinChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const executablePath = process.env.CHROME_PATH || (existsSync(defaultWinChrome) ? defaultWinChrome : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(card, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, "assets/og/site.jpg"), type: "jpeg", quality: 88 });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(icon);
await page.screenshot({ path: join(root, "assets/apple-touch-icon.png") });
await browser.close();
console.log("wrote assets/og/site.jpg and assets/apple-touch-icon.png");
