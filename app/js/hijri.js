/* 2.01 — التاريخ الهجري فوق مواقيت الصلاة.
   التحويل بتقويم أم القرى: أول محاولة Intl (أندرويد/كروم بيجيبوا تقويم
   أم القرى من ICU، يعني نفس بيانات أم القرى الرسمية)، ولو المتصفح مش
   عارفه بنرجع لجدول أطوال الشهور اللي اتولّد من نفس المصدر (١٤٠٠–١٥٠٠). */
(function () {
  "use strict";

  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى",
    "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

  /* ١ محرم ١٤٠٠ = ٢١ نوفمبر ١٩٧٩، و١٢ بت لكل سنة (٣٠ يوم = ١). */
  var TABLE = {
    start: Date.UTC(1979, 10, 21),
    years: 151,
    hex: "a55d25e92ec96d4ae996b4aba93d49da4db2ab94baa5b52ba95b2ab5555c4bd23d91da95b4ab5a56d2b693b49b6556a9754b6a56caad555b29b92ba95d4ada55aaab595749764baa5b52b6a56e4db25b52b6a5ad2ae92f49764b6a56acad655d49da4dd16d955aa5b52da95b4ad5956ca6e4aea4f52b6956aaab54bd25d92ea96d4ada95b4aba55b29b54d6a97547693749b5556aa6b52ba8bd46da35caad64db26b94baa5b52b695751768b725b52b5655b49da4ed16d8b6aa6d52da95d4ada95b4ab653729762ba95b2ab5555b25d92ec96d2ae956b4aba55d29d54daa9b54baa3b"
  };

  var timer = null;
  var started = false;

  function digits(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩"[Number(d)];
    });
  }

  function fromIntl(date) {
    try {
      var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric"
      });
      var out = {};
      f.formatToParts(date).forEach(function (p) { out[p.type] = p.value; });
      var y = parseInt(out.year, 10);
      var m = parseInt(out.month, 10);
      var d = parseInt(out.day, 10);
      if (y > 1300 && y < 1600 && m >= 1 && m <= 12 && d >= 1 && d <= 30) {
        return { d: d, m: m, y: y };
      }
    } catch (err) { /* المتصفح مش عارف التقويم — نروح للجدول */ }
    return null;
  }

  function monthLengths(index) {
    var out = [];
    for (var m = 0; m < 12; m++) {
      var bit = index * 12 + m;
      var nibble = parseInt(TABLE.hex.charAt(bit >> 2), 16);
      out.push(((nibble >> (3 - (bit & 3))) & 1) ? 30 : 29);
    }
    return out;
  }

  function fromTable(date) {
    var days = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
      - TABLE.start) / 86400000);
    if (!(days >= 0)) return null;
    for (var i = 0; i < TABLE.years; i++) {
      var lens = monthLengths(i);
      var total = 0;
      for (var k = 0; k < 12; k++) total += lens[k];
      if (days < total) {
        var acc = 0;
        for (var m = 0; m < 12; m++) {
          if (days < acc + lens[m]) return { d: days - acc + 1, m: m + 1, y: 1400 + i };
          acc += lens[m];
        }
      }
      days -= total;
    }
    return null;
  }

  function of(date) {
    return fromIntl(date) || fromTable(date);
  }

  var WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var G_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function parts(date) {
    var d = date || new Date();
    var h = of(d);
    if (!h) return null;
    return {
      greg: WEEKDAYS[d.getDay()] + " " + digits(d.getDate()) + " " +
        G_MONTHS[d.getMonth()] + " " + digits(d.getFullYear()),
      hijri: digits(h.d) + " " + MONTHS[h.m - 1] + " " + digits(h.y) + " هـ"
    };
  }

  function text(date) {
    var p = parts(date);
    if (!p) return "";
    return p.greg + " · " + p.hijri;
  }

  function render() {
    var line = document.getElementById("hijriLine");
    if (!line) return;
    var p = parts(new Date());
    if (!p) {
      line.textContent = "";
      line.hidden = true;
      return;
    }
    /* الميلادي الأول (يعني على اليمين في RTL)، وبعده فاصل رفيع، وبعده الهجري */
    line.innerHTML = '<span class="hl-greg"></span>' +
      '<span class="hl-sep" aria-hidden="true"></span>' +
      '<span class="hl-hijri"></span>';
    line.querySelector(".hl-greg").textContent = p.greg;
    line.querySelector(".hl-hijri").textContent = p.hijri;
    line.hidden = false;
  }

  function schedule() {
    clearTimeout(timer);
    var now = new Date();
    /* نص الليل المحلي + ٣٠ ثانية أمان، فالرقم بيتغير مع اليوم مهما كان التوقيت */
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 30);
    var wait = Math.max(30000, next.getTime() - now.getTime());
    timer = setTimeout(function () { render(); schedule(); }, wait);
  }

  function start() {
    render();
    if (started) return;
    started = true;
    schedule();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { render(); schedule(); }
    });
    window.addEventListener("focus", render);
  }

  window.IqraHijri = { of: of, text: text, parts: parts, render: render, start: start, digits: digits };
})();
