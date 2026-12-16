/* Service catalogue: two tabs (Quick view and Explore) over the same seven pillars. Each tab has its own side rail, which shows which pillar you are in
   and jumps to the one you pick. The rail only shows while you are inside that tab's seven folds, not on the page head or the closing row. */
(function () {
  const html = document.documentElement, rails = [...document.querySelectorAll(".pc-rail")]; if (!rails.length) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm) html.classList.add("pc-js");
  if (matchMedia("(min-width: 1001px) and (min-height: 700px)").matches && !calm) html.classList.add("pc-snap");
  const shown = r => r.getClientRects().length > 0;

  /* ---------- the rails ---------- */
  const sets = rails.map(rail => {
    const links = [...rail.querySelectorAll("a")], folds = links.map(a => document.querySelector(a.getAttribute("href")));
    const set = i => { rail.dataset.tone = (folds[i] && folds[i].dataset.tone) || "light"; links.forEach((a, k) => { a.classList.toggle("on", k === i); if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); };
    const update = () => {
      if (!shown(rail)) return;
      let cur = 0; folds.forEach((f, i) => { if (f && f.getBoundingClientRect().top <= innerHeight * 0.5) cur = i; }); set(cur);
      const a = folds[0].getBoundingClientRect(), z = folds[folds.length - 1].getBoundingClientRect(), mid = innerHeight * 0.5;
      rail.classList.toggle("away", !(a.top <= mid && z.bottom >= mid));
    };
    links.forEach((a, i) => a.addEventListener("click", e => { const f = folds[i]; if (!f) return; e.preventDefault(); f.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); history.replaceState(null, "", a.getAttribute("href")); }));
    return { update, folds };
  });
  let t = 0;
  const onScroll = () => { if (t) return; t = requestAnimationFrame(() => { t = 0; sets.forEach(s => s.update()); }); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);

  /* ---------- the tabs ---------- */
  const tabs = [...document.querySelectorAll(".pcx-switch [data-v]")];
  const view = v => {
    const on = v === "explore"; html.classList.toggle("pc-v2", on);
    tabs.forEach(b => { const sel = b.dataset.v === (on ? "explore" : "quick"); b.setAttribute("aria-selected", String(sel)); b.tabIndex = sel ? 0 : -1; });
    onScroll();
  };
  let v0 = "quick";
  try { v0 = new URLSearchParams(location.search).get("view") || localStorage.getItem("sf_pcview") || "quick"; } catch (e) {}
  if (!tabs.length) v0 = "quick";   /* a page with no switch is Quick view only */
  tabs.forEach(b => b.addEventListener("click", () => { try { localStorage.setItem("sf_pcview", b.dataset.v); } catch (e) {} view(b.dataset.v); scrollTo({ top: 0, behavior: "instant" }); setTimeout(onScroll, 50); }));
  const tl = document.querySelector(".pcx-switch");
  if (tl) tl.addEventListener("keydown", e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); const i = tabs.findIndex(b => b.getAttribute("aria-selected") === "true"), n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; n.click(); n.focus(); });
  view(v0);

  /* ---------- Quick view folds fade their words in as they arrive ---------- */
  const q = [...document.querySelectorAll(".pc-fold")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("in-view", en.isIntersecting)), { threshold: 0, rootMargin: "-12% 0px -12% 0px" });
    q.forEach(f => io.observe(f));
  } else q.forEach(f => f.classList.add("in-view"));
  onScroll();
})();
