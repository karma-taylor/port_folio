import { CASES } from "./data/case-manifest.js?v=20261201-perf1";
import { setupNav } from "./nav.js?v=20261201-perf1";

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

function renderEvidenceTable() {
  const root = document.getElementById("evidenceTable");
  if (!root) return;
  root.innerHTML = CASES.map((project) => {
    const results = (project.results || [])
      .filter((item) => !(project.verification && item.label === "验证方式"))
      .map((item) => `<li><small>${esc(item.label)}</small>${esc(item.value)}</li>`)
      .join("");
    const outcomes = (project.outcomes || []).slice(0, 2).map((item) => `<li>${esc(item)}</li>`).join("");
    return `<article class="evidence__row">
      <div class="evidence__head">
        <span class="eyebrow">${esc(project.index)} · ${esc(project.status || project.statusLabel)}</span>
        <h4><a href="./cases/${esc(project.slug)}/" data-track="case_open" data-track-label="${esc(project.slug)}-evidence">${titleMarkup(project.title)}</a></h4>
      </div>
      <ul class="evidence__results">${results}</ul>
      <div class="evidence__verify">
        <span class="eyebrow">验证方式</span>
        <p>${esc(project.verification || "以公开版本和可复现流程核验")}</p>
        ${outcomes ? `<ul class="evidence__outcomes">${outcomes}</ul>` : ""}
      </div>
    </article>`;
  }).join("");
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
    if (event.target instanceof HTMLElement && event.target.closest(".work-gallery__track")) return;
    const index = ids.indexOf(current);
    if (event.key === "ArrowRight" && index < ids.length - 1) location.hash = ids[index + 1];
    if (event.key === "ArrowLeft" && index > 0) location.hash = index - 1 === 0 ? "top" : ids[index - 1];
  });
  activate(resolve());
}

renderCases();
setupWorkGallery();
renderToolCloud();
renderEvidenceTable();
renderDemoList();
setupViews();
setupNav();
setupReveal();
setupQrPopovers();
setupClock();
setupCounters();
