# 跨仓库自动同步配置指南（GitHub Actions 方案）

当以下 6 个子项目中的任意一个推送到 `main` 分支时，会自动触发 `port_folio` 仓库的云端工作流：
- 自动读取新增的 commit、代码差异和文档；
- 调用大模型 API 按“朴实、无 AI 味、只写仓库真实事实”的规范更新 `data/projects.js`（文案、架构、模块、指标）；
- 自动用 Playwright 重截最新线上 Demo 封面图（有公开演示站的项目）；
- 自动跑完 `npm run images`、`npm run build` 和 `npm run audit:home` 回归校验；
- 自动在 `port_folio` 仓库提一个 **Pull Request**，你在 GitHub（电脑或手机）看一眼变更点 **Merge** 即刻上线。

## 一次配置（约 2 分钟）

### 1. 生成一个跨仓触发 Token（Fine-grained PAT）
1. 打开 GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**。
2. **Repository access** 选择 **Only select repositories** → 勾选 `karma-taylor/port_folio`（如果有私有子仓库，也一并勾选）。
3. **Repository permissions** 中把 **Contents** 设为 **Read and write**，其他默认即可。
4. 生成后复制该 Token（记为 `PORTFOLIO_DISPATCH_TOKEN`）。

### 2. 在 6 个子项目仓库添加 `PORTFOLIO_DISPATCH_TOKEN`
到以下各仓库的 **Settings → Secrets and variables → Actions → New repository secret** 添加 `PORTFOLIO_DISPATCH_TOKEN`（值填第 1 步生成的 Token）：
- `karma-taylor/work_calendar`
- `karma-taylor/hybrid-rag-mvp`
- `karma-taylor/Daily_digest`
- `karma-taylor/money_classify`
- `karma-taylor/weather-fx-agent`
- `karma-taylor/Daily_report`

> 未配置该 Secret 前，子项目的 `notify-portfolio.yml` 会安全跳过，不会导致 CI 报错。

### 3. 在 `port_folio` 仓库配置大模型 API Secret 与 PR 权限
1. 打开 `karma-taylor/port_folio` → **Settings → Actions → General → Workflow permissions**：
   - 勾选 **Allow GitHub Actions to create and approve pull requests** 并保存。
2. 打开 `karma-taylor/port_folio` → **Settings → Secrets and variables → Actions**，任选以下**一种**大模型配置添加：

   **方式 A：使用 Google Gemini（原生接口，最简）**
   - `GEMINI_API_KEY`：你的 Gemini API Key
   - `GEMINI_MODEL`（可选，默认 `gemini-2.5-flash`）

   **方式 B：使用 DeepSeek / OpenAI / OpenRouter 等 OpenAI 兼容接口**
   - `LLM_API_KEY`：你的 API Key
   - `LLM_BASE_URL`（可选，默认 `https://api.deepseek.com/v1`，也可填 `https://api.openai.com/v1` 或 `https://openrouter.ai/api/v1`）
   - `LLM_MODEL`（可选，默认 `deepseek-chat`，也可填 `gpt-4.1-mini` / `gemini-2.5-flash` 等）

   *(如果有私有子仓库，可再加一个 `SUBREPO_TOKEN` 填第 1 步的 PAT。)*

## 怎么手动测试一次？
配置完 Secret 后，打开 `karma-taylor/port_folio` → **Actions** → **Auto-sync portfolio from project repos** → 点击 **Run workflow**，选一个项目（比如 `calendar`）并勾选 `force: true` 即可立刻验证整条链路。
