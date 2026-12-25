/* vc199 — الهيدر ثابت فوق في كل الشاشات
   الرأس بيتقاس ويحط ارتفاعه في --hdr-h، والمحتوى بياخد padding-top بنفس القيمة،
   فالرأس ما بيتحركش مع السكرول وأيقونات البحث والليل وعلامات الوقف فاضلة ظاهرة. */
(function () {
  "use strict";

  function sync() {
    var h = document.querySelector(".header");
    if (!h) return;
    var hh = Math.round(h.getBoundingClientRect().height);
    if (hh > 0) document.documentElement.style.setProperty("--hdr-h", hh + "px");
    var tab = document.body.getAttribute("data-tab");
    var row = h.querySelector(".header-top");
    if (!row || tab === "home" || tab === "more") return;
    var tools = h.querySelector(".header-tools");
    var bookmark = tools && tools.querySelector("#bookmarkCircle:not([hidden])");
    // Translate the controls, not the ornament or the flow height.
    // offsetTop is unaffected by the previously applied visual translation.
    var edgeTop = row.offsetTop;
    var edgeBottom = row.offsetTop + row.offsetHeight;
    if (bookmark && bookmark.getClientRects().length) {
      edgeBottom = Math.max(edgeBottom, tools.offsetTop + tools.offsetHeight);
    }
    var topInset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-top")) || 0;
    var shift = (h.clientHeight + topInset - edgeTop - edgeBottom) / 2;
    var value = (Math.round(shift * 10) / 10) + "px";
    if (h.style.getPropertyValue("--header-content-shift") !== value) {
      h.style.setProperty("--header-content-shift", value);
    }
  }

  function boot() {
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", function () { setTimeout(sync, 250); });
    /* الرأس بيتغيّر ارتفاعه مع التاب (اسم السورة + A+/A-) فبنعيد القياس */
    var mo = new MutationObserver(function () { setTimeout(sync, 0); });
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-tab", "class"] });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { sync(); });
      var h = document.querySelector(".header");
      if (h) ro.observe(h);
    }
    var tries = 0;
    var iv = setInterval(function () {
      sync();
      if (++tries > 20) clearInterval(iv);
    }, 250);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
