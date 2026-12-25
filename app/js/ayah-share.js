/* 1.90 — آية اليوم: إشعار الصبح + ويدجت + كارت الآية كصورة للمشاركة. */
(function () {
  "use strict";

  var bridge = window.nativeBridge || window.AndroidBridge || null;

  /* ---------------- كارت الصورة ---------------- */

  function surahName(id) {
    try {
      if (typeof allSurahs !== "undefined" && allSurahs[id - 1]) return allSurahs[id - 1];
    } catch (err) { /* تجاهل */ }
    return "سورة " + id;
  }

  function ayahText(surah, ayah) {
    try {
      if (window.IqraVerseText) return window.IqraVerseText(surah, ayah) || "";
    } catch (err) { /* تجاهل */ }
    return "";
  }

  /* 2.30 — بنختار أي كائن bridge فيه shareImage فعليًا، مش أول واحد موجود. */
  function shareTarget() {
    var list = [window.nativeBridge, window.AndroidBridge, bridge];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && typeof list[i].shareImageWithText === "function") return list[i];
    }
    return null;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrap(ctx, text, maxWidth) {
    // 1.92 — سطور النص الأصلي (الذكر) بتتحفظ زي ما هي
    var paragraphs = String(text || "").split(/\n+/);
    var lines = [];
    for (var p = 0; p < paragraphs.length; p++) {
      var words = paragraphs[p].split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      var line = "";
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + " " + words[i] : words[i];
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  function drawCard(surah, ayah, t, mode) {
    var body = ayahText(surah, ayah);
    if (!body) return null;
    var status = mode === "status";
    var K = status ? 1.3 : 1;
    var W = 1080, H = status ? 1920 : 1350;
    var cv = document.createElement("canvas");
    var ctx = cv.getContext("2d");

    var padX = status ? 96 : 104;
    var maxW = W - padX * 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";

    var fs = 50 * K, lines, lh;
    do {
      ctx.font = fs + 'px AmiriQuran, Amiri, serif';
      lines = wrap(ctx, body, maxW);
      lh = fs * 2.2;
      if (lines.length * lh <= H - 415 * K || fs <= 24) break;
      fs -= 2;
    } while (true);
    var blockH = lines.length * lh;

    /* 2.77 — الآية ← الفاصل ← المرجع ← الشعار ← شريحة التاريخ: كتلة واحدة
       متلاصقة. ارتفاع الكارت بيتحسب على المحتوى بدل ما يفضل ثابت ويسيب فراغ
       ميت بين الآية والمرجع. */
    var clusterH = (44 + 54 + 74) * K;
    if (!status) {
      H = Math.max(1350, Math.min(2400, Math.round(blockH + clusterH + 104 * K + 230 * K)));
    }
    /* 2.81 — قبل كده كان الكانفس بيتخصص مرتين (١٠٨٠×١٣٥٠ وبعدين ٣٠٧٢×٣٨٤٠)
       والخلفية بترسم مرتين. بقى مرة واحدة بالمقاس النهائي. */
    window.IqraShareCanvas(cv, ctx, W, H);
    window.IqraShareBackdrop(ctx, W, H, t);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";
    ctx.fillStyle = t.text;
    ctx.font = fs + 'px AmiriQuran, Amiri, serif';

    /* 2.79 — الكتلة النصية (النص ← الفاصل ← المرجع) في نص الكارت بالظبط،
       والشعار والتاريخ مرساة تحت، والشعار ملزوق فوق سطر التاريخ. */
    var brandY = H - 150 * K;
    var groupH = blockH + (44 + 54) * K;
    var startY = Math.max(104 * K,
      Math.min((H - groupH) / 2, brandY - (54 + 74 + 44) * K - blockH));
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W / 2, startY + i * lh + fs);
    }

    // الفاصل + المعين، ملزوقين تحت الآية
    var y = startY + blockH + 44 * K;
    ctx.strokeStyle = t.gold;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 90 * K, y);
    ctx.lineTo(W / 2 + 90 * K, y);
    ctx.stroke();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = t.gold;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4.5 * K, -4.5 * K, 9 * K, 9 * K);
    ctx.restore();
    ctx.globalAlpha = 1;

    // المرجع مباشرة تحت الفاصل
    ctx.font = '700 ' + Math.round(32 * K) + 'px Amiri, serif';
    ctx.fillStyle = t.gold;
    ctx.fillText("سورة " + surahName(surah) + " · الآية " + arabicNum(ayah), W / 2, y + 54 * K);

    // الشعار تحت المرجع
    ctx.font = '700 ' + Math.round(44 * K) + 'px Amiri, serif';
    ctx.fillStyle = t.gold;
    ctx.globalAlpha = 0.95;
    ctx.fillText("اقرأ", W / 2, brandY);
    ctx.globalAlpha = 1;

    window.IqraShareDateLine(ctx, W, window.__iqraDateTop ? Math.round(112 * K) : H - 86 * K, t, Math.round(27 * K));

    return cv;
  }

  function arabicNum(n) {
    try {
      if (typeof arabicDigits === "function") return arabicDigits(n);
    } catch (err) { /* تجاهل */ }
    return String(n);
  }

  function loadFonts() {
    if (window.__iqraFontsLoaded) return Promise.resolve();
    var pat = (window.IqraSharePatternReady ? window.IqraSharePatternReady() : Promise.resolve(null));
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([pat, Promise.race([
      Promise.all([document.fonts.load('47px AmiriQuran'), document.fonts.load('700 27px Amiri')]),
      new Promise(function (r) { setTimeout(r, 1100); })
    ])]).then(function (r) { window.__iqraFontsLoaded = true; return r; },
            function () { return null; });
  }

  window.IqraShareAyah = function (surah, ayah) {
    window.IqraSharePick(function (mode) { shareAyah(surah, ayah, mode); });
  };

  /* vc255 - كاش للصورة الجاهزة: نفس الآية + نفس الثيم + نفس الشكل = نفس
     البايتات، فمفيش داعي نرسم ونرمّز 4K تاني. المفتاح فيه ألوان الثيم
     عشان أي تغيير ثيم يطلع نسخة جديدة، والمضمون نفسه ما بيتغيرش. */
  var pngCache = {};
  var pngCacheOrder = [];
  function pngKey(surah, ayah, mode, t) {
    return surah + "|" + ayah + "|" + mode + "|" + t.bg + "|" + t.gold + "|" + t.text;
  }
  function pngPut(k, data) {
    if (!data) return;
    pngCache[k] = data;
    pngCacheOrder.push(k);
    while (pngCacheOrder.length > 12) { delete pngCache[pngCacheOrder.shift()]; }
  }
  function ayahName(surah, ayah, mode) {
    return "ayah-" + surah + "-" + ayah + (mode === "status" ? "-status" : "") + ".png";
  }
  function buildAyahPng(surah, ayah, mode, cb) {
    var t = window.IqraShareTheme();
    var k = pngKey(surah, ayah, mode, t);
    if (pngCache[k]) { cb(pngCache[k], k, t); return; }
    loadFonts().then(function () {
      var cv;
      try { cv = drawCard(Number(surah), Number(ayah), t, mode); } catch (err) { cv = null; }
      if (!cv) { cb(null, k, t); return; }
      window.IqraShareEncode(cv, function (data) { pngPut(k, data); cb(data, k, t); });
    });
  }

  /* تجهيز مسبق آمن لآية اليوم: بيحصل وقت سكون بعد فتح الرئيسية،
     فالتخزين بيبقى جاهز قبل أول ضغطة. */
  function prewarmAyah() {
    try {
      var c = window.IqraAyahCard && window.IqraAyahCard.current ? window.IqraAyahCard.current() : null;
      if (!c || !c.n || !c.v) return;
      var t = window.IqraShareTheme();
      /* الشكلين: العادي وكارت الحالة، عشان أي اختيار من القائمة يبقى جاهز */
      if (!pngCache[pngKey(c.n, c.v, "card", t)]) buildAyahPng(c.n, c.v, "card", function () {});
      /* بعد العادي، جهّز كارت الحالة كمان لو الجهاز ساكن */
      if (!pngCache[pngKey(c.n, c.v, "status", t)]) {
        setTimeout(function () {
          if (Date.now() - __lastInput < 4000 || document.hidden) return;
          buildAyahPng(c.n, c.v, "status", function () {});
        }, 2500);
      }
    } catch (err) { /* التجهيز المسبق مش حرج */ }
  }
  window.IqraShareAyahPrewarm = prewarmAyah;
  /* أكتر من محاولة: آية اليوم بتوصل من ملف السور بعد الإقلاع، فلو
     جهزنا بدري جدًا الكارت بيرجع فاضي. كل محاولة بتتأكد من الكاش الأول. */
  /* vc264 - السبب الجذري لتوقف السكرول: التجهيز المسبق كان بيرسم كارت
     4K ويترمّز PNG على الـmain thread بعد ٥ و٩ ثواني من الفتح، فالصفحة
     كانت بتتجمّد ~ثانية في نص السكرول. دلوقتي مفيش أي شغل تقيل غير بعد
     سكون حقيقي: ٤ ثواني من غير لمس أو سكرول، وبشكل واحد بس (العادي). */
  var __lastInput = 0;
  ["touchstart", "touchmove", "pointerdown", "wheel", "scroll", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () { __lastInput = Date.now(); }, { passive: true });
  });
  function prewarmIdle() {
    if (document.hidden) return;
    if (Date.now() - __lastInput < 4000) { setTimeout(prewarmIdle, 3000); return; }
    if (window.requestIdleCallback) {
      window.requestIdleCallback(function () { prewarmAyah(); }, { timeout: 4000 });
    } else {
      setTimeout(prewarmAyah, 800);
    }
  }
  setTimeout(prewarmIdle, 6000);

  /* vc255 - الضغط المتكرر بسرعة ما بيفتحش أكتر من مشاركة واحدة،
     ومفيش أي رسالة انتظار: الكارت المجهّز مسبقًا بيفتح على طول. */
  var shareBusy = false;
  var lastShareAt = 0;
  function shareAyah(surah, ayah, mode) {
    surah = Number(surah); ayah = Number(ayah);
    if (shareBusy) return;
    if (Date.now() - lastShareAt < 700) return;
    var target = shareTarget();
    if (!target) return;
    var t0 = window.IqraShareTheme();
    var hit = pngCache[pngKey(surah, ayah, mode, t0)];
    if (hit) {
      lastShareAt = Date.now();
      window.IqraShareSend(hit, target, ayahName(surah, ayah, mode), window.IqraShareCaption([]));
      return;
    }
    shareBusy = true;
    buildAyahPng(surah, ayah, mode, function (data) {
      shareBusy = false;
      if (!data) return;
      lastShareAt = Date.now();
      window.IqraShareSend(data, target, ayahName(surah, ayah, mode), window.IqraShareCaption([]));
    });
  }

  /* 2.30 — كارت نصي عام (الأذكار). قبل كده IqraShareDhikr كانت بتنادي
     shareCard اللي مكانت مش موجودة أصلًا، فالزرار كان بيتبلع في صمت. */
  function drawTextCard(rows, label, t, mode) {
    var status = mode === "status";
    var K = status ? 1.3 : 1;
    var W = 1080;
    var cv = document.createElement("canvas");
    var ctx = cv.getContext("2d");
    var padX = status ? 96 : 104;
    var maxW = W - padX * 2;
    ctx.font = (50 * K) + 'px AmiriQuran, Amiri, serif';
    var lines = [];
    for (var i = 0; i < rows.length; i++) {
      lines = lines.concat(wrap(ctx, rows[i].text, maxW));
    }
    if (!lines.length) return null;
    var lh = 50 * K * 2.12;
    var blockH = lines.length * lh;
    /* 2.77 — كارت الذكر بنفس إيقاع كارت الآية: النص ← الفاصل ← «ذِكْر» ←
       الشعار ← التاريخ، والارتفاع بيتحسب على المحتوى بدل فراغ ميت. */
    var clusterH = (44 + 54 + 74) * K;
    var H = status ? 1920 : Math.max(1080, Math.min(2200, Math.round(blockH + clusterH + 104 * K + 230 * K)));
    if (status) {
      while (blockH > H - 700 * K && K > 0.9) {
        K -= 0.06;
        ctx.font = (50 * K) + 'px AmiriQuran, Amiri, serif';
        lines = [];
        for (var r = 0; r < rows.length; r++) lines = lines.concat(wrap(ctx, rows[r].text, maxW));
        lh = 46 * K * 2.2;
        blockH = lines.length * lh;
      }
    }
    window.IqraShareCanvas(cv, ctx, W, H);

    window.IqraShareBackdrop(ctx, W, H, t);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";
    ctx.font = (50 * K) + 'px AmiriQuran, Amiri, serif';
    ctx.fillStyle = t.text;
    /* 2.79 — نفس تكوين كارت الآية: النص ← الفاصل ← «ذِكْر» في نص الكارت،
       والشعار فوق سطر التاريخ مباشرة. */
    var brandY = H - 150 * K;
    var groupH = blockH + (44 + 54) * K;
    var startY = Math.max(104 * K,
      Math.min((H - groupH) / 2, brandY - (54 + 74 + 44) * K - blockH));
    for (var k = 0; k < lines.length; k++) {
      ctx.fillText(lines[k], W / 2, startY + k * lh + 50 * K);
    }

    var y = startY + blockH + 44 * K;
    ctx.strokeStyle = t.gold;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 90 * K, y);
    ctx.lineTo(W / 2 + 90 * K, y);
    ctx.stroke();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = t.gold;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4.5 * K, -4.5 * K, 9 * K, 9 * K);
    ctx.restore();
    ctx.globalAlpha = 1;

    /* 2.76 — «ذِكْر» ليها مساحتها فوق الشعار بمسافة ثابتة (٦٠ وحدة) */
    ctx.font = '700 ' + Math.round(32 * K) + 'px Amiri, serif';
    ctx.fillStyle = t.gold;
    ctx.fillText(String(label || "ذِكْر"), W / 2, y + 54 * K);

    ctx.font = '700 ' + Math.round(44 * K) + 'px Amiri, serif';
    ctx.globalAlpha = 0.95;
    ctx.fillText("اقرأ", W / 2, brandY);
    ctx.globalAlpha = 1;
    window.IqraShareDateLine(ctx, W, window.__iqraDateTop ? Math.round(112 * K) : H - 86 * K, t, Math.round(27 * K));

    return cv;
  }

  /* 2.81 — كاش كارت الذكر: زي كارت الآية والحديث. قبل كده كل ضغطة كانت
     بترسم وترمّز من الأول (~١.٦ ثانية). */
  var tCache = {};
  var tCacheOrder = [];
  function tKey(rows, label, mode, t) {
    var body = "";
    for (var i = 0; i < rows.length; i++) body += rows[i].text + "\u0001";
    return body + "|" + (label || "") + "|" + mode + "|" + (t && t.bg ? t.bg : "");
  }
  function tPut(k, data) {
    if (!data) return;
    tCache[k] = data;
    tCacheOrder.push(k);
    while (tCacheOrder.length > 8) { delete tCache[tCacheOrder.shift()]; }
  }
  window.IqraShareDhikrPrewarm = function (text, label) {
    try {
      if (document.hidden) return;
      var body = String(text || "").trim();
      if (!body) return;
      var t = window.IqraShareTheme();
      var rows = [{ text: body }];
      var k = tKey(rows, label || "ذكر", "card", t);
      if (tCache[k]) return;
      loadFonts().then(function () {
        var cv = null;
        try { cv = drawTextCard(rows, label || "ذكر", t, "card"); } catch (err) { cv = null; }
        if (!cv) return;
        window.IqraShareEncode(cv, function (data) { tPut(k, data); });
      });
    } catch (err) { /* التجهيز المسبق مش حرج */ }
  };
  window.__iqraShareIdle = function () { return Date.now() - __lastInput; };

  function shareCard(rows, label, filename, mode) {
    /* 2.30 — لو تحميل الخطوط اتأخر، منستناش: بنرسم بعد ٨٠٠ms على الأكثر
       عشان الزرار يشتغل فعلًا بدل ما يفضل ساكت. */
    var done = false;
    var t = window.IqraShareTheme();
    function go() {
      if (done) return;
      done = true;
      var kNow = tKey(rows, label || "ذكر", mode, t);
      var bNow = shareTarget();
      if (tCache[kNow] && bNow) {
        window.IqraShareSend(tCache[kNow], bNow,
          (filename || "dhikr") + (mode === "status" ? "-status" : "") + ".png",
          window.IqraShareCaption([]));
        return;
      }
      var data;
      try {
        data = drawTextCard(rows, label, t, mode);
        if (!data) { if (typeof toast === "function") toast("النص لسه بيتحمّل، جرّب تاني"); return; }
      } catch (err) {
        window.__shareErr = String((err && err.stack) || err);
        if (window.__errors) window.__errors.push("dhikr card failed: " + err);
        return;
      }
      var b = shareTarget();
      var outName = (filename || "dhikr") + (mode === "status" ? "-status" : "") + ".png";
      if (!b) { window.__shareErr = "no share bridge"; return; }
      /* 2.81 — بنرمّز مرة واحدة ونحفظ الناتج، فالضغطة اللي بعدها فورية */
      try {
        window.IqraShareEncode(data, function (png) {
          if (!png) { if (typeof toast === "function") toast("مش قادر أجهّز الصورة للمشاركة، جرّب تاني"); return; }
          tPut(kNow, png);
          window.IqraShareSend(png, b, outName, window.IqraShareCaption([]));
        });
      } catch (err) {
        window.__shareErr = String(err);
      }
    }
    /* vc254 - لو الخطوط محمّلة خلاص، نرسم فورًا بدل ما نستنى 800ms
       (ده كان بيضيف تأخير محسوس لكل مشاركة بعد أول مرة). */
    var fontsReady = !!window.__iqraFontsLoaded;
    if (fontsReady) go(); else setTimeout(go, 800);
    loadFonts().then(go, go);
  }

  /* ---------------- 1.92: مشاركة الذكر كصورة ---------------- */

  window.IqraShareDhikr = function (text, label) {
    var body = String(text || "").trim();
    if (!body) return;
    window.IqraSharePick(function (mode) {
      shareCard([{ text: body }], label || "ذكر", "dhikr", mode);
    });
  };

  /* ---------------- إعداد «آية اليوم» ---------------- */

  var toggle = document.getElementById("ayahToggle");
  var preview = document.getElementById("ayahPreview");
  var previewRef = document.getElementById("ayahPreviewRef");

  function paint(state) {
    if (!state) return;
    if (toggle) toggle.checked = !!state.on;
    if (preview && state.text) preview.textContent = state.text;
    if (previewRef && state.ref) previewRef.textContent = state.ref;
  }

  if (toggle && bridge) {
    try {
      var raw = bridge.getAyahDaily();
      var state = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (typeof state === "string") state = JSON.parse(state);
      paint(state);
    } catch (err) { /* تجاهل */ }
    toggle.addEventListener("change", function () {
      var on = toggle.checked;
      try { bridge.setAyahDaily(on); } catch (err) { toggle.checked = !on; }
    });
  }
})();
