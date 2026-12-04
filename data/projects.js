export const PROJECTS = [
  {
    id: "calendar",
    index: "01",
    tier: "core",
    homeOrder: 2,
    size: "wide",
    status: "live",
    statusLabel: "Skill / MCP 协同",
    title: "项目排班协同系统（Work Calendar Skill & MCP）",
    titleLong: "项目排班协同系统（Work Calendar Skill & MCP）",
    outcomes: [
      "网页、Codex Skill 与 WorkBuddy MCP 共用一套服务端接口，支持查班、智能找人与负荷巡检",
      "写库前必须先预览撞期、等人工确认，再用 Postgres 事务和 expectedRevision 原子落库",
      "支持 Web 云端自动同步、按月脱敏 Excel 导出，以及企业版 v2 草稿审批与排他锁基础",
    ],
    cover: {
      src: "./assets/covers/calendar-1.webp",
      version: "20261204-mcp-sync",
      alt: "项目排班协同系统界面",
    },
    hoverValue:
      "把自然语言查班、找人和调班接进“读取状态 → 冲突预览 → 人工确认 → 事务写入”的受控流程，网页与 AI 共用同一套服务端规则。",
    hoverCta: {
      href: "https://work-calendar-52c.pages.dev",
      label: "访问演示",
      aria: "访问项目排班协同系统演示",
    },
    tech: [
      { type: "ai", label: "WorkBuddy MCP / Codex Skill" },
      { type: "api", label: "Supabase Edge Function" },
      { type: "tool", label: "Supabase Auth / Postgres" },
      { type: "framework", label: "React 19 / Vite" },
      { type: "lang", label: "TypeScript / Deno" },
      { type: "tool", label: "SheetJS 本地读写与脱敏导出" },
    ],
    route: [
      { label: "AI 入口", value: "Codex Skill / WorkBuddy MCP（8 个工具）" },
      { label: "受控写入", value: "先预览撞期 + 人工确认 + expectedRevision" },
      { label: "服务端", value: "鉴权 / 冲突校验 / Postgres 原子写入 / 审计" },
      { label: "Web 与 v2", value: "云端自动同步 / 脱敏 Excel 导出 / 企业版 v2 基础" },
    ],
    flow: {
      ariaLabel: "项目排班协同系统业务流程",
      steps: [
        { idx: "01", label: "读取与找人" },
        { idx: "02", label: "预览校验" },
        { idx: "03", label: "人工确认" },
        { idx: "04", label: "原子落库", accent: true },
      ],
    },
    github: {
      href: "https://github.com/karma-taylor/work_calendar",
      magnetic: true,
      magneticStrength: 0.25,
    },
    engineering: {
      repo: "https://github.com/karma-taylor/work_calendar",
      architecture: {
        lanes: [
          { title: "入口", nodes: ["网页 · React 19 / Vite（自动同步 + 按月脱敏导出）", "WorkBuddy MCP Server（零依赖 STDIO · 8 工具）", "Codex work-calendar Skill · 本地 SheetJS 名单"] },
          { title: "受控接口 · 服务端裁决", boundary: true, nodes: ["Supabase Edge Function（Deno / TS · v1 & /v2）", "JWT 或可轮换 Skill Key 鉴权 · 角色权限", "Schema 校验 · 人员时间重叠检测", "预览 = dry run · MCP 本地强校验 userConfirmed", "expectedRevision 乐观锁 · 脱敏审计"] },
          { title: "数据与并发层", nodes: ["Postgres · 事务级原子写入 RPC", "企业版 v2：草稿 / 审批 / 锁定 + 防重叠排他约束", "work_calendar_events 审计（90 天）· 历史快照"] },
        ],
        caption: "网页、Codex Skill 和 WorkBuddy MCP 都不直接连库。三条入口共用同一个 Edge Function，预览和写入走同一段校验代码（只差一个 p_dry_run），且 MCP 工具层在本地就强制拦截未经确认的写请求。",
      },
      modules: [
        { path: "mcp/work-calendar-mcp/*.mjs · integrations/workbuddy/", what: "零依赖 WorkBuddy MCP Server（8 个工具：查班、预检/写入、智能找人、工时负荷汇总与每日巡检）及脱敏客户端" },
        { path: "supabase/functions/work-calendar/index.ts · v2.ts · policy.ts", what: "v1 鉴权、冲突校验、revision 原子写入与审计；v2 企业版多班组隔离、审批锁定与 JWT 授权路由" },
        { path: "supabase/migrations/*.sql", what: "6 个数据库迁移：成员角色、Key 哈希限流、Patch RPC、Skill 观测、事务级原子写入、企业版 v2 与排他约束" },
        { path: "src/features/calendar/ · projects/ · roster/ · EnterpriseApp.jsx", what: "模块化月历、云端 revision 自动同步（编辑中不强覆盖）、按月脱敏 Excel 导出（防公式注入）与企业版界面" },
        { path: "tests/* · evals/ · scripts/skillopt_pipeline.py", what: "8 组 CI 自动验证（安全、Patch、Skill 质量、前端领域、MCP 契约、Edge 策略、Postgres 原子与并发测试）" },
      ],
      snippets: [
        { title: "预览与写入共用一条路径", lang: "ts", src: "work-calendar-1.txt", file: "supabase/functions/work-calendar/index.ts", lines: "198-211", note: "为便于阅读做了换行与裁剪，逻辑未改。" },
        { title: "保存前的冲突阻断", lang: "ts", src: "work-calendar-2.txt", file: "supabase/functions/work-calendar/index.ts", lines: "87-91" },
      ],
      metrics: [
        { value: "8", label: "WorkBuddy MCP 工具", note: "含查班、预检、写入，以及智能找人（find_available_staff）和负荷巡检（summarize_workload）" },
        { value: "8 组", label: "CI 自动化测试", note: "5 组 Node 契约 + Deno Edge v1/v2 策略 + Postgres 原子与 B2B 并发测试，全过才可部署" },
        { value: "9", label: "冻结 Skill 评测用例", note: "8 条为安全关键场景：歧义、未知人员、撞期、超工时、revision 过期不重试、删除需确认" },
        { value: "6 个", label: "Postgres 数据库迁移", note: "覆盖角色鉴权、事务原子写入与企业版 v2 排他约束（wc_v2_active_reservations）" },
        { value: "≤ 1s", label: "端到端 P95 目标", note: "服务端记录每次请求耗时；这是设计目标，不是生产实测" },
      ],
      metricsNote: "以上数字均来自公开仓库的 mcp/、tests/、evals/ 与 supabase/migrations/，使用化名与合成数据；没有生产流量数据，因此不写采纳率或节省工时。",
    },
    detail: {
      heroTeaser:
        "从网页月历演进到 Codex Skill + WorkBuddy MCP 双 AI 入口：查班、智能找人和负荷巡检随时可用，改排班则必须先预览撞期、人点确认后再原子写库。",
      focus: {
        tagline:
          "让自然语言查班、找人和调班，遵守跟网页端一样的权限、防撞期、乐观锁和审计规矩。",
        problem:
          "排班既要在月历里直观调整，也常需要在聊天窗口里顺手查空档、找替班和改工单。如果 AI 直接操作数据库，人员撞期、越权改派和多人同时编辑覆盖很快就会变成现场事故。",
        ownership:
          "我负责把排班规则做成一个网页、Skill 和 MCP 共用的服务端接口：定清权限、冲突拦截、事务原子写入、云端自动同步、按月脱敏导出，以及企业版 v2 的审批与防重叠基础。",
        flowSummary:
          "AI 入口先读最新工单、名单和 revision，只读查询可直接输出找人推荐或负荷预警；涉及写入时先走服务端 dry-run 预览冲突，等用户明确确认后才带 expectedRevision 提交。",
        productJudgment:
          "AI 没有任何绕过规矩的特权。不管从网页、Codex Skill 还是 WorkBuddy MCP 进来，权限、时间冲突、版本号和数据库事务全由服务端和 Postgres 把关，不靠提示词赌安全。",
        promptDesign: {
          goal: "让 AI 用自然语言查班、推荐空闲候补、出每日负荷巡检早报，并在人工确认后安全调班。",
          inputs: "用户请求、日期范围、工种/公司条件与匿名人员 ID；每次先从云端拉取最新状态和 revision。",
          rules: "查班、找人、负荷汇总走只读聚合；写操作先调预览接口检查冲突，展示变更摘要后等用户明确回复确认。",
          output: "只用化名与匿名 staff- ID 展示排班、候补推荐、风险预警和变更摘要；写入结果同步写入审计表。",
          safeguards: "MCP 层本地强校验 userConfirmed === true，未确认直接拦截；绝不猜模糊姓名；revision 过期返回 409 且不自动覆盖；错误日志自动脱敏、绝不回显 API Key。",
          excerpt:
            "先读云端最新状态和 revision；查询与负荷巡检走只读工具；改排班先调预览看有没有撞期，只有用户明确确认后，才带 expectedRevision 提交原子写入。",
        },
      },
      recruiting: {
        background:
          "把高规则密度的多人排班，做成“网页 + Skill + MCP”共享一套服务端防线的实用工具。",
        usersScene: "项目协调员既要在网页月历看全局、导出月报，也想在工作聊天工具里顺手查空档、找人替班、收每日排班巡检。",
        coreProblem: "自然语言操作很方便，但排班写入必须管住人员撞期、角色权限、多人并发覆盖和真实姓名外泄。",
        researchScope: "先守住 v1 受控写入与双 AI 入口（Skill + WorkBuddy MCP），补齐 Web 云端自动同步和脱敏 Excel 导出，再搭好企业版 v2 的数据库排他约束和审批流骨架。",
        delivery: "交付 React 月历（含云端自动同步与防公式注入导出）、零依赖 WorkBuddy MCP Server（8 工具）、Edge Function v1/v2、6 个 Postgres 迁移以及 8 组 CI 自动化测试。",
        risks: "企业版 v2 目前已完成后端迁移、策略路由与基础界面，接入 WorkBuddy 时还需在 MCP 层升级为用户级短时效 JWT 登录授权。",
        results: [
          { label: "AI 入口", value: "Skill + MCP（8 工具）" },
          { label: "写入防线", value: "先预览 + 确认 + 事务锁" },
          { label: "Web 新能力", value: "云端自动同步 + 脱敏导出" },
          { label: "CI 校验", value: "8 组自动化契约与并发测试" },
        ],
      },
      retrospective: {
        sections: [
          {
            label: "真实问题出在哪",
            summary: [
              { text: "排班接 AI 最怕的不是听不懂话，而是听懂之后悄悄写错、写撞期或覆盖别人的修改。", strong: true },
            ],
            points: [
              [{ text: "同一名工人可以分段进不同工单，但两个日期区间绝对不能重叠，否则现场一定撞车。" }],
              [{ text: "在聊天窗口里调班时，往往还需要顺手问“明天哪个电工有空”“最近谁连班超过 6 天了”，光有增删改还不够用。" }],
              [{ text: "多人同时在网页和 AI 端操作时，如果网页端不自动同步新版本、后端不做事务原子写入，很容易后写盖前写。" }],
            ],
          },
          {
            label: "怎么拆解和设计方案",
            summary: [{ text: "只读分析尽量顺手，写入动作全部收口到同一套服务端校验与数据库事务。", strong: true }],
            points: [
              [{ text: "把只读场景做成 MCP 分析工具：" }, { text: "find_available_staff", strong: true }, { text: " 按负荷从轻到重推人，" }, { text: "summarize_workload", strong: true }, { text: " 统计人天并标出空工单、缺管理覆盖和连班预警，可直接配成每天早上的定时巡检。" }],
              [{ text: "写操作统一走「拉取最新状态 → 服务端 dry-run 预览 → 人工确认 → 带 " }, { text: "expectedRevision", strong: true }, { text: " 写入」，网页、Codex Skill 和 WorkBuddy MCP 调的是同一段校验代码。" }],
              [{ text: "网页端增加云端 revision 轮询对比：空闲时静默同步，正在编辑时只提醒不覆盖；同时支持一键导出按月脱敏 Excel，并转义公式前缀防注入。" }],
            ],
          },
          {
            label: "怎么防出错和落地验证",
            summary: [{ text: "把安全底线写进代码、数据库约束和 CI 门禁，而不是写在提示词里祈祷模型听话。", strong: true }],
            points: [
              [{ text: "MCP 本地直接校验 " }, { text: "userConfirmed === true", strong: true }, { text: "，没确认根本不发请求；异常日志做脱敏，API Key 绝不回显给对话上下文。" }],
              [{ text: "数据库层升级为 Postgres 事务级原子写入；企业版 v2 进一步用 " }, { text: "wc_v2_active_reservations", strong: true }, { text: " 排他约束兜底，并发抢排也写不进重叠记录。" }],
              [{ text: "CI 里配了 8 组自动化测试（安全、Patch、Skill 质量、前端领域、MCP 契约、Edge 策略、Postgres 原子与并发测试），任一挂掉都拦住发布。" }],
            ],
          },
          {
            label: "当前结果与边界",
            summary: [{ text: "全链路都有公开代码、脱敏演示站和可重跑的测试套件，但暂不写没有真实生产流量支撑的效率数字。", strong: true }],
            points: [
              [{ text: "公开只读演示站可直接体验月历筛选、分段工单详情与「导出本月排班」脱敏 Excel 下载。" }],
              [{ text: "WorkBuddy MCP 接入已验证 30 秒联调流程：冲突拦截（422）、合法改派确认写库、并发冲突拒覆写（409）和定时早报巡检。" }],
              [{ text: "边界说明：当前企业版 v2 开启后会主动禁用静态 Skill Key，后续需要为 MCP 补上用户级短时效 JWT 授权再打通多班组 AI 协同。" }],
            ],
          },
        ],
      },
      summary:
        "面向多人项目排班的 Web + Codex Skill + WorkBuddy MCP 协同系统。支持自然语言查班、智能找人与负荷巡检，所有写入均经预览冲突、人工确认、乐观锁和 Postgres 事务把关，并支持网页端自动同步与按月脱敏 Excel 导出。",
      links: [
        {
          type: "live",
          href: "https://work-calendar-52c.pages.dev",
          label: "访问上线版本",
        },
        {
          type: "github",
          href: "https://github.com/karma-taylor/work_calendar",
          label: "查看 GitHub",
        },
      ],
    },
  },
  {
    id: "enterprise-rag",
    index: "02",
    tier: "core",
    homeOrder: 3,
    size: "wide",
    status: "public-demo",
    statusLabel: "公开合成数据 Demo",
    title: "企业制度问答 RAG（权限过滤与原文引用）",
    titleLong: "企业制度问答 RAG：角色权限过滤与原文引用（Enterprise Policy RAG）",
    outcomes: [
      "40 题私有评测集上，Hit@5 从纯向量基线的 67.5% 提到 97.5%（39 / 40）",
      "检索前先按角色滤掉无权看的文档（ACL-first），访客与财务角色实测越权 0 条",
      "查不到依据、引用编号对不上或接口出错时直接拒答，不硬编答案",
    ],
    cover: {
      src: "./assets/cases/enterprise-rag/qa.webp",
      version: "public-synthetic-demo",
      alt: "企业制度 RAG 员工问答界面",
    },
    hoverValue:
      "查公司制度前先卡角色权限，每条回答都附原文编号，查不到就直接说答不了。",
    tech: [
      { type: "lang", label: "Python 3.12" },
      { type: "framework", label: "FastAPI" },
      { type: "framework", label: "BM25 + BGE-M3 + RRF" },
      { type: "ai", label: "DeepSeek / OpenAI-compatible" },
      { type: "tool", label: "JWT fail-closed 边界" },
      { type: "tool", label: "Docker / Render Blueprint" },
      { type: "tool", label: "GitHub Actions / Pytest" },
    ],
    route: [
      { label: "权限", value: "ACL-first / 未授权文档不参与召回" },
      { label: "检索", value: "BM25 + 可选 BGE-M3 / RRF / 轻量重排" },
      { label: "生成", value: "引用校验 / 无证据 fail-closed" },
      { label: "评测", value: "Hit@5 97.5% / MRR@10 88.9 / 回归门禁" },
    ],
    flow: {
      ariaLabel: "企业制度 RAG 权限与证据检索流程",
      steps: [
        { idx: "01", label: "角色与问题" },
        { idx: "02", label: "ACL-first" },
        { idx: "03", label: "融合与重排" },
        { idx: "04", label: "引用回答／拒答", accent: true },
      ],
    },
    github: { href: "https://github.com/karma-taylor/hybrid-rag-mvp", magnetic: true, magneticStrength: 0.25 },
    engineering: {
      repo: "https://github.com/karma-taylor/hybrid-rag-mvp",
      architecture: {
        lanes: [
          { title: "入口", nodes: ["FastAPI 演示端 · app/（问答 / X-Ray / 治理页）", "enterprise_api.py · 生产 API 边界", "JWT 校验 fail-closed（issuer / audience / JWK）"] },
          { title: "安全编排 · harness.py", boundary: true, nodes: ["受限证据包 · 不传整库", "提示注入隔离（入库时切分并隔离）", "引用校验 · 非法 [n] 拒答", "并发上限 · 超时 · 熔断", "Trace 脱敏：只记 request ID 与阶段耗时"] },
          { title: "检索与生成", nodes: ["ACL 过滤 → BM25 → 可选 BGE-M3 dense", "RRF 融合 → 轻量重排 → Top-k 证据", "DeepSeek / OpenAI-compatible 生成，带 [n] 引用", "无 Key 时降级为标注的检索演示"] },
        ],
        caption: "权限过滤放在检索之前，而不是等模型答完再遮挡。比如 guest 角色直接返回空候选，根本不进打分；X-Ray 排查页能直接对照不同角色搜出来的原文和排序。",
      },
      modules: [
        { path: "hybrid_retrieval.py · app/retrieval.py", what: "核心检索模块：先按角色滤权限，再跑 BM25、BGE-M3 向量、RRF 融合与重排" },
        { path: "harness.py · security.py", what: "安全与容错层：只传命中片段、入库防注入切分、核对 [n] 引用、超时熔断与脱敏日志" },
        { path: "app/auth.py · enterprise_api.py", what: "本地演示账号与角色分配；生产 API 走 Bearer JWT，少配一项关键参数就直接拒绝启动" },
        { path: "eval_pipeline.py · tune_fusion.py · validate_regression_gate.py", what: "自动跑 Hit@K / MRR / nDCG 评测、搜索融合权重，以及上线前的回归门槛检查" },
        { path: "chunking_mac.py · test_*.py", what: "文档切分、注入片段隔离，以及权限、引用、JWT 和并发的自动化测试" },
      ],
      snippets: [
        { title: "先按角色滤权限，再进任何打分", lang: "py", src: "rag-1.txt", file: "app/retrieval.py", lines: "60-108", note: "节选并补了步骤注释，代码逻辑未改。" },
        { title: "上线门槛检查：有一项没过就不发", lang: "py", src: "rag-2.txt", file: "validate_regression_gate.py", lines: "24-37" },
      ],
      metrics: [
        { value: "97.5%", label: "Hit@5", note: "私有 40 题测出 39 / 40；纯向量基线 67.5% → 混合检索 95.0% → 加重排提到 97.5%" },
        { value: "85.0%", label: "Hit@1", note: "Hit@3 92.5% · MRR@10 88.92 · nDCG@10 77.22" },
        { value: "0", label: "越权条数", note: "未授权文档不进候选，实测越权候选 0 条、越权回答 0 条" },
        { value: "4 / 5", label: "题型全对", note: "单文档、实体消歧、表格对账、跨文档全对；精确字段查表 75%，是目前短板" },
        { value: "95%", label: "发布门槛", note: "Hit@5 掉到 95% 以下、保护题退步或出现权限异常，自动拦下不发布" },
      ],
      metricsNote: "以上数字来自仓库里的 evaluation_summary.json 和 EVALUATION_HISTORY.md，是在私有 40 题上跑出来的汇总结果；公开仓库里只放了合成制度文本，不放真实文档和逐题原卷。",
    },
    detail: {
      heroTeaser: "用合成企业制度搭的 RAG 演示：先按角色筛权限、再查原文证据，查不到就明确拒答。",
      focus: {
        tagline: "查公司制度前先卡角色权限，每条回答都附原文编号，查不到就直接说答不了。",
        problem: "公司里查报销、合同和风险制度，不同部门能看的文件不一样。如果只做普通向量搜索，既容易漏掉精确条款号，又容易把没权限看的制度带进回答里。",
        ownership: "独立完成角色权限过滤、BM25 + BGE 混合检索、引用校验、40 题离线评测脚本以及问答和排查页面。",
        flowSummary: "先按当前角色滤掉无权看的文档，再跑 BM25 和 BGE-M3 混合检索并重排，最后核对回答里的 [n] 编号是不是真来自这批原文，对不上就拒答。",
        productJudgment: "权限不能等大模型答完再遮盖，必须在进检索前就挡在外面；查不到依据时直接说查不到，比硬编一条看似像样的回答安全得多。",
        promptDesign: { goal: "只根据查到的授权原文回答，每条结论后面标清楚出处编号。", inputs: "用户问题、当前角色、已通过权限过滤的原文片段。", rules: "依据不够就直接拒答；不能提未授权文档；每条事实必须对应有效编号。", output: "带 [n] 编号的回答，或者直接说明当前权限下查不到依据。", safeguards: "权限过滤放在检索之前；编号对不上、没查到证据或接口报错时，一律不编造答案。", excerpt: "只根据下面提供的授权原文回答；如果原文里没有足够依据，或引用编号对不上，直接说明无法回答，不要自己补全。" },
      },
      recruiting: {
        background: "做这个项目时，我先盯住实际落地最怕出的三件事：越权看到别部门文件、大模型乱编条款、改完代码不知道召回有没有掉。",
        usersScene: "员工按自己所在部门查公司报销、合同和风险制度（公开仓库全部使用合成制度文本）。",
        coreProblem: "纯向量检索对精确条款和表格容易漏找；而且如果权限过滤做在检索后面，或者不核对引用来源，很容易悄悄泄密或乱编。",
        researchScope: "做好角色权限前置、混合检索、引用核对、异常拒答和 40 题自动回归；不冒充已经接了真实企业统一登录或高并发限流。",
        delivery: "完成员工问答页、检索过程排查页（X-Ray）、只读知识库页面、FastAPI/Docker 部署配置，以及低于 95% 自动拦发布的回归脚本。",
        risks: "如果真搬进企业内网，还需要接公司自己的统一登录（IdP）、正式文档库、集中脱敏日志和限流网关。",
        results: [{ label: "Hit@5", value: "97.5%（39 / 40）" }, { label: "Hit@1 / MRR@10", value: "85.0% / 88.9" }, { label: "越权条数", value: "候选 0 · 回答 0" }, { label: "发布门槛", value: "Hit@5 低于 95% 拦截" }],
      },
      retrospective: { sections: [
        { label: "先堵住越权口子", summary: [{ text: "企业查制度最怕的不是答不上来，而是把财务或管理层的文件泄露给普通角色。", strong: true }], points: [[{ text: "把角色权限过滤放到所有检索通道前面，未知权限直接拒绝，不做全库兜底。" }], [{ text: "公开仓库只放合成制度文本，真实文档、私有评测集和密钥全不入库。" }]] },
        { label: "搜不准的时候要能查原因", summary: [{ text: "不能只看最终回答，得能直接看到每一步搜到了哪段原文、排在第几。", strong: true }], points: [[{ text: "BM25 关键词和 BGE 向量检索走 RRF 融合，再做一次轻量重排选出 Top-k 原文。" }], [{ text: "做了 X-Ray 排查页，直接列出 doc_id、得分和权限范围，方便对比访客和财务角色搜出来的结果。" }]] },
        { label: "答不出就拒答，改代码必须过评测", summary: [{ text: "查不到依据就直接说答不了，不让模型靠猜补全。", strong: true }], points: [[{ text: "引用编号对不上、没搜到证据或接口报错时，统一返回拒答提示。" }], [{ text: "40 题私有评测集 Hit@5 从 67.5% 提到 97.5%；调融合参数只看客观检索指标，只要保护题掉分或权限出错就拦下不发。" }]] },
      ] },
      summary: "给企业内部查报销、合同和制度文档做的 RAG 工具（公开演示用合成数据）：查资料前先按角色筛权限，再用 BM25 + BGE-M3 混合检索并附原文编号，查不到就直接拒答。40 题私有评测集 Hit@5 97.5%，越权 0 条。",
      links: [{ type: "github", href: "https://github.com/karma-taylor/hybrid-rag-mvp", label: "查看 GitHub" }],
    },
  },
  {
    id: "digest",
    index: "03",
    tier: "more",
    homeOrder: 4,
    size: "tall",
    status: "live",
    statusLabel: "已上线",
    title: "资讯日报订阅系统（HamHome Daily Digest）",
    titleLong: "资讯日报订阅系统（HamHome Daily Digest）",
    outcomes: [
      "多源信息自动整理成结构化日报",
      "摘要结果可复用到邮件模板与前端页面",
      "定时推送替代高频手工汇总",
    ],
    cover: {
      src: "./assets/covers/digest-1.webp",
      version: "20260625-live-capture",
      alt: "HamHome Daily Digest 项目封面",
    },
    hoverValue:
      "把分散资讯整理成定时送达的结构化日报：模型打分可降级，按订阅者时区投递。",
    hoverCta: {
      href: "https://hamhome-digest-web.pages.dev/digest",
      label: "访问演示",
      aria: "访问 HamHome Daily Digest 演示",
    },
    tech: [
      { type: "lang", label: "TypeScript" },
      { type: "framework", label: "Cloudflare Workers · Cron · Queues" },
      { type: "tool", label: "D1 / Drizzle ORM" },
      { type: "framework", label: "Hono" },
      { type: "framework", label: "Next.js" },
      { type: "ai", label: "OpenAI-compatible LLM" },
      { type: "tool", label: "Resend 邮件 / MQTT" },
      { type: "deploy", label: "Cloudflare Pages" },
    ],
    route: [
      { label: "前端", value: "React 19 / Next.js 16 / TypeScript" },
      { label: "服务", value: "Cloudflare Workers / Hono" },
      { label: "数据AI", value: "D1 / Drizzle / Queue / OpenAI 兼容接口" },
      { label: "部署", value: "pnpm workspace / Turborepo / Wrangler" },
    ],
    flow: {
      ariaLabel: "资讯日报订阅系统业务流程",
      steps: [
        { idx: "01", label: "多源抓取" },
        { idx: "02", label: "主题分栏" },
        { idx: "03", label: "结构化摘要" },
        { idx: "04", label: "邮件推送", accent: true },
      ],
    },
    github: {
      href: "https://github.com/karma-taylor/Daily_digest",
      magnetic: true,
      magneticStrength: 0.25,
    },
    engineering: {
      repo: "https://github.com/karma-taylor/Daily_digest",
      architecture: {
        lanes: [
          { title: "触发与入口", nodes: ["Cloudflare Cron · 每 10 分钟", "订阅本地时间窗口判定（按时区）", "Hono API · 手动 / 测试触发", "Queue 生产者 → hamhome-digest"] },
          { title: "流水线 · pipeline.ts", boundary: true, nodes: ["按用户读取启用的源与主题配置", "RSS / URL 适配器抓取 · 每源限额", "URL + 标题去重 → 当天过滤（本地日历日）", "主题分桶 → 重要性评审 Agent 打分", "LLM 结构化摘要 · 失败走确定性降级"] },
          { title: "存储与投递", nodes: ["D1 (SQLite) · Drizzle ORM", "digest_runs 记录状态 / 错误 / HTML", "Resend 邮件 · MQTT 通知", "Next.js 页面展示同一份结果"] },
        ],
        caption: "每一步都有「拿不到就怎么办」：源抓取失败只记错误不中断；模型打分失败走关键词 + 来源类型的确定性降级；模型漏评的条目补降级分而不是丢弃。运行状态和错误写回 digest_runs，邮件和页面读的是同一份 HTML。",
      },
      modules: [
        { path: "packages/api/src/lib/pipeline.ts", what: "主流水线：源抓取、去重、当天过滤、主题分桶、LLM 摘要与降级、邮件 / MQTT 投递、运行状态写回" },
        { path: "packages/api/src/lib/importance-agent.ts", what: "重要性评审 Agent：只输出 JSON 打分；模型不可用或漏评时按关键词、一手来源、内容类型确定性降级" },
        { path: "packages/api/src/lib/schedule.ts · queue/digest-consumer.ts", what: "按订阅者时区判定投递窗口，扫描整个 cron 间隔避免漏分钟；Queue 消费端串行跑流水线" },
        { path: "packages/api/src/lib/topic-buckets.ts · dedup.ts · digest-recency.ts", what: "关键词分桶与关注名单、URL + 标题去重、按本地日历日过滤" },
        { path: "packages/db/migrations/d1/*.sql · wrangler.toml", what: "digest_sources / runs / subscriptions 表；Workers、D1、Cron、Queues 绑定" },
      ],
      snippets: [
        { title: "模型打分失败时的确定性降级", lang: "ts", src: "digest-1.txt", file: "packages/api/src/lib/importance-agent.ts", lines: "44-94", note: "节选 fallbackScore 与 normalizeReviews 的合并逻辑，去掉了类型声明。" },
        { title: "按订阅者本地时间触发，不漏分钟", lang: "ts", src: "digest-2.txt", file: "packages/api/src/lib/schedule.ts", lines: "52-80" },
      ],
      metrics: [
        { value: "10 min", label: "Cron 间隔", note: "每次触发扫描整个间隔内的本地分钟，订阅者填 HH:mm 即可" },
        { value: "3", label: "摘要降级层级", note: "LLM 结构化摘要 → 主题桶标题降级 → 全部标题降级，任何一层失败都有输出" },
        { value: "6", label: "内容类型权重", note: "report / paper 25 · video 18 · post 16 · article 12 · news 8，一手来源再 +30" },
        { value: "0", label: "条目因模型漏评而丢失", note: "normalizeReviews 对未评审条目补确定性分，再统一排序" },
        { value: "2", label: "投递通道", note: "Resend 邮件 + MQTT；失败分别记入 digest_runs.error，不影响另一通道" },
      ],
      metricsNote: "以上为代码里的设计参数与行为，不是运营数据；订阅人数、打开率等没有公开，不写。",
    },
    detail: {
      focus: {
        tagline:
          "多源资讯抓取、主题分栏，并定时生成可直接消费的结构化日报。",
        problem:
          "面向需要高频跟踪多源信息的产品、运营和研究角色。痛点在于信息源碎、重复阅读成本高，还要按时区对齐“当天”要点。",
        ownership:
          "我负责订阅场景梳理、主题分栏策略、摘要结构定义、定时推送机制以及结果验收口径。",
        flowSummary:
          "多源抓取 → 去重分栏 → 结构化摘要 → 邮件与页面双端输出。",
        productJudgment:
          "我优先输出可消费的结构化日报，而不是一次性长文总结，先保证按时送达与可复用，再逐步增强深度分析能力。",
        promptDesign: {
          goal: "把多条资讯摘要压缩成按主题组织的结构化 JSON，便于下游直接渲染。",
          inputs: "多条资讯摘要、主题清单和订阅时区。",
          rules: "客观、去重、不编造；只输出 JSON；每个主题保留一句总述和若干要点。",
          output: "单一 JSON：主题 → {总述, 要点[]}。",
          safeguards: "跨时区越界与重复条目先过滤；字段缺失时降级为简版摘要并标记来源不完整。",
          excerpt:
            "你是专业新闻编辑。请基于多条资讯摘要，按指定主题输出结构化 JSON，每个主题包含一句总述和要点列表。",
        },
      },
      recruiting: {
        background:
          "我关注的是把“读很多来源”变成“稳定收到一份结构化结果”，而不是单纯做信息抓取。",
        usersScene: "适用于需要晨报、晚报、行业订阅和内部情报汇总的团队。",
        coreProblem: "多源信息碎片化，人工摘要成本高，缺少稳定送达。",
        researchScope: "以“每天按时得到可消费的主题摘要”为范围，梳理信息源、主题、时区与订阅输出；不在本轮解决深度研判和个性化推荐。",
        delivery: "交付多源抓取、去重分栏、结构化摘要和邮件/Web 双端输出；以定时任务试跑验证当天内容可按主题送达。",
        risks: "后续可以继续扩展更细的主题标签与人工反馈闭环。",
        results: [
          { label: "信息获取", value: "多源自动抓取" },
          { label: "结果形态", value: "结构化日报" },
          { label: "交付方式", value: "邮件 + Web" },
          { label: "驱动模式", value: "定时自动推送" },
        ],
      },
      summary:
        "多源资讯的自动化订阅平台：模型负责重要度打分与摘要，失败时退回确定性规则；Workers 定时任务按订阅者本地时间送达网页与邮件。",
      links: [
        {
          type: "live",
          href: "https://hamhome-digest-web.pages.dev/digest",
          label: "访问上线版本",
        },
        {
          type: "github",
          href: "https://github.com/karma-taylor/Daily_digest",
          label: "查看 GitHub",
        },
      ],
    },
  },
  {
    id: "money",
    index: "04",
    tier: "more",
    homeOrder: 5,
    size: "tall",
    status: "live",
    statusLabel: "已上线",
    title: "轻松配钞（Money Distribute）",
    titleLong: "轻松配钞：薪资分配策略工具（Money Distribute）",
    outcomes: [
      "单笔与批量输入复用同一拆分口径",
      "网页端与小程序端复用同一拆分口径",
      "Excel 批量导入导出结果可复核",
    ],
    cover: {
      src: "./assets/covers/money-1.webp",
      version: "20260625-live-capture",
      alt: "轻松配钞项目封面",
    },
    hoverValue:
      "把高频、易错的薪资拆分与配钞流程，做成双端可用的规则工具。",
    hoverCta: {
      href: "https://karma-taylor.github.io/money_classify/",
      label: "访问演示",
      aria: "访问轻松配钞演示",
    },
    tech: [
      { type: "lang", label: "JavaScript" },
      { type: "tool", label: "Excel 导入导出" },
      { type: "framework", label: "微信小程序" },
      { type: "ai", label: "Cursor" },
      { type: "ai", label: "Codex" },
      { type: "deploy", label: "GitHub Pages" },
    ],
    route: [
      { label: "前端", value: "原生 HTML / CSS / JavaScript" },
      { label: "终端", value: "微信原生小程序 WXML / WXSS / JS" },
      { label: "数据AI", value: "SheetJS / 贪心配钞算法 / Excel 批量导入导出" },
      { label: "部署", value: "GitHub Pages / 微信开发者工具" },
    ],
    flow: {
      ariaLabel: "轻松配钞业务流程",
      steps: [
        { idx: "01", label: "勾选面额" },
        { idx: "02", label: "贪心拆分" },
        { idx: "03", label: "余数校验" },
        { idx: "04", label: "批量导出", accent: true },
      ],
    },
    github: {
      href: "https://github.com/karma-taylor/money_classify",
      magnetic: true,
      magneticStrength: 0.25,
    },
    engineering: {
      repo: "https://github.com/karma-taylor/money_classify",
      architecture: {
        lanes: [
          { title: "入口", nodes: ["网页 · web/index.html（GitHub Pages）", "微信小程序 · miniapp/", "Python CLI · money_classify.py"] },
          { title: "共用规则", boundary: true, nodes: ["classify(amount, denominations) 贪心拆分", "parseSalary 金额解析 · 非法返回 NaN", "isHeaderRow / isEmptyRow 表格识别", "余数单独返回，由界面决定提示或阻断"] },
          { title: "批量与导出", nodes: ["SheetJS 读 xlsx / xls / csv（本地解析，不上传）", "rowsToBatchRows · 坏行记 Excel 行号", "buildWorkbook 固定列导出 · 配钞结果"] },
        ],
        caption: "三个入口共用同一份拆分与解析规则，规则改一处三端一致。名单只在设备本地解析，不经过任何服务器；坏行记录行号而不是整表失败，操作员能直接回去改。",
      },
      modules: [
        { path: "miniapp/utils/classify.js · web/index.html", what: "贪心拆分、金额解析、表头 / 空行识别；网页端内联同一套函数" },
        { path: "miniapp/utils/excel.js", what: "SheetJS 读写、批量行解析与坏行记录、固定列导出" },
        { path: "miniapp/pages/index · pages/batch", what: "单笔配钞与面额勾选；批量导入、重算、导出并用 wx.openDocument 打开" },
        { path: "web/money_classify.py", what: "同一拆分规则的 Python 命令行版本，用于快速核对" },
        { path: ".github/workflows/pages.yml · miniapp/docs/*.md", what: "GitHub Pages 自动部署；小程序的 setup / qa / release 三份检查清单" },
      ],
      snippets: [
        { title: "拆分与解析：余数和 NaN 都显式返回", lang: "js", src: "money-1.txt", file: "miniapp/utils/classify.js", lines: "1-37" },
        { title: "批量名单：坏行记行号，不整表失败", lang: "js", src: "money-2.txt", file: "miniapp/utils/excel.js", lines: "21-50" },
      ],
      metrics: [
        { value: "3", label: "入口共用一套规则", note: "网页 · 小程序 · Python CLI，拆分与解析逻辑一致" },
        { value: "5", label: "默认面额档", note: "50000 / 25000 / 10000 / 5000 / 1000，可勾选子集" },
        { value: "0", label: "名单上传", note: "xlsx 在浏览器或小程序本地用 SheetJS 解析，不经服务器" },
        { value: "7", label: "固定导出列", note: "姓名、薪水与 5 个面额张数，口径不随操作人变化" },
      ],
      metricsNote: "以上为代码里的设计参数；没有使用量统计，不写效率提升数字。",
    },
    detail: {
      focus: {
        tagline:
          "批量计算发薪配钞方案，自动校验余数与贪心拆分结果。",
        problem:
          "面向人力、财务与协同发薪场景。痛点是多档面额组合复杂、余数容易出错、批量名单处理成本高，还要兼容既有 Excel 习惯。",
        ownership:
          "我负责需求梳理、拆分规则定义、批量导入导出流程设计、异常校验策略，以及网页端与小程序端口径统一。",
        flowSummary:
          "勾选可用面额 → 按从大到小贪心拆分 → 校验余数与异常金额 → 一键导出固定列顺序。",
        productJudgment:
          "我优先保证“算得对、导得出、能批量复核”，而不是堆叠复杂交互，确保下游流程稳定接住输出结果。",
        promptDesign: {
          goal: "在给定可选面额下，为每笔金额拆解张数并返回余数，同时支持批量输入输出。",
          inputs: "单笔金额、可选面额，或 A 列姓名 / B 列薪资的批量表。",
          rules: "金额必须非负；必须至少勾选一种面额；导出列顺序固定。",
          output: "每笔金额的面额张数、余数与批量导出表。",
          safeguards: "未选面额与异常金额直接提示；解析失败行单独标记，不阻塞整体结果。",
          excerpt:
            "你是现金配钞助手。请按从大到小优先的策略，为每笔薪资计算各面额张数和余数，并输出固定列顺序结果。",
        },
      },
      recruiting: {
        background:
          "我在意的不是算法名词本身，而是把反复发生的规则判断变成稳定可交付的小产品。",
        usersScene: "适用于发薪、现金分发、批量换钞与柜台场景。",
        coreProblem: "人工拆分慢、余数易错、批量名单校对成本高。",
        researchScope: "围绕单笔与 Excel 批量发薪的输入、面额选择、余数和固定导出列定义口径；不处理现金库存或跨机构调拨。",
        delivery: "交付 Web 与微信小程序两端的统一拆分规则、Excel 导入导出和异常提示；用单笔与批量结果复核固定列输出。",
        risks: "后续可以继续补充更多票面和更细的异常处理策略。",
        results: [
          { label: "规则执行", value: "贪心拆分 + 余数校验" },
          { label: "输入方式", value: "单笔 + Excel 批量" },
          { label: "输出形式", value: "固定列导出" },
          { label: "交付终端", value: "Web + 小程序" },
        ],
      },
      summary:
        "一款面向高规则密度场景的薪资分配策略工具：拆分规则写成一份共享模块，网页端与小程序复用同一口径，单笔与 Excel 批量结果都可复核。",
      links: [
        {
          type: "live",
          href: "https://karma-taylor.github.io/money_classify/",
          label: "访问上线版本",
        },
        {
          type: "github",
          href: "https://github.com/karma-taylor/money_classify.git",
          label: "查看 GitHub",
        },
      ],
    },
  },
  {
    id: "fx",
    index: "05",
    tier: "more",
    homeOrder: 6,
    size: "featured",
    status: "live",
    statusLabel: "已上线",
    title: "汇率 / 天气工具调用 Agent（Weather FX Agent）",
    titleLong: "汇率 / 天气工具调用 Agent（Weather FX Agent）",
    outcomes: [
      "CLI Agent：OpenAI function calling 循环，两个工具按需调用，模型可换（OpenAI / DeepSeek / Ollama）",
      "Web 换算器：FastAPI + PWA，多银行参考、固定汇率方向取倒数、弱网缓存降级",
      "工具失败回传给模型解释，而不是让会话崩溃",
    ],
    cover: {
      src: "./assets/covers/fx-1.webp",
      version: "20260625-live-capture",
      alt: "Weather FX Agent 的汇率换算 Web 端界面",
    },
    hoverValue:
      "一个最小但完整的工具调用 Agent：模型决定何时查天气、何时查汇率，结果可复核；Web 端单独承担换算与弱网可用。",
    hoverCta: {
      href: "https://karmacat-weather-fx-agent.hf.space",
      label: "访问 Web 端",
      aria: "访问汇率换算 Web 端演示",
    },
    tech: [
      { type: "lang", label: "Python" },
      { type: "ai", label: "OpenAI function calling" },
      { type: "ai", label: "Ollama 本地模型" },
      { type: "framework", label: "FastAPI" },
      { type: "tool", label: "PWA / Service Worker" },
      { type: "tool", label: "汇率 API" },
      { type: "tool", label: "Hugging Face Spaces" },
    ],
    route: [
      { label: "Agent", value: "agent.py · chat.completions + tools · tool_choice auto" },
      { label: "工具", value: "get_weather / get_exchange_rate · JSON Schema 参数" },
      { label: "Web", value: "webapp.py · /api/convert · 银行系数 · PWA 离线" },
      { label: "部署", value: "Docker · Hugging Face Spaces" },
    ],
    flow: {
      ariaLabel: "工具调用 Agent 业务流程",
      steps: [
        { idx: "01", label: "用户自然语言" },
        { idx: "02", label: "模型选工具" },
        { idx: "03", label: "执行并回填" },
        { idx: "04", label: "生成可复核回答", accent: true },
      ],
    },
    github: {
      href: "https://github.com/karma-taylor/weather-fx-agent",
      magnetic: true,
      magneticStrength: 0.25,
    },
    engineering: {
      repo: "https://github.com/karma-taylor/weather-fx-agent",
      architecture: {
        lanes: [
          { title: "CLI Agent · agent.py", boundary: true, nodes: ["读取 .env：API Key / BASE_URL / MODEL", "chat.completions(tools=TOOLS, tool_choice=auto)", "tool_calls → 本地执行 → role: tool 回填", "无 tool_calls 时输出最终回答", "401 / 429 / 404 / 断网分别给可操作提示"] },
          { title: "工具", nodes: ["get_weather(city) · 公开天气 API", "get_exchange_rate(base, target, amount)", "返回结构化 JSON，失败也带 ok:false"] },
          { title: "Web 换算器 · webapp.py", nodes: ["FastAPI /api/convert · 银行系数表", "固定汇率：方向互换自动取倒数", "PWA + Service Worker 离线可用", "访问统计与每日 Excel 导出", "Docker → Hugging Face Spaces"] },
        ],
        caption: "两层各自独立：Agent 层只负责「什么时候调哪个工具、怎么把结果说清楚」，模型可在 OpenAI、DeepSeek 与本机 Ollama 之间切换；Web 层不走模型，保证弱网和离线时换算仍可用。",
      },
      modules: [
        { path: "agent.py", what: "function calling 主循环、两个工具的 JSON Schema 定义、Ollama 模型存在性检查、针对 401 / 429 / 404 的诊断提示" },
        { path: "webapp.py", what: "FastAPI 换算接口、银行汇率系数、历史曲线接口、访问统计与定时 Excel 导出" },
        { path: "templates/index.html · static/sw.js", what: "换算 UI、固定汇率快照与人民币多档预设（localStorage）、Service Worker 离线缓存" },
        { path: "Dockerfile · render.yaml", what: "容器化与 Hugging Face Spaces / Render 部署配置" },
      ],
      snippets: [
        { title: "工具调用循环", lang: "py", src: "fx-1.txt", file: "agent.py", lines: "312-369", note: "去掉了错误分支的提示文案，结构未改。" },
        { title: "工具定义：参数即契约", lang: "py", src: "fx-2.txt", file: "agent.py", lines: "94-123" },
      ],
      metrics: [
        { value: "2", label: "可调用工具", note: "天气与汇率，参数用 JSON Schema 约束，required 字段缺失由模型补问" },
        { value: "3", label: "可切换模型来源", note: "OpenAI 官方 · OpenAI-compatible（如 DeepSeek）· 本机 Ollama，改 .env 即可" },
        { value: "4", label: "失败类型分别处理", note: "鉴权失败、额度不足、模型不存在、网络异常，各给一条能照着做的提示" },
        { value: "离线", label: "Web 端可用性", note: "PWA 缓存页面与最近一次实时汇率；固定汇率完全本地计算" },
      ],
      metricsNote: "这个项目没有评测集，不写准确率或耗时数字。它的价值是一个能读完的最小工具调用 Agent 实现，以及 Web 端对结果可复核与弱网可用的处理。",
    },
    detail: {
      heroTeaser: "最小但完整的工具调用 Agent：模型决定调什么工具，工具结果回填后再回答；Web 端独立提供弱网可用的换算。",
      focus: {
        tagline:
          "模型决定何时查天气、何时查汇率；换算结果附来源与口径，弱网也能出数。",
        problem:
          "面向跨境结算、差旅报销和柜台咨询场景。痛点在于多来源汇率不一致、手算容易出错、弱网环境下仍需快速出数；同时想验证一个最小 function calling 循环要处理哪些边角。",
        ownership:
          "我负责 Agent 的工具契约与调用循环、模型来源切换与失败诊断，以及 Web 端的汇率口径、换算纠偏规则、缓存与弱网策略。",
        flowSummary:
          "用户自然语言 → 模型判断是否需要工具 → 执行 get_weather / get_exchange_rate → 结果以 role: tool 回填 → 模型生成带来源的回答；Web 端则是 输入币种金额 → 选择参考汇率 → 方向互换取倒数 → 输出结果与口径说明。",
        productJudgment:
          "工具失败不中断会话，而是把 ok:false 回传给模型解释；Web 端不做“黑盒换算结果”，明确展示所用来源和汇率口径。",
        promptDesign: {
          goal: "让模型在需要事实数据时调用工具，并基于工具返回值回答，而不是凭记忆给汇率。",
          inputs: "用户自然语言；工具返回的结构化 JSON（含 ok、来源、时间戳）。",
          rules: "tool_choice 为 auto；一次回复中可多次调用；工具报错时解释原因并建议下一步。",
          output: "带来源与时间的换算或天气结论；Web 端输出结果数值、rate_used 文案与来源说明。",
          safeguards: "非法币种、负数金额或缺失汇率时拒绝计算；未知工具名返回错误而不是猜测执行。",
          excerpt:
            "你是汇率与天气助手。需要实时数据时调用工具；回答时说明数据来源与更新时间。",
        },
      },
      recruiting: {
        background:
          "这个项目是一次“最小工具调用 Agent + 结果可信度设计”的练习，而不是单纯做一个换算器。",
        usersScene: "适用于报销、差旅、柜台咨询和跨境结算场景；Agent 层适合在终端里快速问汇率与天气。",
        coreProblem: "汇率来源不一致、人工换算易错、弱网场景仍需出数；Agent 层要处理模型切换、工具失败与配置错误。",
        researchScope: "围绕工具契约、调用循环、模型来源切换、币种方向、汇率来源与弱网回退定义口径；不覆盖交易执行、实时行情承诺或合规报价。",
        delivery: "交付 CLI Agent（两个工具、模型可换、失败诊断）与 Web 换算器（多银行参考、固定汇率、PWA 离线、访问统计导出）。",
        risks: "Agent 层没有评测集与多轮状态管理；后续可加工具调用日志、历史汇率与银行对比视图。",
        results: [
          { label: "工具", value: "2 个 · JSON Schema" },
          { label: "模型来源", value: "OpenAI / DeepSeek / Ollama" },
          { label: "失败处理", value: "回传模型解释" },
          { label: "Web 端", value: "PWA 离线 · 缓存降级" },
        ],
      },
    summary:
        "一个最小但完整的 function calling Agent（天气 + 汇率两个工具，模型可换），加一个独立的 FastAPI / PWA 汇率换算 Web 端。重点是工具契约、失败处理与结果可复核。",
      links: [
        {
          type: "live",
          href: "https://karmacat-weather-fx-agent.hf.space",
          label: "访问上线版本",
        },
        {
          type: "github",
          href: "https://github.com/karma-taylor/weather-fx-agent",
          label: "查看 GitHub",
        },
      ],
    },
  },
  {
    id: "report",
    index: "06",
    tier: "core",
    homeOrder: 1,
    size: "small",
    status: "wip",
    statusLabel: "代码案例",
    title: "日报自动化生成引擎（Business Daily Report Engine）",
    titleLong: "日报自动化生成引擎（Business Daily Report Engine）",
    outcomes: [
      "单次日报生成从约 4 小时压缩至 6 分钟",
      "多维数据自动清洗并按模板秒级生成日报",
      "异常清单随结果一起输出，便于复核",
    ],
    cover: {
      src: "./assets/covers/report-1.webp",
      version: "20260512-darkrep",
      alt: "日报自动化生成引擎项目封面",
    },
    hoverValue:
      "用 Python 脚本替代日结中的手工搬数与排版，把多表清洗、模板渲染和异常勾核做成稳定链路。",
    hoverCta: {
      href: "https://github.com/karma-taylor/Daily_report",
      label: "查看代码",
      aria: "查看日报自动化生成引擎代码仓库",
    },
    tech: [
      { type: "lang", label: "Python" },
      { type: "framework", label: "pandas" },
      { type: "framework", label: "openpyxl" },
      { type: "ai", label: "Cursor" },
      { type: "ai", label: "Codex" },
      { type: "framework", label: "Streamlit" },
    ],
    route: [
      { label: "运行时", value: "Python / Streamlit" },
      { label: "服务", value: "本地脚本流程" },
      { label: "数据AI", value: "pandas / openpyxl / 模板渲染 / 异常勾核" },
      { label: "部署", value: "本地运行 / GitHub 代码案例" },
    ],
    flow: {
      ariaLabel: "日报自动化生成引擎业务流程",
      steps: [
        { idx: "01", label: "数据采集" },
        { idx: "02", label: "业务清洗" },
        { idx: "03", label: "模板渲染" },
        { idx: "04", label: "异常勾核", accent: true },
      ],
    },
    github: {
      href: "https://github.com/karma-taylor/Daily_report",
      magnetic: true,
      magneticStrength: 0.25,
    },
    engineering: {
      repo: "https://github.com/karma-taylor/Daily_report",
      architecture: {
        lanes: [
          { title: "输入", nodes: ["当日输入表 A（按 mm.dd 文件夹自动定位）", "前一日的 B / C / D 三份报表作为模板", "合同价格表 → 工种映射", "location.xlsx → 地点关键词替换", "translation_memory.csv → 人工维护词库"] },
          { title: "引擎 · daily_report_mvp.py", boundary: true, nodes: ["pandas 读表 · 列名归一 · 工单号规范", "模板固定区同步（样式 / 合并单元格 / 边框）", "动态区按模板行样式填充", "工种与作业描述规则翻译 · 最长匹配", "翻不出来 → exceptions 列表 · [UNMAPPED]"] },
          { title: "输出", nodes: ["B / C / D 三份当日报表（openpyxl）", "Exceptions_YYYYMMDD.xlsx 异常清单", "Streamlit 界面：校验输入 → 一键运行 → 日志"] },
        ],
        caption: "引擎不做 OCR、不调模型：所有翻译和映射都来自合同表、地点表和人工维护的词库，最长匹配优先；匹配不到的原样保留并进异常清单。这正是 PDF 账单 PoC 叫停后定下的范围——只做模板化、可回放的部分。",
      },
      modules: [
        { path: "daily_report_mvp.py", what: "主流程：源文件定位、读表清洗、模板固定区同步、动态区填充、样式修复、异常收集（约 1,300 行）" },
        { path: "job_translation.py", what: "JobSummaryTranslator：CSV 多列词库 + 默认规则，最长匹配优先的规则翻译，词库只由人工维护" },
        { path: "report_engine.py", what: "统一入口 run_daily_report(base_dir, template_day)：按日期推导输入 / 模板 / 输出路径，返回 ReportResult" },
        { path: "streamlit_app.py", what: "本地界面：选模板日、校验目录、全量或仅日报模式、运行日志与输出路径" },
      ],
      snippets: [
        { title: "规则翻译：最长匹配，匹配不到不猜", lang: "py", src: "report-1.txt", file: "job_translation.py", lines: "84-130", note: "压缩了几处单行分支，逻辑未改。" },
        { title: "工种映射与异常清单", lang: "py", src: "report-2.txt", file: "daily_report_mvp.py", lines: "1231-1266" },
      ],
      metrics: [
        { value: "4h → 6min", label: "单次日报耗时", note: "用历史模板回放得到，不是演示环境" },
        { value: "4", label: "输入文件", note: "当日输入表 + 前一日三份模板，按日期自动定位" },
        { value: "3 + 1", label: "输出文件", note: "三份当日报表 + 一份异常清单，异常不混进报表" },
        { value: "0", label: "模型 / OCR 调用", note: "全部规则化：合同表、地点表、人工词库" },
        { value: "4 列", label: "词库容量结构", note: "translation_memory.csv 支持 4 组中英对照列，人工维护" },
      ],
      metricsNote: "4h → 6min 来自历史模板回放；其余为代码里的结构参数，不是运营统计。",
    },
    detail: {
      focus: {
        tagline:
          "日报数据自动汇总、对齐模板，并秒级输出异常清单。",
        problem:
          "面向结算与运营日报场景。痛点在于多表合并、规则复杂、模板格式不能丢，人肉处理既慢又容易返工。",
        ownership:
          "我负责规则抽象、模板字段映射、异常校验定义、自动化流程编排以及结果验收标准制定。",
        flowSummary:
          "采集 A 表与历史模板 → pandas 清洗合并与规则校验 → 渲染 B/C/D 表 → 输出异常清单供人工勾核。",
        productJudgment:
          "我先保证模板一致性和结果可追溯，再追求极致速度，把‘可复核’作为自动化交付的第一优先级。",
        promptDesign: {
          goal: "按业务规则从 A 表生成当日 B/C/D 表，并保留既有模板格式。",
          inputs: "当日 A 表数据、历史模板以及固定业务口径。",
          rules: "固定区域复制、材料顺序、合并规则和单价匹配都必须严格执行。",
          output: "保留模板样式的 Excel 与异常清单。",
          safeguards: "字段缺失、规则冲突或格式不匹配时中断生成并输出原因。",
          excerpt:
            "你是企业业务日报自动化专家。请根据 A 表和既有模板，输出 B/C/D 表及异常清单，并保证样式和口径一致。",
        },
      },
      recruiting: {
        background:
          "这个案例体现的是我如何把重复搬数与排版，改造成可复核的自动化交付链路。",
        usersScene: "适用于财务、结算、运营日报与材料记录场景。",
        coreProblem: "多表合并复杂、格式要求高、人工处理耗时且易返工。",
        researchScope: "从当日 A 表、既有 B/C/D 模板和固定业务口径中梳理字段映射与异常条件；不在本轮建设通用配置平台。",
        delivery: "交付 Python 清洗、模板渲染、日报/台账和异常清单输出；以历史模板回放校验格式、材料顺序和异常留痕。",
        risks: "若后续业务规则继续膨胀，需要再拆更清晰的配置层。",
        results: [
          { label: "日报耗时", value: "4h → 6min" },
          { label: "处理方式", value: "自动清洗渲染" },
          { label: "输出结果", value: "日报 + 台账 + 异常清单" },
          { label: "验证方式", value: "保留模板格式" },
        ],
      },
      retrospective: {
        sections: [
          {
            label: "业务痛点溯源",
            summary: [{ text: "日结压力不在于生成一张表，而在于多表、模板和异常条件必须同时满足提交口径。", strong: true }],
            points: [
              [{ text: "结算／运营人员在日结节点前，需要合并当日 A 表、既有 B/C/D 模板及固定业务口径。" }],
              [{ text: "人工搬数后还要逐项核对格式、材料顺序与异常项，问题往往在提交前后反复暴露。" }],
              [{ text: "一旦模板口径不一致或字段遗漏，日报会退回并压缩后续结算时间。" }],
            ],
          },
          {
            label: "需求拆解与产品方案",
            summary: [{ text: "将“做日报”拆解为输入口径、映射规则、模板输出与复核四个可验收环节。", strong: true }],
            points: [
              [{ text: "先做" }, { text: "需求澄清", strong: true }, { text: "：锁定当日表、历史模板、固定列和不可变的业务口径。" }],
              [{ text: "再定义" }, { text: "字段映射", strong: true }, { text: "与清洗规则，把源数据转换为模板可消费的结构。" }],
              [{ text: "将模板渲染、日报／台账输出和异常清单组合为一次交付，避免只完成数据加工却遗漏提交物。" }],
            ],
          },
          {
            label: "风险应对与落地交付",
            summary: [{ text: "以模板一致性和异常可追溯作为自动化交付的第一道门槛。", strong: true }],
            points: [
              [{ text: "字段缺失、规则冲突或格式不匹配时，输出明确异常而非生成看似完整但不可提交的日报。" }],
              [{ text: "通过" }, { text: "异常留痕", strong: true }, { text: "保留需要人工复核的项目，使业务判断仍留在可控环节。" }],
              [{ text: "使用" }, { text: "模板回放", strong: true }, { text: "验证材料顺序、格式与历史口径，降低模板变动带来的交付风险。" }],
            ],
          },
          {
            label: "业务价值与验收闭环",
            summary: [{ text: "已确认的模板回放显示：单次日报生成由约 4h 缩短至 6min。", strong: true }],
            points: [
              [{ text: "以" }, { text: "验收指标", strong: true }, { text: "复核输出格式、材料顺序、异常清单和模板口径是否保留。" }],
              [{ text: "历史模板回放证明自动化输出可进入既有提交流程，而非仅生成演示样例。" }],
              [{ text: "边界明确：当前以固定业务口径交付；规则持续膨胀时，再拆出可配置层。" }],
            ],
          },
        ],
      },
      summary:
        "面向企业业务结算场景的日报自动化引擎：用 Python 替代人工搬数与排版，将多维业务数据清洗、渲染和勾核串成可复核的自动化链路。",
      links: [
        {
          type: "github",
          href: "https://github.com/karma-taylor/Daily_report",
          label: "查看 GitHub",
        },
      ],
    },
  },
];

export const DELIVERY_SUMMARY = [
  { label: "业务场景", value: "海外 B 端项目交付与跨国结算" },
  { label: "负责范围", value: "需求、规则、交付与验收路径" },
  { label: "交付方法", value: "规则建模、全栈原型、自动化验证" },
  { label: "验证方式", value: "脱敏试跑、回放与边界复盘" },
];

export const PROJECT_MANAGEMENT_META = {
  "enterprise-rag": {
    scenario: "公司内部查报销、合同与制度（公开合成数据）",
    role: "权限过滤、混合检索、引用校验与离线评测",
    status: "公开合成数据 Demo",
    verification: "40 题私有评测（Hit@5 97.5%）、访客与财务角色实测、X-Ray 排查与 95% 门禁",
    userStory: {
      actor: "公司不同部门员工（合成演示角色）",
      situation: "要查报销标准、合同审批或风险制度，但不同岗位能看的文件范围不一样。",
      need: "拿到答案的同时能核对是哪一条制度说的，查不到时系统直接说明白，不瞎编。",
      risk: "如果没权限看的文件混进了检索结果，模型会直接把敏感条款答出来。",
      resolution: "查资料前先按角色滤权限，再做混合检索和引用核对；没依据就直接拒答。",
      evidence: "访客拒答、财务角色命中原文、X-Ray 排序排查、40 题自动回归门禁。",
    },
    evidence: { title: "企业制度 RAG 的权限与检索流程", steps: ["识别角色", "先滤权限", "混合检索", "附编号作答／拒答"] },
  },
  calendar: {
    scenario: "多班组项目排期、智能找人与负荷巡检（脱敏）",
    role: "排班规则、MCP / Skill 接口、云端同步与前后端交付",
    status: "公开演示 + MCP 联调",
    verification: "8 组 CI 契约与 Postgres 并发测试 + 脱敏试排与 MCP 联调",
    userStory: {
      actor: "项目协调员（脱敏角色）",
      situation: "要在月历里看全局并导出月报，也常在聊天窗口里查空档、找替班和调排期。",
      need: "改排班前看清人员会不会撞期、负荷重不重，多人同时编辑也不能互相盖掉。",
      risk: "AI 或多人并发直接写库，撞期、越权和版本覆盖会直接导致现场调度出错。",
      resolution: "网页、Skill 和 WorkBuddy MCP 共用一套服务端校验与 Postgres 事务锁，先预览撞期、人点确认再落库，前端自动同步新版本。",
      evidence: "8 组 CI 自动测试（含 MCP 契约与 Postgres 并发压测）及脱敏演示站实测。",
    },
    evidence: { title: "排班系统的防撞期与确认流程", steps: ["读取与找人", "预览撞期", "人工确认", "事务原子落库"] },
  },
  digest: {
    scenario: "多源行业资讯订阅与交付",
    role: "流程定义、信息结构与验证",
    status: "已上线",
    verification: "订阅链路试跑",
    userStory: {
      actor: "产品／运营负责人（脱敏角色）",
      situation: "每天工作开始前，需要获取按主题和时区整理的行业摘要。",
      need: "在一个入口完成重点信息判断，而非在多个来源间反复切换。",
      risk: "重复阅读与手工汇总会挤占当天的判断和协同时间。",
      resolution: "将抓取、去重、分栏摘要与定时送达收束为订阅链路。",
      evidence: "订阅试跑：抓取、去重、分栏摘要、定时送达与订阅链路。",
    },
  },
  money: {
    scenario: "薪资配钞与批量核对",
    role: "规则抽象、双端交付与验收",
    status: "已上线",
    verification: "单笔与批量模板回放",
    userStory: {
      actor: "发薪协助人员／柜台操作人员（脱敏角色）",
      situation: "批量发薪前，需要按固定票面拆分金额并核对名单。",
      need: "确认每笔拆分无余数、批量结果口径一致，并可直接导出。",
      risk: "分发时容易出现余数、漏项或不同操作人员口径不一致。",
      resolution: "让单笔和批量输入共用拆分规则，并在导出前提示异常。",
      evidence: "规则用例：单笔与批量输入、余数校验、固定列导出、异常提示。",
    },
  },
  fx: {
    scenario: "终端内查汇率 / 天气，以及跨币种换算与报价辅助",
    role: "工具契约、调用循环、换算口径与弱网策略",
    status: "已上线",
    verification: "工具调用回放与多源交叉比对",
    userStory: {
      actor: "跨境结算／报价协助人员（脱敏角色）",
      situation: "提交报价或报销前，需要确认汇率换算方向、来源和结果。",
      need: "得到可追溯的换算结果；弱网时也能明确知道系统采用了何种降级结果。",
      risk: "不透明数字或换算方向错误会把核对压力留到提交之后。",
      resolution: "提供来源说明、防呆纠偏、多源比对与缓存降级提示。",
      evidence: "多源交叉比对：来源说明、换算方向校验与弱网缓存降级。",
    },
  },
  report: {
    scenario: "业务日结与模板化日报",
    role: "自动化流程、异常清单与回放",
    status: "代码案例",
    verification: "历史模板回放",
    userStory: {
      actor: "结算／运营人员（脱敏角色）",
      situation: "日结节点前，需要把当日表、既有模板和异常条件合并为可提交日报。",
      need: "减少人工搬数、格式核对和反复返工，并保留异常项供复核。",
      risk: "字段遗漏或模板口径不一致会导致日报退回，压缩后续结算时间。",
      resolution: "通过字段映射与清洗、模板渲染和异常清单完成可回放交付。",
      evidence: "模板回放：输入表、字段映射与清洗、模板渲染、异常清单与历史模板回放。",
    },
  },
};

export const PROFILE = {
  name: "郭伟南",
  alternateName: "Guo Weinan",
  role: "解决方案工程师 / Agent 开发工程师 · 企业流程提效与 AI 工具落地",
  jobTitle: "解决方案工程师 / Agent 开发工程师",
  siteUrl: "https://www.vinanverse.com/",
  pageUrl: "https://www.vinanverse.com/",
  sameAs: ["https://github.com/karma-taylor"],
  description:
    "郭伟南的作品集（解决方案工程师 / Agent 开发工程师），聚焦将海外 B 端项目交付中的规则、合规与协同经验，转化为可验证的流程提效工具与 Agent。",
  experience: [
    {
      period: "2025.07 — 至今",
      title: "海外 B 端项目交付",
      context: "Halfaya 11kV 项目 · 综合解决方案实施经理",
      detail: "推进复杂节点交付、跨文化协同与合规验收；同时梳理跨国结算中的计价、审批与审计口径。",
      proof: "将一线交付的范围、规则和验收方法迁移到系统与 Agent 设计。",
    },
    {
      period: "PoC 复盘",
      title: "跨国结算 PDF 账单自动化探索",
      context: "解析规则与财务验收门槛验证",
      detail: "完成账单解析与规则处理的概念验证，但未进入正式流程。",
      proof: "OCR 准确率未达到财务级要求，且供应商模板频繁变化导致维护 ROI 不成立，因此停止投入并保留复盘结论。",
    },
  ],
};
