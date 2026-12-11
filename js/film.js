/* Studiofy hero film. Home page only.
   The showreel shrinks into the corner chip (app.js). The moment it has gone, the film plays once, in time: the letters
   fall onto the sofa, and the last frame melts into the hero photo (same picture) as the tagline and button rise.
   Every time you scroll back up to the reel and past it again, or reload, it plays again. */
(function () {
  const body = document.body;
  if (body.dataset.page !== "home") return;
  const intro = document.getElementById("intro"), sticky = intro && intro.querySelector(".intro-sticky"), hero = sticky && sticky.querySelector(".hero");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, conn = navigator.connection || {};
  const reveal = () => { if (!window.__sfRevealed) { window.__sfRevealed = true; document.dispatchEvent(new Event("sf:reveal")); } };
  if (!intro || !hero || reduce || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) { body.classList.add("no-scrub"); window.SF_SCRUB = false; return; }
  window.SF_SCRUB = true;

  const wrap = document.createElement("div"); wrap.className = "film-scrub"; wrap.setAttribute("aria-hidden", "true");
  const v = document.createElement("video");
  v.muted = true; v.playsInline = true; v.preload = "auto"; v.loop = false; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  const sc = window.SF_SCENE || { video: "assets/hero/scenes/afternoon/hero.mp4", videoSm: "assets/hero/scenes/afternoon/hero-sm.mp4", poster: "assets/hero/scenes/afternoon/poster.jpg" };
  v.poster = sc.poster;
  v.src = innerWidth <= 860 ? sc.videoSm : sc.video;
  wrap.append(v); hero.after(wrap);

  let state = "idle", loaderDone = !!window.__sfLoaderDone, watchdog = 0, first = true;   // idle | playing | played
  const vh = () => innerHeight;
  const trigger = () => 0.85 * vh();                                  // the reel is gone from here
  const pinEnd = () => Math.max(trigger(), intro.offsetHeight - vh()); // the hero stage stays pinned until here

  function surface() {                                                // film -> photo, tagline and button rise
    clearTimeout(watchdog);
    state = "played";
    body.classList.remove("lock");
    hero.classList.add("in");
    wrap.classList.add("gone");
    if (first) { first = false; reveal(); }
  }
  function play() {
    if (state !== "idle") return;
    state = "playing";
    const y = scrollY, lo = trigger(), hi = pinEnd();
    if (y < lo || y > hi) scrollTo(0, Math.min(hi, Math.max(lo, y)));  // hold the hero stage in view while it plays
    body.classList.add("lock");
    try { v.currentTime = 0; } catch (e) {}
    const pr = v.play(); if (pr && pr.catch) pr.catch(surface);
    watchdog = setTimeout(() => { if (v.currentTime < 0.2) surface(); }, 3500);
  }
  function rewind() {                                                 // back at the reel: set the stage again
    state = "idle";
    clearTimeout(watchdog); v.pause();
    try { v.currentTime = 0; } catch (e) {}
    hero.classList.remove("in");
    wrap.classList.remove("gone");
  }
  v.addEventListener("ended", () => { if (state === "playing") surface(); });
  v.addEventListener("error", () => { body.classList.add("no-scrub"); body.classList.remove("lock"); hero.classList.add("in"); state = "played"; first = false; reveal(); });

  function check() {
    if (!loaderDone) return;
    const y = scrollY;
    if (state === "playing") { const hi = pinEnd(); if (y > hi) scrollTo(0, hi); return; }   // a flick of the wheel cannot carry the stage away
    if (state === "idle" && y >= trigger() && y <= pinEnd() + 0.2 * vh()) play();
    else if (state === "played" && y < 0.4 * vh()) rewind();
  }
  addEventListener("scroll", check, { passive: true }); addEventListener("resize", check);
  const onLoader = () => { loaderDone = true; check(); };
  if (loaderDone) onLoader(); else document.addEventListener("sf:loader-done", onLoader, { once: true });

  /* ---- demo: switch the hero scene by hand (Night / Morning / Afternoon / Evening) ---- */
  const heroImg = hero.querySelector(".hero-photo img");
  function setScene(slot) {
    const sceneNew = window.SF_SCENE_FOR(slot); window.SF_SCENE = sceneNew;
    document.documentElement.setAttribute("data-scene", sceneNew.slot);
    clearTimeout(watchdog); v.pause(); body.classList.remove("lock");
    state = "idle"; first = false;
    if (heroImg) heroImg.src = sceneNew.end;
    v.poster = sceneNew.poster; v.src = innerWidth <= 860 ? sceneNew.videoSm : sceneNew.video;
    try { v.currentTime = 0; } catch (e) {}
    hero.classList.remove("in"); wrap.classList.remove("gone");
    const y = scrollY, lo = trigger(), hi = pinEnd();
    if (y >= lo && y <= hi + 0.2 * vh()) requestAnimationFrame(play); else scrollTo({ top: Math.round(lo + 2), behavior: "instant" });   // the scroll starts the film
    document.querySelectorAll(".scene-demo button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === sceneNew.slot));
  }
  if (window.SF_DEMO) {
    const bar = document.createElement("div"); bar.className = "scene-demo"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Demo: choose the hero scene");
    bar.innerHTML = '<span>Demo</span>' + ["night", "morning", "afternoon", "evening"].map(n => `<button type="button" data-s="${n}" aria-pressed="${n === (window.SF_SCENE && window.SF_SCENE.slot)}">${n[0].toUpperCase() + n.slice(1)}</button>`).join("");
    bar.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setScene(b.dataset.s); });
    document.body.appendChild(bar);
    const vis = () => bar.classList.toggle("away", scrollY > 1.7 * vh()); addEventListener("scroll", vis, { passive: true }); vis();
  }
})();
