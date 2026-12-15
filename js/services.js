/* Services (home): one bento grid of the eight services, centred on the screen.
   The stage is pinned; with each scroll one more tile pops in. Every tile shows the service's name with its own picture or small animation;
   hover (tap on touch, or focus) flips it for two or three lines about the service and the project that shows it. */
(function () {
  const grid = document.getElementById("svcBento"), SFd = window.SF || {}, caps = SFd.capabilities;
  if (grid && caps) {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const ICON = ["search", "layout", "drop", "blocks", "type", "motion", "access", "nodes"];
    const ic = (i, s) => (window.SFIcon ? SFIcon(ICON[i], s) : "");
    /* what each tile shows on its face: a look (theme) and a visual */
    const FACE = [
      { th: "photo", v: i => `<img class="sv-img" src="${esc(caps[i][3])}" alt="" loading="lazy" decoding="async">` },
      { th: "paper", v: () => `<div class="sv-wire"><i></i><i></i><i></i><i></i><b></b></div>` },
      { th: "dark", v: () => `<div class="sv-sw"><i></i><i></i><i></i><i></i></div>` },
      { th: "lime", v: () => `<div class="sv-blocks">${"<i></i>".repeat(10)}</div>` },
      { th: "paper", v: () => `<div class="sv-aa">Aa<i></i></div>` },
      { th: "dark", v: () => `<div class="sv-mo"><i></i><b></b></div>` },
      { th: "cyan", v: i => `<div class="sv-big">${ic(i, 120)}</div>` },
      { th: "photo", v: i => `<img class="sv-img" src="${esc(caps[i][3])}" alt="" loading="lazy" decoding="async">` }
    ];
    const cases = SFd.cases || [];
    grid.innerHTML = caps.map((c, i) => {
      const f = FACE[i % FACE.length], sp = (SFd.capSpecs || [])[i], cs = cases.find(x => x.slug === c[2]);
      return `<div class="sv-tile ${f.th}" style="--k:${i}" tabindex="0" role="group" aria-label="${esc(c[0])}">
        <div class="sv-in">
          <div class="sv-f">${f.v(i)}<span class="sv-ic">${ic(i, 26)}</span><b class="sv-name">${esc(c[0])}</b></div>
          <div class="sv-b"><b class="sv-name">${esc(c[0])}</b><p>${esc(c[1])}</p>${sp ? `<p class="sv-get">${esc(sp[0])}. ${esc(sp[1])}.</p>` : ""}${cs ? `<a href="case.html?c=${esc(cs.slug)}">See it in ${esc(cs.title.replace(/\.$/, ""))} →</a>` : ""}</div>
        </div></div>`;
    }).join("");
    const tiles = [...grid.children], pin = grid.closest(".sv-pin");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function paint() {
      const r = pin.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      const p = reduce || innerWidth <= 860 ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.45 - r.top) / (span * 0.9 + innerHeight * 0.45)));
      const n = p * (tiles.length + 0.4);
      tiles.forEach((t, i) => t.classList.toggle("on", n > i + 0.15));
      document.body.classList.toggle("sv-on", r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.6);   // the showreel chip steps aside while the grid is up
    }
    let raf = 0;
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); }, { passive: true });
    addEventListener("resize", paint); paint();
    /* touch: tap flips a tile, tap again (or another tile) flips it back */
    if (matchMedia("(hover: none)").matches) grid.addEventListener("click", e => { const t = e.target.closest(".sv-tile"); if (!t || e.target.closest("a")) return; tiles.forEach(x => x.classList.toggle("flip", x === t && !t.classList.contains("flip"))); });
  }
})();
/* the four moves on the second fold use the same filled icons */
document.querySelectorAll("[data-fill]").forEach(e => { if (window.SFIcon) e.innerHTML = SFIcon(e.dataset.fill, 32); });
