(() => {
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      revealObs.unobserve(e.target);
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------- Scroll-driven: progress bar, nav, timeline spine fill ---------- */
  const progress = document.querySelector(".progress");
  const nav = document.getElementById("nav");
  const timelineWrap = document.querySelector(".timeline-wrap");
  const fill = document.querySelector(".tl-fill");
  let lastY = 0, ticking = false;

  const updateTimelineFill = () => {
    if (!timelineWrap || !fill) return;
    const r = timelineWrap.getBoundingClientRect();
    const p = r.height > 0 ? (innerHeight * 0.62 - r.top) / r.height : 0;
    fill.style.setProperty("--fill", Math.max(0, Math.min(1, p)));
  };

  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle("scrolled", y > 30);
    if (y <= 420 || document.querySelector(".nav-links.open")) nav.classList.remove("hidden");
    else if (y - lastY > 10) nav.classList.add("hidden");
    else if (lastY - y > 6) nav.classList.remove("hidden");
    lastY = y;

    updateTimelineFill();
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Timeline category filters ---------- */
  const filterBtns = [...document.querySelectorAll(".tl-filter")];
  const tlItems = [...document.querySelectorAll(".tl-item")];
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      tlItems.forEach((item) => {
        const tags = (item.dataset.tags || "").split(/\s+/);
        const show = target === "all" || tags.includes(target);
        item.hidden = !show;
        if (show) item.classList.add("in");
      });
      requestAnimationFrame(updateTimelineFill);
    });
  });

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll(".nav-links a")];
  const secObs = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-42% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => secObs.observe(s));

  /* ---------- Accessible mobile menu (with inert background & focus management) ---------- */
  const btn = document.querySelector(".menu-btn");
  const menu = document.querySelector(".nav-links");
  const mainEl = document.querySelector("main");
  const footerEl = document.querySelector("footer");

  const toggle = (open) => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;
    if (open && links[0]) links[0].focus();
  };

  btn.addEventListener("click", () => toggle(!menu.classList.contains("open")));
  links.forEach((a) => a.addEventListener("click", () => toggle(false)));

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      toggle(false);
      btn.focus();
    }
  });

  const mqDesktop = window.matchMedia("(min-width: 821px)");
  const onDesktop = () => { if (mqDesktop.matches && menu.classList.contains("open")) toggle(false); };
  if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onDesktop);
  else if (mqDesktop.addListener) mqDesktop.addListener(onDesktop);
})();
