/* vc195 — بحث في القرآن والتفسير
   شاشة بحث كاملة فوق التطبيق: خانة + تابين (القرآن / التفسير)، والكلمة
   بتتظلل في نص الآية. دوسة على نتيجة القرآن بتوديك للآية في القراءة،
   ودوسة على نتيجة التفسير بتفتح شيت تفسير الآية.
   مفيش أي حاجة موجودة اتغيّرت: الشاشة دي بتتفتح من كارت جديد في «المزيد». */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var SU = null;                       /* أسماء السور */
  var tab = "quran";
  var qIdx = null, tIdx = null;        /* فهارس البحث */
  var tBuilding = false, tReady = false;
  var lastQ = "";
  var view = null, input = null, body = null, tabsEl = null, countEl = null, emptyEl = null;

  /* ---------------- تطبيع النص العربي ----------------
     نشيل التشكيل والألف بأنواعها والياء/التاء المربوطة، ونسجّل مع كل حرف
     مطبَّع مكانه في النص الأصلي عشان التظليل يقع على الكلمة الصح. */
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function normChar(c) {
    if (c === "أ" || c === "إ" || c === "آ" || c === "ٱ") return "ا";
    if (c === "ى") return "ي";
    if (c === "ئ") return "ي";
    if (c === "ؤ") return "و";
    if (c === "ة") return "ه";
    return c;
  }

  function build(text) {
    var out = "", map = [];
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (DIAC.test(c)) { DIAC.lastIndex = 0; continue; }
      DIAC.lastIndex = 0;
      out += normChar(c);
      map.push(i);
    }
    return { n: out, map: map };
  }

  function normQuery(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (DIAC.test(c)) { DIAC.lastIndex = 0; continue; }
      DIAC.lastIndex = 0;
      if (c === "\u00A0") c = " ";
      out += normChar(c);
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }

  /* ---------------- الفهارس ---------------- */
  function verseList() {
    if (typeof quranData !== "undefined" && quranData && quranData.verses) return quranData.verses;
    return null;
  }

  function surahName(id) {
    if (typeof allSurahs !== "undefined" && allSurahs && allSurahs[id - 1]) return allSurahs[id - 1];
    return "سورة " + id;
  }

  function ensureQuran() {
    if (qIdx) return qIdx;
    var vs = verseList();
    if (!vs) return null;
    qIdx = [];
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      var b = build(v[6] || "");
      qIdx.push({ s: v[1], a: v[2], p: v[3], t: v[6] || "", n: b.n, m: b.map });
    }
    return qIdx;
  }

  function ensureTafsir() {
    if (tIdx || tBuilding) return tIdx;
    if (typeof window.IqraTafsir === "undefined" || !window.IqraTafsir._muyassar) return null;
    var vs = verseList();
    if (!vs) return null;
    tBuilding = true;
    paintNote("بيجهّز التفسير…");
    window.IqraTafsir._muyassar().then(function () {
      var out = [];
      for (var i = 0; i < vs.length; i++) {
        var v = vs[i];
        var txt = window.IqraTafsir._text(v[1], v[2]);
        if (!txt) continue;
        var b = build(txt);
        out.push({ s: v[1], a: v[2], p: v[3], t: txt, n: b.n, m: b.map });
      }
      tIdx = out;
      tBuilding = false;
      tReady = true;
      paintNote("");
      if (lastQ.length >= 2) run(lastQ);
    }).catch(function () {
      tBuilding = false;
      paintNote("التفسير مش متاح دلوقتي.");
    });
    return null;
  }

  /* ---------------- البحث ---------------- */
  /* مطابقة كل كلمة لوحدها جوه نفس الآية (لما الجملة مش موجودة بالحرف) */
  function marksFor(item, words) {
    if (words.length < 2) return null;
    var marks = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var p = item.n.indexOf(w, 0);
      if (p < 0) return null;
      marks.push({ start: item.m[p], end: item.m[p + w.length - 1] + 1 });
    }
    marks.sort(function (a, b) { return a.start - b.start; });
    return marks;
  }

  function snippet(item, marks) {
    var pad = 70;
    var first = marks[0], last = marks[marks.length - 1];
    var from = Math.max(0, first.start - pad);
    var to = Math.min(item.t.length, last.end + pad);
    var html = from > 0 ? "\u2026" : "";
    var cursor = from;
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      if (m.start < cursor) continue;
      html += esc(item.t.slice(cursor, m.start));
      html += "<mark>" + esc(item.t.slice(m.start, m.end)) + "</mark>";
      cursor = m.end;
    }
    html += esc(item.t.slice(cursor, to)) + (to < item.t.length ? "\u2026" : "");
    return html;
  }

  function run(q) {
    lastQ = q;
    var nq = normQuery(q);
    if (nq.length < 2) { paintResults([], 0); return; }
    var src = tab === "quran" ? ensureQuran() : ensureTafsir();
    if (!src) { if (tab === "tafsir" && !tBuilding) paintResults([], 0); return; }
    var words = nq.split(" ").filter(function (w) { return w.length > 0; });
    var exact = [], loose = [];
    for (var i = 0; i < src.length; i++) {
      var item = src[i];
      var at = item.n.indexOf(nq, 0);
      if (at >= 0) {
        exact.push({ it: item, marks: [{ start: item.m[at], end: item.m[at + nq.length - 1] + 1 }] });
        continue;
      }
      if (words.length < 2) continue;
      var mk = marksFor(item, words);
      if (mk) loose.push({ it: item, marks: mk });
    }
    var out = exact.concat(loose);
    paintResults(out, out.length);
  }

  /* ---------------- الرسم ---------------- */
  function paintNote(t) {
    var n = view && view.querySelector(".sr-note");
    if (n) n.textContent = t || "";
  }

  var paintToken = 0;

  function paintResults(list, total) {
    if (!body) return;
    var token = ++paintToken;
    var q = lastQ;
    countEl.textContent = "";
    if (!q || normQuery(q).length < 2) {
      body.innerHTML = emptyHTML();
      return;
    }
    if (!list.length) {
      body.innerHTML = '<div class="sr-none">مفيش نتيجة لـ«' + esc(q) + '»'
        + '<span>جرّب كلمة أقصر أو من غير تشكيل.</span></div>';
      return;
    }
    var n = (total || list.length);
    countEl.textContent = ar(n) + " نتيجة";
    body.innerHTML = "";
    var i = 0, CHUNK = 80;
    function chunk() {
      if (token !== paintToken) return;
      var frag = document.createDocumentFragment();
      var stop = Math.min(i + CHUNK, list.length);
      for (; i < stop; i++) {
        var it = list[i].it;
        var row = document.createElement("button");
        row.className = "sr-row";
        row.type = "button";
        row.setAttribute("data-s", it.s);
        row.setAttribute("data-a", it.a);
        row.innerHTML = '<span class="sr-meta"><span class="sr-ref">' + esc(surahName(it.s))
          + " · آية " + ar(it.a) + "</span>"
          + '<span class="sr-page">صفحة ' + ar(it.p) + "</span></span>"
          + '<span class="sr-text">' + snippet(it, list[i].marks) + "</span>";
        frag.appendChild(row);
      }
      body.appendChild(frag);
      if (i < list.length) setTimeout(chunk, 0);
    }
    chunk();
  }

  function emptyHTML() {
    return '<div class="sr-empty"><span class="sr-orn">' + ICON_SEARCH + '</span>'
      + "<b>اكتب كلمة وابدأ البحث</b>"
      + "<span>" + (tab === "quran" ? "البحث بيدوّر في نص المصحف كله" : "البحث بيدوّر في التفسير الميسر") + "</span>"
      + '<span class="sr-sugg"><i data-w="صبر">صبر</i><i data-w="رحمة">رحمة</i><i data-w="نور">نور</i>'
      + '<i data-w="اليقين">اليقين</i></span></div>';
  }

  /* ---------------- الفتح والقفل ---------------- */
  function paintTabs() {
    if (!tabsEl) return;
    var bs = tabsEl.querySelectorAll(".sr-tab");
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("is-on", bs[i].dataset.tab === tab);
  }

  function open(tabKey) {
    if (!view) return;
    if (tabKey && tabKey !== tab) {
      tab = tabKey;
      paintTabs();
      lastQ = input ? input.value.trim() : "";
      if (lastQ && normQuery(lastQ).length >= 2) run(lastQ);
      else { if (countEl) countEl.textContent = ""; if (body) body.innerHTML = emptyHTML(); }
    }
    view.classList.add("is-open");
    view.setAttribute("aria-hidden", "false");
    if (typeof window.IqraTafsir !== "undefined" && window.IqraTafsir.closeChoice) {
      try { window.IqraTafsir.closeChoice(); } catch (e) { /* تجاهل */ }
    }
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { /* تجاهل */ } }, 260);
  }

  function close() {
    if (!view) return;
    view.classList.remove("is-open");
    view.setAttribute("aria-hidden", "true");
    try { input.blur(); } catch (e) { /* تجاهل */ }
  }

  function goTo(s, a) {
    close();
    var name = surahName(s);
    var done = function () {
      var target = null;
      var nums = document.querySelectorAll(".ayah-number");
      for (var i = 0; i < nums.length; i++) {
        var wrap = nums[i].closest(".ayah");
        if (wrap && Number(wrap.dataset.ayah) === Number(a)) { target = wrap; break; }
      }
      if (!target) return;
      requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: "auto", block: "center" });
        if (typeof flashNode === "function") flashNode(target);
      });
    };
    if (typeof loadSurah === "function") {
      try {
        var p = loadSurah(s, name);
        if (p && typeof p.then === "function") p.then(done).catch(function () { });
        else done();
      } catch (e) { /* تجاهل */ }
    }
  }

  /* ---------------- الواجهة ---------------- */
  var CSS = [
    ".sr{position:fixed;inset:0;z-index:9400;background:var(--bg,#1c1a17);display:flex;flex-direction:column;",
    "opacity:0;pointer-events:none;transform:translateY(14px);transition:opacity .24s ease,transform .24s cubic-bezier(.2,.8,.2,1);}",
    ".sr.is-open{opacity:1;pointer-events:auto;transform:none;}",
    ".sr-top{flex:0 0 auto;height:58px;display:flex;align-items:center;gap:10px;padding:0 12px;}",
    ".sr-back{width:38px;height:38px;border-radius:13px;border:1px solid var(--border,#3a342b);background:var(--panel,#252119);",
    "color:var(--accent,#c9a45c);display:flex;align-items:center;justify-content:center;}",
    ".sr-back svg{width:17px;height:17px;}",
    ".sr-title{font-family:'Amiri',serif;font-size:21px;color:var(--accent,#c9a45c);margin:0 auto;}",
    ".sr-count{min-width:64px;text-align:left;font-size:11.5px;color:var(--muted,#a79d8c);}",
    ".sr-field{margin:2px 14px 0;height:48px;border-radius:15px;background:var(--panel,#252119);",
    "border:1px solid var(--border,#3a342b);display:flex;align-items:center;gap:10px;padding:0 14px;}",
    ".sr-field svg{width:17px;height:17px;flex:0 0 17px;color:var(--muted,#a79d8c);}",
    ".sr-input{flex:1;min-width:0;border:0 !important;background:transparent !important;box-shadow:none !important;",
    "font-family:'Amiri',serif;font-size:17px;outline:none;text-align:right;}",
    ".sr-input::-webkit-search-cancel-button{-webkit-appearance:none;display:none;}",
    ".sr-input:focus{outline:none;}",
    ".sr-input::placeholder{color:var(--muted,#a79d8c);opacity:.75;font-family:inherit;}",
    ".sr-x{width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:var(--muted,#a79d8c);",
    "font-size:14px;line-height:1;display:none;align-items:center;justify-content:center;}",
    ".sr-x.is-on{display:flex;}",
    ".sr-tabs{display:flex;gap:8px;padding:12px 14px 6px;}",
    ".sr-tab{height:36px;padding:0 18px;border-radius:11px;border:1px solid var(--border,#3a342b);",
    "background:transparent;color:var(--muted,#a79d8c);font-family:'Amiri',serif;font-size:15px;}",
    ".sr-tab.is-on{color:var(--on-accent,#17140f);border-color:transparent;",
    "background:var(--accent,#c9a45c);}",
    ".sr-note{font-size:11.5px;color:var(--muted,#a79d8c);padding:0 16px;min-height:15px;}",
    ".sr-body{flex:1;min-height:0;overflow-y:auto;padding:6px 14px 26px;display:flex;flex-direction:column;gap:10px;",
    "-webkit-overflow-scrolling:touch;}",
    ".sr-row{display:block;width:100%;text-align:right;background:var(--panel,#252119);border:1px solid var(--border,#3a342b);",
    "border-radius:16px;padding:12px 14px;color:inherit;font:inherit;}",
    ".sr-row:active{background:var(--surface,#211e19);}",
    ".sr-meta{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;}",
    ".sr-ref{font-family:'Amiri',serif;font-size:12.5px;color:var(--accent,#c9a45c);}",
    ".sr-page{font-size:10.5px;color:var(--muted,#a79d8c);}",
    ".sr-text{display:block;font-family:'Amiri',serif;font-size:16px;line-height:2;color:var(--text,#e9e2d5);}",
    ".sr-text mark{background:var(--accent-soft,rgba(201,164,92,.16));color:var(--accent,#c9a45c);",
    "border-radius:7px;padding:3px 6px;box-shadow:inset 0 -1px 0 var(--accent-line,rgba(201,164,92,.24));}",
    ".sr-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding-bottom:60px;}",
    ".sr-orn{width:74px;height:74px;border-radius:50%;border:1px solid var(--accent-line,rgba(201,164,92,.26));",
    "background:var(--accent-soft,rgba(201,164,92,.14));color:var(--accent,#c9a45c);font-size:30px;",
    "display:flex;align-items:center;justify-content:center;}",
    ".sr-orn svg{width:26px;height:26px;}",
    ".sr-empty b{font-family:'Amiri',serif;font-size:18px;color:var(--text,#e9e2d5);font-weight:400;}",
    ".sr-empty span{font-size:12px;color:var(--muted,#a79d8c);}",
    ".sr-sugg{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;}",
    ".sr-sugg i{font-style:normal;height:32px;padding:0 14px;border-radius:99px;border:1px solid var(--border,#3a342b);",
    "font-family:'Amiri',serif;font-size:14px;color:var(--text,#e9e2d5);display:flex;align-items:center;}",
    ".sr-none{text-align:center;padding:40px 10px;font-family:'Amiri',serif;font-size:16px;color:var(--text,#e9e2d5);}",
    ".sr-none span{display:block;font-family:system-ui,sans-serif;font-size:12px;color:var(--muted,#a79d8c);margin-top:8px;}"
  ].join("");

  var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20 20"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg>';

  function mount() {
    if (view) return;
    var st = document.createElement("style");
    st.id = "srStyle";
    st.textContent = CSS;
    document.head.appendChild(st);

    view = document.createElement("div");
    view.className = "sr";
    view.id = "srView";
    view.setAttribute("role", "dialog");
    view.setAttribute("aria-modal", "true");
    view.setAttribute("aria-hidden", "true");
    view.setAttribute("aria-label", "بحث");
    view.innerHTML = '<button class="sr-close" data-close type="button" aria-label="إغلاق" '
      + 'style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"></button>'
      + '<div class="sr-top"><button class="sr-back" type="button" aria-label="رجوع">' + ICON_BACK + "</button>"
      + '<div class="sr-title">بحث</div><div class="sr-count"></div></div>'
      + '<div class="sr-field">' + ICON_SEARCH
      + '<input class="sr-input" type="search" inputmode="search" autocomplete="off" '
      + 'placeholder="دوّر على كلمة أو آية…" aria-label="كلمة البحث">'
      + '<button class="sr-x" type="button" aria-label="مسح">✕</button></div>'
      + '<div class="sr-tabs"><button class="sr-tab is-on" type="button" data-tab="quran">القرآن</button>'
      + '<button class="sr-tab" type="button" data-tab="tafsir">التفسير</button></div>'
      + '<div class="sr-note"></div><div class="sr-body"></div>';
    document.body.appendChild(view);

    input = view.querySelector(".sr-input");
    body = view.querySelector(".sr-body");
    tabsEl = view.querySelector(".sr-tabs");
    countEl = view.querySelector(".sr-count");
    var xBtn = view.querySelector(".sr-x");

    view.querySelector(".sr-back").addEventListener("click", close);
    view.querySelector(".sr-close").addEventListener("click", close);

    var timer = null;
    input.addEventListener("input", function () {
      xBtn.classList.toggle("is-on", !!input.value);
      clearTimeout(timer);
      timer = setTimeout(function () { run(input.value.trim()); }, 170);
    });
    input.addEventListener("search", function () { xBtn.classList.toggle("is-on", !!input.value); });
    xBtn.addEventListener("click", function () {
      input.value = "";
      xBtn.classList.remove("is-on");
      lastQ = "";
      countEl.textContent = "";
      body.innerHTML = emptyHTML();
      input.focus();
    });

    tabsEl.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".sr-tab") : null;
      if (!b) return;
      tab = b.dataset.tab;
      Array.prototype.forEach.call(tabsEl.children, function (c) {
        c.classList.toggle("is-on", c === b);
      });
      countEl.textContent = "";
      paintNote("");
      if (!input.value.trim()) { body.innerHTML = emptyHTML(); return; }
      run(input.value.trim());
    });

    body.addEventListener("click", function (e) {
      var sug = e.target && e.target.closest ? e.target.closest("[data-w]") : null;
      if (sug) {
        input.value = sug.dataset.w;
        xBtn.classList.add("is-on");
        run(sug.dataset.w);
        return;
      }
      var row = e.target && e.target.closest ? e.target.closest(".sr-row") : null;
      if (!row) return;
      var s = Number(row.dataset.s), a = Number(row.dataset.a);
      if (tab === "tafsir" && window.IqraTafsir && window.IqraTafsir.open) {
        close();
        setTimeout(function () { window.IqraTafsir.open(s, a); }, 180);
        return;
      }
      goTo(s, a);
    });

    body.innerHTML = emptyHTML();
  }

  window.IqraSearch = {
    open: function (tabKey) { mount(); open(tabKey); },
    close: close,
    _run: function (q) { mount(); run(q); },
    _tab: function (t) { mount(); tab = t; }
  };

  /* vc196 — البحث خرج من «المزيد»: مدخله بقى أيقونة في صف أيقونات شاشة القرآن،
     وزرار في صف عنوان شاشة التفسير. */
  var entryCSS = [
    /* vc199 — الأيقونة ظاهرة في كل الشاشات */
    ".sr-top-btn{display:flex;}",
    ".tf-search{width:34px;height:34px;flex:0 0 34px;margin-inline-end:6px;border-radius:11px;",
    "border:1px solid var(--accent-line,rgba(201,164,92,.26));background:var(--accent-soft,rgba(201,164,92,.12));",
    "color:var(--accent,#c9a45c);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;}",
    ".tf-search svg{width:17px;height:17px;}",
    ".tf-search:active{transform:scale(.95);}"
  ].join("");

  function wireTopBtn() {
    var b = document.getElementById("srBtn");
    if (!b || b.dataset.srWired === "1") return;
    b.dataset.srWired = "1";
    b.addEventListener("click", function () { window.IqraSearch.open("quran"); });
  }

  /* vc205 — شيلنا علامة البحث من هيدر شاشة التفسير: خانة البحث بقت ظاهرة
     دايماً جوه الشاشة نفسها، فالأيقونة بقت زايدة. الدالة اتسابت فاضية
     عشان أي نداء قديم عليها ميكسرش حاجة. */
  function ensureTfSearch() { return; }

  function ensureTfSearchLegacy() {
    var tf = document.getElementById("tfSectionSheet");
    if (!tf || tf.querySelector(".tf-search")) return;
    var top = tf.querySelector(".tf-top");
    if (!top) return;
    var b = document.createElement("button");
    b.className = "tf-search";
    b.type = "button";
    b.setAttribute("aria-label", "بحث في التفسير");
    b.title = "بحث";
    b.innerHTML = ICON_SEARCH;
    b.addEventListener("click", function () { window.IqraSearch.open("tafsir"); });
    var closeBtn = top.querySelector(".tf-close");
    if (closeBtn) top.insertBefore(b, closeBtn); else top.appendChild(b);
  }

  function wrapTafsir() {
    var T = window.IqraTafsir;
    if (!T || T.__srWrapped) return;
    var orig = T.section;
    if (typeof orig !== "function") return;
    T.section = function () {
      var r = orig.apply(this, arguments);
      setTimeout(ensureTfSearch, 0);
      return r;
    };
    T.__srWrapped = true;
    ensureTfSearch();
  }

  function boot() {
    var st = document.createElement("style");
    st.id = "srEntryStyle";
    st.textContent = entryCSS;
    document.head.appendChild(st);
    wireTopBtn();
    wrapTafsir();
    var tries = 0;
    var iv = setInterval(function () {
      wireTopBtn();
      wrapTafsir();
      if ((document.getElementById("srBtn") && (window.IqraTafsir || {}).__srWrapped) || ++tries > 60) clearInterval(iv);
    }, 300);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
