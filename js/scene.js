/* Studiofy time-based hero: which scene to show, from the visitor's own clock.
     night      8 PM to 6 AM     morning  6 AM to 12 PM     afternoon  12 PM to 5 PM     evening  5 PM to 8 PM
   Each scene lives in assets/hero/scenes/<scene>/ (hero.mp4, hero-sm.mp4, poster.jpg, end.webp). See the README there.
   A scene is used once its flag below is true; until then the visitor sees the afternoon scene.
   Preview: ?demo=0 hides the switcher; ?scene=night | morning | afternoon | evening, or ?time=21 (an hour, 0 to 23). */
(function () {
  var DEMO = true;   // show the scene switcher
  var READY = { night: true, morning: true, afternoon: true, evening: true };   // flip to true when the scene's four files are in its folder
  var q = {}; try { location.search.replace(/^\?/, "").split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ""); }); } catch (e) {}
  function slotFor(h) { return h >= 20 || h < 6 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"; }
  var want = /^(night|morning|afternoon|evening)$/.test(q.scene || "") ? q.scene : slotFor(q.time !== undefined && q.time !== "" && !isNaN(+q.time) ? (+q.time % 24 + 24) % 24 : new Date().getHours());
  function sceneFor(w) {
    var slot = READY[w] ? w : "afternoon", base = "assets/hero/scenes/" + slot + "/";
    return { slot: slot, wanted: w, fallback: slot !== w, video: base + "hero.mp4", videoSm: base + "hero-sm.mp4", poster: base + "poster.jpg", end: base + "end.webp" };
  }
  window.SF_SCENE_FOR = sceneFor;
  window.SF_SCENE = sceneFor(want);
  /* demo switch (the little Night / Morning / Afternoon / Evening pill): on while we present; set DEMO to false to ship, or use ?demo=0 / ?demo=1 */
  window.SF_DEMO = q.demo === "0" ? false : (q.demo !== undefined ? true : DEMO);
  document.documentElement.setAttribute("data-scene", window.SF_SCENE.slot);
})();
