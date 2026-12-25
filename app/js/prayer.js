/* 1.63 — مواقيت الصلاة حسب الموقع + أدعية من القرآن.
 *
 * الحساب بيتم على الجهاز من غير نت: نفس طريقة الهيئة المصرية العامة
 * للمساحة (الفجر ١٩٫٥°، العشاء ١٧٫٥°، العصر قياس الظل مرة واحدة).
 * الموقع بييجي من أندرويد (آخر موقع معروف)؛ ولو مش متاح بنستخدم الجيزة.
 */
(function () {
  "use strict";

  var DEFAULT_LAT = 30.0131;   // الجيزة
  var DEFAULT_LON = 31.2089;

  var PRAYERS = [
    { key: "fajr", label: "الفجر" },
    { key: "sunrise", label: "الشروق" },
    { key: "dhuhr", label: "الظهر" },
    { key: "asr", label: "العصر" },
    { key: "maghrib", label: "المغرب" },
    { key: "isha", label: "العشاء" }
  ];

  var FAJR_ANGLE = 19.5;
  var ISHA_ANGLE = 17.5;

  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  function julianDay(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var a = Math.floor(y / 100);
    var b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  }

  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = rad(357.529 + 0.98560028 * d);
    var q = (280.459 + 0.98564736 * d) % 360;
    if (q < 0) q += 360;
    var L = rad(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
    var e = rad(23.439 - 0.00000036 * d);
    var ra = deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
    ra = (ra + 24) % 24;
    var dec = deg(Math.asin(Math.sin(e) * Math.sin(L)));
    return { dec: dec, eqt: q / 15 - ra };
  }

  /* ساعة الشمس (بالساعات) لزاوية معيّنة، أو null لو مفيش */
  function angleTime(angle, lat, dec) {
    var cosH = (Math.sin(rad(-angle)) - Math.sin(rad(lat)) * Math.sin(rad(dec)))
      / (Math.cos(rad(lat)) * Math.cos(rad(dec)));
    if (cosH > 1 || cosH < -1) return null;
    return deg(Math.acos(cosH)) / 15;
  }

  function computeTimes(lat, lon, date) {
    var jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lon / (15 * 24);
    var sun = sunPosition(jd);
    // فرق التوقيت بالساعات شرق جرينتش (مصر +٢). __iqraTz للاختبار بس.
    var tz = (typeof window.__iqraTz === "number") ? window.__iqraTz : -date.getTimezoneOffset() / 60;
    var dhuhr = 12 + tz - lon / 15 - sun.eqt;
    var fajrH = angleTime(FAJR_ANGLE, lat, sun.dec);
    var ishaH = angleTime(ISHA_ANGLE, lat, sun.dec);
    var sunriseH = angleTime(0.833, lat, sun.dec);
    // العصر: ظل = مثله (الجمهور)
    var asrAngle = -deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(lat - sun.dec))))));
    var asrH = angleTime(asrAngle, lat, sun.dec);
    var out = {
      fajr: fajrH === null ? null : dhuhr - fajrH,
      sunrise: sunriseH === null ? null : dhuhr - sunriseH,
      dhuhr: dhuhr,
      asr: asrH === null ? null : dhuhr + asrH,
      maghrib: sunriseH === null ? null : dhuhr + sunriseH,
      isha: ishaH === null ? null : dhuhr + ishaH
    };
    return out;
  }

  function fmt(hours) {
    if (hours === null || isNaN(hours)) return "--";
    var total = Math.round(((hours % 24) + 24) % 24 * 60);
    var h = Math.floor(total / 60);
    var m = total % 60;
    var suffix = h < 12 ? "ص" : "م";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    var digits = window.IqraDigits || function (v) { return String(v); };
    return digits(h12) + ":" + digits(String(m).padStart(2, "0")) + " " + suffix;
  }

  function currentLocation() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.lastLocation === "function") {
        var raw = window.AndroidBridge.lastLocation();
        if (raw && raw.indexOf(",") > 0) {
          var parts = raw.split(",");
          var lat = Number(parts[0]);
          var lon = Number(parts[1]);
          if (isFinite(lat) && isFinite(lon) && (lat !== 0 || lon !== 0)) {
            return { lat: lat, lon: lon, real: true };
          }
        }
      }
    } catch (err) { /* تجاهل */ }
    return { lat: DEFAULT_LAT, lon: DEFAULT_LON, real: false };
  }

  function nextIndex(times, now) {
    var nowH = now.getHours() + now.getMinutes() / 60;
    for (var i = 0; i < PRAYERS.length; i++) {
      var t = times[PRAYERS[i].key];
      if (PRAYERS[i].key === "sunrise") continue;
      if (t !== null && t > nowH) return i;
    }
    return 0; // فجر بكرة
  }

  /* 1.89 — بنبعت مواقيت النهارده وبكرة لأندرويد عشان يضبط تنبيه
     قبل كل صلاة بنص ساعة (1.93). الحساب هنا، والجدولة هناك. */
  function pushPrayerTimes(times, where, now) {
    try {
      if (!window.AndroidBridge || typeof window.AndroidBridge.setPrayerTimes !== "function") return;
      var out = [];
      [0, 1].forEach(function (offset) {
        var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
        var t = offset === 0 ? times : computeTimes(where.lat, where.lon, day);
        PRAYERS.forEach(function (pr) {
          if (pr.key === "sunrise") return;
          var h = t[pr.key];
          if (h === null || isNaN(h)) return;
          var total = Math.round((((h % 24) + 24) % 24) * 60);
          var at = new Date(day.getFullYear(), day.getMonth(), day.getDate(),
            Math.floor(total / 60), total % 60, 0, 0).getTime();
          out.push({ k: pr.key, l: pr.label, at: at });
        });
      });
      window.AndroidBridge.setPrayerTimes(JSON.stringify(out));
    } catch (err) { /* تجاهل */ }
  }

  function render() {
    var card = document.getElementById("prayerCard");
    if (!card) return;
    var list = card.querySelector(".prayer-list");
    if (!list) return;
    var where = currentLocation();
    var now = new Date();
    var times = computeTimes(where.lat, where.lon, now);
    pushPrayerTimes(times, where, now);
    var next = nextIndex(times, now);
    var digits = window.IqraDigits || function (v) { return String(v); };
    list.innerHTML = "";
    PRAYERS.forEach(function (p, i) {
      if (p.key === "sunrise") return;
      var row = document.createElement("div");
      row.className = "prayer-row" + (i === next ? " is-next" : "");
      var name = document.createElement("span");
      name.className = "prayer-name";
      name.textContent = p.label;
      var time = document.createElement("span");
      time.className = "prayer-time";
      time.textContent = fmt(times[p.key]);
      row.appendChild(name);
      row.appendChild(time);
      list.appendChild(row);
    });
    card.dataset.next = PRAYERS[next] ? PRAYERS[next].label : "";
    card.dataset.place = where.real ? "gps" : "default";
    void digits;
  }

  window.IqraPrayer = { render: render, times: computeTimes, fmt: fmt };

  /* ---------------- أدعية من القرآن ---------------- */
  var DUA_REFS = [
    [1, 6], [2, 127], [2, 128], [2, 201], [2, 250], [2, 286], [3, 8], [3, 16],
    [3, 26], [3, 53], [3, 147], [3, 191], [3, 193], [3, 194], [7, 23], [10, 85],
    [14, 40], [14, 41], [17, 80], [20, 25], [20, 114], [21, 83], [21, 87],
    [23, 97], [23, 118], [25, 65], [25, 74], [26, 83], [28, 24], [37, 100],
    [59, 10], [66, 8], [66, 11], [71, 28]
  ];

  function duaSheet() {
    var sheet = document.getElementById("duaSheet");
    if (sheet) return sheet;
    sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.id = "duaSheet";
    sheet.innerHTML = '<div class="sheet-card dua-card">'
      + '<button class="sheet-close" id="duaCloseBtn" type="button" aria-label="إغلاق">×</button>'
      + '<p class="sheet-title">أدعية من القرآن</p>'
      + '<p class="dua-hint">اضغط على الدعاء تفتح الآية في المصحف</p>'
      + '<div class="dua-list" id="duaList"></div>'
      + "</div>";
    document.body.appendChild(sheet);
    var close = sheet.querySelector("#duaCloseBtn");
    if (close) close.addEventListener("click", function () { sheet.classList.remove("is-open"); });
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet) sheet.classList.remove("is-open");
    });
    return sheet;
  }

  function verseText(surah, ayah) {
    try {
      if (typeof window.IqraVerseText === "function") {
        var t = window.IqraVerseText(surah, ayah);
        return t || null;
      }
    } catch (err) { /* تجاهل */ }
    return null;
  }

  function openAyah(surah, ayah) {
    var sheet = document.getElementById("duaSheet");
    if (sheet) sheet.classList.remove("is-open");
    try {
      var name = window.IqraSurahName ? window.IqraSurahName(surah) : ("سورة " + surah);
      if (typeof loadSurah === "function") loadSurah(surah, name, { ayah: ayah, flash: true });
    } catch (err) { /* تجاهل */ }
  }

  function openDuas() {
    var sheet = duaSheet();
    var list = sheet.querySelector("#duaList");
    if (list && !list.dataset.built) {
      list.dataset.built = "1";
      DUA_REFS.forEach(function (ref) {
        var text = verseText(ref[0], ref[1]);
        if (!text) return;
        var box = document.createElement("div");
        box.className = "dua-item";
        box.setAttribute("role", "button");
        box.setAttribute("tabindex", "0");
        box.dataset.surah = ref[0];
        box.dataset.ayah = ref[1];
        box.addEventListener("click", function () { openAyah(ref[0], ref[1]); });
        box.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAyah(ref[0], ref[1]); }
        });
        var p = document.createElement("p");
        p.className = "dua-text";
        p.textContent = text;
        var ref2 = document.createElement("span");
        ref2.className = "dua-ref";
        var digits = window.IqraDigits || function (v) { return String(v); };
        var surahName = window.IqraSurahName ? window.IqraSurahName(ref[0]) : ("سورة " + ref[0]);
        ref2.textContent = surahName + " · آية " + digits(ref[1]);
        box.appendChild(p);
        box.appendChild(ref2);
        list.appendChild(box);
      });
    }
    sheet.classList.add("is-open");
  }

  window.IqraDuas = { open: openDuas };

  document.addEventListener("DOMContentLoaded", function () { setTimeout(render, 60); });
})();
