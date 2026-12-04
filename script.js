import { CASES } from "./data/case-manifest.js?v=20261204-cal-mcp";
import { setupNav } from "./nav.js?v=20261201-perf1";
import { setupHeroAmbient } from "./hero-ambient.js?v=20261204-interactive";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const esc = (value = "") =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

function splitTitle(title = "") {
  const match = String(title).match(/^(.*?)[（(]([^（）()]+)[）)]\s*$/);
  return match ? { zh: match[1].trim(), en: match[2].trim() } : { zh: title, en: "" };
}

function titleMarkup(title) {
  const { zh, en } = splitTitle(title);
  return `${esc(zh)}${en ? `<em class="serif">${esc(en)}</em>` : ""}`;
}

function externalLink(project, className) {
  const external = project.live || project.github;
  if (!external) return "";
  const label = project.live ? "访问产品" : "查看 GitHub";
  const track = project.live ? "live_open" : "github_open";
  return `<a class="${className}" href="${esc(external.href)}" target="_blank" rel="noopener noreferrer" data-track="${track}" data-track-label="${esc(project.slug)}">${label} <span aria-hidden="true">↗</span></a>`;
}

function corePanel(project, position) {
  const href = `./cases/${project.slug}/`;
  const results = (project.results || [])
    .filter((item) => !(project.verification && item.label === "验证方式"))
    .slice(0, 3)
    .map((item) => `<li><small>${esc(item.label)}</small><strong>${esc(item.value)}</strong></li>`)
    .join("");
  const meta = [
    ["角色", project.role],
    ["场景", project.scenario],
    ["验证", project.verification],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `<div><dt class="eyebrow">${label}</dt><dd>${esc(value)}</dd></div>`)
    .join("");
  return `<article class="case-panel reveal" data-project="${esc(project.id)}">
    <div class="case-panel__copy">
      <p class="eyebrow"><b>${esc(project.index)}</b> &amp; ${esc(project.statusLabel)}</p>
      <h3><a href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}-title">${titleMarkup(project.title)}</a></h3>
      <p class="case-panel__tagline">${esc(project.tagline)}</p>
      ${meta ? `<dl class="case-panel__meta">${meta}</dl>` : ""}
      ${results ? `<ul class="case-panel__results" aria-label="关键结果">${results}</ul>` : ""}
      <div class="case-panel__actions">
        <a class="tlink" href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}">阅读案例 <span aria-hidden="true">→</span></a>
        ${externalLink(project, "tlink tlink--quiet")}
      </div>
    </div>
    <a class="case-panel__media" href="${href}" tabindex="-1" aria-hidden="true" data-track="case_open" data-track-label="${esc(project.slug)}-cover"><img src="${esc(project.cover)}" alt="" loading="${position ? "lazy" : "eager"}" decoding="async" /></a>
  </article>`;
}

function moreRow(project) {
  const href = `./cases/${project.slug}/`;
  return `<li class="more-row reveal" data-project="${esc(project.id)}">
    <span class="eyebrow">${esc(project.index)}</span>
    <a class="more-row__title" href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}-title">${titleMarkup(project.title)}</a>
    <span class="more-row__tagline">${esc(project.tagline)}</span>
    <span class="eyebrow">${esc(project.statusLabel)}</span>
    <span class="more-row__links">
      <a class="tlink" href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}">案例 <span aria-hidden="true">→</span></a>
      ${externalLink(project, "tlink tlink--quiet")}
    </span>
  </li>`;
}

function galleryCard(project) {
  const href = `./cases/${project.slug}/`;
  const results = (project.results || [])
    .filter((item) => !(project.verification && item.label === "验证方式"))
    .slice(0, 2)
    .map((item) => `<li><small>${esc(item.label)}</small><strong>${esc(item.value)}</strong></li>`)
    .join("");
  return `<article class="gallery-card" data-project="${esc(project.id)}">
    <a class="gallery-card__media" href="${href}" data-gallery-cursor data-track="case_open" data-track-label="${esc(project.slug)}-gallery-cover">
      <img src="${esc(project.cover)}" alt="${esc(project.coverAlt || project.title)}" loading="lazy" decoding="async" />
    </a>
    <div class="gallery-card__body">
      <div class="gallery-card__head">
        <span class="eyebrow"><b>${esc(project.index)}</b> / ${String(CASES.length).padStart(2, "0")}</span>
        <span class="eyebrow">${esc(project.statusLabel)}</span>
      </div>
      <h3 class="gallery-card__title"><a href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}-gallery-title">${titleMarkup(project.title)}</a></h3>
      <p class="gallery-card__tagline">${esc(project.tagline)}</p>
      ${results ? `<ul class="gallery-card__results" aria-label="关键结果">${results}</ul>` : ""}
      <div class="gallery-card__actions">
        <a class="tlink" href="${href}" data-track="case_open" data-track-label="${esc(project.slug)}-gallery">阅读案例 <span aria-hidden="true">→</span></a>
        ${externalLink(project, "tlink tlink--quiet")}
      </div>
    </div>
  </article>`;
}

function setupWorkGallery() {
  const listView = document.getElementById("workListView");
  const galleryView = document.getElementById("workGalleryView");
  const listBtn = document.getElementById("workListBtn");
  const galleryBtn = document.getElementById("workGalleryBtn");
  const track = document.getElementById("galleryTrack");
  const progressBar = document.getElementById("galleryProgressBar");
  const counterEl = document.getElementById("galleryCounter");
  const prevBtn = document.getElementById("galleryPrev");
  const nextBtn = document.getElementById("galleryNext");
  const cursor = document.getElementById("galleryCursor");
  if (!listView || !galleryView || !track) return;

  track.innerHTML = CASES.map(galleryCard).join("");

  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  let dragged = false;

  const updateProgress = () => {
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
    if (progressBar) progressBar.style.transform = `translateX(${ratio * 316}%)`;
    if (counterEl && CASES.length) {
      const idx = Math.min(CASES.length, Math.max(1, Math.round(ratio * (CASES.length - 1)) + 1));
      counterEl.textContent = `${String(idx).padStart(2, "0")} / ${String(CASES.length).padStart(2, "0")}`;
    }
  };

  track.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a, button")) return;
    isDown = true;
    dragged = false;
    startX = event.pageX;
    startScroll = track.scrollLeft;
    track.classList.add("is-dragging");
    track.setPointerCapture?.(event.pointerId);
  });

  track.addEventListener("pointermove", (event) => {
    if (!isDown) return;
    const dx = event.pageX - startX;
    if (Math.abs(dx) > 6) dragged = true;
    track.scrollLeft = startScroll - dx * 1.25;
  });

  const endDrag = () => {
    isDown = false;
    track.classList.remove("is-dragging");
  };
  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);
  track.addEventListener(
    "click",
    (event) => {
      if (dragged) {
        event.preventDefault();
        dragged = false;
      }
    },
    true
  );

  track.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        const atStart = track.scrollLeft <= 0 && event.deltaY < 0;
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2 && event.deltaY > 0;
        if (!atStart && !atEnd) {
          event.preventDefault();
          track.scrollLeft += event.deltaY * 1.15;
        }
      }
    },
    { passive: false }
  );

  const scrollByCard = (dir) => {
    const first = track.querySelector(".gallery-card");
    const step = first ? first.getBoundingClientRect().width + 22 : 420;
    track.scrollBy({ left: dir * step, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.stopPropagation();
      scrollByCard(1);
    } else if (event.key === "ArrowLeft") {
      event.stopPropagation();
      scrollByCard(-1);
    }
  });

  prevBtn?.addEventListener("click", () => scrollByCard(-1));
  nextBtn?.addEventListener("click", () => scrollByCard(1));
  track.addEventListener("scroll", updateProgress, { passive: true });

  const cards = [...track.querySelectorAll(".gallery-card")];
  const focusCard = (card) => {
    track.classList.add("has-focus");
    cards.forEach((item) => item.classList.toggle("is-focused", item === card));
    const accent = getComputedStyle(card).getPropertyValue("--case-accent").trim();
    if (accent) {
      if (cursor) cursor.style.background = accent;
      if (progressBar) progressBar.style.background = accent;
      if (counterEl) counterEl.style.color = accent;
    }
  };
  const clearFocus = () => {
    track.classList.remove("has-focus");
    cards.forEach((item) => item.classList.remove("is-focused"));
    if (cursor) cursor.style.removeProperty("background");
    if (progressBar) progressBar.style.removeProperty("background");
    if (counterEl) counterEl.style.removeProperty("color");
  };
  cards.forEach((card) => {
    card.addEventListener("pointerenter", () => focusCard(card));
    card.addEventListener("focusin", () => focusCard(card));
  });
  track.addEventListener("pointerleave", clearFocus);
  track.addEventListener("focusout", (event) => {
    if (!track.contains(event.relatedTarget)) clearFocus();
  });

  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (cursor && hasFinePointer && !prefersReducedMotion) {
    track.querySelectorAll("[data-gallery-cursor]").forEach((media) => {
      media.addEventListener("pointerenter", (event) => {
        cursor.classList.add("is-active");
        cursor.style.transform = `translate3d(${event.clientX - 44}px, ${event.clientY - 44}px, 0) scale(1)`;
      });
      media.addEventListener("pointermove", (event) => {
        cursor.style.transform = `translate3d(${event.clientX - 44}px, ${event.clientY - 44}px, 0) scale(1)`;
      });
      media.addEventListener("pointerleave", () => cursor.classList.remove("is-active"));
    });
  }

  const setMode = (mode) => {
    const isGallery = mode === "gallery";
    listView.hidden = isGallery;
    galleryView.hidden = !isGallery;
    listBtn?.setAttribute("aria-pressed", String(!isGallery));
    galleryBtn?.setAttribute("aria-pressed", String(isGallery));
    cursor?.classList.remove("is-active");
    if (isGallery) {
      updateProgress();
    }
  };

  listBtn?.addEventListener("click", () => setMode("list"));
  galleryBtn?.addEventListener("click", () => setMode("gallery"));
}

function renderCases() {
  const coreRoot = document.getElementById("coreCases");
  const moreRoot = document.getElementById("moreCases");
  if (!coreRoot || !moreRoot) return;
  const core = CASES.filter((project) => project.tier === "core");
  const more = CASES.filter((project) => project.tier !== "core");
  coreRoot.innerHTML = core.map(corePanel).join("");
  moreRoot.innerHTML = more.map(moreRow).join("");
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );
  items.forEach((item) => observer.observe(item));
}

function setupQrPopovers() {
  const popovers = document.querySelectorAll(".qr-pop");
  document.addEventListener("click", (event) => {
    popovers.forEach((popover) => {
      if (popover.open && !popover.contains(event.target)) popover.open = false;
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    popovers.forEach((popover) => {
      popover.open = false;
    });
  });
}

function setupClock() {
  const nodes = document.querySelectorAll("[data-clock]");
  if (!nodes.length) return;
  const formatter = new Intl.DateTimeFormat("zh-CN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Shanghai" });
  const tick = () => {
    const now = new Date();
    const text = formatter.format(now);
    nodes.forEach((node) => {
      node.textContent = text;
      node.setAttribute("datetime", now.toISOString());
    });
  };
  tick();
  setInterval(tick, 15000);
}

function setupCounters() {
  const nodes = document.querySelectorAll("[data-count]");
  if (!nodes.length || prefersReducedMotion || !("IntersectionObserver" in window)) return;
  const run = (node) => {
    const target = Number(node.dataset.count) || 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  nodes.forEach((node) => observer.observe(node));
}

function renderToolCloud() {
  const root = document.getElementById("toolCloud");
  if (!root) return;
  const counts = new Map();
  CASES.forEach((project) => (project.tech || []).forEach((label) => {
    const key = label.split(/\s*\/\s*|\s+本地/)[0].trim();
    counts.set(key, (counts.get(key) || 0) + 1);
  }));
  const tools = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh"));
  root.innerHTML = tools.map(([label, count]) => `<li>${esc(label)}${count > 1 ? `<small>×${count}</small>` : ""}</li>`).join("");
}

const PROOF_CATEGORY = {
  "enterprise-rag": ["gate"],
  report: ["replay"],
  calendar: ["gate", "replay"],
  money: ["replay"],
  digest: ["cross"],
  fx: ["cross"],
};

function setupEvidenceMatrix() {
  const root = document.getElementById("evidenceTable");
  if (!root) return;
  const filterButtons = [...document.querySelectorAll("[data-proof-filter]")];
  let activeFilter = "all";

  const render = () => {
    const items = activeFilter === "all"
      ? CASES
      : CASES.filter((project) => (PROOF_CATEGORY[project.id] || []).includes(activeFilter));

    root.innerHTML = items.map((project, idx) => {
      const results = (project.results || [])
        .filter((item) => !(project.verification && item.label === "验证方式"))
        .slice(0, 4);
      const leadMetric = results[0] ? `${results[0].label}：${results[0].value}` : project.statusLabel;
      const outcomes = (project.outcomes || []).slice(0, 3);
      const isOpen = idx === 0;
      return `<article class="ev-card${isOpen ? " is-open" : ""}" data-ev-card>
        <button class="ev-card__trigger" type="button" aria-expanded="${isOpen}">
          <span class="ev-card__idx">${esc(project.index)}</span>
          <span class="ev-card__name">
            <strong>${esc(splitTitle(project.title).zh)}</strong>
            <small>${esc(project.verification || project.statusLabel)}</small>
          </span>
          <span class="ev-card__metric">${esc(leadMetric)}</span>
          <span class="ev-card__chev" aria-hidden="true">+</span>
        </button>
        <div class="ev-card__panel"${isOpen ? "" : " hidden"}>
          <ul class="ev-card__results">
            ${results.map((item) => `<li><small>${esc(item.label)}</small><strong>${esc(item.value)}</strong></li>`).join("")}
          </ul>
          ${outcomes.length ? `<ul class="ev-card__outcomes">${outcomes.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>` : ""}
          <div class="ev-card__foot">
            <span>状态：${esc(project.status || project.statusLabel)}</span>
            <div class="ev-card__links">
              <a class="tlink" href="./cases/${esc(project.slug)}/" data-track="case_open" data-track-label="${esc(project.slug)}-evidence">阅读完整案例 <span aria-hidden="true">→</span></a>
              ${externalLink(project, "tlink tlink--quiet")}
            </div>
          </div>
        </div>
      </article>`;
    }).join("");

    root.querySelectorAll(".ev-card__trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".ev-card");
        const panel = card?.querySelector(".ev-card__panel");
        if (!card || !panel) return;
        const nextOpen = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(nextOpen));
        card.classList.toggle("is-open", nextOpen);
        panel.hidden = !nextOpen;
      });
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.proofFilter || "all";
      filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === btn)));
      render();
    });
  });

  render();
}

function setupExperienceWorkbench() {
  const list = document.getElementById("xpMapList");
  if (!list) return;
  const rows = [
    {
      q: "多人排期容易撞车，同时改表还会把别人刚填的覆盖掉",
      tag: "排班 Skill / MCP",
      answer: "把冲突校验、Postgres 事务写入和版本号（expectedRevision）写进服务端接口。不管从网页、Codex Skill 还是 WorkBuddy MCP 改排班，都要先预览撞期、人点确认后再写库，网页端还会自动同步新版本。",
      slug: "work-calendar",
      cta: "看排班系统案例 →",
    },
    {
      q: "每天日结前手工搬数、对齐多张报表，一干就是三四个小时",
      tag: "日报引擎",
      answer: "用 Python 把字段映射、openpyxl 保真渲染和异常标红串成脚本，保留原模板合并单元格和边框，单次压缩到 6 分钟。",
      slug: "daily-report-engine",
      cta: "看日报引擎案例 →",
    },
    {
      q: "不同部门能看的制度不一样，普通问答容易把不该看的内容带出来",
      tag: "企业制度 RAG",
      answer: "在检索前就按角色先过滤文档（ACL-first），再用 BM25 + BGE 混合检索并附原文编号；找不到依据就直接拒答，不硬编。",
      slug: "enterprise-policy-rag",
      cta: "看制度 RAG 案例 →",
    },
    {
      q: "发薪配钞容易算漏余数，跨境换算怕汇率方向输反或断网查不到",
      tag: "配钞 / 汇率",
      answer: "配钞把网页和小程序共用一套拆分逻辑，导出前自动检查余数；汇率工具直接标注银行来源，弱网时切本地缓存并明示。",
      slug: "money-distribute",
      cta: "看配钞工具案例 →",
    },
  ];

  list.innerHTML = rows.map((row, idx) => {
    const open = idx === 0;
    return `<article class="xp-map__item${open ? " is-open" : ""}">
      <button class="xp-map__btn" type="button" aria-expanded="${open}">
        <span class="xp-map__num">0${idx + 1}</span>
        <span class="xp-map__q">${esc(row.q)}</span>
        <span class="xp-map__tag">${esc(row.tag)}</span>
        <span class="xp-map__plus" aria-hidden="true">+</span>
      </button>
      <div class="xp-map__body"${open ? "" : " hidden"}>
        <p>${esc(row.answer)}</p>
        <a class="tlink" href="./cases/${row.slug}/" data-track="case_open" data-track-label="xp-${row.slug}">${esc(row.cta)}</a>
      </div>
    </article>`;
  }).join("");

  list.querySelectorAll(".xp-map__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".xp-map__item");
      const body = item?.querySelector(".xp-map__body");
      if (!item || !body) return;
      const next = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(next));
      item.classList.toggle("is-open", next);
      body.hidden = !next;
    });
  });
}

function setupApproachWorkbench() {
  const rail = document.getElementById("pipelineRail");
  const fill = document.getElementById("pipelineFill");
  const stage = document.getElementById("pipelineStage");
  if (rail && stage) {
    const steps = [
      {
        num: "01",
        short: "先算值不值得做",
        title: "第一步 · 先算清楚值不值得做",
        body: "从审批、结算、排班、日报这些天天碰到的活里，挑最重复、最容易出错的一步。动手前先算维护成本，维护比省下来的时间还费劲就不做。",
        deliverables: ["环节清单", "收益和成本估算", "明确不做的范围"],
        caseSlug: "daily-report-engine",
        caseLabel: "例：日报工具只接 Excel 模板，不碰 OCR →",
      },
      {
        num: "02",
        short: "把规矩写清楚",
        title: "第二步 · 把业务规矩写成代码能判的条件",
        body: "哪些情况算冲突、字段按什么口径算、异常怎么标红——先落成白纸黑字的规则和流程图，再写代码，不靠口头约定。",
        deliverables: ["业务流程图", "字段口径表", "冲突与异常规则"],
        caseSlug: "work-calendar",
        caseLabel: "例：排班保存前先挡住人员撞期 →",
      },
      {
        num: "03",
        short: "做出能跑的版本",
        title: "第三步 · 做出能直接点开用的版本",
        body: "不只停在原型图，直接做出上线链接和代码仓库。用到大模型的地方分工很明确：模型帮着理解和起草，真正改数据和查权限必须由服务端代码把关。",
        deliverables: ["在线可访问链接", "公开代码仓库", "工具调用边界说明"],
        caseSlug: "enterprise-policy-rag",
        caseLabel: "例：制度 RAG 权限先过滤，没依据就拒答 →",
      },
      {
        num: "04",
        short: "拿真实数据验一遍",
        title: "第四步 · 拿历史数据和测试集验一遍",
        body: "不拿演示数据交差：日报拿过去的历史模板重跑，排班拿脱敏班组试排，RAG 跑 40 题评测集，低于 95% 直接拦住不让上线。",
        deliverables: ["验收口径", "历史回放样例", "自动回归测试"],
        caseSlug: "enterprise-policy-rag",
        caseLabel: "例：40 题离线评测与 95% 上线门槛 →",
      },
      {
        num: "05",
        short: "写清边界，不对就停",
        title: "第五步 · 写清能做什么、不能做什么",
        body: "每个工具都会把适用范围、弱网降级和局限性摊开写明白。像 PDF 账单自动解析那样准度不够、模板老变的，试跑完就果断停掉。",
        deliverables: ["边界与局限说明", "异常兜底方式", "叫停复盘记录"],
        caseSlug: "weather-fx-agent",
        caseLabel: "例：汇率工具接口报错时原样解释与缓存兜底 →",
      },
    ];

    let activeStep = 0;
    rail.innerHTML = steps.map((s, idx) => `
      <button class="pipeline-node${idx <= activeStep ? " is-passed" : ""}" type="button" role="tab" data-step-idx="${idx}" aria-selected="${idx === activeStep}">
        <span class="pipeline-node__num">${s.num}</span>
        <span class="pipeline-node__title">${s.short}</span>
      </button>`).join("");

    const renderStep = (idx) => {
      activeStep = idx;
      const s = steps[idx];
      rail.querySelectorAll(".pipeline-node").forEach((btn, i) => {
        btn.setAttribute("aria-selected", String(i === idx));
        btn.classList.toggle("is-passed", i <= idx);
      });
      if (fill) fill.style.width = `${(idx / (steps.length - 1)) * 100}%`;
      stage.innerHTML = `
        <div class="pipeline-stage__top">
          <h3>${esc(s.title)}</h3>
          <span class="eyebrow">${s.num} / 05</span>
        </div>
        <p>${esc(s.body)}</p>
        <div class="pipeline-stage__deliverables">${s.deliverables.map((d) => `<span>+ ${esc(d)}</span>`).join("")}</div>
        <div class="pipeline-stage__foot">
          <span class="eyebrow">对应项目</span>
          <a class="tlink" href="./cases/${s.caseSlug}/" data-track="case_open" data-track-label="approach-${s.caseSlug}">${esc(s.caseLabel)}</a>
        </div>`;
    };

    rail.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-step-idx]");
      if (!btn) return;
      renderStep(Number(btn.dataset.stepIdx));
    });
    rail.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.stopPropagation();
        renderStep(Math.min(steps.length - 1, activeStep + 1));
      } else if (event.key === "ArrowLeft") {
        event.stopPropagation();
        renderStep(Math.max(0, activeStep - 1));
      }
    });
    renderStep(0);
  }

  const guardrailGrid = document.getElementById("guardrailGrid");
  if (guardrailGrid) {
    const guards = [
      {
        rule: "模型只提建议，改数据必须服务端检查 + 人点头。",
        desc: "排班 Skill 与 WorkBuddy MCP 不能绕过网页规则直接写库，本地强校验确认标志，撞期和版本冲突全由服务端与 Postgres 事务挡住。",
        btnLabel: "点一下试跑：跳过确认直接写库",
        logCmd: "$ skill.patch({ worker: 'W-02', date: '12-04', skipConfirm: true })",
        logStatus: "✖ 已拦住 [409 REVISION_MISMATCH / 缺少用户确认]",
        logDetail: "→ 检测到同一人员时间重叠，且未经过人工确认，本次未写库。",
      },
      {
        rule: "先滤权限再查资料，绝不靠提示词防泄密。",
        desc: "企业制度 RAG 在检索之前就按角色筛掉无权看的文档，没依据就老实拒答。",
        btnLabel: "点一下试跑：访客问财务报销制度",
        logCmd: "$ rag.query({ role: 'guest', q: '五千元以上差旅费谁审批？' })",
        logStatus: "✖ 已拦住 [ACL-FIRST · 0 条授权文档]",
        logDetail: "→ 财务制度根本没进检索池，系统直接拒答，越权结果 = 0。",
      },
      {
        rule: "效果数字得能重跑，没测出来就不瞎写。",
        desc: "日报 4h → 6min 拿历史模板跑过；RAG 每次改代码都自动跑 40 题评测。",
        btnLabel: "点一下试跑：召回率跌破 95% 提代码",
        logCmd: "$ pytest evals/test_rag_gate.py  # Hit@5 = 92.5%",
        logStatus: "✖ 门禁未通过 [92.5% < 95.0% 最低要求]",
        logDetail: "→ CI 直接拦下本次提交，查清退化原因修好后才能发布。",
      },
      {
        rule: "维护比省下来的时间还费劲，就不做。",
        desc: "PDF 账单解析试跑后算清账直接停掉，不为了做个酷炫 Demo 留长期烂摊子。",
        btnLabel: "点一下试跑：接入频繁改版的非标 PDF",
        logCmd: "$ check_roi({ ocr_acc: 0.89, required: 0.995, template_change: 'high' })",
        logStatus: "✖ 触发止损 [准度达不到财务要求，维护成本倒挂]",
        logDetail: "→ 停止进入正式流程，保留复盘记录，后续日报只做结构化 Excel。",
      },
    ];

    guardrailGrid.innerHTML = guards.map((g, idx) => `
      <article class="guard-card" data-guard-idx="${idx}">
        <strong>${esc(g.rule)}</strong>
        <p>${esc(g.desc)}</p>
        <button class="guard-btn" type="button" aria-expanded="false">${esc(g.btnLabel)}</button>
        <div class="guard-console" hidden>
          <span>${esc(g.logCmd)}</span>
          <span class="guard-console__status">${esc(g.logStatus)}</span>
          <span class="guard-console__ok">${esc(g.logDetail)}</span>
        </div>
      </article>`).join("");

    guardrailGrid.querySelectorAll(".guard-btn").forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".guard-card");
        const consoleEl = card?.querySelector(".guard-console");
        if (!card || !consoleEl) return;
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        card.classList.toggle("is-triggered", open);
        consoleEl.hidden = !open;
        btn.textContent = open ? "收起结果" : guards[idx].btnLabel;
      });
    });
  }
}

function renderDemoList() {
  const root = document.getElementById("demoList");
  if (!root) return;
  root.innerHTML = CASES.map((project) => {
    const live = project.live?.href;
    const github = project.github?.href;
    const primary = live
      ? `<a href="${esc(live)}" target="_blank" rel="noopener noreferrer" data-track="live_open" data-track-label="${esc(project.slug)}-contact">打开产品 ↗</a>`
      : github ? `<a href="${esc(github)}" target="_blank" rel="noopener noreferrer" data-track="github_open" data-track-label="${esc(project.slug)}-contact">查看仓库 ↗</a>` : "";
    return `<li><span class="eyebrow">${esc(project.index)}</span><a href="./cases/${esc(project.slug)}/" data-track="case_open" data-track-label="${esc(project.slug)}-contact">${esc(splitTitle(project.title).zh)}</a><span class="demo-list__status">${esc(project.status || project.statusLabel)}</span>${primary}</li>`;
  }).join("");
}

// One screen at a time: the hash picks the active view, the opening screen is the default.
function setupViews() {
  const views = [...document.querySelectorAll("[data-view]")];
  if (!views.length) return;
  const ids = views.map((view) => view.id);
  const navLinks = [...document.querySelectorAll('.notch__side a[href^="#"]')];
  let current = null;
  let leaveTimer = 0;

  const resolve = () => {
    const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
    return ids.includes(hash) ? hash : "home";
  };

  const activate = (id) => {
    views.forEach((view) => {
      const active = view.id === id;
      view.classList.toggle("is-active", active);
      view.classList.remove("is-leaving");
      view.toggleAttribute("hidden", !active);
    });
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    document.body.dataset.view = id;
    window.scrollTo({ top: 0, behavior: "instant" });
    current = id;
  };

  const show = (id) => {
    if (id === current) return;
    const leaving = views.find((view) => view.id === current);
    window.clearTimeout(leaveTimer);
    if (!leaving || prefersReducedMotion) {
      activate(id);
      return;
    }
    leaving.classList.add("is-leaving");
    leaveTimer = window.setTimeout(() => activate(id), 280);
  };

  // Hash links within the page (nav, "下一节", "← 开屏") drive the router natively.
  window.addEventListener("hashchange", () => show(resolve()));
  document.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    if (event.target instanceof HTMLElement && event.target.closest(".work-gallery__track, .timeline-rail, .pipeline-rail")) return;
    const index = ids.indexOf(current);
    if (event.key === "ArrowRight" && index < ids.length - 1) location.hash = ids[index + 1];
    if (event.key === "ArrowLeft" && index > 0) location.hash = index - 1 === 0 ? "top" : ids[index - 1];
  });
  activate(resolve());
}

renderCases();
setupWorkGallery();
renderToolCloud();
setupEvidenceMatrix();
setupExperienceWorkbench();
setupApproachWorkbench();
renderDemoList();
setupViews();
setupHeroAmbient();
setupNav();
setupReveal();
setupQrPopovers();
setupClock();
setupCounters();
