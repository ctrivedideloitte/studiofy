/* The team (home): an endless wall of small black-and-white portraits, drawn on a canvas, running behind the heading.
   The wall drifts by itself and can be dragged any way. A "250" is always there: the portraits passing through the shape of the number
   are bright, the ones outside it are dimmed, so the number stays put while the faces move through it.
   Hover a portrait (tap on touch): a card comes up at that spot, in colour, larger, with the name, role and studio on a glass label.
   Filter by studio with the chips. People come from SF.team when it exists ([{ name, role, studio, photo }]); until then,
   stand-in photos and [bracketed] names, shared out over the studios by headcount. */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;
  const LOGO = { mumbai: "khopchaa", pune: "wada", gurugram: "chaupaal", bengaluru: "namma-studio", hyderabad: "m", chennai: "madras-studio" };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* the number as a grid of cells: 11 x 10 per digit, strokes four cells thick */
  const ROWS = 10, COLS = 11, GAP = 3, GRID_W = COLS * 3 + GAP * 2;
  const D = {
    "2": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [7, 11] : [0, 4],
    "5": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [0, 4] : [7, 11],
    "0": r => r < 2 || r > 7 ? [0, 11] : null
  };
  const inNum = new Set();
  ["2", "5", "0"].forEach((d, k) => { for (let r = 0; r < ROWS; r++) { const sp = D[d](r), ox = k * (COLS + GAP); (sp ? Array.from({ length: sp[1] - sp[0] }, (_, i) => sp[0] + i) : [0, 1, 2, 3, 7, 8, 9, 10]).forEach(c => inNum.add((ox + c) + "," + r)); } });

  /* people */
  const N = 256;
  const ST = (window.SF && SF.studios) ? SF.studios.map(s => ({ slug: s.slug, name: s.name, count: s.count || 1 })) : [{ slug: "", name: "Studio", count: 1 }];
  const total = ST.reduce((a, s) => a + s.count, 0), studioOf = []; let left = N;
  ST.forEach((s, k) => { const n = k === ST.length - 1 ? left : Math.round((s.count / total) * N); left -= n; for (let j = 0; j < n; j++) studioOf.push(s); });
  for (let i = studioOf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [studioOf[i], studioOf[j]] = [studioOf[j], studioOf[i]]; }
  const all = (window.SF && Array.isArray(SF.team) && SF.team.length) ? SF.team.slice() : [];
  for (let i = all.length; i < N; i++) all.push({ name: "[Name]", role: "[Role]", studio: studioOf[i].name });
  all.forEach((p, i) => { p.photo = p.photo || `assets/people/leader-${(i * 5) % 8 + 1}.jpg`; p.st = ST.find(s => s.name === p.studio) || ST[0]; });
  let people = all;

  host.innerHTML = `
    <canvas class="tw-cv" aria-hidden="true"></canvas>
    <div class="tw-head"><h2 class="tw-title">250+ designers<span class="tw-dot">.</span></h2>
      <div class="tw-filter" role="group" aria-label="Filter by studio"><button type="button" class="on" data-s="">All</button>${ST.map(s => `<button type="button" data-s="${esc(s.slug)}">${esc(s.name)}</button>`).join("")}</div></div>
    <div class="tw-card" aria-live="polite"><img class="tw-cp" alt=""><div class="tw-cl"><span class="tw-clogo"></span><b></b><span class="tw-cr"></span></div></div>
    <p class="tw-hint" aria-hidden="true">Drag the wall any way. ${coarse ? "Tap" : "Hover"} anyone to meet them.</p>`;
  const cv = host.querySelector(".tw-cv"), ctx = cv.getContext("2d"), card = host.querySelector(".tw-card"), chips = [...host.querySelectorAll(".tw-filter button")];

  /* one small grey sprite per photo (rounded corners), made once per size */
  const photos = [...new Set(all.map(p => p.photo))], IMG = {}, SPR = {};
  photos.forEach(src => { const im = new Image(); im.onload = () => { IMG[src] = im; makeSprite(src); kick(); }; im.src = src; });
  let W = 0, H = 0, T = 34, pitch = 38, dpr = 1, nx0 = 0, ny0 = 0;
  function makeSprite(src) {
    const im = IMG[src]; if (!im) return;
    const s = Math.round(T * dpr), c = document.createElement("canvas"); c.width = c.height = s;
    const g = c.getContext("2d"), r = s * 0.24, k = Math.max(s / im.naturalWidth, s / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.beginPath(); g.moveTo(r, 0); g.arcTo(s, 0, s, s, r); g.arcTo(s, s, 0, s, r); g.arcTo(0, s, 0, 0, r); g.arcTo(0, 0, s, 0, r); g.closePath(); g.clip();
    g.drawImage(im, (s - w) / 2, (s - h) * 0.3, w, h);
    try { const d = g.getImageData(0, 0, s, s), a = d.data; for (let i = 0; i < a.length; i += 4) { const v = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; a[i] = a[i + 1] = a[i + 2] = v; } g.putImageData(d, 0, 0); } catch (e) {}
    SPR[src] = c;
  }
  function measure() {
    const r = host.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    pitch = Math.max(26, Math.min((W * 0.92) / GRID_W, (H * 0.62) / ROWS)); T = pitch * 0.88;      // one portrait per cell of the number
    nx0 = (W - pitch * GRID_W) / 2; ny0 = (H - pitch * ROWS) / 2 + H * 0.06;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    photos.forEach(makeSprite);
  }

  /* who sits at a wall cell: the list repeats for ever, shuffled by row so the same face is never next to itself */
  const who = (c, r) => { const n = people.length; return people[(((c * 7 + r * 13 + (r * r) % 5) % n) + n) % n]; };

  let px = 0, py = 0, vx = 0, vy = 0, drag = null, dragged = false, ptr = null, held = null, visible = false, raf = 0, last = 0;
  function draw(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (!drag && !held && !reduce) { vx *= Math.exp(-dt * 2.4); vy *= Math.exp(-dt * 2.4); px += (-10 + vx) * dt; py += (-5 + vy) * dt; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    /* the wall is laid on the number's own grid, so a portrait is either in a cell of the number or not; it brightens as it slides in */
    const ox = ((px % pitch) + pitch) % pitch, oy = ((py % pitch) + pitch) % pitch, c0 = Math.floor(-px / pitch), r0 = Math.floor(-py / pitch);
    const gx = nx0 % pitch, gy = ny0 % pitch;
    for (let j = -1; j * pitch < H + pitch; j++) for (let i = -1; i * pitch < W + pitch; i++) {
      const x = i * pitch + ox + gx - pitch, y = j * pitch + oy + gy - pitch, cx = x + pitch / 2, cy = y + pitch / 2;
      const p = who(i + c0, j + r0), sp = SPR[p.photo]; if (!sp) continue;
      const nc = Math.floor((cx - nx0) / pitch), nr = Math.floor((cy - ny0) / pitch);
      ctx.globalAlpha = inNum.has(nc + "," + nr) ? 1 : 0.2;
      ctx.drawImage(sp, x + (pitch - T) / 2, y + (pitch - T) / 2, T, T);
    }
    ctx.globalAlpha = 1;
    if (visible && !reduce && !held) raf = requestAnimationFrame(draw);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(draw); } };

  /* which portrait is under a point */
  function at(mx, my) {
    const gx = nx0 % pitch, gy = ny0 % pitch, ox = ((px % pitch) + pitch) % pitch, oy = ((py % pitch) + pitch) % pitch;
    const i = Math.floor((mx - ox - gx + pitch) / pitch), j = Math.floor((my - oy - gy + pitch) / pitch);
    return { p: who(i + Math.floor(-px / pitch), j + Math.floor(-py / pitch)), x: i * pitch + ox + gx - pitch + pitch / 2, y: j * pitch + oy + gy - pitch + pitch / 2, key: i + ":" + j };
  }
  function show(h) {
    if (held && held.key === h.key) return;
    held = h; const p = h.p, logo = LOGO[p.st.slug];
    card.querySelector(".tw-cp").src = p.photo;
    card.querySelector("b").textContent = p.name; card.querySelector(".tw-cr").textContent = `${p.role} · ${p.st.name}`;
    card.querySelector(".tw-clogo").innerHTML = logo ? `<img src="assets/studio-logos/${logo}.png" alt="">` : "";
    const cw = card.offsetWidth, chh = card.offsetHeight;
    card.style.left = Math.max(12, Math.min(W - cw - 12, h.x - cw / 2)) + "px"; card.style.top = Math.max(12, Math.min(H - chh - 12, h.y - chh / 2)) + "px";
    card.style.transformOrigin = `${h.x - parseFloat(card.style.left)}px ${h.y - parseFloat(card.style.top)}px`;
    card.classList.add("on");
  }
  function hide() { if (!held) return; held = null; card.classList.remove("on"); kick(); }

  const local = e => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, px, py, hx: [] }; dragged = false; });
  addEventListener("pointermove", e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; hide(); host.classList.add("is-drag"); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
      if (dragged) { px = drag.px + dx; py = drag.py + dy; drag.hx.push([performance.now(), px, py]); if (drag.hx.length > 6) drag.hx.shift(); kick(); }
      return;
    }
    if (coarse || !visible) return;
    if (e.target === cv) { const [mx, my] = local(e); show(at(mx, my)); } else if (!card.contains(e.target)) hide();
  });
  addEventListener("pointerup", e => {
    if (!drag) return;
    if (dragged && drag.hx.length > 1) { const a = drag.hx[0], z = drag.hx[drag.hx.length - 1], dt = Math.max(16, z[0] - a[0]) / 1000; vx = (z[1] - a[1]) / dt; vy = (z[2] - a[2]) / dt; }
    else if (coarse && e.target === cv) { const [mx, my] = local(e); const h = at(mx, my); held && held.key === h.key ? hide() : show(h); }
    drag = null; host.classList.remove("is-drag"); kick();
  });
  card.addEventListener("pointerleave", hide);
  host.addEventListener("pointerleave", hide);

  chips.forEach(c => c.addEventListener("click", () => {
    chips.forEach(x => x.classList.toggle("on", x === c)); hide();
    people = c.dataset.s ? all.filter(p => p.st.slug === c.dataset.s) : all; if (!people.length) people = all;
    kick();
  }));

  function vis() { const r = sec.getBoundingClientRect(); const v = r.bottom > 0 && r.top < innerHeight; if (v !== visible) { visible = v; if (!v) hide(); } kick(); }
  measure(); vis();
  addEventListener("resize", () => { measure(); vis(); }, { passive: true });
  addEventListener("scroll", vis, { passive: true });
  window.SFTeamWall = { count: N };
})();
