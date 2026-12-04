#!/usr/bin/env node
/**
 * Syncs updates from one (or all) tracked project repositories into port_folio:
 *   1. Inspects new commits & docs/code diffs since data/sync-state.json
 *   2. Calls an LLM API (OpenAI-compatible or native Gemini) to update copy,
 *      architecture, modules, and metrics in data/projects.js using plain,
 *      non-AI-flavored Chinese backed strictly by repository facts
 *   3. Refreshes the live demo cover screenshot via Playwright (if enabled)
 *   4. Writes a Markdown PR summary to tmp-sync-summary.md and GITHUB_OUTPUT
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const SYNC_STATE_PATH = path.join(ROOT, "data", "sync-state.json");
const PROJECTS_PATH = path.join(ROOT, "data", "projects.js");
const SUMMARY_PATH = path.join(ROOT, "tmp-sync-summary.md");

const BANNED_BUZZWORDS = [
  "赋能",
  "痛点溯源",
  "能力跃迁",
  "底层沉淀",
  "价值闭环",
  "收束为",
  "透视",
  "抓手",
  "心智",
];

function parseArgs(argv) {
  const args = {
    project: "all",
    sha: "",
    force: false,
    skipScreenshot: false,
    skipLlm: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--project" && argv[i + 1]) args.project = argv[++i];
    else if (token === "--sha" && argv[i + 1]) args.sha = argv[++i];
    else if (token === "--force") args.force = true;
    else if (token === "--skip-screenshot") args.skipScreenshot = true;
    else if (token === "--skip-llm") args.skipLlm = true;
    else if (token === "--dry-run") args.dryRun = true;
  }
  return args;
}

function runGit(cwd, args, allowFail = false) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 10 * 1024 * 1024,
    }).trim();
  } catch (err) {
    if (allowFail) return "";
    const stderr = err.stderr ? String(err.stderr).trim() : err.message;
    throw new Error(`git ${args.join(" ")} failed: ${stderr}`);
  }
}

function truncate(text, maxChars) {
  if (!text || text.length <= maxChars) return text || "";
  return `${text.slice(0, maxChars)}\n... [truncated ${text.length - maxChars} chars]`;
}

async function readIfExists(filePath, maxChars = 6000) {
  if (!existsSync(filePath)) return "";
  const raw = await fs.readFile(filePath, "utf8");
  return truncate(raw, maxChars);
}

async function cloneSubRepo(repo, branch, tmpBase) {
  const targetDir = path.join(tmpBase, repo.replace("/", "__"));
  const token = process.env.SUBREPO_TOKEN || process.env.PORTFOLIO_DISPATCH_TOKEN || process.env.GITHUB_TOKEN || "";
  const url = token
    ? `https://x-access-token:${token}@github.com/${repo}.git`
    : `https://github.com/${repo}.git`;
  runGit(tmpBase, ["clone", "--depth=50", "--branch", branch, url, targetDir]);
  return targetDir;
}

async function collectRepoContext(repoDir, oldSha, newSha) {
  let rangeExpr = "";
  let commitLog = "";
  let diffStat = "";
  let diffPatch = "";
  let changedFiles = [];

  if (oldSha) {
    const hasOld = runGit(repoDir, ["cat-file", "-t", oldSha], true) === "commit";
    if (!hasOld) {
      runGit(repoDir, ["fetch", "--unshallow"], true);
    }
    if (runGit(repoDir, ["cat-file", "-t", oldSha], true) === "commit") {
      rangeExpr = `${oldSha}..${newSha}`;
      commitLog = runGit(repoDir, ["log", "--stat", "--no-merges", rangeExpr], true);
      diffStat = runGit(repoDir, ["diff", "--stat", rangeExpr], true);
      const rawFiles = runGit(repoDir, ["diff", "--name-only", rangeExpr], true);
      changedFiles = rawFiles ? rawFiles.split(/\r?\n/).filter(Boolean) : [];
      diffPatch = runGit(
        repoDir,
        [
          "diff",
          rangeExpr,
          "--",
          ".",
          ":(exclude)*lock*",
          ":(exclude)*.tgz",
          ":(exclude)*.png",
          ":(exclude)*.jpg",
          ":(exclude)*.webp",
          ":(exclude)*.pdf",
          ":(exclude)dist/*",
        ],
        true
      );
    }
  }

  if (!commitLog) {
    commitLog = runGit(repoDir, ["log", "-n", "12", "--stat", "--no-merges"], true);
  }

  const readme = await readIfExists(path.join(repoDir, "README.md"), 7000);
  const architecture = await readIfExists(path.join(repoDir, "ARCHITECTURE.md"), 5000);
  const pkgJson = await readIfExists(path.join(repoDir, "package.json"), 2500);
  const pyproject = await readIfExists(path.join(repoDir, "pyproject.toml"), 2500);

  // Include changed markdown docs (e.g. docs/workbuddy-integration.md)
  const changedDocs = [];
  for (const rel of changedFiles.filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "ARCHITECTURE.md").slice(0, 3)) {
    const content = await readIfExists(path.join(repoDir, rel), 4000);
    if (content) changedDocs.push({ path: rel, content });
  }

  // List workflow files so test suite counts are grounded in reality
  const workflowsDir = path.join(repoDir, ".github", "workflows");
  const workflowFiles = [];
  if (existsSync(workflowsDir)) {
    const entries = await fs.readdir(workflowsDir);
    for (const name of entries.filter((f) => f.endsWith(".yml") || f.endsWith(".yaml")).slice(0, 4)) {
      const content = await readIfExists(path.join(workflowsDir, name), 2500);
      workflowFiles.push({ path: `.github/workflows/${name}`, content });
    }
  }

  return {
    rangeExpr: rangeExpr || `recent@${newSha.slice(0, 7)}`,
    changedFiles,
    commitLog: truncate(commitLog, 6000),
    diffStat: truncate(diffStat, 3000),
    diffPatch: truncate(diffPatch, 16000),
    readme,
    architecture,
    pkgJson,
    pyproject,
    changedDocs,
    workflowFiles,
  };
}

function buildPrompts(projectEntry, metaEntry, repoContext) {
  const systemPrompt = `你是郭伟南个人作品集（vinanverse.com）的工程文档同步助手。
你的任务：根据子项目仓库的新增 commit 与代码/文档差异，判断是否有实质性的功能、架构、工具、交互或测试更新；如果有，输出更新后的作品集条目 JSON。

必须严格遵守以下硬性规则：
1. **语言风格（极重要）**：必须写朴实、具体、诚实的工程中文。严禁出现空洞 AI 腔黑话（禁用词：${BANNED_BUZZWORDS.join("、")}）。
2. **绝不编造数字**：所有数字、工具名、文件名、测试套件数、架构组件必须直接来自提供的仓库内容；没有真实生产流量数据时，绝不编造提效百分比、采纳率或节省工时。
3. **只改有依据的内容**：如果本次提交只是格式调整、注释修改、CI 通知文件（如 notify-portfolio.yml）或依赖小版本升级，没有面向用户或工程架构的实质变化，请将 "shouldUpdateText" 设为 false。
4. **保持结构完整**：当 "shouldUpdateText" 为 true 时，必须返回合法 JSON，完整保留目标 schema 的所有字段，数组元素数量保持合理（outcomes 3 条；tech 4-6 项；route 4 项；flow.steps 4 步；engineering.architecture.lanes 3 泳道；engineering.modules 4-6 项；engineering.metrics 4-5 项；detail.recruiting.results 4 项；detail.retrospective.sections 4 节）。
5. **只输出纯 JSON**：不要包含 markdown 代码块标记以外的任何解释文字。`;

  const currentSnapshot = {
    project: {
      statusLabel: projectEntry.statusLabel,
      title: projectEntry.title,
      titleLong: projectEntry.titleLong,
      outcomes: projectEntry.outcomes,
      hoverValue: projectEntry.hoverValue,
      tech: projectEntry.tech,
      route: projectEntry.route,
      flow: projectEntry.flow,
      engineering: {
        architecture: projectEntry.engineering?.architecture,
        modules: projectEntry.engineering?.modules,
        metrics: projectEntry.engineering?.metrics,
        metricsNote: projectEntry.engineering?.metricsNote,
      },
      detail: {
        heroTeaser: projectEntry.detail?.heroTeaser,
        focus: projectEntry.detail?.focus,
        recruiting: projectEntry.detail?.recruiting,
        retrospective: projectEntry.detail?.retrospective,
        summary: projectEntry.detail?.summary,
      },
    },
    meta: metaEntry || {},
  };

  const userPrompt = `请审查以下项目自上次同步以来的更新，并返回 JSON：

### 目标输出 JSON Schema
{
  "shouldUpdateText": boolean,
  "changeSummary": "1-3 句中文，简明概括本次实质更新（或说明为何无需更新文案）",
  "project": { ...与下方 currentSnapshot.project 结构完全一致的对象（当 shouldUpdateText 为 false 时可为 null） },
  "meta": { ...与下方 currentSnapshot.meta 结构完全一致的对象（当 shouldUpdateText 为 false 时可为 null） }
}

### 当前作品集条目（currentSnapshot）
${JSON.stringify(currentSnapshot, null, 2)}

### 仓库变更记录（${repoContext.rangeExpr}）
#### Commit Log
${repoContext.commitLog || "(无)"}

#### Diff Stat
${repoContext.diffStat || "(无)"}

#### Changed Files Patch (trimmed)
${repoContext.diffPatch || "(无)"}

#### README.md
${repoContext.readme || "(无)"}

#### ARCHITECTURE.md
${repoContext.architecture || "(无)"}

#### package.json / pyproject.toml
${repoContext.pkgJson || repoContext.pyproject || "(无)"}

#### Changed Docs
${repoContext.changedDocs.map((d) => `--- ${d.path} ---\n${d.content}`).join("\n\n") || "(无)"}

#### CI Workflows
${repoContext.workflowFiles.map((w) => `--- ${w.path} ---\n${w.content}`).join("\n\n") || "(无)"}`;

  return { systemPrompt, userPrompt };
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("LLM response did not contain a JSON object");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callLlm(systemPrompt, userPrompt) {
  const llmKey = process.env.LLM_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (llmKey) {
    const baseUrl = (process.env.LLM_BASE_URL?.trim() || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    const model = process.env.LLM_MODEL?.trim() || (baseUrl.includes("generativelanguage") ? "gemini-2.5-flash" : "deepseek-chat");
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${llmKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI-compatible LLM API error (${response.status}): ${truncate(errText, 500)}`);
    }
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    return { provider: `${model} @ ${baseUrl}`, data: extractJsonObject(content) };
  }

  if (geminiKey) {
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${truncate(errText, 500)}`);
    }
    const payload = await response.json();
    const text = payload.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    return { provider: `gemini:${model}`, data: extractJsonObject(text) };
  }

  return null;
}

function validateAndMergeProject(existing, incoming) {
  if (!incoming || typeof incoming !== "object") {
    throw new Error("Invalid LLM project payload");
  }
  const merged = structuredClone(existing);

  const copyString = (target, source, key) => {
    if (typeof source[key] === "string" && source[key].trim()) {
      target[key] = source[key].trim();
    }
  };
  const copyArray = (target, source, key, minLen = 1) => {
    if (Array.isArray(source[key]) && source[key].length >= minLen) {
      target[key] = source[key];
    }
  };

  copyString(merged, incoming, "statusLabel");
  copyString(merged, incoming, "title");
  copyString(merged, incoming, "titleLong");
  copyString(merged, incoming, "hoverValue");
  copyArray(merged, incoming, "outcomes", 2);
  copyArray(merged, incoming, "tech", 3);
  copyArray(merged, incoming, "route", 2);
  if (incoming.flow && Array.isArray(incoming.flow.steps) && incoming.flow.steps.length >= 3) {
    merged.flow = {
      ariaLabel: incoming.flow.ariaLabel || existing.flow?.ariaLabel || `${merged.title}业务流程`,
      steps: incoming.flow.steps,
    };
  }

  if (incoming.engineering && typeof incoming.engineering === "object") {
    merged.engineering = merged.engineering || {};
    if (
      incoming.engineering.architecture &&
      Array.isArray(incoming.engineering.architecture.lanes) &&
      incoming.engineering.architecture.lanes.length >= 2
    ) {
      merged.engineering.architecture = incoming.engineering.architecture;
    }
    copyArray(merged.engineering, incoming.engineering, "modules", 2);
    copyArray(merged.engineering, incoming.engineering, "metrics", 2);
    copyString(merged.engineering, incoming.engineering, "metricsNote");
  }

  if (incoming.detail && typeof incoming.detail === "object") {
    merged.detail = merged.detail || {};
    copyString(merged.detail, incoming.detail, "heroTeaser");
    copyString(merged.detail, incoming.detail, "summary");
    if (incoming.detail.focus && typeof incoming.detail.focus === "object") {
      merged.detail.focus = { ...merged.detail.focus, ...incoming.detail.focus };
    }
    if (incoming.detail.recruiting && typeof incoming.detail.recruiting === "object") {
      merged.detail.recruiting = { ...merged.detail.recruiting, ...incoming.detail.recruiting };
    }
    if (
      incoming.detail.retrospective &&
      Array.isArray(incoming.detail.retrospective.sections) &&
      incoming.detail.retrospective.sections.length >= 2
    ) {
      merged.detail.retrospective = incoming.detail.retrospective;
    }
  }

  // Preserve immutable fields
  merged.id = existing.id;
  merged.index = existing.index;
  merged.tier = existing.tier;
  merged.homeOrder = existing.homeOrder;
  merged.size = existing.size;
  merged.status = existing.status;
  merged.cover = {
    ...existing.cover,
    version: `${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-auto-sync`,
  };
  merged.hoverCta = existing.hoverCta;
  merged.github = existing.github;
  if (merged.engineering && existing.engineering) {
    merged.engineering.repo = existing.engineering.repo;
    merged.engineering.snippets = existing.engineering.snippets;
  }
  if (merged.detail && existing.detail) {
    merged.detail.links = existing.detail.links;
  }

  // Quick buzzword audit (informational warning only)
  const serialized = JSON.stringify(merged);
  const foundBuzz = BANNED_BUZZWORDS.filter((w) => serialized.includes(w));
  if (foundBuzz.length) {
    console.warn(`[warn] LLM output still contained buzzwords (${foundBuzz.join(", ")}), please review in PR.`);
  }

  return merged;
}

function validateAndMergeMeta(existingMeta, incomingMeta) {
  if (!incomingMeta || typeof incomingMeta !== "object") return existingMeta;
  const merged = structuredClone(existingMeta || {});
  for (const key of ["scenario", "role", "status", "verification"]) {
    if (typeof incomingMeta[key] === "string" && incomingMeta[key].trim()) {
      merged[key] = incomingMeta[key].trim();
    }
  }
  if (incomingMeta.userStory && typeof incomingMeta.userStory === "object") {
    merged.userStory = { ...(merged.userStory || {}), ...incomingMeta.userStory };
  }
  if (incomingMeta.evidence && Array.isArray(incomingMeta.evidence.steps) && incomingMeta.evidence.steps.length >= 3) {
    merged.evidence = incomingMeta.evidence;
  }
  return merged;
}

async function captureLiveScreenshot(liveUrl, captureCfg) {
  if (!liveUrl || !captureCfg?.enabled || !captureCfg.output) {
    return { captured: false, reason: "disabled" };
  }
  const outputPath = path.join(ROOT, captureCfg.output);
  const defaultWinChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const executablePath = process.env.CHROME_PATH || (existsSync(defaultWinChrome) ? defaultWinChrome : undefined);

  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  try {
    const page = await browser.newPage({
      viewport: captureCfg.viewport || { width: 1360, height: 860 },
      deviceScaleFactor: 2,
    });
    const response = await page.goto(liveUrl, { waitUntil: "networkidle", timeout: 45000 });
    const status = response?.status() ?? 0;
    if (status < 200 || status >= 400) {
      return { captured: false, reason: `HTTP ${status}` };
    }
    await page.waitForTimeout(captureCfg.waitMs || 1200);
    const bodyTextLen = await page.evaluate(() => (document.body?.innerText || "").trim().length);
    if (bodyTextLen < 20) {
      return { captured: false, reason: "Page rendered empty body" };
    }
    const isJpeg = outputPath.toLowerCase().endsWith(".jpg") || outputPath.toLowerCase().endsWith(".jpeg");
    await page.screenshot({
      path: outputPath,
      ...(isJpeg ? { type: "jpeg", quality: 92 } : {}),
    });
    return { captured: true, output: captureCfg.output };
  } catch (err) {
    return { captured: false, reason: err.message };
  } finally {
    await browser.close();
  }
}

async function bumpCacheVersion(tag) {
  const safeTag = tag.replace(/[^a-zA-Z0-9_-]/g, "");
  const updates = [
    {
      file: path.join(ROOT, "tools", "build-case-pages.mjs"),
      pattern: /const ASSET_VERSION = "[^"]+";/,
      replacement: `const ASSET_VERSION = "${safeTag}";`,
    },
    {
      file: path.join(ROOT, "script.js"),
      pattern: /from "\.\/data\/case-manifest\.js\?v=[^"]+";/,
      replacement: `from "./data/case-manifest.js?v=${safeTag}";`,
    },
    {
      file: path.join(ROOT, "index.html"),
      pattern: /src="script\.js\?v=[^"]+"/,
      replacement: `src="script.js?v=${safeTag}"`,
    },
  ];
  for (const item of updates) {
    const raw = await fs.readFile(item.file, "utf8");
    if (item.pattern.test(raw)) {
      await fs.writeFile(item.file, raw.replace(item.pattern, item.replacement), "utf8");
    }
  }
}

async function writeProjectsModule({ PROJECTS, DELIVERY_SUMMARY, PROJECT_MANAGEMENT_META, PROFILE }) {
  const content = [
    `export const PROJECTS = ${JSON.stringify(PROJECTS, null, 2)};`,
    "",
    `export const DELIVERY_SUMMARY = ${JSON.stringify(DELIVERY_SUMMARY, null, 2)};`,
    "",
    `export const PROJECT_MANAGEMENT_META = ${JSON.stringify(PROJECT_MANAGEMENT_META, null, 2)};`,
    "",
    `export const PROFILE = ${JSON.stringify(PROFILE, null, 2)};`,
    "",
  ].join("\n");
  await fs.writeFile(PROJECTS_PATH, content, "utf8");

  // Validate syntax & exports via dynamic import
  const mod = await import(`${pathToFileURL(PROJECTS_PATH).href}?verify=${Date.now()}`);
  if (!Array.isArray(mod.PROJECTS) || mod.PROJECTS.length !== PROJECTS.length) {
    throw new Error("Generated data/projects.js failed verification");
  }
}

async function appendGithubOutput(entries) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  const lines = Object.entries(entries).map(([k, v]) => `${k}=${String(v)}`);
  await fs.appendFile(outPath, `${lines.join("\n")}\n`, "utf8");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const syncState = JSON.parse(await fs.readFile(SYNC_STATE_PATH, "utf8"));
  const projectsMod = await import(`${pathToFileURL(PROJECTS_PATH).href}?load=${Date.now()}`);

  const PROJECTS = structuredClone(projectsMod.PROJECTS);
  const DELIVERY_SUMMARY = structuredClone(projectsMod.DELIVERY_SUMMARY);
  const PROJECT_MANAGEMENT_META = structuredClone(projectsMod.PROJECT_MANAGEMENT_META);
  const PROFILE = structuredClone(projectsMod.PROFILE);

  const targetIds =
    args.project === "all"
      ? Object.keys(syncState.projects)
      : args.project.split(",").map((s) => s.trim()).filter(Boolean);

  for (const id of targetIds) {
    if (!syncState.projects[id]) {
      throw new Error(`Unknown project id "${id}". Expected one of: ${Object.keys(syncState.projects).join(", ")}`);
    }
  }

  const tmpBase = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-sync-"));
  const results = [];
  let anyChanged = false;
  let anyProjectsJsChanged = false;
  let anyScreenshotChanged = false;

  try {
    for (const projectId of targetIds) {
      const cfg = syncState.projects[projectId];
      const projectIdx = PROJECTS.findIndex((p) => p.id === projectId);
      if (projectIdx === -1) {
        throw new Error(`Project "${projectId}" not found in data/projects.js`);
      }

      console.log(`\n=== Checking ${projectId} (${cfg.repo}@${cfg.branch}) ===`);
      const repoDir = await cloneSubRepo(cfg.repo, cfg.branch, tmpBase);
      const headSha = runGit(repoDir, ["rev-parse", "HEAD"]);
      const oldSha = cfg.lastSyncedSha || "";

      if (!args.force && oldSha && headSha === oldSha) {
        console.log(`[skip] ${projectId} already synced at ${headSha.slice(0, 7)}`);
        results.push({
          projectId,
          repo: cfg.repo,
          oldSha,
          headSha,
          status: "up-to-date",
          changeSummary: "无新增提交，跳过同步。",
          textUpdated: false,
          screenshotUpdated: false,
        });
        continue;
      }

      const repoContext = await collectRepoContext(repoDir, oldSha, headSha);
      const itemResult = {
        projectId,
        repo: cfg.repo,
        oldSha,
        headSha,
        status: "synced",
        changeSummary: "",
        provider: "",
        textUpdated: false,
        screenshotUpdated: false,
        screenshotNote: "",
      };

      // 1. Text / architecture / metrics update via LLM
      if (args.skipLlm) {
        itemResult.changeSummary = "跳过文案更新（--skip-llm）。";
      } else {
        const { systemPrompt, userPrompt } = buildPrompts(
          PROJECTS[projectIdx],
          PROJECT_MANAGEMENT_META[projectId],
          repoContext
        );
        const llmResponse = await callLlm(systemPrompt, userPrompt);
        if (!llmResponse) {
          itemResult.changeSummary = "未配置 LLM_API_KEY 或 GEMINI_API_KEY，跳过文案自动改写，仅同步状态/截图。";
          console.warn(`[warn] ${itemResult.changeSummary}`);
        } else {
          itemResult.provider = llmResponse.provider;
          itemResult.changeSummary = String(llmResponse.data?.changeSummary || "").trim() || "已分析新增提交。";
          if (llmResponse.data?.shouldUpdateText) {
            PROJECTS[projectIdx] = validateAndMergeProject(PROJECTS[projectIdx], llmResponse.data.project);
            PROJECT_MANAGEMENT_META[projectId] = validateAndMergeMeta(
              PROJECT_MANAGEMENT_META[projectId],
              llmResponse.data.meta
            );
            itemResult.textUpdated = true;
            anyProjectsJsChanged = true;
            anyChanged = true;
            console.log(`[text] Updated ${projectId} via ${llmResponse.provider}: ${itemResult.changeSummary}`);
          } else {
            console.log(`[text] No substantive copy change needed for ${projectId}: ${itemResult.changeSummary}`);
          }
        }
      }

      // 2. Refresh live screenshot if enabled
      if (!args.skipScreenshot && cfg.capture?.enabled && cfg.liveUrl) {
        if (args.dryRun) {
          itemResult.screenshotNote = "dry-run 跳过截屏";
        } else {
          const shot = await captureLiveScreenshot(cfg.liveUrl, cfg.capture);
          if (shot.captured) {
            itemResult.screenshotUpdated = true;
            itemResult.screenshotNote = `已更新 ${shot.output}`;
            anyScreenshotChanged = true;
            anyChanged = true;
            console.log(`[shot] Captured ${shot.output} from ${cfg.liveUrl}`);
          } else {
            itemResult.screenshotNote = `未更新截图（${shot.reason}）`;
            console.warn(`[shot] Skipped screenshot for ${projectId}: ${shot.reason}`);
          }
        }
      }

      // Update sync state SHA whenever we processed new commits
      if (headSha !== oldSha) {
        cfg.lastSyncedSha = headSha;
        cfg.lastSyncedAt = new Date().toISOString();
        anyChanged = true;
      }

      results.push(itemResult);
    }

    if (!args.dryRun) {
      if (anyProjectsJsChanged) {
        await writeProjectsModule({ PROJECTS, DELIVERY_SUMMARY, PROJECT_MANAGEMENT_META, PROFILE });
      }
      if (anyProjectsJsChanged || anyScreenshotChanged) {
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const firstHead = results.find((r) => r.headSha)?.headSha?.slice(0, 7) || "sync";
        await bumpCacheVersion(`${stamp}-${firstHead}`);
      }
      if (anyChanged) {
        await fs.writeFile(SYNC_STATE_PATH, `${JSON.stringify(syncState, null, 2)}\n`, "utf8");
      }
    }

    const updatedItems = results.filter((r) => r.status !== "up-to-date");
    const summaryLines = [
      "## 作品集自动同步摘要",
      "",
      ...updatedItems.map((r) => {
        const range = r.oldSha ? `\`${r.oldSha.slice(0, 7)}..${r.headSha.slice(0, 7)}\`` : `\`${r.headSha.slice(0, 7)}\``;
        return [
          `### ${r.projectId} (\`${r.repo}\` ${range})`,
          `- **文案/架构更新**：${r.textUpdated ? `已更新（${r.provider}）` : "未改动"}`,
          `- **变更说明**：${r.changeSummary}`,
          ...(r.screenshotNote ? [`- **封面截图**：${r.screenshotNote}`] : []),
          "",
        ].join("\n");
      }),
      "---",
      "已自动执行 `npm run images`、`npm run build` 与 `npm run audit:home` 校验；确认文案与截图无误后直接合并此 PR 即可上线。",
      "",
    ];

    if (!args.dryRun) {
      await fs.writeFile(SUMMARY_PATH, summaryLines.join("\n"), "utf8");
    }

    const prTitle =
      updatedItems.length === 1
        ? `chore(sync): 同步 ${updatedItems[0].projectId} 更新 (${updatedItems[0].headSha.slice(0, 7)})`
        : `chore(sync): 同步 ${updatedItems.length} 个项目更新`;

    await appendGithubOutput({
      changed: anyChanged,
      text_updated: anyProjectsJsChanged,
      screenshot_updated: anyScreenshotChanged,
      pr_title: prTitle,
      target_branch: updatedItems.length === 1 ? `auto-sync/${updatedItems[0].projectId}` : "auto-sync/batch",
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          changed: anyChanged,
          textUpdated: anyProjectsJsChanged,
          screenshotUpdated: anyScreenshotChanged,
          results: results.map((r) => ({
            projectId: r.projectId,
            status: r.status,
            textUpdated: r.textUpdated,
            screenshotUpdated: r.screenshotUpdated,
            changeSummary: r.changeSummary,
          })),
        },
        null,
        2
      )
    );
  } finally {
    await fs.rm(tmpBase, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
