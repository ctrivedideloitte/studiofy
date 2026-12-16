/* Service catalogue, version two (Explore): the Quick view / Explore switch, the photo trail that follows the cursor over the index,
   and the full-screen pillar that opens from the point you click. Quick view is untouched. */
(function () {
  const root = document.getElementById("pcx"), sw = document.querySelector(".pcx-switch"); if (!root || !sw) return;
  const html = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (q, c = root) => c.querySelector(q), $$ = (q, c = root) => [...c.querySelectorAll(q)];

  /* ---------- the switch ---------- */
  let view = "quick";
  try { view = new URLSearchParams(location.search).get("view") || localStorage.getItem("sf_pcview") || "quick"; } catch (e) {}
  const setView = (v, save) => {
    view = v === "explore" ? "explore" : "quick";
    html.classList.toggle("pc-x", view === "explore");
    $$("button", sw).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === view)));
    if (save) { try { localStorage.setItem("sf_pcview", view); } catch (e) {} }
    if (view === "quick" && cur >= 0) closePanel(true);
  };
  let cur = -1;
  sw.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; setView(b.dataset.v, true); scrollTo({ top: 0, behavior: "instant" }); });

  /* ---------- the index: dim the others, show the line, trail and cursor ---------- */
  const list = $(".pcx-list"), rows = $$(".pcx-row"), panels = $$(".pcx-panel");
  const itag = $(".pcx-itag"), imq = $(".pcx-imq"), cursor = $(".pcx-cursor"), trail = $(".pcx-trail");
  const idle = itag.textContent;
  const hot = row => {
    rows.forEach(r => r.classList.toggle("on", r === row));
    list.classList.toggle("hot", !!row);
    if (row) {
      itag.textContent = row.dataset.tag;
      const t = row.dataset.svc;
      imq.innerHTML = calm ? "<span>" + t + "</span>" : "<span>" + t + " · " + t + " · </span>";
    } else { itag.textContent = idle; imq.textContent = ""; }
  };
  const seen = new Set();
  const preload = row => { if (seen.has(row)) return; seen.add(row); row.dataset.imgs.split("|").forEach(s => { const i = new Image(); i.src = s; }); };
  rows.forEach(r => {
    r.addEventListener("pointerenter", () => { hot(r); preload(r); cursor.style.setProperty("--cur", r.style.getPropertyValue("--ac")); });
    r.addEventListener("focus", () => { hot(r); preload(r); });
    r.addEventListener("blur", () => hot(null));
  });
  list.addEventListener("pointerleave", () => { hot(null); cursorOn(false); });

  /* cursor that says "Open", easing toward the pointer */
  let mx = -100, my = -100, cx = -100, cy = -100, raf = 0, shown = false;
  const tick = () => {
    cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
    cursor.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) scale(" + (shown ? 1 : 0.2) + ")";
    raf = (shown || Math.abs(mx - cx) > 0.5 || Math.abs(my - cy) > 0.5) ? requestAnimationFrame(tick) : 0;
  };
  const cursorOn = on => { if (!fine || calm) return; shown = on; cursor.classList.toggle("on", on); if (!raf) raf = requestAnimationFrame(tick); };

  /* the trail: a small pool of photos, dropped as the pointer travels, each fading out on its own */
  const pool = []; let pi = 0, lx = -999, ly = -999, ii = 0, lastRow = null;
  const spawn = (x, y, src) => {
    let el = pool[pi % 9]; if (!el) { el = document.createElement("img"); el.className = "pcx-tr"; el.alt = ""; trail.appendChild(el); pool[pi % 9] = el; }
    pi++; el.src = src;
    const rot = (Math.random() - 0.5) * 12, dx = (Math.random() - 0.5) * 50;
    el.getAnimations().forEach(a => a.cancel());
    el.animate([
      { opacity: 0, transform: "translate3d(" + (x - 100) + "px," + (y - 70) + "px,0) rotate(" + rot + "deg) scale(0.6)" },
      { opacity: 1, offset: 0.22, transform: "translate3d(" + (x - 110 + dx * 0.4) + "px," + (y - 76) + "px,0) rotate(" + rot + "deg) scale(1)" },
      { opacity: 0, transform: "translate3d(" + (x - 120 + dx) + "px," + (y - 96) + "px,0) rotate(" + (rot * 1.4) + "deg) scale(0.94)" }
    ], { duration: 1250, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" });
  };
  if (fine && !calm) {
    list.addEventListener("pointermove", e => {
      mx = e.clientX; my = e.clientY; cursorOn(true);
      const row = e.target.closest && e.target.closest(".pcx-row"); if (!row) return;
      if (row !== lastRow) { lastRow = row; ii = 0; }
      if (Math.hypot(e.clientX - lx, e.clientY - ly) > 90) {
        const imgs = row.dataset.imgs.split("|"); spawn(e.clientX, e.clientY, imgs[ii++ % imgs.length]); lx = e.clientX; ly = e.clientY;
      }
    });
    list.addEventListener("pointerenter", e => { mx = cx = e.clientX; my = cy = e.clientY; });
  }

  /* ---------- a pillar, full screen ---------- */
  let opener = null, closeTimer = 0;
  const inertSel = [".pcx-list", ".pcx-head", ".pcx-info", ".footer"];
  const setInert = on => inertSel.forEach(q => document.querySelectorAll(q).forEach(n => { if (on) n.setAttribute("inert", ""); else n.removeAttribute("inert"); }));
  const origin = (p, x, y) => { p.style.setProperty("--cx", x + "px"); p.style.setProperty("--cy", y + "px"); };
  const openPanel = (i, x, y, from) => {
    const p = panels[i]; if (!p) return;
    clearTimeout(closeTimer);
    if (cur >= 0) { swapPanel(i); return; }
    cur = i; opener = from; hot(null); cursorOn(false);
    origin(p, x, y); p.hidden = false; p.scrollTop = 0; void p.offsetWidth; p.classList.add("open");
    html.classList.add("pcx-open"); html.style.overflow = "hidden"; setInert(true);
    arrive(p);
    setTimeout(() => { const b = $(".pcx-x", p); if (b && cur === i) b.focus({ preventScroll: true }); }, calm ? 0 : 500);
  };
  const swapPanel = i => {
    const old = panels[cur], p = panels[i]; if (!p || p === old) return;
    cur = i; origin(p, innerWidth / 2, innerHeight / 2);
    p.hidden = false; p.scrollTop = 0; p.classList.add("fade"); void p.offsetWidth; p.classList.add("open");
    old.style.zIndex = "79";
    setTimeout(() => { old.classList.remove("open"); old.hidden = true; old.style.zIndex = ""; p.classList.remove("fade"); }, calm ? 0 : 460);
    arrive(p);
    const b = $(".pcx-x", p); if (b) b.focus({ preventScroll: true });
  };
  /* each pillar's own moment on arrival: shared vision's four voices line up after a beat */
  let alignT = 0;
  const arrive = p => {
    clearTimeout(alignT); panels.forEach(q => q.classList.remove("al", "lit"));
    if (p.dataset.k === "3") { if (calm) p.classList.add("al"); else alignT = setTimeout(() => p.classList.add("al"), 1500); }
  };
  const closePanel = quick => {
    if (cur < 0) return; const p = panels[cur], row = rows[cur]; cur = -1;
    if (row && !quick) { const r = row.getBoundingClientRect(); origin(p, r.left + r.width / 2, r.top + r.height / 2); }
    p.classList.remove("open"); clearTimeout(alignT);
    html.classList.remove("pcx-open"); html.style.overflow = ""; setInert(false);
    closeTimer = setTimeout(() => { p.hidden = true; }, calm || quick ? 0 : 860);
    if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
  };
  const step = d => { if (cur < 0) return; openPanel((cur + d + panels.length) % panels.length); };

  rows.forEach((r, i) => r.addEventListener("click", e => {
    e.preventDefault();
    const b = r.getBoundingClientRect();
    openPanel(i, e.detail === 0 ? b.left + b.width / 2 : e.clientX, e.detail === 0 ? b.top + b.height / 2 : e.clientY, r);
  }));
  panels.forEach(p => {
    $(".pcx-x", p).addEventListener("click", () => closePanel());
    $(".pcx-prev", p).addEventListener("click", () => step(-1));
    $(".pcx-next", p).addEventListener("click", () => step(1));
    /* the four services: point at one and its line comes up large */
    const line = $(".pcx-line", p), svc = $$(".pcx-sv", p);
    const list4 = $(".pcx-svc", p);
    const pick = b => {
      p.classList.add("lit");
      if (b.classList.contains("on")) return;
      svc.forEach(s => s.classList.toggle("on", s === b));
      list4.style.setProperty("--i", String(svc.indexOf(b)));
      line.innerHTML = "<small>" + $("i", b).textContent + " · " + $("b", b).textContent + "</small><span></span>"; $("span", line).textContent = b.dataset.line;
      line.classList.remove("sw"); void line.offsetWidth; line.classList.add("sw");
    };
    if (p.dataset.k === "1" && fine && !calm) {
      let tx = innerWidth * 0.74, ty = innerHeight * 0.42, sx = tx, sy = ty, on = 0;
      const bg = $(".pcx-bg", p);
      const loop = () => { sx += (tx - sx) * 0.12; sy += (ty - sy) * 0.12; bg.style.setProperty("--mx", sx.toFixed(0) + "px"); bg.style.setProperty("--my", sy.toFixed(0) + "px"); on = (Math.abs(tx - sx) + Math.abs(ty - sy) > 1 && p.classList.contains("open")) ? requestAnimationFrame(loop) : 0; };
      p.addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; if (!on) on = requestAnimationFrame(loop); });
      p.addEventListener("pointerleave", () => p.classList.remove("lit"));
    }
    svc.forEach(b => { b.addEventListener("mouseenter", () => pick(b)); b.addEventListener("focus", () => pick(b)); b.addEventListener("click", () => pick(b)); });
  });
  document.addEventListener("keydown", e => {
    if (cur < 0 || document.querySelector(".cs-modal")) return;
    if (e.key === "Escape") { e.preventDefault(); closePanel(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "Tab") {   // keep Tab inside the open pillar
      const f = $$("button, a[href]", panels[cur]).filter(n => n.offsetParent !== null); if (!f.length) return;
      const a = document.activeElement, first = f[0], last = f[f.length - 1];
      if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    }
  });

  setView(view, false);
})();
