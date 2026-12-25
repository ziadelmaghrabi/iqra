/* 1.64 — التفسير: التفسير الميسر أوفلاين (مجمع الملك فهد)، وابن كثير أونلاين مع كاش.
   - دوسة على رقم الآية: اختيار «تفسير» أو «استماع».
   - كارت «تفسير» في الرئيسية: سكشن كامل، سورة ثم آية آية والتفسير تحتها.
   مفيش أي كلام شرح على الشاشة: مرجع الآية + النص بس. */
(function () {
  "use strict";

  var MUY = null;
  var loadPromise = null;
  var OFFSETS = null;
  var IK_CACHE = {};
  var state = { surah: 1, source: "muyassar", onListen: null, ayah: null, ayahSurah: null };

  function toLatin(str) {
    var map = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
    return String(str || "").replace(/[٠-٩]/g, function (d) { return map[d]; }).replace(/[^0-9]/g, "");
  }

  function digits(n) {
    return window.IqraDigits ? window.IqraDigits(n) : String(n);
  }
  function surahName(s) {
    return window.IqraSurahName ? window.IqraSurahName(s) : ("سورة " + s);
  }
  // النص بيتقسم فقرات بس لو المصدر نفسه فيه فقرات (ابن كثير بيجي فقرات)،
  // الميسر نص متصل فبيفضل زي ما هو.
  function paragraphs(text) {
    var parts = String(text || "").split(/\n{1,}/).map(function (x) { return x.trim(); }).filter(Boolean);
    return parts.length ? parts : [""];
  }
  // 1.65 — تنسيق عرض بس: الشُرَط اللي حوالين الجُمل المتداخلة بتتحوّل أقواس،
  // ومنغير أي تغيير في كلمة واحدة من النص.
  function present(text) {
    var t = String(text || "");
    // 1.66 — الأقواس كترت وقاطعة القراءة: بتتشال من العرض بس، الكلام نفسه زي ما هو
    t = t.replace(/-([^-\n]{1,80}?)-/g, "$1");
    t = t.replace(/[()]/g, "");
    t = t.replace(/\s+([،.؛:!؟])/g, "$1");
    t = t.replace(/[ \t]{2,}/g, " ");
    return t.trim();
  }

  function fillParagraphs(node, text) {
    node.innerHTML = "";
    paragraphs(text).forEach(function (t) {
      var p = document.createElement("p");
      p.textContent = present(t);
      node.appendChild(p);
    });
  }

  function verseText(s, a) {
    try {
      return window.IqraVerseText ? (window.IqraVerseText(s, a) || "") : "";
    } catch (err) { return ""; }
  }
  function counts() {
    var c = window.IqraAyahCounts;
    return (c && c.length === 114) ? c : null;
  }
  function offsets() {
    if (OFFSETS) return OFFSETS;
    var c = counts();
    if (!c) return null;
    OFFSETS = [0];
    for (var i = 0; i < 114; i++) OFFSETS.push(OFFSETS[i] + c[i]);
    return OFFSETS;
  }
  function indexOf(s, a) {
    var o = offsets();
    if (!o) return -1;
    return o[s - 1] + (a - 1);
  }

  function loadMuyassar() {
    if (MUY) return Promise.resolve(MUY);
    if (loadPromise) return loadPromise;
    loadPromise = fetch("tafsir/muyassar.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { MUY = d || null; return MUY; })
      .catch(function () { loadPromise = null; return null; });
    return loadPromise;
  }
  function muyassarOf(s, a) {
    if (!MUY) return null;
    var i = indexOf(s, a);
    return (i >= 0 && i < MUY.length) ? MUY[i] : null;
  }

  /* 2.07 — النداء القديم كان بيقف على ثريد الـJS لحد ما الشبكة ترد (١٢–٢٠ ثانية)،
     فالشيت كان بيتجمّد. بقى فيه نسخة غير حاجزة بترجع عن طريق onIK. */
  var IK_WAIT = {};

  /* vc212 — ابن كثير بقى أوفلاين بالكامل: نص السورة كلها في ملف جوه التطبيق
     (tafsir/ik/NNN.json). بنقراه من الجهاز، مفيش أي شبكة. الجسر القديم
     بيفضل خط أخير لو الملف ناقص آية. */
  var IK_SURAH = {};
  var IK_SURAH_P = {};
  function loadIkSurah(s) {
    if (IK_SURAH[s]) return Promise.resolve(IK_SURAH[s]);
    if (IK_SURAH_P[s]) return IK_SURAH_P[s];
    IK_SURAH_P[s] = fetch("tafsir/ik/" + ("000" + s).slice(-3) + ".json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        delete IK_SURAH_P[s];
        if (d) IK_SURAH[s] = d;
        return d || null;
      })
      .catch(function () { delete IK_SURAH_P[s]; return null; });
    return IK_SURAH_P[s];
  }

  function ikFetch(s, a) {
    var k = s + ":" + a;
    if (Object.prototype.hasOwnProperty.call(IK_CACHE, k)) return Promise.resolve(IK_CACHE[k]);
    return loadIkSurah(s).then(function (map) {
      if (map && Object.prototype.hasOwnProperty.call(map, a)) {
        IK_CACHE[k] = map[a];
        return IK_CACHE[k];
      }
      return ikFetchRemote(s, a);
    });
  }

  function ikFetchRemote(s, a) {
    var k = s + ":" + a;
    var bridge = window.AndroidBridge;
    if (!bridge) return Promise.resolve(null);
    if (typeof bridge.ikTafsirAsync === "function") {
      return new Promise(function (res) {
        var done = false;
        var timer = window.setTimeout(function () {
          if (done) return;
          done = true;
          delete IK_WAIT[k];
          res(null);
        }, 25000);
        IK_WAIT[k] = function (text) {
          if (done) return;
          done = true;
          window.clearTimeout(timer);
          delete IK_WAIT[k];
          IK_CACHE[k] = text || null;
          res(IK_CACHE[k]);
        };
        try {
          bridge.ikTafsirAsync(s, a);
        } catch (err) {
          if (!done) { done = true; window.clearTimeout(timer); delete IK_WAIT[k]; res(null); }
        }
      });
    }
    if (typeof bridge.ikTafsir !== "function") return Promise.resolve(null);
    return new Promise(function (res) {
      var t = null;
      try { t = bridge.ikTafsir(s, a); } catch (err) { t = null; }
      IK_CACHE[k] = t || null;
      res(IK_CACHE[k]);
    });
  }

  function onIK(s, a, text) {
    var f = IK_WAIT[s + ":" + a];
    if (f) f(text);
  }

  /* ---------------- الستايل الديناميكي ---------------- */
  function ensureStyle() {
    if (document.getElementById("tfStyle")) return;
    var st = document.createElement("style");
    st.id = "tfStyle";
    st.textContent = [
      ".tf-sheet{position:fixed;inset:0;display:none;align-items:flex-end;justify-content:center;",
      "background:rgba(0,0,0,.5);z-index:9200;}",
      ".tf-sheet.is-open{display:flex;}",
      ".tf-card{width:100%;max-width:520px;background:var(--panel,#252119);color:var(--text,#e9e2d5);",
      "border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));",
      "box-shadow:0 -18px 40px rgba(0,0,0,.35);max-height:86vh;display:flex;flex-direction:column;gap:12px;}",
      ".tf-card.is-tall{height:86vh;}",
      ".tf-card>.tf-slot{display:flex;flex-direction:column;flex:1;min-height:0;gap:12px;}",
      ".tf-top{display:flex;align-items:center;justify-content:space-between;gap:10px;}",
      ".tf-ref{flex:1 1 auto;min-width:0;font-size:15px;font-weight:700;color:var(--accent,#c9a45c);}",
      ".tf-close{width:34px;height:34px;border-radius:50%;border:1px solid var(--border,#3a342b);",
      "background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;}",
      ".tf-choice{display:flex;flex-direction:column;gap:10px;padding-top:2px;}",
      ".tf-opt{width:100%;padding:15px 16px;border-radius:16px;border:1px solid var(--border,#3a342b);",
      "background:var(--surface,rgba(255,255,255,.04));color:inherit;font-size:17px;font-weight:700;",
      "display:flex;align-items:center;justify-content:center;cursor:pointer;font-family:inherit;}",
      ".tf-opt:active{background:var(--accent-soft,rgba(201,164,92,.18));}",
      ".tf-switch{display:flex;gap:8px;background:var(--surface,rgba(255,255,255,.05));border-radius:14px;padding:4px;}",
      ".tf-switch button{flex:1;padding:9px 6px;border-radius:11px;border:0;background:transparent;color:inherit;",
      "font-family:inherit;font-size:14px;font-weight:700;opacity:.6;cursor:pointer;}",
      ".tf-switch button.is-on{background:var(--accent,#c9a45c);color:var(--on-accent,#17140f);opacity:1;}",
      ".tf-body{overflow:auto;-webkit-overflow-scrolling:touch;flex:1;padding-inline-end:2px;}",
      ".tf-text{font-size:16.5px;line-height:2.1;margin:0;text-align:right;}",
      ".tf-text p{margin:0 0 14px;}",
      ".tf-text p:last-child{margin-bottom:0;}",
      ".tf-note{font-size:12px;color:var(--muted,#a79d8c);margin:16px 0 0;letter-spacing:.2px;}",
      ".tf-ayah{padding:26px 2px 28px;border-bottom:1px solid var(--border,#3a342b);}",
      ".tf-ayah:last-child{border-bottom:0;padding-bottom:10px;}",
      ".tf-ayah-head{display:flex;align-items:center;gap:10px;margin:0 0 14px;}",
      ".tf-ayah-num{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:32px;",
      "border-radius:50%;border:1px solid var(--accent,#c9a45c);color:var(--accent,#c9a45c);",
      "font-size:13px;font-weight:700;padding:0 6px;}",
      ".tf-ayah-text{font-family:'Amiri',serif;font-size:22px;line-height:2.2;margin:0 0 18px;",
      "color:var(--accent,#c9a45c);text-align:right;}",
      ".tf-sep{height:1px;margin:0 0 18px;background:linear-gradient(90deg,transparent,var(--border,#3a342b),transparent);}",
      ".tf-ayah-body{font-size:16px;line-height:2.05;margin:0;text-align:right;color:var(--text,#e9e2d5);}",
      ".tf-ayah-body p{margin:0 0 14px;}",
      ".tf-ayah-body p:last-child{margin-bottom:0;}",
      ".tf-surahs{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;}",
      ".tf-surah{padding:11px 8px;border-radius:14px;border:1px solid var(--border,#3a342b);",
      "background:var(--surface,rgba(255,255,255,.04));color:inherit;font-family:inherit;font-size:13px;cursor:pointer;}",
      ".tf-surah:active{background:var(--accent-soft,rgba(201,164,92,.18));}",
      ".tf-surah b{display:block;font-size:12px;color:var(--accent,#c9a45c);margin-bottom:2px;}",
      /* vc205 — خانة البحث ثابتة فوق ومش بتتحرك مع السكرول */
      ".tf-jump{position:sticky;top:0;z-index:6;display:flex;gap:8px;align-items:center;",
      "margin:0;padding:10px 0 8px;background:var(--panel,#252119);}",
      ".tf-jump:after{content:'';position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--border,#3a342b);opacity:.7;}",
      ".tf-jump input{width:100%;padding:11px 14px;border-radius:12px;text-align:right;font-family:inherit;",
      "font-size:13.5px;color:var(--text,#e9e2d5);background:var(--surface,#f6f9f1);border:1px solid var(--border,#3a342b);}",
      ".tf-jump input::placeholder{color:var(--muted,#a79d8c);opacity:.85;}",
      ".tf-jump input:focus{outline:none;border-color:var(--accent,#c9a45c);}",
      ".tf-jump-count{font-size:11.5px;color:var(--muted,#a79d8c);flex:0 0 auto;min-width:52px;text-align:center;}",
      /* vc205 — أوضاع شكل التفسير (بدائل للاختيار) */
      "body.tf-a .tf-ayah{background:var(--panel,#252119);border:1px solid var(--border,#3a342b);",
      "border-radius:18px;padding:14px 14px 4px;margin:0 0 12px;}",
      "body.tf-a .tf-ayah-head{margin:0 0 10px;}",
      "body.tf-a .tf-ayah-num{background:color-mix(in srgb,var(--accent) 12%,transparent);border-color:transparent;}",
      "body.tf-a .tf-ayah-text{background:color-mix(in srgb,var(--accent) 9%,transparent);border-radius:12px;",
      "padding:10px 12px;font-size:21px;margin:0 0 12px;text-align:center;}",
      "body.tf-a .tf-sep{display:none;}",
      "body.tf-a .tf-ayah-body{font-size:15.5px;line-height:2.05;}",
      "body.tf-b .tf-ayah{border-bottom:0;padding:18px 0 6px;}",
      "body.tf-b .tf-ayah-head{justify-content:center;margin:0 0 10px;}",
      "body.tf-b .tf-ayah-num{min-width:28px;height:28px;font-size:12px;background:transparent;border-color:var(--accent-line,#ccd6c2);}",
      "body.tf-b .tf-ayah-text{text-align:center;font-size:23px;line-height:2.15;margin:0 0 12px;}",
      "body.tf-b .tf-sep{background:linear-gradient(90deg,transparent,var(--accent-line,#ccd6c2),transparent);margin:0 0 16px;}",
      "body.tf-b .tf-ayah-body{font-size:15.5px;line-height:2.15;text-align:justify;}",
      "body.tf-b .tf-ayah:after{content:'';display:block;height:1px;margin:20px 12px 0;background:var(--border,#3a342b);opacity:.55;}",
      "body.tf-c .tf-ayah{border-bottom:0;padding:16px 0 8px;}",
      "body.tf-c .tf-ayah-head{justify-content:flex-start;margin:0 0 8px;}",
      "body.tf-c .tf-ayah-text{font-size:21px;line-height:2.15;text-align:right;margin:0 0 10px;",
      "border-inline-start:3px solid var(--accent);padding-inline-start:12px;}",
      "body.tf-c .tf-sep{display:none;}",
      "body.tf-c .tf-ayah-body{background:var(--surface,#f6f9f1);border-radius:14px;padding:14px 14px 2px;",
      "font-size:15.5px;line-height:2.05;}",
      "body.tf-c .tf-ayah-num{min-width:30px;height:30px;font-size:12px;}",
      "body.tf-c .tf-ayah:after{content:'';display:block;height:1px;margin:18px 0 0;background:var(--border,#3a342b);opacity:.5;}",
      /* vc205 — اختيار السورة جوه التفسير */
      ".tf-pick{height:32px;padding:0 12px;border-radius:11px;border:1px solid var(--accent-line,#3a342b);",
      "background:var(--accent-soft,rgba(201,164,92,.14));color:var(--accent,#c9a45c);",
      "font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;flex:0 0 auto;}",
      ".tf-pick-hint{margin:0 0 8px;font-size:12.5px;color:var(--muted,#a79d8c);text-align:right;}",
      ".tf-resume{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 10px;",
      "padding:12px 14px;border-radius:14px;border:1px solid var(--accent-line,#3a342b);",
      "background:var(--accent-soft,rgba(201,164,92,.14));color:var(--accent,#c9a45c);",
      "font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;}",
      ".tf-resume:active{background:color-mix(in srgb,var(--accent) 22%,transparent);}",
      ".tf-pick-search{width:100%;padding:11px 14px;border-radius:12px;text-align:right;font-family:inherit;",
      "font-size:13.5px;color:var(--text,#e9e2d5);background:var(--surface,#f6f9f1);border:1px solid var(--border,#3a342b);margin:0 0 10px;}",
      ".tf-pick-search::placeholder{color:var(--muted,#a79d8c);opacity:.85;}",
      ".tf-pick-list{overflow:auto;flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding-bottom:10px;}",
      "body.tfp-1 .tf-pick-row{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border-radius:14px;",
      "border:1px solid var(--border,#3a342b);background:var(--surface,#f6f9f1);color:inherit;font-family:inherit;text-align:right;cursor:pointer;}",
      "body.tfp-1 .tf-pick-n{width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:grid;place-items:center;",
      "font-size:12px;color:var(--accent,#c9a45c);border:1px solid var(--accent-line,#3a342b);}",
      "body.tfp-1 .tf-pick-name{flex:1;font-family:'Amiri',serif;font-size:17px;}",
      "body.tfp-1 .tf-pick-count{font-size:11px;color:var(--muted,#a79d8c);}",
      "body.tfp-2 .tf-pick-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;}",
      "body.tfp-2 .tf-pick-row{display:flex;flex-direction:column;align-items:center;gap:1px;padding:10px 6px;border-radius:14px;",
      "border:1px solid var(--border,#3a342b);background:var(--surface,#f6f9f1);color:inherit;font-family:inherit;cursor:pointer;}",
      "body.tfp-2 .tf-pick-n{font-size:11px;color:var(--accent,#c9a45c);}",
      "body.tfp-2 .tf-pick-name{font-family:'Amiri',serif;font-size:14px;text-align:center;line-height:1.35;}",
      "body.tfp-2 .tf-pick-count{display:none;}",
      /* vc205 — السورة المفتوحة حالياً بتتعلم زي شيت «اختار سورة» الموجود في التطبيق */
      ".tf-pick-row.is-on{border-color:var(--accent,#c9a45c);}",
      "body.tfp-1 .tf-pick-row.is-on .tf-pick-n{background:var(--accent,#c9a45c);color:var(--on-accent,#1b1712);",
      "border-color:var(--accent,#c9a45c);}",
      "body.tfp-2 .tf-pick-row.is-on{background:color-mix(in srgb,var(--accent) 13%,transparent);}",
      "body.tfp-2 .tf-pick-row.is-on .tf-pick-n{color:var(--accent,#c9a45c);font-weight:700;}",
      ".tf-ayah.is-hit{animation:tfhit 1.4s ease;}",
      "@keyframes tfhit{0%{background:var(--accent-soft,rgba(201,164,92,.18));}100%{background:transparent;}}",
      ".tf-loading{font-size:13px;opacity:.5;}",
      ".tf-pop{position:fixed;z-index:9300;width:214px;padding:6px;border-radius:18px;",
      "background:var(--panel,#252119);border:1px solid var(--accent-line,rgba(201,164,92,.30));",
      "box-shadow:var(--shadow-2,0 20px 44px rgba(0,0,0,.65));",
      "opacity:0;transform:scale(.94);transition:opacity .18s ease,transform .18s cubic-bezier(.2,.8,.2,1);",
      "pointer-events:none;font-family:inherit;}",
      ".tf-pop.is-open{opacity:1;transform:scale(1);pointer-events:auto;}",
      ".tf-pop:after{content:'';position:absolute;bottom:-6px;left:var(--ax,50%);margin-left:-6px;width:12px;height:12px;",
      "background:var(--panel,#252119);border-right:1px solid var(--accent-line,rgba(201,164,92,.30));border-bottom:1px solid var(--accent-line,rgba(201,164,92,.30));transform:rotate(45deg);}",
      ".tf-pop.is-below:after{bottom:auto;top:-6px;border:0;border-left:1px solid var(--accent-line,rgba(201,164,92,.30));border-top:1px solid var(--accent-line,rgba(201,164,92,.30));}",
      ".tf-pop-i{display:flex;align-items:center;gap:11px;width:100%;height:44px;padding:0 10px;border:0;border-radius:12px;",
      "background:transparent;color:inherit;font-family:inherit;font-size:15px;cursor:pointer;text-align:right;}",
      ".tf-pop-i+.tf-pop-i{border-top:1px solid var(--accent-line,rgba(201,164,92,.12));}",
      ".tf-pop-i:active{background:var(--accent-soft,rgba(201,164,92,.16));}",
      ".tf-pop-ic{width:18px;height:18px;flex:0 0 18px;color:var(--accent,#c9a45c);display:flex;align-items:center;justify-content:center;}",
      ".tf-pop-nm{font-family:'Amiri',serif;font-size:15.5px;color:var(--text,#efe6d2);}",
      "body.light .tf-pop,body.green .tf-pop{background:var(--surface,#f8f2e6);}",
      "body.light .tf-pop:after,body.green .tf-pop:after{background:var(--surface,#f8f2e6);}",
      ".tf-pop-close{position:absolute;width:1px;height:1px;padding:0;opacity:0;border:0;background:transparent;pointer-events:none;}",
      ".ayah.is-picked,.m-ayah.is-picked{background:var(--accent-soft,rgba(201,164,92,.16));",
      "border-radius:10px;box-shadow:0 0 0 1px var(--accent-line,rgba(201,164,92,.22));}"
    ].join("");
    document.head.appendChild(st);
  }

  function sheet(id, tall) {
    ensureStyle();
    var el = document.getElementById(id);
    if (el) return el;
    el = document.createElement("div");
    el.className = "tf-sheet";
    el.id = id;
    el.innerHTML = '<div class="tf-card' + (tall ? " is-tall" : "") + '">'
      + '<div class="tf-top"><p class="tf-ref"></p>'
      + '<button class="tf-close" type="button" aria-label="إغلاق"></button></div>'
      + '<div class="tf-slot"></div></div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) { if (e.target === el) close(el); });
    el.querySelector(".tf-close").addEventListener("click", function () { close(el); });
    return el;
  }
  function close(el) {
    el.classList.remove("is-open");
    // 1.77 — قفل شاشة الآية بيسكّت تلاوة الآية الواحدة
    if (typeof window.IqraAyahStop === "function") window.IqraAyahStop();
  }
  function open(el) { el.classList.add("is-open"); }

  /* ---------------- اختيار تفسير / استماع ---------------- */
  /* ---------------- اختيار تفسير / استماع — قائمة عائمة فوق الآية ---------------- */
  var POP = null, POP_ANCHOR = null, POP_POINT = null;

  var ICON_TAFSIR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.2C10.2 4.9 7.8 4.3 5 4.3c-.7 0-1.3 0-2 .2v13.1c.7-.1 1.3-.2 2-.2 2.8 0 5.2.7 7 2 1.8-1.3 4.2-2 7-2 .7 0 1.3.1 2 .2V4.5c-.7-.2-1.3-.2-2-.2-2.8 0-5.2.6-7 1.9z"/><path d="M12 6.2v13"/></svg>';
  var ICON_LISTEN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h2.6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2z"/><path d="M20 14h-2.6a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1H18a2 2 0 0 0 2-2z"/></svg>';
  var ICON_SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="12" height="12" rx="2.6"/><path d="M6.6 15.2l3.1-3.4 2.1 2.2 1.4-1.5 1.8 2"/><circle cx="12.6" cy="9" r="1.1"/><path d="M18.6 4.2v4.6M16.3 6.5h4.6"/></svg>';

  function popItem(key, label, icon) {
    return '<button class="tf-pop-i" type="button" data-k="' + key + '">'
      + '<span class="tf-pop-ic">' + icon + '</span>'
      + '<span class="tf-pop-nm">' + label + '</span></button>';
  }

  /* بتحط القائمة فوق الآية، ولو مفيش مكان فوق بتقلب تحتها، وبتفضل جوه الشاشة أفقيًا */
  /* vc198 — الآية في وضع المصحف سطر متكسّر: عنصرها span واحد بس بيمتد على
     أكتر من سطر، فـ getBoundingClientRect بيرجّع صندوق الاتحاد كله (من أول
     سطر لآخر سطر)، والقائمة كانت بتتحط بالنسبة للصندوق الواسع ده فتبعد عن
     الآية. الحل: نقرا مقاطع السطر الحقيقية بـ getClientRects ونختار المقطع
     اللي فيه نقطة اللمس (أو أقرب مقطع ليها). */
  function anchorRect(el, pt) {
    var box = el.getBoundingClientRect();
    var rects = null;
    try { rects = el.getClientRects ? el.getClientRects() : null; } catch (e) { rects = null; }
    if (!rects || rects.length < 2) return box;
    var i, q, best = null;
    if (pt) {
      var bd = Infinity;
      for (i = 0; i < rects.length; i++) {
        q = rects[i];
        if (q.width <= 0 && q.height <= 0) continue;
        if (pt.x >= q.left && pt.x <= q.right && pt.y >= q.top && pt.y <= q.bottom) { best = q; break; }
        var dx = Math.max(q.left - pt.x, 0, pt.x - q.right);
        var dy = Math.max(q.top - pt.y, 0, pt.y - q.bottom);
        var d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = q; }
      }
      if (best) return best;
    }
    /* من غير نقطة لمس: آخر مقطع فيه نص ظاهر */
    for (i = rects.length - 1; i >= 0; i--) {
      q = rects[i];
      if (q.width > 0 && q.height > 0) return q;
    }
    return box;
  }

  var POP_GAP = 8;      /* المسافة بين القائمة والآية */
  var POP_EDGE = 8;     /* أقصى اقتراب من حدود الشاشة */

  function placePop() {
    if (!POP || !POP_ANCHOR) return;
    var r = anchorRect(POP_ANCHOR, POP_POINT);
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var w = POP.offsetWidth || 214;
    var h = POP.offsetHeight || 150;
    var below = false;
    /* vc198 — فوق بس لو فيه مساحة كفاية (ارتفاع القائمة + 12) */
    if (r.top - h - POP_GAP < 12) {
      below = true;
      var room = vh - r.bottom;
      if (room < h + POP_GAP) {
        /* مفيش فوق ولا تحت: نحطها في الاتجاه اللي فيه مساحة أكبر */
        below = (vh - r.bottom) >= (r.top - 12);
      }
    }
    var top = below ? (r.bottom + POP_GAP) : (r.top - h - POP_GAP);
    if (top < POP_EDGE) top = POP_EDGE;
    if (top + h > vh - POP_EDGE) top = Math.max(POP_EDGE, vh - h - POP_EDGE);
    var mid = r.left + (r.width / 2);
    var left = mid - (w / 2);
    if (left < POP_EDGE) left = POP_EDGE;
    if (left + w > vw - POP_EDGE) left = vw - w - POP_EDGE;
    var ax = mid - left;
    if (ax < 16) ax = 16;
    if (ax > w - 16) ax = w - 16;
    POP.style.top = Math.round(top) + "px";
    POP.style.left = Math.round(left) + "px";
    POP.style.setProperty("--ax", Math.round(ax) + "px");
    if (below) POP.classList.add("is-below"); else POP.classList.remove("is-below");
  }

  function onPopScroll() {
    if (!POP || !POP_ANCHOR) return;
    var r = anchorRect(POP_ANCHOR, POP_POINT);
    if (r.bottom < 0 || r.top > (window.innerHeight || 640)) { closePop(); return; }
    placePop();
  }

  function onPopDocClick(e) {
    if (!POP) return;
    if (POP.contains(e.target)) return;
    closePop();
  }

  /* keepAudio=true لما القائمة بتتقفل عشان تفتح غيرها */
  function closePop(keepAudio) {
    var p = POP;
    if (!p) return;
    POP = null;
    p.classList.remove("is-open");
    window.setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 220);
    if (POP_ANCHOR) { POP_ANCHOR.classList.remove("is-picked"); POP_ANCHOR = null; }
    POP_POINT = null;
    document.removeEventListener("click", onPopDocClick, true);
    window.removeEventListener("scroll", onPopScroll, true);
    window.removeEventListener("resize", placePop);
    if (!keepAudio && typeof window.IqraAyahStop === "function") window.IqraAyahStop();
  }

  function choice(s, a, onListen, anchor, pt) {
    ensureStyle();
    state.onListen = onListen || null;
    closePop(true);
    var el = document.createElement("div");
    el.className = "tf-pop";
    el.id = "tfPop";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "خيارات الآية");
    el.innerHTML = '<button class="tf-pop-close" type="button" data-close aria-label="إغلاق"></button>'
      + popItem("tafsir", "تفسير", ICON_TAFSIR)
      + popItem("listen", "استماع", ICON_LISTEN)
      + popItem("share", "مشاركة كصورة", ICON_SHARE);
    document.body.appendChild(el);
    POP = el;
    POP_ANCHOR = (anchor && typeof anchor.getBoundingClientRect === "function") ? anchor : null;
    POP_POINT = (pt && typeof pt.x === "number" && typeof pt.y === "number") ? { x: pt.x, y: pt.y } : null;
    if (POP_ANCHOR) POP_ANCHOR.classList.add("is-picked");

    el.querySelector("[data-close]").addEventListener("click", function () { closePop(); });
    el.querySelector('[data-k="tafsir"]').addEventListener("click", function () {
      closePop();
      openTafsir(s, a);
    });
    el.querySelector('[data-k="listen"]').addEventListener("click", function () {
      closePop();
      if (typeof state.onListen === "function") state.onListen();
    });
    el.querySelector('[data-k="share"]').addEventListener("click", function () {
      closePop();
      if (typeof window.IqraShareAyah === "function") window.IqraShareAyah(s, a);
    });

    /* vc198 — القائمة بتتقاس قبل ما تاخد ارتفاعها الحقيقي (الخط والظل)،
       فبنعيد الحساب كام فريم وبعد ما الخطوط تحمّل، عشان متتراكبش مع الآية. */
    placePop();
    var settle = 0;
    (function frame() {
      placePop();
      if (++settle < 14) window.requestAnimationFrame(frame);
    })();
    window.setTimeout(placePop, 220);
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePop); } catch (e) { /* تجاهل */ }
    window.requestAnimationFrame(function () { placePop(); el.classList.add("is-open"); });
    window.setTimeout(function () { document.addEventListener("click", onPopDocClick, true); }, 0);
    window.addEventListener("scroll", onPopScroll, true);
    window.addEventListener("resize", placePop);
  }

  /* ---------------- شيت التفسير لآية واحدة ---------------- */
  function openTafsir(s, a) {
    var el = sheet("tfAyahSheet", true);
    el.querySelector(".tf-ref").textContent = surahName(s) + " · آية " + digits(a);
    var slot = el.querySelector(".tf-slot");
    slot.innerHTML = "";
    slot.appendChild(switchBar(function () { renderAyah(el, s, a); }));
    var body = document.createElement("div");
    body.className = "tf-body";
    body.id = "tfAyahBody";
    slot.appendChild(body);
    open(el);
    setVariant("c");
    renderAyah(el, s, a);
  }

  function switchBar(onChange) {
    var wrap = document.createElement("div");
    wrap.className = "tf-switch";
    var mk = function (key, label) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.dataset.src = key;
      if (state.source === key) b.classList.add("is-on");
      b.addEventListener("click", function () {
        if (state.source === key) return;
        state.source = key;
        Array.prototype.forEach.call(wrap.children, function (c) {
          c.classList.toggle("is-on", c.dataset.src === key);
        });
        onChange();
      });
      return b;
    };
    wrap.append(mk("muyassar", "الميسر"), mk("ibnkathir", "ابن كثير"));
    return wrap;
  }

  function renderAyah(el, s, a) {
    var body = el.querySelector("#tfAyahBody");
    if (!body) return;
    body.innerHTML = "";
    var head = document.createElement("div");
    head.className = "tf-ayah-head";
    var num = document.createElement("span");
    num.className = "tf-ayah-num";
    num.textContent = digits(a);
    head.appendChild(num);
    body.appendChild(head);
    var ayah = document.createElement("p");
    ayah.className = "tf-ayah-text";
    ayah.textContent = verseText(s, a);
    body.appendChild(ayah);
    var sep = document.createElement("div");
    sep.className = "tf-sep";
    body.appendChild(sep);
    var p = document.createElement("div");
    p.className = "tf-text";
    body.appendChild(p);
    var note = document.createElement("p");
    note.className = "tf-note";
    body.appendChild(note);

    if (state.source === "ibnkathir") {
      p.textContent = "…";
      note.textContent = "تفسير القرآن العظيم — ابن كثير";
      ikFetch(s, a).then(function (t) {
        fillParagraphs(p, t || "مفيش نت — افتحه مرة بالنت وهيفضل محفوظ على الجهاز.");
      });
      return;
    }
    loadMuyassar().then(function () {
      fillParagraphs(p, muyassarOf(s, a) || "مفيش نص للآية دي.");
      note.textContent = "التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف";
    });
  }

  /* ---------------- السكشن الكامل ---------------- */
  /* vc205 — شيت اختيار السورة جوه التفسير */
  function surahCount(n) {
    var c = counts();
    return c ? (c[n - 1] || 0) : 0;
  }

  function normAr(v) {
    return String(v).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
  }

  /* vc207 — شاشة اختيار السورة بقت أول حاجة في التفسير (مش شيت فوق شيت):
     تختار السورة الأول، وبعد كده تشوف تفسيرها بالميسر أو ابن كثير. */
  function readerPos() {
    var p = null;
    try {
      p = (typeof window.IqraReadPosition === "function") ? window.IqraReadPosition() : null;
    } catch (e) { p = null; }
    if (!p || !p.surahId) return null;
    var s = Number(p.surahId);
    if (!(s >= 1 && s <= 114)) return null;
    return { surahId: s, ayah: Number(p.ayah) || 0 };
  }

  function renderPicker(el) {
    var body = el.querySelector("#tfSectionBody");
    if (!body) return;
    document.body.classList.remove("tfp-1", "tfp-2");
    document.body.classList.add("tfp-2");
    el.querySelector(".tf-ref").textContent = "التفسير";
    var pill = el.querySelector(".tf-pick");
    if (pill) pill.style.display = "none";
    var bar = el.querySelector("#tfSwitchBar");
    if (bar) bar.style.display = "none";
    body.innerHTML = "";
    body.scrollTop = 0;

    var hint = document.createElement("p");
    hint.className = "tf-pick-hint";
    hint.textContent = "اختار السورة اللي عايز تفسيرها";
    body.appendChild(hint);

    var pos = readerPos();
    if (pos) {
      var resume = document.createElement("button");
      resume.type = "button";
      resume.className = "tf-resume";
      resume.textContent = "متابعة من " + surahName(pos.surahId)
        + (pos.ayah ? " · آية " + digits(pos.ayah) : "");
      resume.addEventListener("click", function () {
        state.surah = pos.surahId;
        state.ayah = pos.ayah || null;
        state.ayahSurah = pos.ayah ? pos.surahId : null;
        renderSurah(el, pos.surahId);
      });
      body.appendChild(resume);
    }

    var search = document.createElement("input");
    search.type = "text";
    search.className = "tf-pick-search";
    search.placeholder = "دوّر باسم السورة أو رقمها";
    search.setAttribute("aria-label", "دوّر باسم السورة أو رقمها");
    body.appendChild(search);

    var list = document.createElement("div");
    list.className = "tf-pick-list";
    body.appendChild(list);

    function build() {
      var q = normAr(search.value);
      list.innerHTML = "";
      for (var n = 1; n <= 114; n++) {
        var name = surahName(n);
        if (q && normAr(name).indexOf(q) < 0 && String(n).indexOf(q) < 0 && digits(n).indexOf(q) < 0) continue;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "tf-pick-row" + (n === state.surah ? " is-on" : "");
        b.innerHTML = '<span class="tf-pick-n">' + digits(n) + "</span>"
          + '<span class="tf-pick-name">' + name + "</span>"
          + '<span class="tf-pick-count">' + digits(surahCount(n)) + " آية</span>";
        b.addEventListener("click", (function (k) {
          return function () {
            state.ayah = null;
            state.ayahSurah = null;
            renderSurah(el, k);
          };
        })(n));
        list.appendChild(b);
      }
    }
    search.addEventListener("input", build);
    build();
  }

  /* vc205 — شكل التفسير المعتمد: «ج» الخط الجانبي */
  function setVariant(v) {
    document.body.classList.remove("tf-a", "tf-b", "tf-c");
    if (v) document.body.classList.add("tf-" + v);
  }

  /* vc205 — «اربط»: التفسير بيفتح على نفس السورة والآية اللي في المصحف */
  function seedFromReader() {
    var p = null;
    try {
      p = (typeof window.IqraReadPosition === "function") ? window.IqraReadPosition() : null;
    } catch (e) { p = null; }
    if (!p || !p.surahId) return;
    var s = Number(p.surahId);
    if (!(s >= 1 && s <= 114)) return;
    state.surah = s;
    var a = Number(p.ayah) || 0;
    if (a >= 1) { state.ayah = a; state.ayahSurah = s; }
  }

  function section() {
    var el = sheet("tfSectionSheet", true);
    var slot = el.querySelector(".tf-slot");
    el.querySelector(".tf-ref").textContent = "تفسير";
    var top = el.querySelector(".tf-top");
    if (top && !top.querySelector(".tf-pick")) {
      var pk = document.createElement("button");
      pk.type = "button";
      pk.className = "tf-pick";
      pk.textContent = "تغيير السورة";
      pk.addEventListener("click", function () { renderPicker(el); });
      top.insertBefore(pk, top.querySelector(".tf-close"));
    }
    if (!slot.querySelector("#tfSectionBody")) {
      slot.innerHTML = "";
      var bar = switchBar(function () { renderSurah(el, state.surah); });
      bar.id = "tfSwitchBar";
      slot.appendChild(bar);
      var body = document.createElement("div");
      body.className = "tf-body";
      body.id = "tfSectionBody";
      slot.appendChild(body);
    }
    open(el);
    seedFromReader();
    setVariant("c");
    renderPicker(el);
  }

  function renderSurahList(el) {
    var body = el.querySelector("#tfSectionBody");
    if (!body) return;
    body.innerHTML = "";
    var grid = document.createElement("div");
    grid.className = "tf-surahs";
    for (var s = 1; s <= 114; s++) {
      (function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "tf-surah";
        b.innerHTML = "<b>" + digits(n) + "</b>" + surahName(n);
        b.addEventListener("click", function () { renderSurah(el, n); });
        grid.appendChild(b);
      })(s);
    }
    body.appendChild(grid);
  }

  function renderSurah(el, s) {
    state.surah = s;
    var body = el.querySelector("#tfSectionBody");
    if (!body) return;
    var pill = el.querySelector(".tf-pick");
    if (pill) pill.style.display = "";
    var bar = el.querySelector("#tfSwitchBar");
    if (bar) bar.style.display = "";
    el.querySelector(".tf-ref").textContent = surahName(s);
    body.innerHTML = "";
    var jump = document.createElement("div");
    jump.className = "tf-jump";
    var input = document.createElement("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    // 2.07 — الخانة برقم الآية بس (مش بحث نصي)، وبتنط فورًا مع الكتابة.
    input.placeholder = "رقم الآية";
    input.setAttribute("aria-label", "رقم الآية");
    input.setAttribute("pattern", "[0-9]*");
    input.className = "tf-jump-input";
    if (state.ayahSurah === s && state.ayah) input.value = digits(state.ayah);
    jump.appendChild(input);
    var jc = document.createElement("span");
    jc.className = "tf-jump-count";
    jump.appendChild(jc);
    body.appendChild(jump);
    var wrap = document.createElement("div");
    body.appendChild(wrap);

    var c = counts();
    var total = c ? c[s - 1] : 0;
    if (!total) { wrap.textContent = "…"; return; }

    loadMuyassar().then(function () {
      for (var a = 1; a <= total; a++) {
        var item = document.createElement("div");
        item.className = "tf-ayah";
        var head = document.createElement("div");
        head.className = "tf-ayah-head";
        var num = document.createElement("span");
        num.className = "tf-ayah-num";
        num.textContent = digits(a);
        head.appendChild(num);
        var at = document.createElement("p");
        at.className = "tf-ayah-text";
        at.textContent = verseText(s, a);
        var sep = document.createElement("div");
        sep.className = "tf-sep";
        var tb = document.createElement("div");
        tb.className = "tf-ayah-body";
        tb.dataset.ayah = String(a);
        item.append(head, at, sep, tb);
        wrap.appendChild(item);
      }
      fillSection(s);
      input.dataset.surah = String(s);
      input.dataset.total = String(total);
      jc.textContent = "الآيات " + digits(total);
      anchorAyah(s, true);
    });
  }

  /* vc205 — بعد تغيير المصدر (الميسر/ابن كثير) نرجع لنفس الآية اللي فيها البحث */
  /* vc205 — تمرير دقيق: منسبش مساحة لخانة البحث الثابتة فوق */
  function scrollItemInto(scroller, item, smooth) {
    if (!scroller || !item) return;
    var pad = 64;
    var top = item.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - pad;
    if (top < 0) top = 0;
    if (smooth && scroller.scrollTo) {
      try { scroller.scrollTo({ top: top, behavior: "smooth" }); return; } catch (e) { /* fallthrough */ }
    }
    scroller.scrollTop = top;
  }

  /* vc207 — ابن كثير بيتحمّل بالتدريج فارتفاع الصفحة بيتغيّر بعد التمرير،
     فبنعيد التثبيت على نفس الآية كام مرة لحد ما المحتوى يستقر. */
  function anchorAyah(s, flash) {
    if (state.ayahSurah !== s || !state.ayah) return;
    var delays = state.source === "ibnkathir" ? [0, 400, 1000, 1800, 2800] : [0, 250];
    delays.forEach(function (d) {
      if (!d) { restoreAyah(s, flash); return; }
      window.setTimeout(function () { restoreAyah(s, false); }, d);
    });
  }

  function restoreAyah(s, flash) {
    if (state.ayahSurah !== s || !state.ayah) return;
    var body = document.getElementById("tfSectionBody");
    if (!body) return;
    var target = body.querySelector('.tf-ayah-body[data-ayah="' + state.ayah + '"]');
    var item = target ? target.closest(".tf-ayah") : null;
    if (!item) return;
    scrollItemInto(body, item, false);
    if (flash === false) return;
    item.classList.remove("is-hit");
    void item.offsetWidth;
    item.classList.add("is-hit");
  }

  function fillSection(s) {
    var body = document.getElementById("tfSectionBody");
    if (!body) return;
    var items = body.querySelectorAll(".tf-ayah-body");
    var ik = state.source === "ibnkathir";
    Array.prototype.forEach.call(items, function (node) {
      var a = Number(node.dataset.ayah);
      if (ik) {
        node.textContent = "…";
        node.dataset.pending = "1";
      } else {
        fillParagraphs(node, muyassarOf(s, a) || "");
        node.dataset.pending = "";
      }
    });
    if (!ik || !window.IntersectionObserver) {
      if (ik) {
        Array.prototype.forEach.call(items, function (node) { loadIK(node, s, Number(node.dataset.ayah)); });
      }
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var node = e.target;
        if (node.dataset.pending !== "1") return;
        node.dataset.pending = "";
        loadIK(node, s, Number(node.dataset.ayah));
        io.unobserve(node);
      });
    }, { root: body, rootMargin: "300px" });
    Array.prototype.forEach.call(items, function (node) { io.observe(node); });
  }

  function loadIK(node, s, a) {
    ikFetch(s, a).then(function (t) {
      if (state.source !== "ibnkathir") return;
      fillParagraphs(node, t || "مفيش نت — افتحه مرة بالنت وهيفضل محفوظ على الجهاز.");
    });
  }

  function jumpTo(input) {
    var s = Number(input.dataset.surah);
    var total = Number(input.dataset.total) || 0;
    var n = Number(toLatin(input.value));
    if (!s || !n || n < 1) return;
    if (n > total) n = total;
    var target = document.querySelector('#tfSectionBody .tf-ayah-body[data-ayah="' + n + '"]');
    var item = target ? target.closest(".tf-ayah") : null;
    if (!item) return;
    var scroller = document.getElementById("tfSectionBody");
    // 2.07 — النطة البعيدة بقت فورية (كانت بتاخد ثانيتين تمرير ناعم).
    var dist = Math.abs(item.getBoundingClientRect().top - scroller.getBoundingClientRect().top);
    scrollItemInto(scroller, item, dist < 1400);
    item.classList.remove("is-hit");
    void item.offsetWidth;
    item.classList.add("is-hit");
    state.ayah = n;
    state.ayahSurah = s;
    input.blur();
  }

  var jumpTimer = null;
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains("tf-jump-input")) return;
    var clean = t.value.replace(/[^0-9\u0660-\u0669\u06F0-\u06F9]/g, "");
    if (t.value !== clean) t.value = clean;
    if (jumpTimer) clearTimeout(jumpTimer);
    if (!clean) return;
    jumpTimer = setTimeout(function () { jumpTo(t); }, 420);
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("tf-jump-input")) jumpTo(t);
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("tf-jump-input") && e.key === "Enter") {
      e.preventDefault();
      jumpTo(t);
    }
  });

  window.IqraTafsir = {
    onIK: onIK,
    choice: choice,
    closeChoice: function () { closePop(); },
    open: openTafsir,
    section: section,
    source: function (v) { if (v) state.source = v; return state.source; },
    _style: function (v) {
      document.body.classList.remove("tf-a", "tf-b", "tf-c");
      if (v) document.body.classList.add("tf-" + v);
      return v || "";
    },
    _muyassar: function () { return loadMuyassar(); },
    _text: function (s, a) { return muyassarOf(s, a); }
  };
})();
