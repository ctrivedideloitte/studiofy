/* the two leaders on the Service catalogue page take their names from the leadership list in data.js, so changing a name there changes it here */
(function () {
  const L = (window.SF && SF.leaders) || [];
  document.querySelectorAll("[data-leader]").forEach(el => { const l = L[+el.dataset.leader], n = el.querySelector(".sv-pname"); if (l && n) n.textContent = l.name; });
})();
