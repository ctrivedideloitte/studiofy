/* Studiofy wave 3: a walkthrough of the studios on a 3D map of India.
   India lies on the page as a thick slab, tipped back and turned a little. The camera starts on the whole map, drops in on the first studio's state and then
   flies from state to state as you scroll (a little roll, a dip out and back in on each flight). The state of the studio you have reached lifts out of the map
   as line art, glowing lime; once the camera has moved on it turns white. The studio's logo and name stand above. At the end the camera pulls back to the whole
   map, which moves to the right, and the cards of all the studios arrive down the left. Scrolling back up runs it all in reverse.
   The 3D is drawn in plain SVG: a lifted state is a stack of thin copies of its shape, each a little higher than the one below. */
(function () {
  const host = document.getElementById("circleJourney");
  const SFd = window.SF, D = window.SF_INDIA3D; if (!host || !SFd || !SFd.studios || !D || !D.states) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
  const easeIO = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), ease5 = x => x * x * x * (x * (x * 6 - 15) + 10), easeOut = x => 1 - Math.pow(1 - x, 3);
  const st = SFd.studios, n = st.length, logos = SFd.logos || {};
  const cum = [0]; st.forEach(s => cum.push(cum[cum.length - 1] + s.count));
  const total = cum[n];

  /* ---- which state each studio stands in, and its colour (a state with two studios, Maharashtra, is one piece) ---- */
  const STATE_OF = { mumbai: "Maharashtra", pune: "Maharashtra", bengaluru: "Karnataka", hyderabad: "Telangana", chennai: "Tamil Nadu", kolkata: "West Bengal", gurugram: "Haryana" };
  const COLOR = { Maharashtra: "#c6f31e", Karnataka: "#33f0ff", Telangana: "#f3f2ea", "Tamil Nadu": "#bcbcb5", "West Bengal": "#33f0ff", Haryana: "#ffffff" };
  const stateOf = st.map(s => STATE_OF[s.slug]).map((x, i) => (x && D.states[x] ? x : null));
  const colorOf = stateOf.map(x => (x && COLOR[x]) || "#c6f31e");
  const pieces = [...new Set(stateOf.filter(Boolean))];
  const City = st.map(s => D.cities[s.slug] || [D.w / 2, D.h / 2]);

  /* ---- the camera: turn the map a little, tip it back; heights (in map units) go straight up the screen ---- */
  const ROT = (-17 * Math.PI) / 180, TILT = 0.54, T0 = 16 /* slab thickness */, LMAX = 40 /* piece lifted as the studio is reached */, LREST = 16 /* piece once the next studio has been reached */, STEP = 0.8, PSTEP = 1.0, DROP = 78;
  const cr = Math.cos(ROT), sr = Math.sin(ROT), cx0 = D.w / 2, cy0 = D.h / 2;
  const M = [cr, sr * TILT, -sr, cr * TILT, -cx0 * cr + cy0 * sr, -(cx0 * sr + cy0 * cr) * TILT];
  const MAT = `matrix(${M.map(v => v.toFixed(5)).join(" ")})`;
  const view = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const nums = d => (d.match(/-?\d+\.?\d*/g) || []).map(Number);
  const centroid = d => { const a = nums(d); let sx = 0, sy = 0; for (let i = 0; i < a.length; i += 2) { sx += a[i]; sy += a[i + 1]; } return view(sx / (a.length / 2), sy / (a.length / 2)); };
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  { const a = nums(D.outline); for (let i = 0; i < a.length; i += 2) { const p = view(a[i], a[i + 1]); bx0 = Math.min(bx0, p[0]); bx1 = Math.max(bx1, p[0]); by0 = Math.min(by0, p[1]); by1 = Math.max(by1, p[1]); } }
  let mx0 = 1e9, mx1 = -1e9;
  { const big = D.outline.split("Z").reduce((a, b) => (b.length > a.length ? b : a), ""), a = nums(big); for (let i = 0; i < a.length; i += 2) { const p = view(a[i], a[i + 1]); mx0 = Math.min(mx0, p[0]); mx1 = Math.max(mx1, p[0]); } }
  const PAD = 14, VB = [bx0 - PAD, by0 - (T0 + LMAX + 46), bx1 - bx0 + 2 * PAD + 14, by1 - by0 + T0 + LMAX + 46 + PAD + 22];

  /* flat colours */
  const BG = "#0b0b0a", TOP = "#2c2c28", SIDE = "#191917", PIT = "#050504", BLOCK_TOP = "#f3f2ea", BLOCK_SIDE = "#8f8f88";
  const dark = (hex, k) => { const v = parseInt(hex.slice(1), 16); return "#" + [v >> 16, (v >> 8) & 255, v & 255].map(c => Math.round(c * (1 - k)).toString(16).padStart(2, "0")).join(""); };
  const layerCount = Math.ceil(LMAX / PSTEP);
  const mix = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return "#" + [16, 8, 0].map(sh => Math.round(((p >> sh) & 255) * (1 - t) + ((q >> sh) & 255) * t).toString(16).padStart(2, "0")).join(""); };
  const WALL_LO = "#0d0d0c", WALL_HI = "#242421", BLK_LO = "#55554f", BLK_HI = "#c4c4bc";   // base wall and block wall: darkest at the foot, lightest at the lip
  const slabLayers = Array.from({ length: Math.ceil(T0 / STEP) + 1 }, (_, k) => `<use href="#cjOut" transform="translate(0 ${f2(-Math.min(k * STEP, T0))}) ${MAT}" fill="${SIDE}"/>`).join("");
  const sid = s => "cjS" + Object.keys(D.states).indexOf(s);
  const order = pieces.slice().sort((a, b) => centroid(D.states[a])[1] - centroid(D.states[b])[1]);   // back to front: the piece nearest the viewer is drawn last

  const LBL = { mumbai: [-13, "end"], pune: [13, "start"], bengaluru: [-13, "end"], chennai: [13, "start"] };   // close neighbours put their names on opposite sides
  /* Once the map has pulled back the pins give way to cards: one small dark card above each studio's place, holding just its logo (no city name), with a little tip pointing at the place.
     A studio with no logo yet (Kolkata) holds the Studiofy mark instead. Sizes are the artwork's own proportions; a nudge keeps close neighbours (Mumbai, Pune) apart. */
  const LGS = { mumbai: [155, 154], pune: [203, 49], bengaluru: [558, 525], hyderabad: [115, 160], chennai: [202, 52], gurugram: [178, 144] };
  const LGN = { mumbai: -19, pune: 32, chennai: 12 };          // sideways nudge of a card (the tip still points at the place)
  const LGH = 24, LGW = 70, CH = 40, TIPY = -12, PADX = 11;
  const logoSvg = s => {
    const has = logos[s.slug] && LGS[s.slug], a = has ? LGS[s.slug] : [261, 333], src = has ? logos[s.slug] : "assets/logo-mark-white.png";
    const sc = Math.min(LGH / a[1], LGW / a[0]), w = a[0] * sc, h = a[1] * sc, cw = Math.max(w + 2 * PADX, 64), dx = LGN[s.slug] || 0;
    const L = dx - cw / 2, Rr = dx + cw / 2, T = TIPY - CH, B = TIPY, r = 9, f = v => +v.toFixed(1);
    const d = `M${f(L + r)},${T}H${f(Rr - r)}Q${f(Rr)},${T} ${f(Rr)},${T + r}V${B - r}Q${f(Rr)},${B} ${f(Rr - r)},${B}H4L0,0L-4,${B}H${f(L + r)}Q${f(L)},${B} ${f(L)},${B - r}V${T + r}Q${f(L)},${T} ${f(L + r)},${T}Z`;
    return `<g class="lg"><g class="cd"><path class="cbg" d="${d}"/><image href="${src}" x="${f(dx - w / 2)}" y="${f(T + (CH - h) / 2)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMid meet"/></g></g>`;
  };
  const pinSvg = (s, i) => `<g class="cj-pin" data-i="${i}" style="--c:${colorOf[i]}" tabindex="0" role="button" aria-label="${esc(s.name)}"><g class="pp" transform="translate(0 0)">
        <ellipse class="pulse" rx="15" ry="${f1(15 * TILT)}"/><ellipse class="base" rx="4" ry="${f1(4 * TILT)}"/>
        <g class="mk"><path class="body" d="M0,0 C-3,-7 -12,-13 -12,-24 A12,12 0 1 1 12,-24 C12,-13 3,-7 0,0 Z"/><text class="num" y="-24">${s.n || i + 1}</text></g>
        ${logoSvg(s)}
        <text class="lbl" x="${(LBL[s.slug] || [0])[0]}" y="${LBL[s.slug] ? 5 : 17}" style="text-anchor:${(LBL[s.slug] || [0, "middle"])[1]}">${esc(s.name)}</text></g></g>`;
  const headItem = (s, i) => `<a class="cj-cur" data-i="${i}" href="about.html#studio-${s.slug}" tabindex="-1" aria-label="${esc(s.name)} studio">
        ${logos[s.slug] ? `<img class="cj-logo" src="${logos[s.slug]}" alt="">` : ""}<h3>${esc(s.name)}</h3></a>`;
  /* cards: western studios on the left, eastern on the right, each side top to bottom as they sit on the map */
  const side = City.map(c => (c[0] < 252 ? "l" : "r"));   // by place on the map: the west and the south-west on the left
  const colOrder = () => st.map((_, i) => i);

  host.innerHTML = `<section class="cj" id="cj" style="--n:${n}" aria-label="The studios on a 3D map of India">
    <div class="cj-sticky">
      <div class="cj-cam" id="cjCam"><div class="cj-map" id="cjMap">
        <svg viewBox="${VB.map(f1).join(" ")}" role="img" aria-label="Map of India. The state of each studio lifts out of the map as you scroll.">
          <defs>
            <path id="cjOut" d="${D.outline}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
            ${Object.keys(D.states).map(s => `<path id="${sid(s)}" d="${D.states[s]}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`).join("")}
            <clipPath id="cjClip"><use href="#cjOut" transform="translate(0 ${-T0}) ${MAT}"/></clipPath>
          </defs>
          <use href="#cjOut" transform="translate(14 ${f1(T0 * 0.5)}) ${MAT}" fill="rgba(0,0,0,.45)"/>
          ${slabLayers}
          <g transform="translate(0 ${-T0})">${Object.keys(D.states).map(s => `<use href="#${sid(s)}" transform="${MAT}" fill="${TOP}" stroke="${BG}" stroke-width="0.9"/>`).join("")}</g>
          ${order.map(s => { const c = COLOR[s] || "#c6f31e"; return `<g class="cj-piece" data-s="${esc(s)}" style="display:none">
            <use class="pit" href="#${sid(s)}" transform="translate(0 ${-T0}) ${MAT}" fill="${PIT}" stroke="${BG}" stroke-width="0.9"/>
            <g class="lyS">${Array.from({ length: layerCount + 1 }, () => `<use class="ly" href="#${sid(s)}"/>`).join("")}</g>
            <g class="lyF">${Array.from({ length: layerCount + 1 }, () => `<use class="ly" href="#${sid(s)}"/>`).join("")}</g>
            <use class="gl gl2" href="#${sid(s)}"/><use class="gl gl1" href="#${sid(s)}"/>
            <use class="tp" href="#${sid(s)}"/></g>`; }).join("")}
          ${st.map(pinSvg).join("")}
        </svg>
      </div></div>
      <div class="cj-head">${colOrder().map(i => headItem(st[i], i)).join("")}</div>
      <p class="cj-fin" aria-hidden="true"><span>${total}</span> designers. One team.</p>
      <div class="cj-hud"><div><b id="cjNum">000</b>designers met</div><span>Scroll to fly on</span></div>
    </div></section>`;

  const sec = document.getElementById("cj"), sticky = sec.querySelector(".cj-sticky"), mapEl = document.getElementById("cjMap"), camEl = document.getElementById("cjCam"), svg = mapEl.querySelector("svg");
  const pick = sel => st.map((_, i) => sec.querySelector(`${sel}[data-i="${i}"]`));
  const pins = pick(".cj-pin"), curs = pick(".cj-cur"), pinPP = pins.map(p => p.querySelector(".pp")), num = document.getElementById("cjNum");
  const P = {}; pieces.forEach(s => { const g = sec.querySelector(`.cj-piece[data-s="${s}"]`); P[s] = { g, ly: [...g.querySelectorAll(".ly")], tp: g.querySelector(".tp"), gls: [...g.querySelectorAll(".gl")], pit: g.querySelector(".pit"), h: -1, last: Math.max(...stateOf.map((x, i) => (x === s ? i : -1))), col: "", fl: "" }; });
  const pinXY = City.map(c => view(c[0], c[1]));
  st.forEach((_, i) => { const on = v => () => { pins[i].classList.toggle("hl", v); }; [pins[i]].forEach(e => { e.addEventListener("mouseenter", on(true)); e.addEventListener("mouseleave", on(false)); e.addEventListener("focus", on(true)); e.addEventListener("blur", on(false)); }); });

  /* the map at full size (the camera works from this), and the camera's resting places */
  const CAM = { k: 1, W: 0, Hh: 0, uMain: 0, vMid: 0, Tov: [0, 0], Tpov: [0, 0], Tend: [0, 0], Zpov: 3.2, zEnd: 1, SU: [], SV: [] };
  function fit() {
    if (sec.offsetParent === null) return;
    const W = sticky.clientWidth, Hh = sticky.clientHeight, narrow = innerWidth <= 1000;
    const g = Math.min(44, Math.max(20, innerWidth * 0.03)), colW = Math.min(400, innerWidth * 0.28), mw = mx1 - mx0 + 2 * PAD;
    const headH = narrow ? 96 : 84, footH = narrow ? 56 : 30;
    const aw = W * 0.98, ah = Hh - headH - footH, k = Math.min(aw / mw, ah / VB[3]);
    mapEl.style.width = f1(VB[2] * k) + "px"; svg.style.width = f1(VB[2] * k) + "px"; svg.style.height = f1(VB[3] * k) + "px";
    const availEnd = W * 0.98;                                                                 // at the end the map has the whole width
    CAM.k = k; CAM.W = W; CAM.Hh = Hh;
    CAM.uMain = ((mx0 + mx1) / 2 - VB[0]) * k; CAM.vMid = (VB[3] / 2) * k;                    // the middle of the mainland (not the islands)
    CAM.Tov = [W / 2, headH + ah / 2];
    CAM.Tpov = [W / 2, Hh * (narrow ? 0.6 : 0.58)];
    CAM.zEnd = clamp(availEnd / (mw * k), 0.5, 1);
    CAM.Tend = [W / 2, CAM.Tov[1] + (narrow ? 0 : 24)];                                 // centred, a touch low so the logos have room above
    CAM.Zpov = narrow ? 2.1 : 2.6;
    CAM.SU = pinXY.map(c => (c[0] - VB[0]) * k); CAM.SV = pinXY.map(c => (c[1] - T0 - 22 - VB[1]) * k);
  }
  addEventListener("resize", () => { fit(); });
  fit();
  const lerp = (a, b, t) => a + (b - a) * t;
  const DW = 0.5, FLY0 = 0.6, PULL = 1.4;       // rest on a studio until 62% of its stretch, fly to the next in the rest; the first fly-in takes 0.4; the pull-back at the end 1.1
  /* where the camera is at scroll position pos: the point of the map it looks at (u, v, in map pixels), how close it is, where on screen that point sits, and its roll */
  function camAt(pos) {
    const S = CAM, o = { Z: 1, u: S.uMain, v: S.vMid, Tx: S.Tov[0], Ty: S.Tov[1], roll: 0 };
    const set = (u0, v0, Z0, T0_, u1, v1, Z1, T1_, e) => { o.u = lerp(u0, u1, e); o.v = lerp(v0, v1, e); o.Z = lerp(Z0, Z1, e); o.Tx = lerp(T0_[0], T1_[0], e); o.Ty = lerp(T0_[1], T1_[1], e); };
    if (pos < FLY0) { set(S.uMain, S.vMid, 1, S.Tov, S.SU[0], S.SV[0], S.Zpov, S.Tpov, ease5(pos / FLY0)); return o; }
    const i = Math.min(n - 1, Math.floor(pos)), fr = pos - i;
    if (i < n - 1) {
      if (fr < DW) set(S.SU[i], S.SV[i], S.Zpov, S.Tpov, S.SU[i], S.SV[i], S.Zpov, S.Tpov, 0);
      else {
        const e = ease5((fr - DW) / (1 - DW));
        set(S.SU[i], S.SV[i], S.Zpov, S.Tpov, S.SU[i + 1], S.SV[i + 1], S.Zpov, S.Tpov, e);
                                                                                        // a pure pan: the zoom stays where it is, the camera just slides across to the next state
      }
    } else if (pos < n - 1 + DW) set(S.SU[i], S.SV[i], S.Zpov, S.Tpov, S.SU[i], S.SV[i], S.Zpov, S.Tpov, 0);
    else set(S.SU[i], S.SV[i], S.Zpov, S.Tpov, S.uMain, S.vMid, S.zEnd, S.Tend, ease5(clamp((pos - (n - 1 + DW)) / PULL)));
    return o;
  }
  function applyCam(c) {
    mapEl.style.transform = `translate(${f1(c.Tx - c.Z * c.u)}px, ${f1(c.Ty - c.Z * c.v)}px) scale(${c.Z.toFixed(4)})`;
    camEl.style.transformOrigin = `${f1(c.Tx)}px ${f1(c.Ty)}px`; camEl.style.transform = c.roll ? `rotate(${c.roll.toFixed(2)}deg)` : "";
  }

  /* ---- drawing, from the scroll position ---- */
  const setPiece = (s, h) => {
    const o = P[s]; if (Math.abs(h - o.h) < 0.02) return; o.h = h;
    if (h <= 0.01) { o.g.style.display = "none"; return; }
    o.g.style.display = ""; o.g.style.opacity = clamp(h / 3).toFixed(2);
    for (let q = 0; q < o.ly.length; q++) {
      const k = q % (layerCount + 1), z = Math.min(k * PSTEP, h);
      o.ly[q].setAttribute("transform", `translate(0 ${f2(-(T0 + z))}) ${MAT}`);
    }
    const tpT = `translate(0 ${f2(-(T0 + h))}) ${MAT}`; o.tp.setAttribute("transform", tpT); o.gls.forEach(e => e.setAttribute("transform", tpT));
  };
  const TAIL = 1.15;   // scroll after the last studio: the pull-back and the cards arriving
  let lastAct = -2;
  function paint(p) {
    p = clamp(p);
    const pos = p * (n + TAIL), k = Math.min(n - 1, Math.floor(pos)), fr = clamp(pos - k), sm = fr * fr * (3 - 2 * fr);
    num.textContent = String(Math.round(pos >= n ? total : cum[k] + st[k].count * sm)).padStart(3, "0");
    const fin = pos >= n + TAIL - 0.02, act = pos < 0.04 ? -1 : (pos >= n - 0.45 ? n : Math.min(n - 1, Math.floor(pos + 0.25)));   // the studio shown above changes half way through each flight; act -1: still flat; n: the pull-back has begun
    /* every state's lift: it rises while its studio is reached, and settles to a lower height once the next studio comes */
    const hs = {}; pieces.forEach(s => (hs[s] = 0));
    st.forEach((_, i) => {
      const t = clamp(pos - i), rise = easeOut(clamp(t / 0.5)), settle = easeIO(clamp((pos - (i + 1)) / 0.6)), h = LREST * rise + (LMAX - LREST) * rise * (1 - settle), s = stateOf[i];
      if (s) hs[s] = Math.max(hs[s], h);
      const dp = easeOut(clamp(t / 0.42)), lift = s ? T0 + hs[s] : T0;
      pins[i]._dp = dp; pins[i]._s = s;
    });
    const cam = camAt(pos); applyCam(cam);
    pieces.forEach(s => setPiece(s, hs[s]));
    pieces.forEach(s => {
      const o = P[s], t = easeIO(clamp((pos - (o.last + 0.45)) / 0.6)), col = mix("#b9d44f", "#ffffff", t), gl = (1 - t) * clamp(hs[s] / 6);   // a softened lime while it is the current studio, white after
      if (o.col !== col) { o.col = col; o.g.style.setProperty("--pc", col); }
      const fl = f2(gl);
      if (o.fl !== fl) { o.fl = fl; o.g.style.setProperty("--gl", fl); }
    });
    st.forEach((_, i) => {
      const dp = pins[i]._dp, s = pins[i]._s, lift = T0 + (s ? hs[s] : 0), x = pinXY[i][0], y = pinXY[i][1] - lift - (1 - dp) * DROP;
      pinPP[i].setAttribute("transform", `translate(${f1(x)} ${f1(y)}) scale(${(1 / cam.Z).toFixed(3)})`); pinPP[i].style.opacity = clamp(dp * 2).toFixed(2);   // pins keep their size on screen whatever the zoom
    });
    sticky.classList.toggle("is-fin", fin);
    st.forEach((_, i) => { const rv = pos >= n + 0.05 + i * 0.1; if (pins[i]._rv !== rv) { pins[i]._rv = rv; pins[i].classList.toggle("fin", rv); } });   // the logos rise above the pins once the camera has pulled back
    if (act === lastAct) return; lastAct = act;
    st.forEach((_, i) => {
      const rev = i <= act, on = i === act && act < n;
      pins[i].classList.toggle("rev", rev); pins[i].classList.toggle("on", on);
      curs[i].classList.toggle("on", on); curs[i].tabIndex = on ? 0 : -1;
    });
  }

  if (reduce) { pieces.forEach(s => { setPiece(s, LREST); P[s].g.style.setProperty("--pc", "#ffffff"); }); applyCam(camAt(n + TAIL)); st.forEach((_, i) => { pins[i].classList.add("rev", "fin"); const s = stateOf[i], y = pinXY[i][1] - T0 - (s ? LREST : 0); pinPP[i].setAttribute("transform", `translate(${f1(pinXY[i][0])} ${f1(y)})`); }); sticky.classList.add("is-fin"); num.textContent = String(total); return; }

  let cur = 0, tgt = 0, raf = 0, last = 0;
  const zf = () => +sec.dataset.zf || 0;
  const read = () => { const r = sec.getBoundingClientRect(), z = zf(); return clamp(clamp((clamp(-r.top / Math.max(1, r.height - innerHeight)) - z) / (1 - z)) / 0.9); };
  function loop(now) {
    raf = 0; const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
    tgt = read(); cur += (tgt - cur) * (1 - Math.exp(-dt * 3.4)); if (Math.abs(tgt - cur) < 0.0004) cur = tgt;
    paint(cur); if (cur !== tgt) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", () => { tgt = cur = read(); lastAct = -2; paint(cur); });
  const go = i => { const r = sec.getBoundingClientRect(), z = zf(); scrollTo({ top: r.top + scrollY + (z + (1 - z) * (((i + 0.3) / (n + TAIL)) * 0.9)) * (r.height - innerHeight), behavior: "smooth" }); };
  pins.forEach(nd => { const i = +nd.dataset.i; nd.addEventListener("click", () => { if (nd.classList.contains("fin")) location.href = `about.html#studio-${st[i].slug}`; else go(i); }); nd.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); } }); });
  tgt = cur = read(); paint(cur);
})();
