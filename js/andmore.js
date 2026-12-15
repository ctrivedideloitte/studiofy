/* &more Summit card: the eye in the & looks at the pointer. */
(function () {
  const eye = document.querySelector(".am-eye"); if (!eye || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0, px = 0, py = 0;
  addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(() => {
    raf = 0; const r = eye.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const cx = r.left + r.width * 0.375, cy = r.top + r.height * 0.66, dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(r.width * 0.035, d * 0.08);
    eye.style.setProperty("--ex", (dx / d * k).toFixed(1) + "px"); eye.style.setProperty("--ey", (dy / d * k).toFixed(1) + "px");
  }); }, { passive: true });
})();
