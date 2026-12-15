/* The team (home). One tile per designer, 256 of them: a rounded photo, the studio's logo on the photo, the name underneath.
   Two states, one scroll apart:
     1. the sign: the tiles stand in the shape of "250", seen from far away;
     2. the wall: the camera pushes in and the tiles become a grid that runs on in every direction. Drag it any way
        (or move the pointer towards an edge) and it slides; left alone it drifts slowly.
   Filter by studio with the chips: the wall re-forms with only that studio's people.
   People come from SF.team when it exists: [{ name, role, studio, photo }]. Until then: stand-in photos and [bracketed] names,
   shared out over the studios by headcount. Studio logos: assets/studio-logos (Kolkata has none yet, so it shows its name). */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;
  const LOGO = { mumbai: "khopchaa", pune: "wada", gurugram: "chaupaal", bengaluru: "namma-studio", hyderabad: "m", chennai: "madras-studio" };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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

  /* people, shared out over the studios in proportion to headcount */
  const ST = (window.SF && SF.studios) ? SF.studios.map(s => ({ slug: s.slug, name: s.name, count: s.count || 1 })) : [{ slug: "", name: "Studio", count: 1 }];
  const total = ST.reduce((a, s) => a + s.count, 0);
  const studioOf = []; let left = N;
  ST.forEach((s, k) => { const n = k === ST.length - 1 ? left : Math.round((s.count / total) * N); left -= n; for (let j = 0; j < n; j++) studioOf.push(s); });
  for (let i = studioOf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [studioOf[i], studioOf[j]] = [studioOf[j], studioOf[i]]; }
  const people = (window.SF && Array.isArray(SF.team) && SF.team.length) ? SF.team.slice(0, N) : [];
  for (let i = people.length; i < N; i++) people.push({ name: "[Name]", role: "[Role]", studio: studioOf[i].name });
  people.forEach((p, i) => { p.photo = p.photo || `assets/people/leader-${(i * 5) % 8 + 1}.jpg`; p.st = ST.find(s => s.name === p.studio) || ST[0]; });

  host.innerHTML = `
    <div class="tw-head"><h2 class="tw-title">250+ designers<span class="tw-dot">.</span></h2>
      <div class="tw-filter" role="group" aria-label="Filter by studio"><button type="button" class="on" data-s="">All</button>${ST.map(s => `<button type="button" data-s="${esc(s.slug)}">${esc(s.name)}</button>`).join("")}</div></div>
    <div class="tw-field" role="list" aria-label="Everyone on the team"></div>
    <p class="tw-hint" aria-hidden="true">Drag the wall any way.</p>`;
  const field = host.querySelector(".tw-field"), chips = [...host.querySelectorAll(".tw-filter button")];

  const B = people.map((p, i) => {
    const el = document.createElement("div");
    el.className = "tw-b"; el.setAttribute("role", "listitem");
    const logo = LOGO[p.st.slug];
    el.innerHTML = `<div class="tw-ph"><img src="${p.photo}" alt="" width="200" height="200" decoding="async" draggable="false"><span class="tw-logo">${logo ? `<img src="assets/studio-logos/${logo}.png" alt="${esc(p.st.name)} studio" draggable="false">` : `<b>${esc(p.st.name)}</b>`}</span></div><span class="tw-name"><b>${esc(p.name)}</b>${esc(p.role)} · ${esc(p.st.name)}</span>`;
    field.append(el);
    return { el, p, cell: cells[i], w: null, show: true, o: 1 };
  });
  for (let i = B.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = B[i].cell; B[i].cell = B[j].cell; B[j].cell = t; }

  /* sizes, recomputed on resize or when the filter changes */
  let W = 0, H = 0, pitch = 0, nx0 = 0, ny0 = 0, T = 120, cw = 0, ch = 0, WW = 0, WH = 0, pan = true, filter = "";
  function measure() {
    const r = field.getBoundingClientRect();
    W = r.width; H = r.height;
    pitch = Math.min((W * 0.9) / GRID_W, (H * 0.7) / ROWS);
    nx0 = (W - pitch * GRID_W) / 2 + pitch / 2; ny0 = (H - pitch * ROWS) / 2 + pitch / 2;
    T = Math.max(96, Math.min(150, W / 10.5));                                // photo size on the wall
    cw = T + 18; ch = T + 62;                                                 // a tile with its name underneath
    const list = B.filter(b => (b.show = !filter || b.p.st.slug === filter));
    const n = list.length, C = Math.max(1, Math.ceil(Math.sqrt(n * 1.7 * ch / cw))), R = Math.ceil(n / C);
    WW = C * cw; WH = R * ch;
    pan = WW > W + cw && WH > H + ch * 0.5;                                   // a small studio fits on the screen: then it simply sits in the middle
    list.forEach((b, k) => { b.w = [(k % C + 0.5) * cw, (Math.floor(k / C) + 0.5) * ch - 22]; });
    B.forEach(b => { b.el.style.width = b.el.style.height = T + "px"; b.el.style.marginLeft = b.el.style.marginTop = -T / 2 + "px"; });
    host.classList.toggle("can-pan", pan);
  }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let m = 0, visible = false;
  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    visible = r.bottom > 0 && r.top < innerHeight;
    host.classList.toggle("is-live", visible);
    m = ss(0.04, 0.96, clamp(-r.top / span));
    host.classList.toggle("is-sign", m < 0.02);
    host.classList.toggle("is-wall", m > 0.98);
  }

  /* the pan: drag with a little throw at the end, a slow drift when left alone, a push towards whichever edge the pointer is near */
  let px = 0, py = 0, vx = 0, vy = 0, drag = null, dragged = false, ptr = null, hover = false;
  const wrap = (v, size) => ((v % size) + size) % size;
  field.addEventListener("pointerdown", e => { if (!host.classList.contains("is-wall") || !pan || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, px, py, hx: [] }; dragged = false; });
  addEventListener("pointermove", e => {
    ptr = { x: e.clientX, y: e.clientY };
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; host.classList.add("is-drag"); try { field.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!dragged) return;
    px = drag.px + dx; py = drag.py + dy;
    drag.hx.push([performance.now(), px, py]); if (drag.hx.length > 6) drag.hx.shift();
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    if (dragged && drag.hx.length > 1) { const a = drag.hx[0], z = drag.hx[drag.hx.length - 1], dt = Math.max(16, z[0] - a[0]) / 1000; vx = (z[1] - a[1]) / dt; vy = (z[2] - a[2]) / dt; }
    drag = null; host.classList.remove("is-drag");
  });
  document.addEventListener("mouseleave", () => (ptr = null));
  field.addEventListener("pointerover", e => { hover = !!e.target.closest(".tw-b"); });
  field.addEventListener("pointerleave", () => { hover = false; });

  let last = 0, raf = 0;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (m > 0.98 && pan && !drag && !reduce) {
      vx *= Math.exp(-dt * 2.4); vy *= Math.exp(-dt * 2.4);
      let ex = 0, ey = 0;
      if (ptr && !coarse) {
        const r = field.getBoundingClientRect(), band = Math.min(W, H) * 0.14, lx = ptr.x - r.left, ly = ptr.y - r.top;
        if (lx >= 0 && lx <= W && ly >= 0 && ly <= H) {
          if (lx < band) ex = (1 - lx / band) * 260; else if (lx > W - band) ex = -(1 - (W - lx) / band) * 260;
          if (ly < band) ey = (1 - ly / band) * 260; else if (ly > H - band) ey = -(1 - (H - ly) / band) * 260;
        }
      }
      const drift = hover ? 0 : 1;                                           // it holds still while you are looking at someone
      px += (-9 * drift + vx + ex) * dt; py += (-5 * drift + vy + ey) * dt;
    }
    const zoom = 1 + 2.2 * ss(0, 0.6, m), morph = ss(0.25, 1, m), tiny = (pitch * 0.86) / T * zoom;
    for (const b of B) {
      b.o += ((b.show ? 1 : 0) - b.o) * Math.min(1, dt * 9);
      const nx = W / 2 + (nx0 + b.cell[0] * pitch - W / 2) * zoom, ny = H / 2 + (ny0 + b.cell[1] * pitch - H / 2) * zoom;
      let wx = nx, wy = ny;
      if (b.w) {
        if (pan) { wx = wrap(b.w[0] + px - W / 2 + WW / 2, WW) - WW / 2 + W / 2; wy = wrap(b.w[1] + py - H / 2 + WH / 2, WH) - WH / 2 + H / 2; }
        else { wx = b.w[0] + (W - WW) / 2; wy = b.w[1] + Math.max(0, (H - WH) / 2); }
      }
      const k = clamp(morph * 1.3 - Math.hypot(wx - W / 2, wy - H / 2) / Math.hypot(W, H) * 0.3);
      /* someone filtered out stays in the number, but leaves the wall */
      const x = nx + (wx - nx) * k, y = ny + (wy - ny) * k, s = tiny + (1 - tiny) * k, op = b.show ? 1 : 1 - k * (1 - b.o) - (b.o < 0.02 ? k : 0);
      b.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      b.el.style.opacity = b.show ? (b.o + (1 - b.o) * (1 - k)).toFixed(3) : Math.max(0, 1 - k * (1 - b.o)).toFixed(3);
      b.el.style.pointerEvents = b.show ? "" : "none";
    }
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  chips.forEach(c => c.addEventListener("click", () => {
    filter = c.dataset.s; chips.forEach(x => x.classList.toggle("on", x === c));
    px = py = vx = vy = 0; measure(); kick();
  }));

  measure(); readScroll(); kick();
  addEventListener("resize", () => { measure(); readScroll(); kick(); }, { passive: true });
  addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  window.SFTeamWall = { count: N };
})();
