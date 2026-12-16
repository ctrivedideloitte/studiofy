/* The team (home). One bubble per designer, 256 of them, over a scatter of faint stars.
   Two states, one fold step apart (js/folds.js moves between them in one gesture):
     1. the sign: the bubbles stand in the shape of "250", seen from far away;
     2. the wall: the camera pushes into the number and the bubbles rearrange into a loose, scattered wall that runs on forever
        in all four directions. Drag it any way (or move the pointer towards an edge) and it slides; left alone it drifts slowly.
   Hover a bubble (tap on touch, or tab to it) in the sign or on the wall and it flips from the illustration to the real photo.
   While someone is open the wall holds still. Going back up runs the zoom backwards.
   People come from SF.team when it exists: [{ name, role, illo, photo }]. Until then: stand-in illustrations (assets/team/illo-NN.svg),
   stand-in photos (assets/people/leader-N.jpg) and [bracketed] names. */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;

  /* the number, cell by cell: 11 columns x 10 rows per digit, strokes four cells thick (2 = 82 cells, 5 = 82, 0 = 92: 256 in all) */
  const ROWS = 10, COLS = 11, GAP = 3;
  const D = {
    "2": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [7, 11] : [0, 4],
    "5": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [0, 4] : [7, 11],
    "0": r => r < 2 || r > 7 ? [0, 11] : null
  };
  const cells = [];
  ["2", "5", "0"].forEach((d, k) => {
    for (let r = 0; r < ROWS; r++) {
      const span = D[d](r), ox = k * (COLS + GAP);
      const cols = span ? Array.from({ length: span[1] - span[0] }, (_, i) => span[0] + i) : [0, 1, 2, 3, 7, 8, 9, 10];
      cols.forEach(c => cells.push([ox + c, r]));
    }
  });
  const GRID_W = COLS * 3 + GAP * 2, N = cells.length;

  const people = (window.SF && Array.isArray(SF.team) && SF.team.length) ? SF.team.slice(0, N) : [];
  for (let i = people.length; i < N; i++) people.push({ name: "[Name]", role: "[Role]" });
  people.forEach((p, i) => {
    p.illo = p.illo || `assets/team/illo-${String((i * 7) % 24 + 1).padStart(2, "0")}.svg`;
    p.photo = p.photo || `assets/people/leader-${(i % 8) + 1}.jpg`;
  });

  host.innerHTML = `
    <canvas class="tw-stars" aria-hidden="true"></canvas>
    <div class="tw-head"><h2 class="tw-title">250+ designers<span class="tw-dot">.</span></h2></div>
    <div class="tw-field" role="list" aria-label="Everyone on the team"></div>
    <p class="tw-hint" aria-hidden="true"><span class="h-sign">${coarse ? "Tap" : "Hover"} anyone to meet them.</span><span class="h-wall">Drag the wall any way. ${coarse ? "Tap" : "Hover"} anyone to meet them.</span></p>`;
  const field = host.querySelector(".tw-field"), cv = host.querySelector(".tw-stars"), ctx = cv.getContext("2d");

  /* the wall: a 16 x 16 grid, every seat nudged off its spot and given its own size, so it reads as a scatter, not a grid */
  const WC = 16, WR = Math.ceil(N / WC);
  const order = people.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const B = people.map((p, i) => {
    const el = document.createElement("div");
    el.className = "tw-b"; el.setAttribute("role", "listitem"); el.tabIndex = 0;
    el.setAttribute("aria-label", `${p.name}, ${p.role}`);
    el.innerHTML = `<div class="tw-in"><img class="tw-f" src="${p.illo}" alt="" width="200" height="200" decoding="async"><img class="tw-k" alt="" width="200" height="200" decoding="async"></div><span class="tw-name"><b>${p.name}</b>${p.role}</span>`;
    field.append(el);
    const seat = order[i];
    return { el, p, cell: cells[i], w: [(seat % WC) + 0.5 + (Math.random() - 0.5) * 0.62, Math.floor(seat / WC) + 0.5 + (Math.random() - 0.5) * 0.62], ws: 0.58 + Math.random() * 0.42, x: 0, y: 0, s: 1, ld: false, vis: true };
  });
  const STARS = Array.from({ length: reduce ? 0 : 420 }, () => ({ x: Math.random(), y: Math.random(), a: 0.12 + Math.random() * 0.4, r: 0.5 + Math.random() * 1.1, k: 0.25 + Math.random() * 0.35 }));

  /* sizes, recomputed on resize */
  let W = 0, H = 0, pitch = 0, gx = 0, gy = 0, big = 0, cell = 0, WW = 0, WH = 0, dpr = 1, oy = 0;
  function measure() {
    const r = field.getBoundingClientRect(), sr = host.getBoundingClientRect();
    W = r.width; H = r.height; oy = r.top - sr.top;
    pitch = Math.min((W * 0.9) / GRID_W, (H * 0.6) / ROWS);
    gx = (W - pitch * GRID_W) / 2 + pitch / 2;
    gy = (H - pitch * ROWS) / 2 + pitch / 2 + H * 0.07;                     // a little below centre, clear of the title
    big = Math.max(64, Math.min(104, W / 14));                               // the biggest bubble on the wall
    cell = big * 1.5; WW = WC * cell; WH = WR * cell;                        // the wall is wider and taller than the screen, then it repeats
    B.forEach(b => { b.el.style.width = b.el.style.height = big + "px"; b.el.style.marginLeft = b.el.style.marginTop = -big / 2 + "px"; });
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = sr.width * dpr; cv.height = sr.height * dpr;
    cv.style.width = sr.width + "px"; cv.style.height = sr.height + "px";
  }

  /* where we are: m 0 = the sign, 1 = the wall */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let m = 0, visible = false;
  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    const prog = clamp(-r.top / span);
    visible = r.bottom > 0 && r.top < innerHeight;
    m = ss(0.04, 0.96, prog);
    const moving = m >= 0.02 && m <= 0.98;
    host.classList.toggle("is-sign", m < 0.02);
    host.classList.toggle("is-wall", m > 0.98);
    host.classList.toggle("is-moving", moving);
    if (moving) closeAll();
  }

  /* the pan: drag with a little throw at the end, a slow drift when left alone, and a push towards whichever edge the pointer is near */
  let px = 0, py = 0, vx = 0, vy = 0, drag = null, dragged = false, ptr = null, held = null;
  const DRIFT = [-9, -5];                                                    // px a second, up and to the left
  const wrap = (v, size) => ((v % size) + size) % size;
  field.addEventListener("pointerdown", e => {
    if (!host.classList.contains("is-wall") || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, px, py, t: performance.now(), hx: [] }; dragged = false;
  });
  addEventListener("pointermove", e => {
    ptr = { x: e.clientX, y: e.clientY };
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; host.classList.add("is-drag"); closeAll(); try { field.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!dragged) return;
    px = drag.px + dx; py = drag.py + dy;
    drag.hx.push([performance.now(), px, py]); if (drag.hx.length > 6) drag.hx.shift();
    kick();
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    if (dragged && drag.hx.length > 1) {                                     // the throw carries on at the speed the finger left with
      const a = drag.hx[0], z = drag.hx[drag.hx.length - 1], dt = Math.max(16, z[0] - a[0]) / 1000;
      vx = (z[1] - a[1]) / dt; vy = (z[2] - a[2]) / dt;
    }
    drag = null; host.classList.remove("is-drag");
    setTimeout(() => (dragged = false), 0);
  });
  document.addEventListener("mouseleave", () => (ptr = null));

  let last = 0, raf = 0;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (m > 0.98 && !drag && !held && !reduce) {
      vx *= Math.exp(-dt * 2.4); vy *= Math.exp(-dt * 2.4);                 // the throw dies away
      let ex = 0, ey = 0;
      if (ptr && !coarse) {                                                  // near an edge: slide that way, faster the closer you are
        const r = field.getBoundingClientRect(), band = Math.min(W, H) * 0.16;
        const lx = ptr.x - r.left, ly = ptr.y - r.top;
        if (lx >= 0 && lx <= W && ly >= 0 && ly <= H) {
          if (lx < band) ex = (1 - lx / band) * 260; else if (lx > W - band) ex = -(1 - (W - lx) / band) * 260;
          if (ly < band) ey = (1 - ly / band) * 260; else if (ly > H - band) ey = -(1 - (H - ly) / band) * 260;
        }
      }
      px += (DRIFT[0] + vx + ex) * dt; py += (DRIFT[1] + vy + ey) * dt;
    }

    const zoom = 1 + 2.4 * ss(0, 0.6, m), morph = ss(0.25, 1, m);
    const tiny = (pitch * 0.86) / big;
    for (const b of B) {
      if (b === held) continue;
      const nx = W / 2 + (gx + b.cell[0] * pitch - W / 2) * zoom, ny = H / 2 + (gy + b.cell[1] * pitch - H / 2) * zoom;
      // the wall seat, repeated forever: take the copy nearest the middle of the screen
      const wx = wrap(b.w[0] * cell + px - W / 2 + WW / 2, WW) - WW / 2 + W / 2;
      const wy = wrap(b.w[1] * cell + py - H / 2 + WH / 2, WH) - WH / 2 + H / 2;
      const k = clamp(morph * 1.3 - Math.hypot(wx - W / 2, wy - H / 2) / Math.hypot(W, H) * 0.3);   // the middle lands first
      b.x = nx + (wx - nx) * k; b.y = ny + (wy - ny) * k;
      b.s = tiny * zoom + (b.ws - tiny * zoom) * k;
      const rr = big * b.s / 2 + 70, vis = b.x > -rr && b.x < W + rr && b.y > -rr && b.y < H + rr;   // off screen: out of the page, so it costs no layer and no paint
      if (vis !== b.vis) { b.vis = vis; b.el.style.display = vis ? "" : "none"; }
      if (vis) b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${b.s.toFixed(3)})`;
    }

    /* the stars: a faint scatter, behind everyone, sliding slower than the wall so there is a sense of depth */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (STARS.length) {
      const al = 0.35 + 0.65 * ss(0.1, 0.8, m), push = 1 + 0.8 * ss(0, 0.6, m) * (1 - morph * 0.6);
      ctx.fillStyle = "#fff";
      for (const s of STARS) {
        let x = wrap(s.x * W + px * s.k, W), y = wrap(s.y * H + py * s.k, H);
        x = W / 2 + (x - W / 2) * push; y = H / 2 + (y - H / 2) * push;
        ctx.globalAlpha = s.a * al;
        ctx.beginPath(); ctx.arc(x, y + oy, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  /* meet someone: the bubble stops, comes to the front, grows and flips to the photo */
  function open(b) {
    if (host.classList.contains("is-moving") || drag) return;
    if (!b.ld) { b.el.querySelector(".tw-k").src = b.p.photo; b.ld = true; }
    if (held && held !== b) close(held);
    held = b;
    const s = Math.max(0.2, b.s);
    b.el.style.setProperty("--bs", Math.max(1.5, 1.7 / s).toFixed(3));        // grows to a readable size, whatever size it started at
    b.el.style.setProperty("--is", (1 / s).toFixed(3));
    clearTimeout(b.flT); b.el.classList.add("fl", "on");
    kick();
  }
  function close(b) { b.el.classList.remove("on"); clearTimeout(b.flT); b.flT = setTimeout(() => b.el.classList.remove("fl"), 800); if (held === b) held = null; kick(); }
  function closeAll() { if (held) close(held); }
  B.forEach(b => {
    if (!coarse) {
      b.el.addEventListener("pointerenter", () => open(b));
      b.el.addEventListener("pointerleave", () => close(b));
    }
    b.el.addEventListener("click", e => { if (dragged) { e.preventDefault(); return; } (b.el.classList.contains("on") ? close(b) : open(b)); });
    b.el.addEventListener("focus", () => open(b));
    b.el.addEventListener("blur", () => close(b));
  });

  measure(); readScroll(); kick();
  addEventListener("resize", () => { measure(); readScroll(); kick(); }, { passive: true });
  addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  window.SFTeamWall = { count: N };
})();
