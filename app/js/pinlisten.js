/* Keeps the head of the abtihalat and khawatir lists in place while the rows
   scroll: the back row, the player card, the sheikh picker and the list title
   stick to the top of their own scroll area. */
(function () {
  "use strict";
  var HEADS = ".ab-backrow, .ab-now-card, .shd-row, .sp-reciter-btn, .kh-head";

  function pin(list) {
    if (!list || !list.children) return;
    var top = 0;
    for (var i = 0; i < list.children.length; i++) {
      var child = list.children[i];
      var isHead = child.matches && child.matches(HEADS);
      if (isHead) {
        var h = child.getBoundingClientRect().height;
        child.style.position = "sticky";
        child.style.top = top + "px";
        child.style.zIndex = "4";
        top += h;
      } else if (child.style && child.style.position === "sticky") {
        child.style.position = "";
        child.style.top = "";
        child.style.zIndex = "";
      }
    }
  }

  function sync() {
    pin(document.getElementById("abList"));
    pin(document.getElementById("khList"));
  }

  function boot() {
    sync();
    var mo = new MutationObserver(function () { setTimeout(sync, 0); });
    ["abList", "khList"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) mo.observe(n, { childList: true });
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { sync(); });
      ["abList", "khList"].forEach(function (id) {
        var n = document.getElementById(id);
        if (n) ro.observe(n);
      });
    }
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", function () { setTimeout(sync, 250); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
