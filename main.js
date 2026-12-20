(() => {
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Scroll-driven: nav & timeline spine fill ---------- */
  const nav = document.getElementById("nav");
  const links = [...document.querySelectorAll(".nav-links a")];
  const timelineWrap = document.querySelector(".timeline-wrap");
  const fill = document.querySelector(".tl-fill");
  let lastY = 0, ticking = false;

  const clearActiveNav = () => {
    links.forEach((a) => a.classList.remove("active"));
  };

  const updateTimelineFill = () => {
    if (!timelineWrap || !fill) return;
    const r = timelineWrap.getBoundingClientRect();
    const p = r.height > 0 ? (innerHeight * 0.62 - r.top) / r.height : 0;
    fill.style.setProperty("--fill", Math.max(0, Math.min(1, p)));
  };

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 24);
    if (y < 160) clearActiveNav();
    if (y <= 420 || document.querySelector(".nav-links.open")) nav.classList.remove("hidden");
    else if (y - lastY > 10) nav.classList.add("hidden");
    else if (lastY - y > 6) nav.classList.remove("hidden");
    lastY = y;

    updateTimelineFill();
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Timeline filters (URL history pushState, roving tabindex, aria-live) ---------- */
  const filterBtns = [...document.querySelectorAll(".tl-filter")];
  const tlItems = [...document.querySelectorAll(".tl-item")];
  const tlStatus = document.getElementById("tl-status");
  const validFilters = new Set(filterBtns.map((b) => b.dataset.filter));
  let currentFilter = null;

  const applyFilter = (target, { pushUrl = true, announce = false } = {}) => {
    if (!validFilters.has(target)) target = "all";
    const changed = target !== currentFilter;
    currentFilter = target;
    let visibleCount = 0;
    let activeLabel = "";
    let prevVisible = null;

    filterBtns.forEach((b) => {
      const active = b.dataset.filter === target;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
      b.tabIndex = active ? 0 : -1;
      if (active) activeLabel = b.textContent.trim();
    });

    tlItems.forEach((item) => {
      const tags = (item.dataset.tags || "").split(/\s+/);
      const show = target === "all" || tags.includes(target);
      item.hidden = !show;
      item.classList.remove("is-first-visible", "is-after-highlight");
      if (show) {
        if (visibleCount === 0) item.classList.add("is-first-visible");
        else if (prevVisible && prevVisible.classList.contains("highlight")) item.classList.add("is-after-highlight");
        prevVisible = item;
        visibleCount += 1;
      }
    });

    if (pushUrl && changed) {
      try {
        const url = new URL(location.href);
        if (target === "all") url.searchParams.delete("filter");
        else url.searchParams.set("filter", target);
        history.pushState({ filter: target }, "", url);
      } catch (_) {}
    }

    if (announce && tlStatus) {
      const pt = window.i18n && window.i18n.lang === "pt";
      tlStatus.textContent = pt
        ? `Mostrando ${visibleCount} ${visibleCount === 1 ? "item" : "itens"} em ${activeLabel}.`
        : `Showing ${visibleCount} ${visibleCount === 1 ? "entry" : "entries"} in ${activeLabel}.`;
    }

    requestAnimationFrame(updateTimelineFill);
  };

  filterBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter, { pushUrl: true, announce: true }));
    btn.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % filterBtns.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + filterBtns.length) % filterBtns.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = filterBtns.length - 1;
      if (next === null) return;
      e.preventDefault();
      filterBtns[next].focus();
      applyFilter(filterBtns[next].dataset.filter, { pushUrl: true, announce: true });
    });
  });

  // Restore ?filter= on load and browser Back/Forward
  const readUrlFilter = () => {
    try { return (new URLSearchParams(location.search).get("filter") || "all").toLowerCase(); }
    catch (_) { return "all"; }
  };
  applyFilter(readUrlFilter(), { pushUrl: false, announce: false });
  addEventListener("popstate", () => applyFilter(readUrlFilter(), { pushUrl: false, announce: false }));

  /* ---------- Active nav link (suppressed while viewing Hero) ---------- */
  const secObs = new IntersectionObserver((entries) => {
    if (window.scrollY < 160) {
      clearActiveNav();
      return;
    }
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-42% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => secObs.observe(s));

  /* ---------- Accessible mobile drawer (focus trap + inert background) ---------- */
  const btn = document.querySelector(".menu-btn");
  const menu = document.querySelector(".nav-links");
  const mainEl = document.querySelector("main");
  const footerEl = document.querySelector("footer");
  const focusableInNav = () => [...nav.querySelectorAll("a[href], button:not([disabled])")].filter((el) => {
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  });

  const toggle = (open, { restoreFocus = false } = {}) => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;
    if (open && links[0]) links[0].focus();
    else if (!open && restoreFocus) btn.focus();
  };

  btn.addEventListener("click", () => {
    const isOpen = menu.classList.contains("open");
    toggle(!isOpen, { restoreFocus: isOpen });
  });
  links.forEach((a) => a.addEventListener("click", () => toggle(false)));

  // Close drawer on backdrop click (clicking empty area of full-screen menu)
  menu.addEventListener("click", (e) => {
    if (e.target === menu) toggle(false, { restoreFocus: true });
  });

  addEventListener("keydown", (e) => {
    if (!menu.classList.contains("open")) return;
    if (e.key === "Escape") {
      toggle(false, { restoreFocus: true });
      return;
    }
    if (e.key === "Tab") {
      const items = focusableInNav();
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const mqDesktop = window.matchMedia("(min-width: 821px)");
  const onDesktop = () => { if (mqDesktop.matches && menu.classList.contains("open")) toggle(false); };
  if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onDesktop);
  else if (mqDesktop.addListener) mqDesktop.addListener(onDesktop);
})();
