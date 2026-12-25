(function () {
  'use strict';
  window.IqraShareCanvas = function (canvas, ctx, width, height) {
    var scale = 3840 / Math.max(width, height);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  };

  /* vc263 - خلفية موحّدة لكل كروت المشاركة: نفس التدرّج، نفس النقشة
     (مرة واحدة بمقاس التصدير)، نفس الإطار المزدوج ومعينات الأركان. */
  var __patCache = {};
  window.IqraShareThemeName = function () {
    var c = document.body.classList;
    if (c.contains("light")) return "light";
    if (c.contains("green")) return "green";
    if (c.contains("navy")) return "navy";
    if (c.contains("zaman")) return "zaman";
    return "dark";
  };
  window.IqraSharePattern = function (name) {
    var src = (name === "light") ? "img/bg-light.webp"
      : (name === "green") ? "img/bg-green.webp"
      : "img/bg-default.webp";
    if (!__patCache[src]) {
      var im = new Image();
      im.decoding = "sync";
      im.src = src;
      __patCache[src] = im;
    }
    return __patCache[src];
  };
  window.IqraSharePatternReady = function () {
    var im = window.IqraSharePattern(window.IqraShareThemeName());
    if (im && im.complete && im.naturalWidth) return Promise.resolve(null);
    return new Promise(function (res) {
      if (!im) { res(null); return; }
      im.addEventListener("load", function () { res(null); });
      im.addEventListener("error", function () { res(null); });
      setTimeout(function () { res(null); }, 2500);
    });
  };
  /* vc264 - سطر التاريخ على الكارت بنفس شكل الرئيسية: الميلادي | الهجري
     بفاصل رأسي رفيع، وتاريخ يوم المشاركة نفسه. */
  window.IqraShareDateText = function () {
    try {
      if (window.IqraHijri && typeof window.IqraHijri.parts === "function") {
        var p = window.IqraHijri.parts(new Date());
        if (p && p.greg && p.hijri) return { greg: p.greg, hijri: p.hijri };
      }
    } catch (err) { /* مش حرج */ }
    return null;
  };
  window.IqraShareDateLine = function (ctx, W, y, t, size) {
    var d = window.IqraShareDateText();
    if (!d) return false;
    var s = size || 26;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";
    ctx.font = '700 ' + s + 'px Amiri, serif';
    var gregW = ctx.measureText(d.greg).width;
    var hijriW = ctx.measureText(d.hijri).width;
    var sepGap = Math.round(s * 0.8);
    var sepW = Math.max(2, Math.round(s * 0.09));
    var total = gregW + hijriW + sepGap * 2 + sepW;

    /* 2.77 — نص ذهبي بس من غير أي إطار أو خلفية، بنفس مقاس ٢٧. */
    var right = W / 2 + total / 2;
    ctx.globalAlpha = 1;
    ctx.fillStyle = t.gold;
    ctx.textAlign = "right";
    ctx.fillText(d.greg, right, y);
    var sepX = right - gregW - sepGap;
    ctx.globalAlpha = 0.85;
    var h = Math.round(s * 1.05);
    ctx.fillRect(sepX, y - h + Math.round(s * 0.28), sepW, h);
    ctx.globalAlpha = 1;
    ctx.fillText(d.hijri, sepX - sepGap, y);
    ctx.restore();
    return true;
  };

  /* 2.82 — الخلفية بقت طبقة واحدة مسطّحة: تدرّج واحد بديزر مدموج في
     البكسلات (±١ مستوى، مصفوفة باير ٨×٨)، من غير أي طبقة نقش أو noise فوقه.
     طبقة الـnoise القديمة (بلاطة ٨×٨ ×٢ وشفافية ٠.٠٢) كانت بتعمل نقش دوري
     كل ~٥.٧ بكسل بعمق ~٢/٢٥٥، وده اللي كان بيبان moiré بعد ضغط واتساب. */
  var __bgCache = {};
  var __bgOrder = [];
  function parseRGB(v) {
    var m = /rgba?\(([^)]+)\)/.exec(String(v || ''));
    if (!m) return [0, 0, 0];
    var p = m[1].split(',');
    return [parseFloat(p[0]) || 0, parseFloat(p[1]) || 0, parseFloat(p[2]) || 0];
  }
  /* 2.82 — التدرّج بيتحسب ويترسم مرة واحدة كبكسلات، والديزر (±١ مستوى،
     عشوائي بلا أي دورة) مدموج جوه نفس البكسلات. مفيش طبقة فوق التدرّج
     خالص: لا noise ولا pattern ولا بلاطة متكررة. */
  function buildGradient(dw, dh, t) {
    var c = document.createElement("canvas");
    c.width = dw; c.height = dh;
    var g = c.getContext("2d");
    var id = g.createImageData(dw, dh);
    var d = id.data;
    /* 2.83 — فرق اللون بين --panel و--bg اتصغّر لـ٣٠٪ منه: التدرّج لسه
       باين (عمق ~١٦ مستوى بدل ٥٣) بس باندنج JPEG بقى تحت ٠.١ في كل
       مسارات الضغط، على كل أنواع الكروت. */
    var A0 = parseRGB(t.top), B = parseRGB(t.bg);
    var MIX = 0.3;
    var A = [B[0] + (A0[0] - B[0]) * MIX, B[1] + (A0[1] - B[1]) * MIX, B[2] + (A0[2] - B[2]) * MIX];
    var seed = 20260119;
    for (var y = 0; y < dh; y++) {
      var f = y < dh / 2 ? (2 * y / dh) : (2 * (dh - y) / dh);
      var r = A[0] + (B[0] - A[0]) * f;
      var gg = A[1] + (B[1] - A[1]) * f;
      var bb = A[2] + (B[2] - A[2]) * f;
      var o = y * dw * 4;
      for (var x = 0; x < dw; x++) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        var k = ((seed >>> 0) & 1023) / 1024 - 0.5;
        d[o] = r + k;
        d[o + 1] = gg + k;
        d[o + 2] = bb + k;
        d[o + 3] = 255;
        o += 4;
      }
    }
    g.putImageData(id, 0, 0);
    return c;
  }
  function backdropImage(cv, t) {
    /* نص مقاس التصدير: الحبيبة تبقى ~٢ بكسل في الملف النهائي، وده بيستحمل
       الضغط أكتر من حبيبة بكسل واحد، والذاكرة تفضل معقولة. */
    var dw = Math.max(2, Math.round(cv.width / 2));
    var dh = Math.max(2, Math.round(cv.height / 2));
    var key = dw + "x" + dh + "|" + t.top + "|" + t.bg;
    if (__bgCache[key]) return __bgCache[key];
    var img = buildGradient(dw, dh, t);
    __bgCache[key] = img;
    __bgOrder.push(key);
    while (__bgOrder.length > 3) { delete __bgCache[__bgOrder.shift()]; }
    return img;
  }
  window.IqraShareBackdrop = function (ctx, W, H, t) {
    var cv = ctx.canvas;
    var img = backdropImage(cv, t);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    ctx.restore();

    function rr(x, y, w, h, r) {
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
    function dm(x, y, r) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = t.gold; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
    }

    ctx.strokeStyle = t.gold;
    ctx.globalAlpha = 0.7; ctx.lineWidth = 3;
    rr(40, 40, W - 80, H - 80, 30); ctx.stroke();
    ctx.globalAlpha = 0.28; ctx.lineWidth = 1.6;
    rr(56, 56, W - 112, H - 112, 22); ctx.stroke();
    ctx.globalAlpha = 1;
    dm(58, 58, 7); dm(W - 58, 58, 7); dm(58, H - 58, 7); dm(W - 58, H - 58, 7);
  };

  /* Two card shapes: the normal card for chats, and a 9:16 card for a status. */
  window.IqraSharePick = function (onPick) {
    var preset = window.__iqraShareMode;
    if (preset === 'status' || preset === 'card') { onPick(preset); return; }
    var old = document.getElementById('iqraSharePick');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.id = 'iqraSharePick';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:4000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55)';
    var box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:520px;margin:0 10px 14px;padding:14px;border-radius:18px;background:var(--panel,#252119);border:1px solid var(--border,#3a342b);box-shadow:0 12px 30px rgba(0,0,0,.45);font-family:inherit;direction:rtl';
    var title = document.createElement('p');
    title.textContent = 'مشاركة الصورة';
    title.style.cssText = 'margin:2px 0 10px;font-size:15px;color:var(--muted,#a79d8c);text-align:center';
    box.appendChild(title);
    function btn(label, hint, mode) {
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'display:block;width:100%;margin:8px 0 0;padding:14px 12px;border-radius:14px;border:1px solid var(--accent-line,rgba(201,164,92,.3));background:var(--accent-soft,rgba(201,164,92,.12));color:var(--accent,#c9a45c);font:inherit;font-size:16px;font-weight:700;cursor:pointer;text-align:center';
      b.textContent = label;
      if (hint) {
        var h = document.createElement('span');
        h.textContent = hint;
        h.style.cssText = 'display:block;margin-top:4px;font-size:12px;font-weight:400;color:var(--muted,#a79d8c)';
        b.appendChild(h);
      }
      b.addEventListener('click', function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        onPick(mode);
      });
      box.appendChild(b);
    }
    btn('كارت عادي', 'للمشاركة في الشات', 'card');
    btn('كارت للحالة ٩:١٦', 'بيملا شاشة حالة واتساب', 'status');
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'إلغاء';
    cancel.style.cssText = 'display:block;width:100%;margin:10px 0 0;padding:10px;border:0;background:transparent;color:var(--muted,#a79d8c);font:inherit;font-size:14px;cursor:pointer';
    cancel.addEventListener('click', function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); });
    box.appendChild(cancel);
    wrap.appendChild(box);
    wrap.addEventListener('click', function (e) { if (e.target === wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap); });
    document.body.appendChild(wrap);
  };

  /* vc255 - نفس مسار الترميز بس بيرجّع الـdata URL بدل ما يبعت،
     عشان نقدر نخزّن الصورة الجاهزة ونستخدمها في الضغطة اللي بعدها. */
  window.IqraShareEncode = function (canvas, cb) {
    /* 2.81 — القياس على كارت ٣٠٧٢×٣٨٤٠: toDataURL ‏٥٧٦ms مقابل
       toBlob+FileReader ‏١٤٩٠ms لنفس البايتات بالظبط. فبناخد الأسرع،
       وبنرجع لـtoBlob بس لو toDataURL فشل (ذاكرة/قيود WebView). */
    try {
      var data = canvas.toDataURL('image/png');
      canvas.width = 1; canvas.height = 1;
      cb(data);
      return;
    } catch (err) { /* جرّب المسار التاني */ }
    try {
      if (!canvas.toBlob || !window.FileReader) { cb(null); return; }
      canvas.toBlob(function (blob) {
        canvas.width = 1; canvas.height = 1;
        if (!blob) { cb(null); return; }
        var reader = new FileReader();
        reader.onload = function () { cb(reader.result); };
        reader.onerror = function () { cb(null); };
        reader.readAsDataURL(blob);
      }, 'image/png');
    } catch (err) { cb(null); }
  };

  window.IqraShareSend = function (data, target, name, caption) {
    if (!data || data.indexOf('data:image/png;base64,') !== 0) {
      if (typeof toast === 'function') toast('مش قادر أجهّز الصورة للمشاركة، جرّب تاني');
      return;
    }
    try { target.shareImageWithText(data, name, caption); }
    catch (err) { if (typeof toast === 'function') toast('مش قادر أفتح المشاركة، جرّب تاني'); }
  };

  window.IqraSharePng = function (canvas, target, name, caption) {
    function fail() {
      if (typeof toast === 'function') toast('مش قادر أجهّز الصورة للمشاركة، جرّب تاني');
    }
    function send(data) {
      if (!data || data.indexOf('data:image/png;base64,') !== 0) { fail(); return; }
      try { target.shareImageWithText(data, name, caption); }
      catch (err) { fail(); }
    }
    try {
      send(canvas.toDataURL('image/png'));
      canvas.width = 1; canvas.height = 1;
      return;
    } catch (err) { /* جرّب المسار التاني */ }
    try {
      if (!canvas.toBlob || !window.FileReader) { fail(); return; }
      canvas.toBlob(function (blob) {
        canvas.width = 1; canvas.height = 1;
        if (!blob) { fail(); return; }
        var reader = new FileReader();
        reader.onload = function () { send(reader.result); };
        reader.onerror = fail;
        reader.readAsDataURL(blob);
      }, 'image/png');
    } catch (err) { fail(); }
  };
})();
