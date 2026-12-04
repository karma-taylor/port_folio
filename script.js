import { CASES } from "./data/case-manifest.js?v=20261204-color";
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
  calendar: ["replay"],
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
  const rail = document.getElementById("timelineRail");
  const fill = document.getElementById("timelineFill");
  const stage = document.getElementById("timelineStage");
  if (rail && stage) {
    const items = [
      {
        code: "01",
        period: "2018 — 2022",
        short: "燕山大学 · 本科",
        title: "燕山大学 · 本科",
        sub: "省重点院校 · 工程基础训练",
        summary: "建立扎实的工程建模、结构分析与严谨交付习惯，为后续海外重资产现场管理与规则系统化打下底层方法论基础。",
        bullets: [
          "形成按规范、口径与验收清单推进复杂任务的习惯。",
          "打下数据分析、工程制图与跨专业问题拆解基础。",
        ],
        badgeClass: "stage-badge--done",
        badgeText: "✓ 已完成学位",
        asideTitle: "底层沉淀",
        asideText: "工程学科最核心的思维：任何交付物都必须满足约束条件，且能被第三方独立复核。",
      },
      {
        code: "02",
        period: "2022 — 2025",
        short: "重庆大学 · 硕士",
        title: "重庆大学 · 硕士",
        sub: "985 / 211 / 双一流",
        summary: "深化复杂系统分析与独立研究能力，同时系统转向 Python、AI 应用开发与工程化工具落地实践。",
        bullets: [
          "具备从文献/规范中提炼可执行规则与评估指标的方法论。",
          "同步考取百度智能云生成式 AI 与阿里云大模型高级工程师认证。",
        ],
        badgeClass: "stage-badge--done",
        badgeText: "✓ 985 硕士毕业",
        asideTitle: "能力跃迁",
        asideText: "把学术阶段的严谨对照实验思维，直接带进后来的 RAG 评测集与回归门禁设计。",
      },
      {
        code: "03",
        period: "2025.07 — 至今",
        short: "海外 B 端项目交付",
        title: "综合解决方案实施经理 · 海外 B 端项目",
        sub: "Halfaya 11kV 项目 · 一线节点与跨国结算",
        summary: "推进复杂节点交付、跨文化协同与合规验收；同时梳理跨国结算中的计价、审批与审计口径，并把高频痛点做成自动化与 AI 工具。",
        bullets: [
          "跟进多方进场与人员排期，解决人员、工序与时间窗冲突。",
          "对接客户与供应商验收标准，把口头约定落成可检查清单。",
          "梳理跨国结算链路：计价规则、审批层级与审计留痕证据。",
          "在一线空隙里交付排班 Skill、日报引擎与企业制度 RAG。",
        ],
        badgeClass: "stage-badge--live",
        badgeText: "● 当前在职 · 一线实战",
        asideTitle: "带走的方法",
        asideText: "把一线交付的范围、规则和验收方法直接迁移到软件系统：范围先说清，规则写成判断，验收用回放。",
      },
      {
        code: "04",
        period: "PoC 复盘",
        short: "PDF 账单自动化叫停",
        title: "跨国结算 PDF 账单自动化探索",
        sub: "解析规则与财务验收门槛验证 · 主动止损复盘",
        summary: "完成了按供应商模板解析 PDF 账单并接规则校验的 PoC 验证，但经严格财务级误差与维护成本测算后，主动叫停不进正式流程。",
        bullets: [
          "做了什么：解析多供应商 PDF 字段，接入规则校验与汇总输出。",
          "卡在哪里：OCR 准确率达不到财务级要求；模板频变导致规则持续返工。",
          "为什么停：长期维护成本高于节省的人工，ROI 明确不成立。",
          "留下什么：财务级自动化验收门槛清单，以及「先算维护成本再动手」的工程纪律。",
        ],
        badgeClass: "stage-badge--stop",
        badgeText: "✕ 主动止损 · 保留复盘",
        asideTitle: "为什么叫停",
        asideText: "能说清为什么停，和能说清为什么做一样重要。该结论直接收束了日报引擎「只做模板化、不做 OCR」的边界。",
      },
    ];

    let activeIdx = 2;
    rail.innerHTML = items.map((item, idx) => `
      <button class="timeline-node" type="button" role="tab" data-tl-idx="${idx}" aria-selected="${idx === activeIdx}">
        <span class="timeline-node__dot">${item.code}</span>
        <span class="timeline-node__period">${item.period}</span>
        <span class="timeline-node__label">${item.short}</span>
      </button>`).join("");

    const renderStage = (idx) => {
      activeIdx = idx;
      const item = items[idx];
      rail.querySelectorAll(".timeline-node").forEach((btn, i) => {
        btn.setAttribute("aria-selected", String(i === idx));
      });
      if (fill) fill.style.width = `${(idx / (items.length - 1)) * 100}%`;
      stage.innerHTML = `
        <div class="timeline-stage__main">
          <h3>${esc(item.title)}<small>${esc(item.sub)}</small></h3>
          <p>${esc(item.summary)}</p>
          <ul class="bullets">${item.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        </div>
        <aside class="timeline-stage__side">
          <span class="stage-badge ${item.badgeClass}">${esc(item.badgeText)}</span>
          <div><b>${esc(item.asideTitle)}</b><p>${esc(item.asideText)}</p></div>
        </aside>`;
    };

    rail.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-tl-idx]");
      if (!btn) return;
      renderStage(Number(btn.dataset.tlIdx));
    });
    rail.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.stopPropagation();
        renderStage(Math.min(items.length - 1, activeIdx + 1));
      } else if (event.key === "ArrowLeft") {
        event.stopPropagation();
        renderStage(Math.max(0, activeIdx - 1));
      }
    });
    renderStage(activeIdx);
  }

  const bridgeGrid = document.getElementById("bridgeGrid");
  const modeFieldBtn = document.getElementById("bridgeModeField");
  const modeSystemBtn = document.getElementById("bridgeModeSystem");
  if (bridgeGrid) {
    const pairs = [
      {
        fieldTitle: "多方进场与人员排期撞期",
        fieldDesc: "不同工种分段参与跨周工单，人工在表里对齐极易重复排班，且多人同时改表容易静默覆盖。",
        sysTitle: "保存前冲突阻断 + expectedRevision 乐观锁",
        sysDesc: "网页与 Codex Skill 共用同一 Edge Function 服务端裁决接口：先预览冲突，用户明确确认后再带版本号落库。",
        slug: "work-calendar",
        cta: "项目排班协同系统 →",
      },
      {
        fieldTitle: "日结前人工搬数与模板返工",
        fieldDesc: "每天需把当日表与前日多张模板手工对齐、合并单元格与勾核异常，单次耗时约 4 小时。",
        sysTitle: "字段规则映射 + openpyxl 保真渲染 + 异常清单",
        sysDesc: "用 Python 将多表清洗、公式/边框保真渲染与异常标红串成可回放管道，单次压缩至 6 分钟。",
        slug: "daily-report-engine",
        cta: "日报自动化生成引擎 →",
      },
      {
        fieldTitle: "不同角色制度权限隔离与幻觉风险",
        fieldDesc: "访客、工程部、财务部能查看的制度边界完全不同；普通 RAG 检索后过滤仍存在越权泄露风险。",
        sysTitle: "ACL-First 权限前置 + BM25/BGE 混合检索 + Fail-Closed",
        sysDesc: "检索前先按角色过滤语料，回答逐条附原文证据编号，无授权证据时 100% 受控拒答。",
        slug: "enterprise-policy-rag",
        cta: "企业制度 RAG →",
      },
      {
        fieldTitle: "发薪配钞与跨境报价口径难复核",
        fieldDesc: "批量发薪拆分容易出余数，跨境换算常遇到方向输错、多行汇率口径不一与弱网不可用。",
        sysTitle: "共享贪心规则模块 + 多源汇率交叉比对与缓存降级",
        sysDesc: "Web 与小程序复用同一套拆分逻辑，汇率 Agent 暴露完整来源与降级提示，所有结果可追溯。",
        slug: "money-distribute",
        cta: "轻松配钞 / 汇率 Agent →",
      },
    ];

    const states = pairs.map(() => false);
    const renderBridge = () => {
      bridgeGrid.innerHTML = pairs.map((item, idx) => {
        const isSys = states[idx];
        return `<article class="bridge-card${isSys ? " is-system" : ""}" data-bridge-idx="${idx}" tabindex="0" role="button" aria-pressed="${isSys}">
          <div class="bridge-card__head">
            <span class="bridge-card__pill">${isSys ? "SYSTEM SOLUTION · 系统解法" : "FIELD BOTTLENECK · 一线卡点"}</span>
            <span class="eyebrow">0${idx + 1}</span>
          </div>
          <div>
            <h4 class="bridge-card__title">${esc(isSys ? item.sysTitle : item.fieldTitle)}</h4>
            <p class="bridge-card__desc">${esc(isSys ? item.sysDesc : item.fieldDesc)}</p>
          </div>
          <div class="bridge-card__foot">
            <span>${isSys ? "点击切回一线卡点 ↺" : "点击透视系统实现 ⇄"}</span>
            <a class="bridge-card__link" href="./cases/${item.slug}/" data-track="case_open" data-track-label="xp-${item.slug}">${esc(item.cta)}</a>
          </div>
        </article>`;
      }).join("");
    };

    const toggleCard = (idx) => {
      states[idx] = !states[idx];
      const allSys = states.every(Boolean);
      const allField = states.every((v) => !v);
      modeFieldBtn?.setAttribute("aria-pressed", String(allField));
      modeSystemBtn?.setAttribute("aria-pressed", String(allSys));
      renderBridge();
    };

    bridgeGrid.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      const card = event.target.closest("[data-bridge-idx]");
      if (!card) return;
      toggleCard(Number(card.dataset.bridgeIdx));
    });
    bridgeGrid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest("[data-bridge-idx]");
      if (!card || event.target.closest("a")) return;
      event.preventDefault();
      toggleCard(Number(card.dataset.bridgeIdx));
    });

    modeFieldBtn?.addEventListener("click", () => {
      states.fill(false);
      modeFieldBtn.setAttribute("aria-pressed", "true");
      modeSystemBtn?.setAttribute("aria-pressed", "false");
      renderBridge();
    });
    modeSystemBtn?.addEventListener("click", () => {
      states.fill(true);
      modeSystemBtn.setAttribute("aria-pressed", "true");
      modeFieldBtn?.setAttribute("aria-pressed", "false");
      renderBridge();
    });

    renderBridge();
  }
}

function setupApproachWorkbench() {
  const rail = document.getElementById("pipelineRail");
  const fill = document.getElementById("pipelineFill");
  const stage = document.getElementById("pipelineStage");
  if (rail && stage) {
    const steps = [
      {
        num: "01",
        short: "找环节算 ROI",
        title: "Step 01 · 找到值得自动化的环节",
        body: "从审批、结算、排班、日报这些真实链路里，筛出高频重复、易错、口径不一的节点；动手前先算清维护成本与 ROI，算不过来的绝不硬做。",
        deliverables: ["环节清单", "收益 / 维护成本测算", "范围边界定义"],
        caseSlug: "daily-report-engine",
        caseLabel: "例：日报引擎选择模板化而非 OCR →",
      },
      {
        num: "02",
        short: "把约束写成规则",
        title: "Step 02 · 把业务约束写成可执行规则",
        body: "将分散在口头经验里的约束，收敛成流程图、字段口径表、异常分类与冲突校验条件——让系统能执行、能拒绝，而不是停留在需求形容词里。",
        deliverables: ["业务流程图", "字段口径表", "冲突与异常规则"],
        caseSlug: "work-calendar",
        caseLabel: "例：项目排班的保存前冲突阻断 →",
      },
      {
        num: "03",
        short: "做受控原型与 Agent",
        title: "Step 03 · 交付能跑的受控原型与 Agent",
        body: "交付可访问的上线版本与干净代码仓库。涉及 LLM 时明确职责分工：模型提候选、服务端先裁决、关键写入必须人工确认，安全性绝不依赖提示词。",
        deliverables: ["上线演示版本", "公开代码仓库", "Skill / Tool 契约边界"],
        caseSlug: "enterprise-policy-rag",
        caseLabel: "例：企业制度 RAG 权限前置与拒答 →",
      },
      {
        num: "04",
        short: "回放与回归门禁",
        title: "Step 04 · 用历史回放与自动化门禁验收",
        body: "不拿一次性演示当交付结果：通过历史模板回放、脱敏试排、多源交叉比对与 CI 评测门禁（Hit@5 < 95% 阻断发布）保证每次迭代可重跑验证。",
        deliverables: ["验收口径", "脱敏回放样例", "CI 自动化回归用例"],
        caseSlug: "enterprise-policy-rag",
        caseLabel: "例：40 题私有评测集与 95% 发布门禁 →",
      },
      {
        num: "05",
        short: "写清边界与止损",
        title: "Step 05 · 写清系统边界，必要时果断叫停",
        body: "每个上线案例都明确列出风险、降级路径与未覆盖范围；遇到准确率或维护成本不成立的 PoC 敢于及时止损，并把复盘沉淀成下一个项目的护栏。",
        deliverables: ["风险与边界说明", "降级兜底策略", "PoC 止损复盘结论"],
        caseSlug: "weather-fx-agent",
        caseLabel: "例：汇率 Agent 工具失败回传与弱网降级 →",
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
          <span class="eyebrow">真实项目证据</span>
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
        rule: "服务端先判断，模型提候选，人确认才写入。",
        desc: "排班 Skill 不拥有绕过规则的特权写入；所有冲突与权限裁决均留在服务端代码里。",
        btnLabel: "▶ 模拟 AI 跳过确认直写排班",
        logCmd: "$ skill.patch({ worker: 'W-02', date: '12-04', skipConfirm: true })",
        logStatus: "✖ BLOCKED [409 REVISION_MISMATCH / CONFIRM_REQUIRED]",
        logDetail: "→ 服务端已拒绝写入：检测到工单时间重叠且缺少用户显式确认，数据库零脏写。",
      },
      {
        rule: "权限在检索之前，不在回答之后。",
        desc: "企业制度 RAG 先按角色 ACL 过滤语料再执行混合检索，无授权证据时 100% 拒答。",
        btnLabel: "▶ 模拟访客提问财务审批制度",
        logCmd: "$ rag.query({ role: 'guest', q: '五千元以上差旅费谁审批？' })",
        logStatus: "✖ ACL-FIRST [0 授权候选 · FAIL-CLOSED]",
        logDetail: "→ 财务制度文档未进入召回池，系统返回受控拒答，越权泄露 = 0。",
      },
      {
        rule: "所有数字必须能重跑，不拿演示凑数。",
        desc: "4h → 6min 来自历史模板回放；RAG 每次改动必须过 40 题评测门禁。",
        btnLabel: "▶ 模拟召回率跌破 95% 尝试上线",
        logCmd: "$ pytest evals/test_rag_gate.py  # Hit@5 = 92.5%",
        logStatus: "✖ GATE FAILED [Hit@5 92.5% < 95.0% 门禁阈值]",
        logDetail: "→ GitHub Actions 自动阻断合并与发布，需修复召回退化后方可放行。",
      },
      {
        rule: "算不过维护成本的自动化，果断不做。",
        desc: "PDF 账单自动化 PoC 经实测后主动叫停，避免把一次性酷炫做成长期维护负债。",
        btnLabel: "▶ 模拟接入高频变更非标 PDF 账单",
        logCmd: "$ eval_roi({ ocr_acc: 0.89, target: 0.995, template_churn: 'high' })",
        logStatus: "✖ ROI REJECTED [未达财务级门槛 · 维护成本超标]",
        logDetail: "→ 触发止损规则：停止投入正式开发，保留复盘并收束日报至结构化模板范围。",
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
        btn.textContent = open ? "↺ 重置模拟" : guards[idx].btnLabel;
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
