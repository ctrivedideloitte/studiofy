/* Studiofy hero: one photograph with the line and the button on it.
   This file runs the loader (the studio counts itself in, once per session), then lets the photo settle
   and the text rise, once the loader is done and the showreel has shrunk away, whichever comes last.
   Reduced motion shows everything at once. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const hero = document.querySelector(".hero"), loader = document.getElementById("loader");
  if (!hero && !window.SFOpener) return;
  let loaderDone = false, revealed = !!window.__sfRevealed || !document.getElementById("intro") || reduce, started = false;
  function tryStart() { if (started || !loaderDone || !revealed) return; started = true; if (hero) hero.classList.add("in"); }
  document.addEventListener("sf:reveal", () => { revealed = true; tryStart(); });
  function finishLoader() {
    document.body.classList.remove("lock");
    if (loader) { loader.classList.add("done"); setTimeout(() => loader.remove(), 1000); }
    try { sessionStorage.setItem("sf_seen", "1"); } catch (e) {}
    loaderDone = true; window.__sfLoaderDone = true; document.dispatchEvent(new Event("sf:loader-done")); tryStart();
  }
  let seen = false; try { seen = sessionStorage.getItem("sf_seen") === "1"; } catch (e) {}
  const op = window.SFOpener;
  if (op) {
    if (reduce || seen || location.hash) { op.skip(); finishLoader(); }
    else { document.body.classList.add("lock"); document.documentElement.classList.remove("op-pre"); op.intro(finishLoader); }
  }
  else if (!loader || reduce || seen || location.hash) { if (loader) loader.remove(); finishLoader(); }
  else {
    document.body.classList.add("lock");
    const nums = [...loader.querySelectorAll("b")], tg = [240, 120, 1000], bar = loader.querySelector(".l-bar i"), t0 = performance.now(), dur = 1700;
    const tick = t => { const p = clamp((t - t0) / dur), e = 1 - Math.pow(1 - p, 3); nums.forEach((n, i) => (n.textContent = Math.round(tg[i] * e).toLocaleString("en-US"))); bar.style.width = e * 100 + "%"; if (p < 1) requestAnimationFrame(tick); else { loader.classList.add("ready"); setTimeout(finishLoader, 600); } };
    requestAnimationFrame(tick);
  }
})();
