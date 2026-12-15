/* Fold by fold (home page, desktop with a mouse or trackpad).
   The page no longer scrolls continuously: one wheel or trackpad gesture, or one key press, carries you to the next stop and the page eases there.
   Stops: the top of every fold. A fold taller than the screen (the pinned stories: statement, numbers, pillars, the team, the work fan)
   gets one stop per screen of its height, so each gesture plays the next step of its animation; its last stop is where it ends.
   The scroll-driven animations are untouched: they simply play during the eased jump instead of under the finger.
   Left alone: touch screens (native scrolling), reduced motion, a wheel inside something that scrolls on its own,
   and the moments the showreel holds the page (body.lock). Scrollbar drags and link jumps still work; the next gesture snaps to the nearest stop. */
(function () {
  if (document.body.dataset.page !== "home") return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  if (reduce || !fine) return;
  const se = document.scrollingElement || document.documentElement;
  const maxY = () => se.scrollHeight - innerHeight;
  const DUR = 950;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // ease in and out: the fold leaves, travels, settles

  function stops() {
    const vh = innerHeight, out = [0], M = maxY();
    const folds = [...document.querySelectorAll("main > section, main > div, #site-footer")];
    folds.forEach(f => {
      const top = f.getBoundingClientRect().top + scrollY, h = f.offsetHeight;
      if (h < 2) return;
      if (h <= vh * 1.15) { out.push(top); return; }
      const n = Math.ceil((h - vh) / vh - 0.15);
      for (let k = 0; k <= n; k++) out.push(top + Math.min(k * vh, h - vh));
    });
    out.push(M);
    return out.map(y => Math.round(Math.min(M, Math.max(0, y)))).sort((a, b) => a - b).filter((y, i, a) => i === 0 || y - a[i - 1] > 40);
  }

  let anim = 0, from = 0, to = 0, t0 = 0, setY = 0, acc = 0, lastWheel = 0, used = false;
  const root = document.documentElement;
  function go(y) {
    from = scrollY; to = y; t0 = performance.now();
    if (Math.abs(to - from) < 2) return;
    cancelAnimationFrame(anim);
    const step = now => {
      const t = Math.min(1, (now - t0) / DUR);
      setY = Math.round(from + (to - from) * ease(t));
      scrollTo(0, setY);
      anim = t < 1 ? requestAnimationFrame(step) : 0;
      if (!anim) { root.classList.remove("sf-folding"); dispatchEvent(new Event("sf:fold")); }
    };
    root.classList.add("sf-folding");
    anim = requestAnimationFrame(step);
  }
  function move(dir) {
    const y = anim ? to : scrollY, s = stops();
    let next;
    if (dir > 0) next = s.find(v => v > y + 6); else next = [...s].reverse().find(v => v < y - 6);
    if (next != null) go(next);
  }
  /* a scrollbar drag or a jump from a link: stop gliding and let it be */
  addEventListener("scroll", () => { if (anim && Math.abs(scrollY - setY) > 60) { cancelAnimationFrame(anim); anim = 0; root.classList.remove("sf-folding"); } }, { passive: true });

  const ownsWheel = el => {
    for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    }
    return false;
  };
  addEventListener("wheel", e => {
    if (e.defaultPrevented || e.ctrlKey || document.body.classList.contains("lock") || Math.abs(e.deltaX) > Math.abs(e.deltaY) || ownsWheel(e.target)) return;
    e.preventDefault(); e.stopPropagation();                                 // the fold comes first: the work fan no longer eats the wheel (it still turns by click and arrows)
    /* one gesture moves one fold. A gesture is a run of wheel events with no gap longer than 180ms, so a trackpad's run-on after a swipe
       never moves a second fold, but a fresh swipe always does, even while the page is still travelling (it simply carries on to the next stop) */
    const now = performance.now();
    if (now - lastWheel > 180) { acc = 0; used = false; }
    lastWheel = now;
    if (used) return;
    const dy = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    acc += dy;
    if (Math.abs(acc) < 24) return;
    used = true;
    move(Math.sign(acc)); acc = 0;
  }, { passive: false, capture: true });

  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.body.classList.contains("lock")) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
    const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
    const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
    if (e.key === "Home") { e.preventDefault(); go(0); return; }
    if (e.key === "End") { e.preventDefault(); go(maxY()); return; }
    if (down || up) { e.preventDefault(); if (!e.repeat || !anim) move(down ? 1 : -1); }
  });
  window.SFFolds = { stops, go, move };
})();
