/* Studiofy wave 6: studio by studio, after the circle.
   Idea taken from a reference video: one tilted picture in the middle, words either side, and as you scroll the next one rises in
   while the old one lifts away and the words wipe. One photo per studio (stand-ins until each studio supplies its own). */
(function () {
  const host = document.getElementById("studioReel"), SFd = window.SF;
  if (!host || !SFd || !SFd.studios) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const st = SFd.studios, n = st.length;
  /* stand-in photos, one per studio; each studio will send its own */
  const PHOTO = { mumbai: "assets/cases/one-system-fourteen-products-1.jpg", pune: "assets/photos/who-3.jpg", bengaluru: "assets/cases/47-screens-became-9-2.jpg", hyderabad: "assets/photos/ritual-1.jpg", chennai: "assets/photos/who-2.jpg", kolkata: "assets/photos/ritual-2.jpg", gurugram: "assets/photos/who-1.jpg" };
  const TONES = ["cream", "ink", "lime", "ink", "cream", "ink", "lime"];
  const focus = s => { const f = (s.caps || []).slice(0, 2); return f.length ? f : ["Design", "Delivery"]; };
  const sector = s => (s.industries && s.industries[0]) || "Every sector";

  host.innerHTML = `<section class="sx" id="sx" style="--n:${n}" aria-label="The studios, one photo each">
    <div class="sx-stage" data-tone="${TONES[0]}">
      <div class="sx-col l">${st.map((s, i) => `<div class="sx-tw"><div class="sx-t" data-i="${i}">${focus(s).map(w => `<span>${esc(w)}</span>`).join("")}</div></div>`).join("")}</div>
      <div class="sx-cards">${st.map((s, i) => `<a class="sx-card" href="about.html#studio-${s.slug}" data-i="${i}" tabindex="-1" aria-label="${esc(s.name)} studio"><img src="${PHOTO[s.slug] || "assets/photos/who-1.jpg"}" alt="" loading="lazy" decoding="async"><span class="sx-show">View</span></a>`).join("")}</div>
      <div class="sx-col r">${st.map((s, i) => `<div class="sx-tw"><div class="sx-t" data-i="${i}"><span>${esc(s.name)}<sup>${s.count}</sup></span><span>${esc(sector(s))}</span></div></div>`).join("")}</div>
      <div class="sx-count"><b id="sxNum">01</b> / ${pad(n)}</div>
    </div></section>`;

  const sec = document.getElementById("sx"), stage = sec.querySelector(".sx-stage"), num = document.getElementById("sxNum");
  const cards = [...sec.querySelectorAll(".sx-card")], texts = [...sec.querySelectorAll(".sx-t")];
  if (reduce) return;

  let dist = 600;
  const measure = () => { dist = stage.clientHeight / 2 + (cards[0].offsetHeight || 400) / 2 + 40; };
  function paint(pos) {
    cards.forEach((c, i) => {
      const d = i - pos, a = Math.abs(d);
      c.style.transform = `translate3d(0, ${(d * dist).toFixed(1)}px, 0) rotateY(${(-9 + d * 12).toFixed(2)}deg) rotateX(${(d * -6).toFixed(2)}deg) rotateZ(${(2.2 - d * 4).toFixed(2)}deg)`;
      c.style.opacity = a > 1.15 ? 0 : 1; c.style.visibility = a > 1.15 ? "hidden" : "visible";
      const on = a < 0.5; c.classList.toggle("on", on); c.tabIndex = on ? 0 : -1;
    });
    texts.forEach(t => { const d = +t.dataset.i - pos; t.style.transform = `translate3d(0, ${(d * 112).toFixed(2)}%, 0)`; t.style.visibility = Math.abs(d) > 1.1 ? "hidden" : "visible"; });
    const k = Math.min(n - 1, Math.round(pos));
    num.textContent = pad(k + 1);
    stage.dataset.tone = TONES[k % TONES.length];
  }
  let cur = 0, tgt = 0, raf = 0, last = 0;
  const read = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)) * (n - 1); };
  function loop(now) {
    raf = 0; const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
    tgt = read(); cur += (tgt - cur) * (1 - Math.exp(-dt * 6)); if (Math.abs(tgt - cur) < 0.002) cur = tgt;
    paint(cur); if (cur !== tgt) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => { measure(); tgt = cur = read(); paint(cur); });
  measure(); tgt = cur = read(); paint(cur);
})();
