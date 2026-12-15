/* The team (home). One tile per designer, 256 of them: rounded squares with the person's photo.
   Two states, one scroll apart:
     1. the sign: the tiles stand in the shape of "250", seen from far away;
     2. the wall: the camera pushes in and the tiles settle into one bento grid that fits the screen (a few people get a double tile). No endless scroll.
   Hover a tile (tap on touch, or tab to it), in the sign or on the wall: it grows and flips to its studio's logo, with the name underneath.
   People come from SF.team when it exists: [{ name, role, studio, photo }]. Until then: stand-in photos (assets/people/leader-N.jpg)
   and [bracketed] names, shared out over the studios by headcount. Studio logos: assets/studio-logos (Kolkata has none yet, so it shows its name). */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;
  const LOGO = { mumbai: "khopchaa", pune: "wada", gurugram: "chaupaal", bengaluru: "namma-studio", hyderabad: "m", chennai: "madras-studio" };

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
  const GRID_W = COLS * 3 + GAP * 2, N = cells.length, BIG = 10;

  /* people, shared out over the studios in proportion to headcount */
  const ST = (window.SF && SF.studios) ? SF.studios.map(s => ({ slug: s.slug, name: s.name, count: s.count || 1 })) : [{ slug: "", name: "Studio", count: 1 }];
  const total = ST.reduce((a, s) => a + s.count, 0);
  const studioOf = []; let left = N;
  ST.forEach((s, k) => { const n = k === ST.length - 1 ? left : Math.round((s.count / total) * N); left -= n; for (let j = 0; j < n; j++) studioOf.push(s); });
  for (let i = studioOf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [studioOf[i], studioOf[j]] = [studioOf[j], studioOf[i]]; }
  const people = (window.SF && Array.isArray(SF.team) && SF.team.length) ? SF.team.slice(0, N) : [];
  for (let i = people.length; i < N; i++) people.push({ name: "[Name]", role: "[Role]", studio: studioOf[i].name });
  people.forEach((p, i) => {
    p.photo = p.photo || `assets/people/leader-${(i * 5) % 8 + 1}.jpg`;
    p.st = ST.find(s => s.name === p.studio) || ST[0];
  });

  host.innerHTML = `
    <div class="tw-head"><h2 class="tw-title">250+ designers<span class="tw-dot">.</span></h2></div>
    <div class="tw-field" role="list" aria-label="Everyone on the team"></div>
    <p class="tw-hint" aria-hidden="true">${coarse ? "Tap" : "Hover"} anyone to meet them.</p>`;
  const field = host.querySelector(".tw-field");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const B = people.map((p, i) => {
    const el = document.createElement("div");
    el.className = "tw-b"; el.setAttribute("role", "listitem"); el.tabIndex = 0;
    el.setAttribute("aria-label", `${p.name}, ${p.role}, ${p.st.name} studio`);
    const logo = LOGO[p.st.slug];
    el.innerHTML = `<div class="tw-in"><img class="tw-f" src="${p.photo}" alt="" width="200" height="200" decoding="async"><div class="tw-k">${logo ? `<img src="assets/studio-logos/${logo}.png" alt="">` : `<b>${esc(p.st.name)}</b>`}</div></div><span class="tw-name"><b>${esc(p.name)}</b>${esc(p.role)} · ${esc(p.st.name)}</span>`;
    field.append(el);
    return { el, p, cell: cells[i], big: i < BIG, gx: 0, gy: 0, base: 40, x: 0, y: 0, s: 1 };
  });
  /* who stands where in the number is shuffled, so the double tiles are not all in the "2" */
  for (let i = B.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = B[i].cell; B[i].cell = B[j].cell; B[j].cell = t; }

  /* sizes, recomputed on resize: the number, and a bento grid that fits the screen */
  let W = 0, H = 0, pitch = 0, nx0 = 0, ny0 = 0;
  function measure() {
    const r = field.getBoundingClientRect();
    W = r.width; H = r.height;
    pitch = Math.min((W * 0.9) / GRID_W, (H * 0.7) / ROWS);
    nx0 = (W - pitch * GRID_W) / 2 + pitch / 2; ny0 = (H - pitch * ROWS) / 2 + pitch / 2;
    /* the largest square cell for which the grid still holds everyone (a double tile takes four cells) */
    const need = N + BIG * 3, aw = W * 0.955, ah = H * 0.94;
    let s = 140, C = 1, R = 1;
    for (; s > 12; s -= 0.5) { C = Math.floor(aw / s); R = Math.floor(ah / s); if (C * R >= need + 2 && C >= 4 && R >= 4) break; }
    const gap = Math.max(3, s * 0.1), ox = (W - C * s) / 2, oy = (H - R * s) / 2;
    const used = Array.from({ length: R }, () => new Array(C).fill(false));
    /* double tiles first, spread over the grid on a coarse lattice so they never touch */
    const bigs = B.filter(b => b.big);
    const slots = [];
    for (let y = 0; y + 1 < R; y += 3) for (let x = (y / 3) % 2 ? 2 : 0; x + 1 < C; x += 4) slots.push([x, y]);
    slots.sort((a, b) => ((a[0] * 7 + a[1] * 13) % 11) - ((b[0] * 7 + b[1] * 13) % 11));
    bigs.forEach((b, k) => {
      const q = slots[k % slots.length] || [0, 0];
      b.base = 2 * s - gap; b.gx = ox + (q[0] + 1) * s; b.gy = oy + (q[1] + 1) * s;
      used[q[1]][q[0]] = used[q[1]][q[0] + 1] = used[q[1] + 1][q[0]] = used[q[1] + 1][q[0] + 1] = true;
    });
    const free = [];
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (!used[y][x]) free.push([x, y]);
    B.filter(b => !b.big).forEach((b, k) => { const q = free[k] || free[free.length - 1]; b.base = s - gap; b.gx = ox + (q[0] + 0.5) * s; b.gy = oy + (q[1] + 0.5) * s; });
    B.forEach(b => { b.el.style.width = b.el.style.height = b.base + "px"; b.el.style.marginLeft = b.el.style.marginTop = -b.base / 2 + "px"; });
  }

  /* where we are: m 0 = the sign, 1 = the wall */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let m = -1, visible = false, held = null, raf = 0;
  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    visible = r.bottom > 0 && r.top < innerHeight;
    host.classList.toggle("is-live", visible);
    const nm = ss(0.04, 0.96, clamp(-r.top / span));
    if (nm === m) return false;
    m = nm;
    const moving = m >= 0.02 && m <= 0.98;
    host.classList.toggle("is-sign", m < 0.02);
    host.classList.toggle("is-wall", m > 0.98);
    host.classList.toggle("is-moving", moving);
    if (moving && held) close(held);
    return true;
  }
  function paint() {
    raf = 0;
    const zoom = 1 + 2.2 * ss(0, 0.6, m), morph = ss(0.25, 1, m);
    for (const b of B) {
      if (b === held) continue;
      const nx = W / 2 + (nx0 + b.cell[0] * pitch - W / 2) * zoom, ny = H / 2 + (ny0 + b.cell[1] * pitch - H / 2) * zoom;
      const k = clamp(morph * 1.3 - Math.hypot(b.gx - W / 2, b.gy - H / 2) / Math.hypot(W, H) * 0.3);   // the middle lands first
      const tiny = (pitch * 0.86) / b.base * zoom;
      b.x = nx + (b.gx - nx) * k; b.y = ny + (b.gy - ny) * k; b.s = tiny + (1 - tiny) * k;
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) scale(${b.s.toFixed(3)})`;
    }
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(paint); };

  /* meet someone: the tile comes to the front, grows and flips to the studio's logo */
  function open(b) {
    if (host.classList.contains("is-moving")) return;
    if (held && held !== b) close(held);
    held = b;
    const px = b.base * b.s, want = Math.max(132, Math.min(190, W * 0.11));
    b.el.style.setProperty("--bs", Math.max(1.12, want / px).toFixed(3));     // grows to a readable size, whatever size it started at
    const bs = Math.max(1.12, want / px);
    b.el.style.setProperty("--is", (1 / Math.max(0.05, b.s)).toFixed(3));
    b.el.style.setProperty("--dy", (b.base * bs / 2 + 8 / Math.max(0.05, b.s)).toFixed(1) + "px");
    b.el.classList.add("on");
  }
  function close(b) { b.el.classList.remove("on"); if (held === b) held = null; }
  B.forEach(b => {
    if (!coarse) { b.el.addEventListener("pointerenter", () => open(b)); b.el.addEventListener("pointerleave", () => close(b)); }
    b.el.addEventListener("click", () => (b.el.classList.contains("on") ? close(b) : open(b)));
    b.el.addEventListener("focus", () => open(b));
    b.el.addEventListener("blur", () => close(b));
  });

  measure(); readScroll(); kick();
  addEventListener("resize", () => { measure(); m = -1; readScroll(); kick(); }, { passive: true });
  addEventListener("scroll", () => { const was = visible; if (readScroll() || (visible && !was)) kick(); }, { passive: true });
  window.SFTeamWall = { count: N };
})();
