/* Services overview (home). After the eight capability cards have stacked, they are laid out together as one bento grid,
   so nobody has to scroll back up to find a service: click a tile and the page goes to that card. */
(function () {
  const host = document.getElementById("svcBento"), caps = window.SF && SF.capabilities;
  if (!host || !caps) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sty = ["on-lime", "on-paper", "on-dark"];
  host.innerHTML = `<div class="sb-grid">${caps.map((c, i) => `<button type="button" class="sb-tile ${sty[i % 3]}" style="--k:${i}" data-i="${i}" aria-label="${esc(c[0])}: go to this service">
      <span class="sb-n">${String(i + 1).padStart(2, "0")}</span>
      ${i === 0 || i === 1 ? `<img class="sb-img" src="${esc(c[3])}" alt="" loading="lazy" decoding="async">` : ""}
      <span class="sb-b"><b>${esc(c[0])}</b><span>${esc(c[1])}</span></span>
    </button>`).join("")}</div>`;
  const cards = () => [...document.querySelectorAll("#what .scard")];
  function cardY(i) {                                                        // the scroll position at which card i has just come to rest on top of the stack
    const cs = cards(); if (!cs.length) return scrollY;
    let y = cs[0].parentElement.getBoundingClientRect().top + scrollY;
    for (let k = 0; k < i; k++) y += cs[k].offsetHeight + (parseFloat(getComputedStyle(cs[k]).marginBottom) || 0);
    return Math.round(y - (84 + i * 14));
  }
  host.addEventListener("click", e => {
    const t = e.target.closest(".sb-tile"); if (!t) return;
    const y = cardY(+t.dataset.i);
    if (window.SFFolds && SFFolds.jump) SFFolds.jump(y); else scrollTo({ top: y, behavior: "smooth" });
  });
  /* the tiles are dealt out one after another when the grid comes into view */
  const check = () => { const r = host.getBoundingClientRect(); host.classList.toggle("in", r.top < innerHeight * 0.72 && r.bottom > innerHeight * 0.2); };
  addEventListener("scroll", check, { passive: true }); addEventListener("resize", check); check();
})();
