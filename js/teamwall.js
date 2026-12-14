/* The team wall (home). One bubble per person, 256 of them. It tells the Summit's line, "every studio, one floor", in three steps while pinned:
     1. 250+ designers: the bubbles gather into the number "250", seen from far away;
     2. Seven studios: they split into one cluster per studio, sized by that studio's headcount (SF.studios[].count), with its name and number;
     3. One floor: the clusters let go and everyone mixes on one floor, drifting. Hover one (tap on touch) and it stops, grows and flips from the illustration to the real photo.
   Every bubble keeps drifting underneath the whole time, so scrolling back up or down just changes how much of the number shows: nothing jumps.
   People come from SF.team when it exists: [{ name, role, studio, illo, photo }]. Until then: stand-in illustrations (assets/team/illo-NN.svg)
   and stand-in photos (assets/people/leader-N.jpg), with [bracketed] names. */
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
  const GRID_W = COLS * 3 + GAP * 2;
  const N = cells.length;

  const ST = (window.SF && SF.studios) ? SF.studios.map(s => ({ name: s.name, count: s.count || 1 })) : [{ name: "Studio", count: 1 }];
  /* seats per studio: the 256 bubbles shared out in proportion to each studio's headcount */
  const total = ST.reduce((a, s) => a + s.count, 0);
  let left = N;
  ST.forEach((s, k) => { s.seats = k === ST.length - 1 ? left : Math.round((s.count / total) * N); left -= s.seats; });
  const studioOf = []; ST.forEach((s, k) => { for (let j = 0; j < s.seats; j++) studioOf.push(k); });
  const people = (window.SF && Array.isArray(SF.team) && SF.team.length) ? SF.team.slice(0, N) : [];
  for (let i = people.length; i < N; i++) people.push({ name: "[Name]", role: "[Role]", studio: ST[studioOf[i]].name });
  people.forEach((p, i) => { p.k = Math.max(0, ST.findIndex(s => s.name === p.studio)); });
  people.forEach((p, i) => {
    p.illo = p.illo || `assets/team/illo-${String((i * 7) % 24 + 1).padStart(2, "0")}.svg`;
    p.photo = p.photo || `assets/people/leader-${(i % 8) + 1}.jpg`;
  });

  /* the numbers in the cells go out in a shuffled order, so people from one studio are not all in one digit */
  const order = people.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

  host.innerHTML = `
    <div class="tw-head">
      <p class="tw-kicker">Experience Summit · ${(window.SF && SF.summit && SF.summit.city) || "Hyderabad"}</p>
      <h2 class="tw-title" aria-label="250+ designers. Seven studios. One floor."><span class="tw-t tw-t1">250+ designers.</span><span class="tw-t tw-t2">${["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"][ST.length] || ST.length} studios.</span><span class="tw-t tw-t3">One floor.</span></h2>
    </div>
    <div class="tw-field" role="list" aria-label="Everyone on the team"></div>
    <div class="tw-labels" aria-hidden="true">${ST.map(s => `<span class="tw-lab"><b>${s.name}</b>${s.count}</span>`).join("")}</div>
    <p class="tw-hint" aria-hidden="true">${coarse ? "Tap" : "Hover"} anyone to meet them.</p>`;
  const field = host.querySelector(".tw-field"), labs = [...host.querySelectorAll(".tw-lab")];
  host.querySelector(".tw-labels").style.top = getComputedStyle(field).top;

  const B = people.map((p, i) => {
    const el = document.createElement("div");
    el.className = "tw-b"; el.setAttribute("role", "listitem"); el.tabIndex = 0;
    el.setAttribute("aria-label", `${p.name}, ${p.role}, ${p.studio}`);
    el.innerHTML = `<div class="tw-in"><img class="tw-f" src="${p.illo}" alt="" width="200" height="200" decoding="async"><img class="tw-k" alt="" width="200" height="200" decoding="async"></div><span class="tw-name"><b>${p.name}</b>${p.role} · ${p.studio}</span>`;
    field.append(el);
    const ang = Math.random() * Math.PI * 2, sp = 10 + Math.random() * 16;   // px a second
    return { el, p, k: p.k, cell: cells[order[i]], cl: [0, 0], x: Math.random(), y: Math.random(), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, s: 0.62 + Math.random() * 0.38, hold: false, ld: false };
  });

  /* sizes, recomputed on resize */
  let W = 0, H = 0, pitch = 0, gx = 0, gy = 0, big = 0, cp = 0;
  function measure() {
    const r = field.getBoundingClientRect();
    W = r.width; H = r.height;
    pitch = Math.min((W * 0.92) / GRID_W, (H * 0.62) / ROWS);
    gx = (W - pitch * GRID_W) / 2 + pitch / 2;
    gy = (H - pitch * ROWS) / 2 + pitch / 2 + H * 0.04;
    big = Math.max(34, Math.min(76, Math.sqrt((W * H * 0.34) / N) * 1.12));   // biggest drifting bubble: together they cover about a third of the screen
    /* clusters: one per studio, in a row, each a sunflower of its people; area follows headcount */
    const rad = st => Math.sqrt(st.seats) * 0.56;                                // radius in pitches
    const sumD = ST.reduce((a, st) => a + rad(st) * 2 + 1.2, 0);
    cp = Math.min((W * 0.94) / sumD, (H * 0.62) / (rad(ST.reduce((a, b) => (a.seats > b.seats ? a : b))) * 2));
    let cx = (W - sumD * cp) / 2;
    const cy = H * 0.5;
    ST.forEach(st => { const r = rad(st) * cp; st.cx = cx + 0.6 * cp + r; st.cy = cy; st.r = r; cx += r * 2 + 1.2 * cp; });
    const seen = ST.map(() => 0);
    B.forEach(b => {
      const st = ST[b.k], j = seen[b.k]++, a = j * 2.39996, rr = cp * 0.56 * Math.sqrt(j + 0.5);
      b.cl = [st.cx + Math.cos(a) * rr, st.cy + Math.sin(a) * rr];
    });
    labs.forEach((l, k) => { const st = ST[k]; l.style.transform = `translate(${st.cx.toFixed(1)}px, ${(st.cy + st.r + cp * 1.1).toFixed(1)}px) translateX(-50%)`; });
    B.forEach(b => { b.el.style.width = b.el.style.height = big + "px"; b.el.style.marginLeft = b.el.style.marginTop = -big / 2 + "px"; });
  }

  /* scroll: 0 at the top of the pinned stretch, 1 at the bottom */
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let prog = 0, wN = 0, wC = 0, mix = 1, visible = false;
  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    prog = Math.min(1, Math.max(0, -r.top / span));
    visible = r.bottom > 0 && r.top < innerHeight;
    /* how much of each layout shows: the number, the studio clusters, the free floor. They always add up to 1 */
    const toNum = ss(0.02, 0.2, prog), toCl = ss(0.34, 0.5, prog), toFree = ss(0.66, 0.82, prog);
    wN = toNum * (1 - toCl); wC = toCl * (1 - toFree); mix = 1 - wN - wC;
    const stage = toFree > 0.5 ? 3 : toCl > 0.5 ? 2 : 1;
    host.dataset.stage = stage;
    host.classList.toggle("is-free", mix > 0.95);
  }

  /* a light push apart, so the drifting bubbles overlap a little but don't pile up */
  function separate() {
    const minD = big * 0.82;
    for (let i = 0; i < N; i++) {
      const a = B[i]; if (a.hold) continue;
      for (let j = i + 1; j < N; j++) {
        const b = B[j];
        let dx = (b.x - a.x) * W, dy = (b.y - a.y) * H;
        const lim = minD * (a.s + b.s) / 2;
        if (Math.abs(dx) > lim || Math.abs(dy) > lim) continue;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= lim) continue;
        const push = (lim - d) / d * 0.02;
        dx *= push; dy *= push;
        a.x -= dx / W; a.y -= dy / H;
        if (!b.hold) { b.x += dx / W; b.y += dy / H; }
      }
    }
  }

  let last = 0, raf = 0;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (!reduce) {
      for (const b of B) {
        if (b.hold) continue;
        b.x += (b.vx * dt) / W; b.y += (b.vy * dt) / H;
        const mx = (big * b.s) / 2 / W, my = (big * b.s) / 2 / H;      // bounce off the edges, like air hockey played very slowly
        if (b.x < mx) { b.x = mx; b.vx = Math.abs(b.vx); } else if (b.x > 1 - mx) { b.x = 1 - mx; b.vx = -Math.abs(b.vx); }
        if (b.y < my) { b.y = my; b.vy = Math.abs(b.vy); } else if (b.y > 1 - my) { b.y = 1 - my; b.vy = -Math.abs(b.vy); }
      }
      if (mix > 0.2) separate();
    }
    const tiny = (pitch * 0.86) / big;
    for (let i = 0; i < N; i++) {
      const b = B[i];
      // each bubble leaves or arrives a touch after its neighbour, so the number assembles in a sweep rather than all at once
      const nx = gx + b.cell[0] * pitch, ny = gy + b.cell[1] * pitch;
      const wn = wN, wc = wC, wf = 1 - wn - wc;
      const x = nx * wn + b.cl[0] * wc + b.x * W * wf, y = ny * wn + b.cl[1] * wc + b.y * H * wf;
      const s = tiny * wn + ((cp * 0.86) / big) * wc + b.s * wf;
      b.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    }
    if (visible) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  /* meet someone: the bubble stops, comes to the front, grows and flips to the photo */
  function open(b) {
    if (!host.classList.contains("is-free")) return;
    if (!b.ld) { b.el.querySelector(".tw-k").src = b.p.photo; b.ld = true; }
    B.forEach(o => { if (o !== b && o.hold) close(o); });
    b.el.style.setProperty("--is", (1 / b.s).toFixed(3));
    b.hold = true; b.el.classList.add("on");
  }
  function close(b) { b.hold = false; b.el.classList.remove("on"); }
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
  addEventListener("scroll", () => { readScroll(); if (!host.classList.contains("is-free")) B.forEach(b => b.hold && close(b)); kick(); }, { passive: true });
  window.SFTeamWall = { cells: N };
})();
