/* Studiofy wave 5: zoom through a word, straight into the section.
   The idea comes from a reference recording: a giant word whose letters are windows; scrolling zooms into a letter until the window fills the screen.
   Here the window looks onto the real section (its own first screen is sitting underneath, frozen), so when the zoom ends
   the section is exactly there and simply carries on. It is added to the case fan and to the studios circle. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  function attach(secSel, stickySel, word, zi) {
    const sec = document.querySelector(secSel), sticky = sec && sec.querySelector(stickySel);
    if (!sec || !sticky) return;
    const id = "zom" + ++uid;
    const ov = document.createElement("div"); ov.className = "zo"; ov.setAttribute("aria-hidden", "true");
    ov.innerHTML = `<svg><defs><mask id="${id}" maskUnits="userSpaceOnUse"><rect class="r" fill="#fff"/><g class="g"><text class="zw-text t" fill="#000" text-anchor="middle"></text></g></mask><mask id="${id}s" maskUnits="userSpaceOnUse"><rect class="r2" fill="#fff"/><g class="gs"><text class="zw-text ts" fill="#000" text-anchor="middle"></text></g></mask></defs><rect class="o" mask="url(#${id})" fill="#0b0b0a"/><g mask="url(#${id}s)"><g class="g2"><text class="zw-text t2" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" text-anchor="middle"></text></g></g></svg>`;
    sticky.appendChild(ov);
    sec.style.setProperty("--zin", "170svh");
    const gs = ov.querySelector(".gs"), ts = ov.querySelector(".ts"), r2 = ov.querySelector(".r2"), g2 = ov.querySelector(".g2"), t2 = ov.querySelector(".t2"), svg = ov.querySelector("svg"), r = ov.querySelector(".r"), o = ov.querySelector(".o"), g = ov.querySelector(".g"), t = ov.querySelector(".t");
    t.textContent = word.toUpperCase(); t2.textContent = word.toUpperCase(); ts.textContent = word.toUpperCase();
    let W = 0, H = 0, F = [0, 0], smax = 20, fs = 300, zf = 0.5;

    function layout() {
      if (sec.offsetParent === null) { ov.style.display = "none"; sec.dataset.zf = 0; return; }
      ov.style.display = "";
      W = sticky.clientWidth; H = sticky.clientHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      [r, r2, o].forEach(e => { e.setAttribute("width", W); e.setAttribute("height", H); });
      t.setAttribute("font-size", 100); t.setAttribute("x", W / 2); t.setAttribute("y", H / 2);
      const w100 = t.getBBox().width || 400;
      fs = Math.min((100 * W * 0.88) / w100, H * 0.62);
      t.setAttribute("font-size", fs); t.setAttribute("y", H / 2 + fs * 0.36);
      ts.setAttribute("font-size", fs); ts.setAttribute("x", W / 2); ts.setAttribute("y", H / 2 + fs * 0.36);
      t2.setAttribute("font-size", fs); t2.setAttribute("x", W / 2); t2.setAttribute("y", H / 2 + fs * 0.36);
      const b = t.getExtentOfChar(Math.min(word.length - 1, zi));
      F = [b.x + b.width * 0.15, b.y + b.height * 0.52];
      smax = (Math.max(W, H) * 2.1) / (fs * 0.14);
      const total = sec.offsetHeight - innerHeight;
      zf = total > 0 ? Math.min(0.9, (H * 1.7) / total) : 0.5;
      sec.dataset.zf = zf;
      paint();
    }
    function progress() { const q = sec.getBoundingClientRect(); return clamp(-q.top / Math.max(1, q.height - innerHeight) / Math.max(0.0001, zf)); }
    function paint() {
      const p = progress();
      if (p >= 0.999) { ov.style.visibility = "hidden"; return; }
      ov.style.visibility = "visible";
      const enter = ease(clamp(p / 0.2)), z = ease(clamp((p - 0.28) / 0.62)), s = Math.exp(Math.log(smax) * z);
      const cx = W / 2, cy = H / 2;
      const px = F[0] + (cx - F[0]) * z, py = F[1] + (cy - F[1]) * z + (1 - enter) * H * 0.55;
      g.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${s.toFixed(4)}) translate(${-F[0].toFixed(2)} ${-F[1].toFixed(2)})`);
      t.setAttribute("opacity", (0.15 + 0.85 * enter).toFixed(3));
      /* a thin outline keeps the word readable before the window opens. It is drawn outside the letters only (the same mask that cuts the windows hides the inner half
         of the stroke), so the overlapping contours inside the font's letters never show as extra lines */
      g2.setAttribute("transform", g.getAttribute("transform")); gs.setAttribute("transform", g.getAttribute("transform")); g2.setAttribute("opacity", (enter * (1 - clamp(z * 2.5))).toFixed(3));
      /* the dark sheet thins out as the window opens, so the section is simply there */
      o.style.opacity = (1 - clamp((p - 0.8) / 0.18)).toFixed(3);
    }
    let raf = 0;
    const tick = () => { raf = 0; paint(); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", layout);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(layout);
    layout();
    window.dispatchEvent(new Event("scroll"));
  }

  attach("#caseFan", ".fan-sticky", "WORK", 1);
  attach("#cj", ".cj-sticky", "STUDIOS", 5);
})();
