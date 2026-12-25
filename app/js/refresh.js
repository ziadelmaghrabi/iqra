/* vc236 — زر تحديث ظاهر بدل السحب لتحت. بيعمل نفس شغل الريفريش القديم:
   مواقيت الصلاة، التاريخ الهجري، آية اليوم، العدادات، وحالة التحميل. */
(function () {
  "use strict";
  var busy = false;
  function run() {
    if (busy) return;
    busy = true;
    var btn = document.getElementById("refreshBtn");
    if (btn) btn.classList.add("is-spinning");
    try { if (window.IqraPrayer && typeof window.IqraPrayer.render === "function") window.IqraPrayer.render(); } catch (e) { /* تجاهل */ }
    try { if (window.IqraHijri && typeof window.IqraHijri.start === "function") window.IqraHijri.start(); } catch (e) { /* تجاهل */ }
    try { if (window.IqraAyahDaily && typeof window.IqraAyahDaily.render === "function") window.IqraAyahDaily.render(); } catch (e) { /* تجاهل */ }
    try { if (typeof window.IqraRefreshCounters === "function") window.IqraRefreshCounters(); } catch (e) { /* تجاهل */ }
    try { if (window.IqraDl && typeof window.IqraDl.refresh === "function") window.IqraDl.refresh(); } catch (e) { /* تجاهل */ }
    setTimeout(function () { busy = false; if (btn) btn.classList.remove("is-spinning"); }, 620);
  }
  function wire() {
    var btn = document.getElementById("refreshBtn");
    if (btn) btn.addEventListener("click", run);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
  window.IqraRefreshNow = run;
})();

/* vc240 — مفيش زر ريفريش خالص: الريفريش بسحبة قوية لتحت من أول الصفحة،
   بمسافة أكبر من السحب العادي (١٩٠px) عشان ميتفعّلش بالغلط وأنا بمرّر. */
(function () {
  "use strict";
  var TRIGGER = 190;
  var startY = 0, pulling = false, dist = 0, ring = null;
  var queue = null;
  function atTop() { return (window.scrollY || document.documentElement.scrollTop || 0) <= 0 && (!queue || queue.scrollTop <= 0); }
  function ensureRing() {
    if (ring && ring.parentNode) return ring;
    ring = document.createElement("div");
    ring.className = "ptr-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = '<svg viewBox="0 0 24 24">'
      + '<circle class="ptr-track" cx="12" cy="12" r="9"/>'
      + '<circle class="ptr-arc" cx="12" cy="12" r="9"/>'
      + '<path class="ptr-rosette" d="M12 6.8l1.5 1.5h2.2v2.2l1.5 1.5-1.5 1.5v2.2h-2.2L12 17.2l-1.5-1.5H8.3v-2.2L6.8 12l1.5-1.5V8.3h2.2z"/>'
      + '</svg>';
    document.body.appendChild(ring);
    return ring;
  }
  function hide() { if (ring) { ring.classList.remove("is-on", "is-armed"); ring.style.removeProperty("--ptr-turn"); } }
  document.addEventListener("touchstart", function (e) {
    queue = e.target && e.target.closest ? e.target.closest("#view-listen.listen-queue-mode .sp-list") : null;
    if (e.touches.length !== 1 || !atTop()) { pulling = false; return; }
    startY = e.touches[0].clientY; pulling = true; dist = 0;
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!pulling || e.touches.length !== 1) return;
    var d = e.touches[0].clientY - startY;
    if (d <= 0 || !atTop()) { pulling = false; hide(); return; }
    dist = d;
    if (d > 70) {
      var r = ensureRing();
      var p = Math.min(1, d / TRIGGER);
      r.classList.add("is-on");
      r.style.setProperty("--ptr-turn", (33 * p).toFixed(1) + "deg");
      var arc = r.querySelector(".ptr-arc");
      if (arc) {
        var C = 56.55; /* محيط دايرة نصف قطرها ٩ في viewBox ٢٤ */
        arc.style.strokeDasharray = (C * p).toFixed(2) + " " + C.toFixed(2);
      }
      r.classList.toggle("is-armed", d >= TRIGGER);
    } else { hide(); }
  }, { passive: true });
  document.addEventListener("touchcancel", function () {
    if (!pulling) return;
    pulling = false; dist = 0; hide();
  }, { passive: true });
  document.addEventListener("touchend", function () {
    if (!pulling) return;
    pulling = false;
    var r = ring;
    if (dist >= TRIGGER) {
      if (r) r.classList.add("is-spinning");
      try { if (window.IqraRefreshNow) window.IqraRefreshNow(); } catch (err) { /* تجاهل */ }
      setTimeout(function () {
        if (r) { r.classList.remove("is-spinning"); hide(); }
      }, 900);
    } else { hide(); }
    dist = 0;
  }, { passive: true });
})();
