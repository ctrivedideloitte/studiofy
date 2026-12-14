/* Studiofy opener, after boc.studio (home page only).
   1. Lime screen. The wordmark types itself in, letter by letter.
   2. It shrinks to the size of the strip logo, and the strip's lines fill in either side of it.
   3. The screen closes down to the strip, over the showreel, and the strip starts to run.
   4. Scroll: the strip slides to the top and becomes the bar. Back at the top it slides back to the middle.
      Once the main header shows, the bar steps away.
   hero-photo.js calls SFOpener.intro(done) on the first visit of a session, SFOpener.skip() otherwise. */
(function () {
  const body = document.body;
  if (body.dataset.page !== "home") return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SF = window.SF || {}, summit = SF.summit || { city: "Hyderabad", when: "End of January" };
  const LOGO = "assets/logo-word-black.png?v=3";
  const CUTS = [0, 163, 289, 473, 678, 749, 944, 1068, 1249];         // letter edges in the 1249px-wide wordmark

  const el = document.createElement("div");
  el.id = "opener"; el.setAttribute("aria-hidden", "true");
  const word = document.createElement("div"); word.className = "op-word";
  for (let i = 0; i < CUTS.length - 1; i++) {
    const im = new Image(); im.src = LOGO; im.alt = "";
    im.style.clipPath = `inset(0 ${(100 - (CUTS[i + 1] / 1249) * 100).toFixed(3)}% 0 ${((CUTS[i] / 1249) * 100).toFixed(3)}%)`;
    word.append(im);
  }
  const track = document.createElement("div"); track.className = "op-track";
  const links = [["work.html", "Work"], ["how-we-work.html", "How we work"], ["news.html", "News & events"], ["about.html", "About"]];
  const bar = document.createElement("div"); bar.className = "op-bar";
  bar.innerHTML = `<a class="op-home" href="index.html" aria-label="Studiofy home"><img src="${LOGO}" alt="Studiofy"></a><nav aria-label="Main">${links.map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}</nav>`;
  el.append(word, track, bar);
  body.prepend(el);
  body.classList.add("has-opener");

  const unitHTML = () => `<div class="op-unit"><div class="op-col op-in op-logo"><b>One team.</b><span>One creative practice.</span></div><div class="op-col op-in"><b>Experience Summit</b><span>${summit.city} · ${summit.when}</span></div></div>`;

  /* lay the line out: enough units to cover the screen twice, so it can loop */
  let introOn = false, groupW = 0, x = 0, speed = 0, running = false, last = 0;
  function build() {
    track.innerHTML = unitHTML();
    const uw = track.firstElementChild.getBoundingClientRect().width || 600;
    const k = Math.max(3, Math.ceil(innerWidth / uw) + 2);
    track.innerHTML = unitHTML().repeat(k * 2);
    groupW = uw * k;
    return k;
  }
  function centerOn(unitIndex) {                                      // put this unit's first line dead centre (the strip carries no wordmark)
    const logo = track.children[unitIndex].querySelector(".op-logo");
    const lx = logo.offsetLeft + track.children[unitIndex].offsetLeft + logo.offsetWidth / 2;
    x = innerWidth / 2 - lx;
    place();
    return logo;
  }
  function place() { if (x > 0) x -= groupW; if (x < -groupW) x += groupW; track.style.transform = `translate3d(${x}px,0,0)`; }
  function loop(t) {
    if (!running) return;
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    speed += (78 - speed) * 0.04;                                    // eases up to ~78px a second
    x -= speed * dt / 1000; place();
    requestAnimationFrame(loop);
  }
  function run() { if (reduce || running) return; running = true; last = 0; requestAnimationFrame(loop); }

  function setMid() { el.style.setProperty("--op-mid", ((innerHeight - (innerWidth <= 860 ? 60 : 61)) / 2) + "px"); }

  /* the strip, at rest over the reel */
  function toStrip() {
    setMid();
    el.classList.add("strip");
    track.style.visibility = "visible";
    track.querySelectorAll(".op-in").forEach(n => n.classList.add("on"));
    word.remove();
  }

  /* scroll: middle <-> top bar; hands over to the main header */
  const hdr = () => document.getElementById("hdr"), noReel = !document.getElementById("intro");
  function onScroll() {
    if (!el.classList.contains("strip") || introOn) return;
    const h = hdr(), headerOn = h && !h.classList.contains("hide");
    const atTop = noReel || scrollY > 2;
    el.classList.add("anim");
    el.classList.toggle("back", !atTop);
    el.classList.toggle("top", atTop);
    el.classList.toggle("gone", atTop && (!!headerOn || !noReel));   /* home: no bar over the folds, the strip just leaves */
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { setMid(); if (running || el.classList.contains("strip")) { const k = build(); centerOn(Math.floor(k / 2)); track.querySelectorAll(".op-in").forEach(n => n.classList.add("on")); } }, { passive: true });
  const watchHdr = () => { const h = hdr(); if (h) new MutationObserver(onScroll).observe(h, { attributes: true, attributeFilter: ["class"] }); else setTimeout(watchHdr, 200); };
  watchHdr();

  function skip() {
    const k = build(); centerOn(Math.floor(k / 2));
    toStrip(); run(); onScroll();
  }

  function intro(done) {
    introOn = true;
    const k = build(), center = centerOn(Math.floor(k / 2));
    const letters = [...word.children];
    const at = (ms, fn) => setTimeout(fn, ms);
    /* 1. type in */
    letters.forEach((im, i) => at(300 + i * 75, () => { im.style.transition = "opacity 220ms linear"; im.style.opacity = "1"; }));
    /* 2. shrink to the strip logo */
    at(1500, () => {
      /* the wordmark shrinks away and fades; the strip carries text only */
      word.classList.add("shrink");
      word.style.transition = "transform 650ms cubic-bezier(0.76,0,0.24,1), opacity 450ms linear 200ms";
      word.style.transform = "translate(-50%,-50%) scale(0.12)";
      word.style.opacity = "0";
    });
    /* 3. the line fills in, outward from the logo */
    at(2150, () => {
      track.style.visibility = "visible";
      center.classList.add("on"); center.style.animationDuration = "1ms";
      word.style.visibility = "hidden";
      const cx = innerWidth / 2;
      track.querySelectorAll(".op-in").forEach(n => {
        if (n === center) return;
        const r = n.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx);
        if (r.right < -50 || r.left > innerWidth + 50) { n.classList.add("on"); n.style.animationDuration = "1ms"; return; }
        setTimeout(() => n.classList.add("on"), (d / (innerWidth / 2)) * 450);
      });
    });
    /* 4. close down to the strip over the reel, and start running */
    at(2850, () => {
      setMid();
      el.style.height = el.offsetHeight + "px";
      el.getBoundingClientRect();
      el.classList.add("closing");
      el.style.height = (innerWidth <= 860 ? 60 : 61) + "px";
      el.style.transform = `translateY(${(innerHeight - (innerWidth <= 860 ? 60 : 61)) / 2}px)`;
      run();
    });
    at(3650, () => {
      el.classList.remove("closing"); el.style.height = ""; el.style.transform = "";
      toStrip(); introOn = false;
      done && done();
      onScroll();
    });
  }

  window.SFOpener = { intro, skip };
})();
