/* Statement fold: the two E bars under EXPERIENCE run a continuous strip of photos (marquee). */
(function () {
  const bars = document.querySelectorAll(".neu-bar-track");
  if (!bars.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 22, imgs = [...Array(N).keys()].map(i => `assets/strip/s${String(i).padStart(2, "0")}.jpg`);
  bars.forEach((t, k) => {
    const order = k ? imgs.slice(11).concat(imgs.slice(0, 11)) : imgs;     // the two bars show different photos side by side
    t.innerHTML = (order.map(src => `<img src="${src}" alt="" loading="lazy" decoding="async">`).join("")).repeat(2);
  });
  if (reduce) return;
  const state = [...bars].map((t, k) => ({ t, x: -k * 37, w: 0 }));
  let last = 0;
  const showing = () => { const r = bars[0].parentElement.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  let on = false;
  function tick(now) {
    if (!showing()) { on = false; last = 0; return; }                  // hidden or off screen: stop, and wake again on scroll
    const dt = last ? Math.min(64, now - last) : 16; last = now;
    for (const s of state) {
      if (!s.w) s.w = s.t.scrollWidth / 2;
      const h = s.t.parentElement.clientHeight || 30;
      s.x -= (h * 1.4) * dt / 1000;                  // speed scales with the bar size
      if (s.w && s.x <= -s.w) s.x += s.w;
      s.t.style.transform = `translate3d(${s.x}px,0,0)`;
    }
    requestAnimationFrame(tick);
  }
  const wake = () => { if (!on && showing()) { on = true; requestAnimationFrame(tick); } };
  addEventListener("resize", () => { state.forEach(s => s.w = 0); wake(); });
  addEventListener("scroll", wake, { passive: true });
  wake();
})();

/* Statement fold entrance: EXPERIENCE drops in from the top edge, then the two photo bars draw in. */
(function () {
  const sec = document.getElementById("statement");
  if (!sec || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (sec) sec.classList.add("in"); return; }
  const check = () => { const r = sec.getBoundingClientRect(); if (r.top < innerHeight * 0.6 && r.bottom > 0) sec.classList.add("in"); else if (r.top > innerHeight) sec.classList.remove("in"); };
  addEventListener("scroll", check, { passive: true }); check();
})();
