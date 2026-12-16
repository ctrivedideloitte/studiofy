/* Service catalogue: a project tile opens a sheet with what the project was. The words come from window.PC_PROJECTS (written into the page from the content prototype). */
(function () {
  const P = window.PC_PROJECTS || [], esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dlg = document.createElement("dialog"); dlg.className = "pc-sheet"; document.body.append(dlg);
  const open = (p, q, from) => {
    const x = (P[p] || [])[q]; if (!x) return;
    dlg.innerHTML = `<button type="button" class="pc-x" aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg></button><span class="pc-lab">Project</span><h3>${esc(x.title)}</h3>` +
      (x.fields ? `<dl>${x.fields.map(f => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join("")}</dl>` : "") + (x.points ? `<ul>${x.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "");
    dlg.querySelector(".pc-x").addEventListener("click", () => dlg.close());
    dlg.showModal(); if (window.sfSound && sfSound.flip) sfSound.flip();
    dlg.addEventListener("close", () => from && from.focus(), { once: true });
  };
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  document.querySelectorAll(".pc-case[data-p]").forEach(b => b.addEventListener("click", () => open(+b.dataset.p, +b.dataset.q, b)));
})();
