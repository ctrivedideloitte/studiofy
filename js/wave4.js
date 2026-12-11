/* Studiofy wave 4: puts the slow bright blue and electric blue light, with film grain, behind the inner-page titles.
   It sleeps whenever its section is off screen. */
(function () {
  const make = (host, cls) => {
    const g = document.createElement("div");
    g.className = "glow " + cls; g.setAttribute("aria-hidden", "true");
    g.innerHTML = '<i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><span class="grain"></span><span class="grain dark"></span>';
    host.prepend(g);
    if ("IntersectionObserver" in window) {
      g.classList.add("off");
      new IntersectionObserver(es => es.forEach(e => g.classList.toggle("off", !e.isIntersecting)), { rootMargin: "100px" }).observe(host);
    }
  };
  /* home: the quote cards sit on plain black now (no glow); the glow stays behind inner-page titles */
  /* inner pages: behind the big title */
  /* inner pages: no glow behind the titles any more (plain black) */
})();
