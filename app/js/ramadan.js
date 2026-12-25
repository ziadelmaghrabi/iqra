/* 2.16 — عدّاد رمضان على الرئيسية.
   الرقم بيتحسب من تاريخ الجهاز كل مرة، ومش متخزن في أي حاجة:
   بيتحدث مع كل رسم للرئيسية، ولما التطبيق يرجع للواجهة، وعند نص الليل
   لو التطبيق فاتح. بداية رمضان بتتاخد من تقويم أم القرى اللي جوه التطبيق
   (IqraHijri) — أول يوم من شهر ٩ — فمفيش تاريخ مكتوب بالإيد. */
(function () {
  "use strict";

  var SHOW_WITHIN = 90;      /* قبل رمضان بكام يوم يظهر الكارت */
  var card = null;
  var timer = null;
  var started = false;

  function digits(v) {
    if (window.IqraHijri && typeof window.IqraHijri.digits === "function") {
      return window.IqraHijri.digits(v);
    }
    return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; });
  }

  function midnight(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function hijri(date) {
    try {
      if (window.IqraHijri && typeof window.IqraHijri.of === "function") {
        return window.IqraHijri.of(date);
      }
    } catch (err) { /* تجاهل */ }
    return null;
  }

  /* أول يوم من رمضان الجاي (أو الحالي لو إحنا جواه) */
  function ramadanStart(today) {
    var d = midnight(today);
    for (var i = 0; i < 400; i++) {
      var h = hijri(d);
      if (h && h.m === 9 && h.d === 1) return new Date(d);
      d.setDate(d.getDate() + 1);
    }
    return null;
  }

  function state() {
    var today = midnight(new Date());
    var h = hijri(today);
    if (h && h.m === 9) return { mode: "in", day: h.d };
    var start = ramadanStart(today);
    if (!start) return null;
    var days = Math.round((start.getTime() - today.getTime()) / 86400000);
    if (days <= 0 || days > SHOW_WITHIN) return null;
    var hy = hijri(start);
    return { mode: "before", days: days, year: hy ? hy.y : 0 };
  }

  function beforeLine(n) {
    if (n === 1) return "باقي يوم واحد على رمضان";
    if (n === 2) return "باقي يومين على رمضان";
    if (n >= 3 && n <= 10) return "باقي " + digits(n) + " أيام على رمضان";
    return "باقي " + digits(n) + " يوم على رمضان";
  }

  function inLine(day) {
    if (day === 1) return "رمضان كريم · اليوم الأول";
    return "رمضان كريم · اليوم " + digits(day) + " من رمضان";
  }

  function build() {
    var section = document.createElement("section");
    section.className = "card ramadan-card";
    section.id = "ramadanCard";
    section.hidden = true;
    section.innerHTML =
      '<div class="rm-glow" aria-hidden="true"></div>' +
      '<div class="rm-body">' +
      '  <div class="rm-head">' +
      '    <svg class="rm-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '      <path d="M15.6 3.2a8.8 8.8 0 1 0 5.2 15.9A9.6 9.6 0 0 1 15.6 3.2z" fill="currentColor"/>' +
      '    </svg>' +
      '    <span class="rm-title">رمضان</span>' +
      '    <span class="rm-year" id="rmYear"></span>' +
      "  </div>" +
      '  <div class="rm-line" id="rmLine"></div>' +
      "</div>" +
      '<div class="rm-num" id="rmNum"></div>';
    return section;
  }

  function render() {
    if (!card) return;
    var s = state();
    if (!s) { card.hidden = true; return; }
    var num = document.getElementById("rmNum");
    var line = document.getElementById("rmLine");
    var year = document.getElementById("rmYear");
    if (!num || !line || !year) return;
    if (s.mode === "before") {
      num.textContent = digits(s.days);
      num.dataset.big = "1";
      line.textContent = beforeLine(s.days);
      year.textContent = s.year ? digits(s.year) + " هـ" : "";
    } else {
      num.textContent = digits(s.day);
      num.dataset.big = "1";
      line.textContent = inLine(s.day);
      year.textContent = "";
    }
    card.hidden = false;
  }

  function schedule() {
    clearTimeout(timer);
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 30);
    timer = setTimeout(function () { render(); schedule(); }, Math.max(30000, next.getTime() - now.getTime()));
  }

  /* بيتنده من بناء الرئيسية: بيرجع الكارت جاهز عشان يتحط في مكانه */
  function mount(host, before) {
    if (!card) card = build();
    if (host) {
      if (before && before.parentNode === host) host.insertBefore(card, before);
      else if (card.parentNode !== host) host.appendChild(card);
    }
    render();
    start();
    return card;
  }

  function start() {
    render();
    schedule();
    if (started) return;
    started = true;
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { render(); schedule(); }
    });
    window.addEventListener("focus", render);
    window.addEventListener("pageshow", render);
  }

  window.IqraRamadan = { mount: mount, render: render, state: state, start: start };
})();
