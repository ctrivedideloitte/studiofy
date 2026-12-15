/* Services (home). The eight capability cards stack as you scroll; when the last one has landed, the same cards
   shrink and settle into one bento grid (one large, four small, three medium), so every service is in view at once.
   In the grid a card lifts on hover; click it and the page goes back to that card, full size. Nothing is duplicated: these are the cards themselves. */
(function () {
  const wrap = document.querySelector("#what .stack-cards"), sec = document.getElementById("what");
  if (!wrap || !sec || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth <= 860) return;
  const cards = [...wrap.querySelectorAll(".scard")]; if (cards.length !== 8) return;
  const spacer = document.createElement("div"); spacer.className = "sb-space"; spacer.setAttribute("aria-hidden", "true"); wrap.append(spacer);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const GAP = 12, TOP = 96;
  /* filled icons read at any size; the line ones thinned out on a big screen */
  const CI = ["search", "layout", "drop", "blocks", "type", "motion", "access", "nodes"];
  if (window.SFIcon) cards.forEach((c, i) => { const b = c.querySelector(".ico-badge"); if (b) b.innerHTML = SFIcon(CI[i], 30); });
  let cell = [], y0 = 0, span = 1, p = -1;

  function cardY(i) {                                                        // the scroll position at which card i has just landed on the stack
    let y = wrap.getBoundingClientRect().top + scrollY;
    for (let k = 0; k < i; k++) y += cards[k].offsetHeight + (parseFloat(getComputedStyle(cards[k]).marginBottom) || 0);
    return Math.round(y - (84 + i * 14));
  }
  function measure() {
    const W = wrap.clientWidth, vh = innerHeight, H = Math.max(...cards.map(c => c.offsetHeight));
    /* scales that keep each card's own proportions: one at half size, a 2 x 2 block beside it, three across underneath */
    let sA = 0.5, sB = (W / 2 - GAP * 1.5) / 2 / W, sC = (W - GAP * 2) / 3 / W;
    const fit = Math.min(1, (vh - TOP - 20) / ((sA + sC) * H + GAP));          // shrink the lot if the screen is short
    sA *= fit; sB = (sA * H - GAP) / 2 / H; sC *= fit;
    const gw = Math.max(sA * W + GAP + 2 * sB * W + GAP, 3 * sC * W + 2 * GAP), ox = (W - gw) / 2, bx = ox + sA * W + GAP, by = sA * H + GAP;
    const cw = (gw - 2 * GAP) / 3;
    cell = [
      [ox, 0, sA],
      [bx, 0, sB], [bx + sB * W + GAP, 0, sB], [bx, sB * H + GAP, sB], [bx + sB * W + GAP, sB * H + GAP, sB],
      [ox, by, cw / W], [ox + cw + GAP, by, cw / W], [ox + 2 * (cw + GAP), by, cw / W]
    ].map(([x, y, s]) => ({ x: x + (s * W) / 2 - W / 2, y, s }));
    y0 = cardY(7) + vh * 0.22; span = vh * 0.62;
    spacer.style.height = Math.round(vh * 1.25) + "px";
    sec.__foldEnd = () => Math.round(y0 + span + 4);                         // the fold ends when the grid is complete (js/folds.js)
  }
  function paint() {
    const np = ease(clamp((scrollY - y0) / span));
    if (np === p) return; p = np;
    wrap.classList.toggle("is-bento", p > 0.97);
    wrap.classList.toggle("to-bento", p > 0);
    cards.forEach((c, i) => {
      const s0 = 1 - (parseFloat(c.__ov) || 0) * 0.05;
      if (p <= 0) { c.style.transform = `scale(${s0.toFixed(4)})`; c.style.removeProperty("--dimk"); return; }
      const q = cell[i], ty = (TOP + q.y) - (84 + i * 14);
      c.style.transform = `translate(${(q.x * p).toFixed(1)}px, ${(ty * p).toFixed(1)}px) scale(${(s0 + (q.s - s0) * p).toFixed(4)})`;
      c.style.setProperty("--dimk", (1 - p).toFixed(3)); c.style.setProperty("--dk", Math.max(1, 15 / (21.6 * q.s)).toFixed(3));
    });
  }
  let raf = 0;
  const tick = () => { raf = 0; paint(); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", () => { p = -1; measure(); paint(); });
  /* in the grid a click anywhere on a card goes to that card (its own links wait until it is full size again) */
  wrap.addEventListener("click", e => {
    if (!wrap.classList.contains("is-bento")) return;
    const c = e.target.closest(".scard"); if (!c) return;
    e.preventDefault(); e.stopPropagation();
    const y = cardY(cards.indexOf(c)) + 2;
    if (window.SFFolds && SFFolds.jump) SFFolds.jump(y); else scrollTo({ top: y, behavior: "smooth" });
  }, true);
  measure(); paint();
  addEventListener("load", () => { p = -1; measure(); paint(); });
  setTimeout(() => { p = -1; measure(); paint(); }, 1500);
})();

/* the four moves on the "How a project goes" fold use the same filled icons */
document.querySelectorAll("[data-fill]").forEach(e => { if (window.SFIcon) e.innerHTML = SFIcon(e.dataset.fill, 32); });
