/* vc231 — مشاركة الحديث كصورة كارت بالثيم الحالي + النص.
   نفس هوية كارت آية اليوم: إطار ذهبي مزدوج، متن بخط AmiriQuran،
   سطر المرجع بالذهبي، وعلامة «اقرأ» تحت. أوفلاين بالكامل. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n) {
    return String(n == null ? "" : n).replace(/[0-9]/g, function (d) { return AR[+d]; });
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
    var paragraphs = String(text || "").split(/\n+/);
    var lines = [];
    for (var p = 0; p < paragraphs.length; p++) {
      var words = paragraphs[p].split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      var line = "";
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + " " + words[i] : words[i];
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
        else { line = test; }
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  /* vc245 — pattern() وthemeName() كانوا مستخدمين في draw() ومش معرّفين
     خالص، فكل مشاركة كانت بترمي ReferenceError وتخرج من غير ما تعمل حاجة. */
  function themeName() {
    var c = document.body.classList;
    if (c.contains("light")) return "light";
    if (c.contains("green")) return "green";
    if (c.contains("navy")) return "navy";
    if (c.contains("zaman")) return "zaman";
    return "dark";
  }

  var PATTERNS = {};
  function pattern(name) {
    var src = (name === "light") ? "img/bg-light.webp"
      : (name === "green") ? "img/bg-green.webp"
      : "img/bg-default.webp";
    if (!PATTERNS[src]) {
      var im = new Image();
      im.decoding = "sync";
      im.src = src;
      PATTERNS[src] = im;
    }
    return PATTERNS[src];
  }

  function shareTarget() {
    var list = [window.nativeBridge, window.AndroidBridge];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && typeof list[i].shareImageWithText === "function") return list[i];
    }
    return null;
  }

  function shareEntry(h) {
    var data = window.IqraShareHadithSummaries;
    return data && data[h.book + ":" + h.number];
  }

  function refFor(h) {
    var entry = shareEntry(h);
    return h.book + " · الحديث " + arNum(entry && entry.number || h.number);
  }

  function shareText(h) {
    var entry = shareEntry(h);
    /* vc261 - الكارت فيه المتن والسند، والرسالة فيها الشرح بس من غير متن. */
    return window.IqraShareCaption([
      entry && entry.summary ? "شرح مختصر للمعنى:\n" + entry.summary : "",
      refFor(h) + " · الراوي: " + h.narrator,
      entry && entry.summary && h.sharhBook ? "مرجع الشرح: " + h.sharhBook : ""
    ]);
  }

  function diamond(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  }

  function draw(h, t, mode) {
    var status = mode === "status";
    var K = status ? 1.3 : 1;
    var W = 1080, H = status ? 1920 : 1350;
    var cv = document.createElement("canvas");
    var ctx = cv.getContext("2d");

    /* vc258 - قياس المتن قبل الرسم: الكارت بيطول مع الحديث الطويل بدل ما
       الخط يصغر. الحد الأدنى لخط المتن بقى ٣٤px (كان ممكن ينزل لـ١٤). */
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";
    var mPadX = status ? 96 : 104, mMaxW = W - mPadX * 2;
    var mBase = Math.round(50 * K);
    ctx.font = mBase + 'px AmiriQuran, Amiri, serif';
    var mMatn = wrap(ctx, h.matn || "", mMaxW);
    var mLH = Math.round(mBase * 2.12);
    var mIsnadSize = Math.round(28 * K), mIsnadLH = Math.round(58 * K);
    ctx.font = mIsnadSize + 'px Amiri, serif';
    var mIsnadH = wrap(ctx, h.isnad || "", mMaxW).length * mIsnadLH;
    var mCompact = mMatn.length >= 9;
    var mOverhead = mIsnadH + (mIsnadH ? Math.round((mCompact ? 18 : 26) * K) + Math.round((mCompact ? 30 : 44) * K) : 0)
      + Math.round((mCompact ? 36 : 54) * K) + Math.round((mCompact ? 18 : 24) * K) + Math.round((mCompact ? 36 : 52) * K)
      + Math.round(32 * K) + Math.round((mCompact ? 30 : 44) * K) + Math.round(27 * K);
    var mBodyTop = Math.round((mCompact ? 92 : 104) * K);
    if (!status) {
      var needed = Math.round(mBodyTop + mOverhead + mMatn.length * mLH + 182 * K + 24);
      H = Math.max(1350, Math.min(3000, needed));
    }
    window.IqraShareCanvas(cv, ctx, W, H);

    window.IqraShareBackdrop(ctx, W, H, t);

    /* vc248 — كارت متوازن: المتن والمصدر في نص المساحة المتاحة،
       سطور مريحة مفيش فيها تراكب، وشعار «اقرأ» مثبّت في آخر الكارت
       تحت (مش في وسط الكلام). سطر السند اتشال: كان مزنوق ومش مقروء. */
    var padX = status ? 96 : 104, maxW = W - padX * 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";

    var matnSize = Math.round(50 * K), matnLH = Math.round(matnSize * 2.12);
    ctx.font = matnSize + 'px AmiriQuran, Amiri, serif';
    var matn = wrap(ctx, h.matn || "", maxW);
    var matnH = matn.length * matnLH;

    /* السند فوق المتن بمسافة صغيرة واضحة، سطرين بالكتير وبخط مقروء،
       وفاصل رفيع بينه وبين المتن عشان مايبقوش ملزوقين. */
    var isnadSize = Math.round(28 * K), isnadLH = Math.round(58 * K);
    ctx.font = isnadSize + 'px Amiri, serif';
    /* 2.71 — الإسناد بيتكتب كامل: مفيش قص ومفيش «…». الكارت بيطول معاه،
       والخط بيفضل بنفس مقاسه. */
    var isnad = wrap(ctx, h.isnad || "", maxW);
    var isnadH = isnad.length * isnadLH;
    var ruleGap = Math.round(26 * K), matnGap = Math.round(44 * K);

    var gapA = Math.round(54 * K), sepH = Math.round(24 * K), gapB = Math.round(52 * K);
    var srcSize = Math.round(32 * K), gapC = Math.round(44 * K), rawiSize = Math.round(27 * K);

    var brandSize = Math.round(44 * K);
    var brandBaseline = H - 150 * K;
    var brandRuleY = brandBaseline - brandSize - 20;

    var bodyTop = 104 * K;
    var bodyBottom = brandRuleY - 26;
    function overheadHeight() {
      return isnadH + (isnadH ? ruleGap + matnGap : 0)
        + gapA + sepH + gapB + srcSize + gapC + rawiSize;
    }
    var compact = matn.length >= 9;
    if (compact) {
      bodyTop = 92 * K;
      ruleGap = Math.round(18 * K); matnGap = Math.round(30 * K);
      gapA = Math.round(36 * K); sepH = Math.round(18 * K); gapB = Math.round(36 * K); gapC = Math.round(30 * K);
    }
    var overhead = overheadHeight();
    var floorSize = Math.round(28 * K);
    var shrunk = 0;
    while (overhead + matnH > bodyBottom - bodyTop && matnSize > floorSize) {
      matnSize -= 2;
      shrunk++;
      matnLH = Math.round(matnSize * (compact ? 1.9 : 2.12));
      ctx.font = matnSize + 'px AmiriQuran, Amiri, serif';
      matn = wrap(ctx, h.matn || "", maxW);
      matnH = matn.length * matnLH;
    }
    /* شبكة أمان: حديث طويل جدًا - ننزل شوية كمان بدل ما المشاركة تفشل */
    while (overhead + matnH > bodyBottom - bodyTop && matnSize > Math.round(22 * K)) {
      matnSize -= 2;
      shrunk++;
      matnLH = Math.round(matnSize * (compact ? 1.9 : 2.12));
      ctx.font = matnSize + 'px AmiriQuran, Amiri, serif';
      matn = wrap(ctx, h.matn || "", maxW);
      matnH = matn.length * matnLH;
    }
    var blockH = overhead + matnH;
    window.__hadithCardMeta = {
      mode: status ? "status" : "card", W: W, H: H,
      matnSize: matnSize, baseSize: Math.round(50 * K), shrunkBy: shrunk * 2,
      lines: matn.length, matnH: matnH, blockH: blockH,
      available: Math.round(bodyBottom - bodyTop), fits: blockH <= bodyBottom - bodyTop
    };
    if (blockH > bodyBottom - bodyTop) return null;
    /* مواضع محسوبة صراحةً: السند ← فاصل ← المتن، بمسافات متساوية
       ومفيش تراكب بين الحركات والسطر اللي تحته. */
    var top = bodyTop + Math.max(0, (bodyBottom - bodyTop - blockH) / 2);

    // السند
    var y = top;
    if (isnad.length) {
      ctx.fillStyle = t.muted;
      ctx.globalAlpha = 0.92;
      ctx.font = isnadSize + 'px Amiri, serif';
      for (var i = 0; i < isnad.length; i++) ctx.fillText(isnad[i], W / 2, y + isnadSize + i * isnadLH);
      ctx.globalAlpha = 1;
      var ruleY = y + isnadH + ruleGap / 2;
      /* الفاصل بين آخر سطر سند وأول سطر متن، مش فوق المتن */
      ctx.strokeStyle = t.gold; ctx.globalAlpha = 0.3; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(W / 2 - 70, ruleY); ctx.lineTo(W / 2 + 70, ruleY); ctx.stroke();
      ctx.globalAlpha = 1;
      y += isnadH + ruleGap + matnGap;
    }

    // المتن
    ctx.fillStyle = t.text;
    ctx.font = matnSize + 'px AmiriQuran, Amiri, serif';
    y = y + matnSize;
    for (var j = 0; j < matn.length; j++) ctx.fillText(matn[j], W / 2, y + j * matnLH);
    var matnStart = y; /* أول baseline للمتن */

    // فاصل ذهبي + معين في النص
    var sepY = matnStart - matnSize + matnH + gapA + sepH / 2;
    ctx.strokeStyle = t.gold; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(W / 2 - 128, sepY); ctx.lineTo(W / 2 - 26, sepY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 26, sepY); ctx.lineTo(W / 2 + 128, sepY); ctx.stroke();
    ctx.globalAlpha = 0.95;
    diamond(ctx, W / 2, sepY, 6, t.gold);
    ctx.globalAlpha = 1;

    // المصدر
    y = matnStart - matnSize + matnH + gapA + sepH + gapB + srcSize;
    ctx.fillStyle = t.gold;
    ctx.font = '700 ' + srcSize + 'px Amiri, serif';
    ctx.fillText(refFor(h), W / 2, y);

    // الراوي
    y = y + gapC + rawiSize;
    ctx.fillStyle = t.muted;
    ctx.font = rawiSize + 'px Amiri, serif';
    ctx.fillText("عن " + h.narrator, W / 2, y);

    // الهوية — آخر الكارت تحت
    ctx.strokeStyle = t.gold; ctx.globalAlpha = 0.4; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(W / 2 - 46, brandRuleY); ctx.lineTo(W / 2 + 46, brandRuleY); ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = t.gold;
    ctx.font = '700 ' + brandSize + 'px Amiri, serif';
    ctx.fillText("اقرأ", W / 2, brandBaseline);
    ctx.globalAlpha = 1;
    window.IqraShareDateLine(ctx, W, window.__iqraDateTop ? Math.round(112 * K) : H - 86 * K, t, Math.round(27 * K));

    return cv;
  }

  function loadFonts() {
    var img = pattern(themeName());
    var imgReady = new Promise(function (res) {
      if (!img || (img.complete && img.naturalWidth)) return res(null);
      img.addEventListener("load", function () { res(null); });
      img.addEventListener("error", function () { res(null); });
      setTimeout(function () { res(null); }, 2500);
    });
    var fonts = (!document.fonts || !document.fonts.load) ? Promise.resolve(null) : Promise.all([
      document.fonts.load('46px AmiriQuran'),
      document.fonts.load('700 27px Amiri'),
      document.fonts.load('26px Amiri')
    ]).catch(function () { return null; });
    return Promise.all([fonts, imgReady]).catch(function () { return null; });
  }

  /* 2.72 — كاش للكارت الجاهز: أول ضغطة على حديث بترسم ١.٢ ثانية،
     وبعدها الضغط بيبقى فوري. التجهيز بيحصل وقت قراءة الحديث نفسه. */
  var hCache = {};
  function hKey(h, mode, t) {
    return (h.book || "") + ":" + h.number + ":" + mode + ":" + (t && t.bg ? t.bg : "");
  }

  window.IqraShareHadithPrewarm = function (h) {
    if (!h || document.hidden) return;
    var t = window.IqraShareTheme();
    var key = hKey(h, "card", t);
    if (hCache[key]) return;
    loadFonts().then(function () {
      var cv = null;
      try { cv = draw(h, t, "card"); } catch (err) { cv = null; }
      if (!cv) return;
      window.IqraShareEncode(cv, function (data) { if (data) hCache[key] = data; });
    });
  };

  window.IqraShareHadith = function (h) {
    if (!h) return;
    window.IqraSharePick(function (mode) { shareHadith(h, mode); });
  };

  function shareHadith(h, mode) {
    var t = window.IqraShareTheme();
    var cached = hCache[hKey(h, mode, t)];
    if (cached) {
      var cEntry = shareEntry(h);
      var cName = "hadith-" + (cEntry && cEntry.number || h.number) + (mode === "status" ? "-status" : "") + ".png";
      var cTarget = shareTarget();
      if (cTarget) { window.IqraShareSend(cached, cTarget, cName, shareText(h)); return; }
    }
    loadFonts().then(function () {
      var data;
      try { data = draw(h, t, mode); } catch (err) {
        if (window.__errors) window.__errors.push("hadith share card failed: " + err);
        if (typeof toast === "function") toast("مش قادر أجهّز كارت الحديث، جرّب تاني");
        return;
      }
      /* vc259 - حديث طويل جدًا مش بيدخل كارت 9:16 من غير ما الخط يبقى
         غير مقروء، فبنرجّع الكارت العادي (اللي بيطول مع النص) بدل ما
         المشاركة تطلع من غير صورة. */
      if (!data && mode === "status") {
        try { data = draw(h, t, "card"); mode = "card"; } catch (err2) { data = null; }
      }
      if (!data) { if (typeof toast === "function") toast("مش قادر أجهّز كارت الحديث، جرّب تاني"); return; }
      var entry = shareEntry(h);
      var name = "hadith-" + (entry && entry.number || h.number) + (mode === "status" ? "-status" : "") + ".png";
      var target = shareTarget();
      if (!target) { if (typeof toast === "function") toast("المشاركة مش متاحة على الجهاز ده"); return; }
      try {
        /* بنخزّن النسخة الجاهزة عشان الضغطة الجاية تبقى فورية */
        window.IqraShareEncode(data, function (url) {
          if (url) hCache[hKey(h, mode, t)] = url;
          window.IqraShareSend(url, target, name, shareText(h));
        });
      } catch (err) {
        if (typeof toast === "function") toast("مش قادر أفتح المشاركة، جرّب تاني");
      }
    });
  }
})();
