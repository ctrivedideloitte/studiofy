/* Service catalogue, version two (folds): each fold settles in as it comes on screen, and pointing at a service brings its line up large.
   The side rail is catalogue.js. */
(function () {
  const folds = [...document.querySelectorAll(".pcf")]; if (!folds.length) return;
  const $ = (q, c) => c.querySelector(q), $$ = (q, c) => [...c.querySelectorAll(q)];
  folds.forEach(p => {
    const line = $(".pcx-line", p), svc = $$(".pcx-sv", p);
    const pick = b => {
      if (b.classList.contains("on")) return;
      svc.forEach(s => s.classList.toggle("on", s === b));
      line.innerHTML = "<small>" + $("i", b).textContent + " · " + $("b", b).textContent + "</small><span></span>"; $("span", line).textContent = b.dataset.line;
      line.classList.remove("sw"); void line.offsetWidth; line.classList.add("sw");
    };
    svc.forEach(b => { b.addEventListener("mouseenter", () => pick(b)); b.addEventListener("focus", () => pick(b)); b.addEventListener("click", () => pick(b)); });
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("open", en.isIntersecting)), { threshold: 0, rootMargin: "-12% 0px -12% 0px" });
    folds.forEach(f => io.observe(f));
  } else folds.forEach(f => f.classList.add("open"));
})();
