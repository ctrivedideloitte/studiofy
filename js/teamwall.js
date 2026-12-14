/* The team (home). One bubble per designer, 256 of them, and a field of faint stars behind.
   Pinned while you scroll through it:
     1. the sign: the bubbles stand in the shape of "250", seen from far away;
     2. zoom: the camera pushes into the number until its bubbles fill the screen, then they loosen into a spiral;
     3. the galaxy: every designer turning slowly on one disc, the near ones bigger than the far ones.
   Hover a bubble (tap on touch, or tab to it) in the sign or in the galaxy and it flips from the illustration to the real photo.
   While someone is open the galaxy holds still. Scrolling back up runs the zoom backwards.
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
    <p class="tw-hint" aria-hidden="true">${coarse ? "Tap" : "Hover"} anyone to meet them.</p>`;
  const field = host.querySelector(".tw-field"), cv = host.querySelector(".tw-stars"), ctx = cv.getContext("2d");

  /* the galaxy: two arms of a loose spiral on a tilted disc. g = [radius 0..1, angle, height] */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const spiral = core => {
    const r = core ? Math.pow(Math.random(), 1.6) * 0.28 : 0.12 + Math.pow(Math.random(), 0.8) * 0.88;
    const arm = Math.random() < 0.5 ? 0 : Math.PI;
    return [r * (1 + gauss() * 0.08), arm + r * 4.2 + gauss() * (0.6 + 0.35 * (1 - r)), gauss() * 0.05];
  };

  /* shuffle which cell each person stands in, so the number is a mix */
  const order = people.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

  const B = people.map((p, i) => {
    const el = document.createElement("div");
    el.className = "tw-b"; el.setAttribute("role", "listitem"); el.tabIndex = 0;
    el.setAttribute("aria-label", `${p.name}, ${p.role}`);
    el.innerHTML = `<div class="tw-in"><img class="tw-f" src="${p.illo}" alt="" width="200" height="200" decoding="async"><img class="tw-k" alt="" width="200" height="200" decoding="async"></div><span class="tw-name"><b>${p.name}</b>${p.role}</span>`;
    field.append(el);
    return { el, p, cell: cells[order[i]], g: spiral(i % 5 === 0), x: 0, y: 0, s: 1, z: -1, ld: false };
  });
  const STARS = Array.from({ length: reduce ? 0 : 520 }, () => { const g = spiral(Math.random() < 0.3); return { g: [g[0] * 1.35, g[1], g[2]], a: rnd(0.15, 0.55), r: rnd(0.5, 1.4) }; });

  /* sizes, recomputed on resize */
  let W = 0, H = 0, pitch = 0, gx = 0, gy = 0, big = 0, R = 0, dpr = 1, oy = 0;
  function measure() {
    const r = field.getBoundingClientRect(), sr = host.getBoundingClientRect();
    W = r.width; H = r.height; oy = r.top - sr.top;
    pitch = Math.min((W * 0.9) / GRID_W, (H * 0.6) / ROWS);
    gx = (W - pitch * GRID_W) / 2 + pitch / 2;
    gy = (H - pitch * ROWS) / 2 + pitch / 2 + H * 0.07;                     // a little below centre, clear of the title
    big = Math.max(40, Math.min(84, Math.sqrt((W * H * 0.3) / N) * 1.15));
    R = Math.max(W, H * 1.4) * 0.47;                                          // galaxy radius: the disc just touches the edges
    B.forEach(b => { b.el.style.width = b.el.style.height = big + "px"; b.el.style.marginLeft = b.el.style.marginTop = -big / 2 + "px"; });
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = sr.width * dpr; cv.height = sr.height * dpr;
    cv.style.width = sr.width + "px"; cv.style.height = sr.height + "px";
  }

  /* scroll: 0 at the top of the pinned stretch, 1 at the bottom. m: 0 = the sign, 1 = the galaxy */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let m = 0, visible = false;
  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    const prog = clamp(-r.top / span);
    visible = r.bottom > 0 && r.top < innerHeight;
    m = ss(0.16, 0.72, prog);
    const moving = m >= 0.02 && m <= 0.98;
    host.classList.toggle("is-sign", m < 0.02);
    host.classList.toggle("is-galaxy", m > 0.98);
    host.classList.toggle("is-moving", moving);
    if (moving) closeAll();
  }

  let rot = 0, last = 0, raf = 0, held = null;
  const TILT = 0.58;
  function project(g, scale) {                                                // a point on the disc, turned and tilted, to screen
    const a = g[1] + rot, rr = g[0] * R * scale;
    return [W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr * TILT + g[2] * R * scale, (Math.sin(a) * g[0] + 1) / 2];   // depth: 0 far (top), 1 near (bottom)
  }
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (!reduce && !held) rot += dt * 0.045;                                  // about one turn every two and a half minutes

    /* the zoom: the number grows past the screen (zoom), then loosens into the disc (morph) */
    const zoom = 1 + 2.6 * ss(0, 0.55, m), morph = ss(0.3, 1, m);
    const camIn = 1.8 - 0.8 * morph;                                          // the galaxy arrives from close up and settles back
    const tiny = (pitch * 0.86) / big;
    for (const b of B) {
      if (b === held) continue;
      const nx = W / 2 + (gx + b.cell[0] * pitch - W / 2) * zoom, ny = H / 2 + (gy + b.cell[1] * pitch - H / 2) * zoom;
      const [px, py, depth] = project(b.g, camIn);
      const lag = clamp(morph * 1.25 - (1 - b.g[0]) * 0.25);                  // the outer ones leave first, like a burst
      b.x = nx + (px - nx) * lag; b.y = ny + (py - ny) * lag;
      const sGal = (0.55 + 0.6 * depth) * camIn * 0.95;
      b.s = tiny * zoom + (sGal - tiny * zoom) * lag;
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${b.s.toFixed(3)})`;
      const zi = Math.round(depth * 100 * lag);
      if (zi !== b.z) { b.z = zi; b.el.style.zIndex = zi; }
    }

    /* the stars: faint, behind everyone, turning with the disc and rushing outward during the zoom */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (STARS.length) {
      const sa = 0.25 + 0.75 * ss(0.05, 0.6, m), sz = 0.7 + 1.1 * ss(0, 0.6, m) - 0.35 * morph;
      ctx.fillStyle = "#fff";
      for (const s of STARS) {
        const [x, y, d] = project(s.g, sz);
        ctx.globalAlpha = s.a * sa * (0.5 + d * 0.5);
        ctx.beginPath(); ctx.arc(x, y + oy, s.r * (0.7 + d * 0.6), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  /* meet someone: the bubble stops, comes to the front, grows and flips to the photo */
  function open(b) {
    if (host.classList.contains("is-moving")) return;
    if (!b.ld) { b.el.querySelector(".tw-k").src = b.p.photo; b.ld = true; }
    if (held && held !== b) close(held);
    held = b;
    const s = Math.max(0.2, b.s);
    b.el.style.setProperty("--bs", Math.max(1.6, 1.9 / s).toFixed(3));         // grows to a readable size, whatever size it started at
    b.el.style.setProperty("--is", (1 / s).toFixed(3));
    b.el.classList.add("on");
    kick();
  }
  function close(b) { b.el.classList.remove("on"); if (held === b) held = null; kick(); }
  function closeAll() { if (held) close(held); }
  B.forEach(b => {
    if (!coarse) {
      b.el.addEventListener("pointerenter", () => open(b));
      b.el.addEventListener("pointerleave", () => close(b));
    }
    b.el.addEventListener("click", () => (b.el.classList.contains("on") ? close(b) : open(b)));
    b.el.addEventListener("focus", () => open(b));
    b.el.addEventListener("blur", () => close(b));
  });

  measure(); readScroll(); kick();
  addEventListener("resize", () => { measure(); readScroll(); kick(); }, { passive: true });
  addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  window.SFTeamWall = { count: N };
})();
