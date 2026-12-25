/* vc195 — تنزيل قارئ كامل بضغطة
   زرار صغير في صف القارئ (شيت اختيار القارئ في مشغل السور)، ونافذة تأكيد
   فيها الحجم والوقت المتوقع، ونافذة تقدّم فيها شريط ونسبة، والتنزيل بيكمّل
   في الخلفية. بيستخدم نفس مسار التحميل الموجود (AndroidBridge.downloadSurah)
   فالم undo والمسح وحالة ✓ شغالين زي ما هما. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function pad3(n) { var v = String(n); return v.length >= 3 ? v : ("000" + v).slice(-3); }
  function mb(bytes) { return Math.round(bytes / (1024 * 1024)); }

  function br() { return window.AndroidBridge || null; }
  var doneMap = {};            /* "rid:n" -> true */
  var q = null;                /* الطابور الشغّال */
  var sheet = null;

  function reciters() {
    return (typeof SURAH_RECITERS !== "undefined" && SURAH_RECITERS) ? SURAH_RECITERS : [];
  }

  function byId(id) {
    var list = reciters();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function surahUrl(r, n) {
    if (r.files && r.files[n]) return r.files[n];
    var no = (r.pad === false) ? String(n) : pad3(n);
    return r.server + no + ".mp3";
  }

  function refreshDone() {
    doneMap = {};
    if (!br() || typeof br().downloadsJson !== "function") return;
    var list = [];
    try { list = JSON.parse(br().downloadsJson() || "[]"); } catch (e) { list = []; }
    for (var i = 0; i < list.length; i++) doneMap[list[i].r + ":" + list[i].s] = true;
  }

  function countDone(rid) {
    var c = 0;
    for (var n = 1; n <= 114; n++) if (doneMap[rid + ":" + n]) c++;
    return c;
  }

  function avgBytes(rid) {
    var total = 0, c = 0;
    if (br() && typeof br().downloadsJson === "function") {
      var list = [];
      try { list = JSON.parse(br().downloadsJson() || "[]"); } catch (e) { list = []; }
      for (var i = 0; i < list.length; i++) {
        if (list[i].r === rid && list[i].b) { total += list[i].b; c++; }
      }
    }
    if (c >= 3) return total / c;
    return 6.4 * 1024 * 1024;
  }

  /* ---------------- الأزرار في صفوف القرّاء ---------------- */
  var DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.8v10.4"/><path d="M7.8 10.2 12 14.4l4.2-4.2"/><path d="M5.6 19h12.8"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.4l4.6 4.6L19 7.4"/></svg>';

  function paintBtn(btn, rid) {
    if (!btn) return;
    var active = q && q.rid === rid;
    var done = countDone(rid);
    btn.classList.toggle("is-done", done >= 114);
    btn.classList.toggle("is-live", !!active);
    if (active) {
      var pct = Math.round((q.done / q.total) * 100);
      btn.innerHTML = "<i>" + ar(pct) + "٪</i>";
      btn.setAttribute("aria-label", "بيتحمّل " + ar(pct) + " في المية");
    } else if (done >= 114) {
      btn.innerHTML = TICK + "<i>محفوظ</i>";
      btn.setAttribute("aria-label", "القارئ محفوظ بالكامل");
    } else {
      btn.innerHTML = DL_ICON + "<i>تنزيل</i>";
      btn.setAttribute("aria-label", "تنزيل القارئ كامل");
    }
  }

  function paintAll() {
    var rows = document.querySelectorAll("#reciterPickList .reciter-pick-row[data-id]");
    Array.prototype.forEach.call(rows, function (row) {
      paintBtn(row.querySelector(".rdl"), row.dataset.id);
    });
  }

  function attachRows() {
    var rows = document.querySelectorAll("#reciterPickList .reciter-pick-row[data-id]");
    Array.prototype.forEach.call(rows, function (row) {
      if (row.querySelector(".rdl")) return;
      var b = document.createElement("span");
      b.className = "rdl";
      b.setAttribute("role", "button");
      b.setAttribute("tabindex", "0");
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        openConfirm(row.dataset.id);
      });
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openConfirm(row.dataset.id); }
      });
      var mark = row.querySelector(".reciter-pick-mark");
      if (mark) row.insertBefore(b, mark); else row.appendChild(b);
      paintBtn(b, row.dataset.id);
    });
  }

  /* ---------------- الشيت ---------------- */
  var CSS = [
    ".rdl{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 10px;border-radius:10px;",
    "border:1px solid var(--accent-line,rgba(201,164,92,.26));background:var(--accent-soft,rgba(201,164,92,.12));",
    "color:var(--accent,#c9a45c);font-family:'Amiri',serif;font-size:12px;line-height:1;flex:0 0 auto;margin-inline-end:6px;}",
    ".rdl svg{width:13px;height:13px;}",
    ".rdl i{font-style:normal;}",
    ".rdl.is-done{color:var(--muted,#a79d8c);border-color:var(--border,#3a342b);background:transparent;}",
    ".rdl.is-live{color:var(--on-accent,#17140f);border-color:transparent;",
    "background:var(--accent,#c9a45c);}",
    "#rdlSheet{z-index:2400;}",
    "#rdlSheet .sheet-card{border-radius:24px;padding:20px 18px 16px;}",
    ".rdl-title{font-family:'Amiri',serif;font-size:20px;color:var(--accent,#c9a45c);margin:0 0 6px;}",
    ".rdl-sub{font-size:12px;color:var(--muted,#a79d8c);line-height:1.7;}",
    ".rdl-facts{margin:14px 0 0;}",
    ".rdl-fact{display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-top:1px solid var(--border,#3a342b);}",
    ".rdl-fact:first-child{border-top:0;}",
    ".rdl-fact span{font-size:12.5px;color:var(--muted,#a79d8c);}",
    ".rdl-fact b{font-family:'Amiri',serif;font-size:13.5px;font-weight:400;color:var(--text,#e9e2d5);}",
    ".rdl-note{font-size:11.5px;color:var(--muted,#a79d8c);line-height:1.7;margin-top:12px;}",
    ".rdl-bar{height:6px;border-radius:99px;background:var(--border,#3a342b);overflow:hidden;margin-top:18px;}",
    ".rdl-bar i{display:block;height:100%;width:0%;border-radius:99px;",
    "background:var(--accent,#c9a45c);transition:width .35s ease;}",
    ".rdl-meta{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--muted,#a79d8c);margin-top:9px;}",
    ".rdl-btns{display:flex;gap:10px;margin-top:16px;}",
    ".rdl-btn{flex:1;height:46px;border-radius:14px;border:1px solid var(--border,#3a342b);background:transparent;",
    "color:var(--text,#e9e2d5);font-family:'Amiri',serif;font-size:15.5px;}",
    ".rdl-btn.solid{border-color:transparent;color:var(--on-accent,#17140f);",
    "background:var(--accent,#c9a45c);}"
  ].join("");

  function ensureStyle() {
    if (document.getElementById("rdlStyle")) return;
    var st = document.createElement("style");
    st.id = "rdlStyle";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function mount() {
    ensureStyle();
    if (sheet) return sheet;
    sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.id = "rdlSheet";
    sheet.innerHTML = '<div class="sheet-card" id="rdlCard"></div>';
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    document.body.appendChild(sheet);
    return sheet;
  }

  function openSheet(html) {
    mount();
    document.getElementById("rdlCard").innerHTML = html;
    sheet.classList.add("is-open");
  }

  function closeSheet() {
    if (sheet) sheet.classList.remove("is-open");
  }

  function openConfirm(rid) {
    var r = byId(rid);
    if (!r) return;
    refreshDone();
    var left = 114 - countDone(rid);
    if (left <= 0) {
      openSheet('<p class="rdl-title">القارئ محفوظ بالكامل</p>'
        + '<p class="rdl-sub">' + r.name + ' — ١١٤ سورة موجودة على الجهاز.</p>'
        + '<div class="rdl-btns"><button class="rdl-btn solid" type="button" data-close="1">تمام</button></div>');
      bindClose();
      return;
    }
    var avg = avgBytes(rid);
    var sizeMb = Math.round((avg * left) / (1024 * 1024));
    var mins = Math.max(1, Math.round(sizeMb / 2.4 / 60));
    openSheet('<p class="rdl-title">تنزيل تلاوة كاملة</p>'
      + '<p class="rdl-sub">' + r.name + ' · ' + ar(left) + ' سورة لسه مش محمّلة</p>'
      + '<div class="rdl-facts">'
      + '<div class="rdl-fact"><span>الحجم المتوقع</span><b>تقريبًا ' + ar(sizeMb) + ' ميجا</b></div>'
      + '<div class="rdl-fact"><span>الوقت المتوقع</span><b>تقريبًا ' + ar(mins) + ' دقيقة على واي فاي</b></div>'
      + '<div class="rdl-fact"><span>المحمّل عندك</span><b>' + ar(114 - left) + ' من ١١٤ سورة</b></div>'
      + '</div>'
      + '<p class="rdl-note">التنزيل بيكمّل في الخلفية، وتقدر تسمع أثناء التحميل.</p>'
      + '<div class="rdl-btns"><button class="rdl-btn" type="button" data-close="1">بعدين</button>'
      + '<button class="rdl-btn solid" type="button" data-start="' + rid + '">ابدأ التنزيل</button></div>');
    bindClose();
  }

  function bindClose() {
    var card = document.getElementById("rdlCard");
    if (!card) return;
    Array.prototype.forEach.call(card.querySelectorAll("[data-close]"), function (b) {
      b.addEventListener("click", closeSheet);
    });
    var startBtn = card.querySelector("[data-start]");
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        startQueue(startBtn.dataset.start);
      });
    }
  }

  /* ---------------- الطابور ---------------- */
  function startQueue(rid) {
    var r = byId(rid);
    if (!r) return;
    if (!br() || typeof br().downloadSurah !== "function") {
      if (typeof showNote === "function") showNote("التحميل مش متاح هنا.");
      return;
    }
    if (navigator.onLine === false) {
      if (typeof showNote === "function") showNote("محتاج نت عشان تحمّل.");
      return;
    }
    refreshDone();
    var list = [];
    for (var n = 1; n <= 114; n++) if (!doneMap[rid + ":" + n]) list.push(n);
    if (!list.length) { openConfirm(rid); return; }
    q = {
      rid: rid, name: r.name, list: list, i: 0, done: 0, total: list.length,
      current: 0, bytes0: 0, startedAt: Date.now(), cancelled: false
    };
    try { q.bytes0 = Number(br().downloadsBytes() || 0); } catch (e) { q.bytes0 = 0; }
    paintAll();
    openSheet('<p class="rdl-title">بيتحمّل…</p>'
      + '<p class="rdl-sub">' + r.name + ' · ' + ar(q.total) + ' سورة</p>'
      + '<div class="rdl-bar"><i></i></div>'
      + '<div class="rdl-meta"><span>٠ من ' + ar(q.total) + ' سورة</span><span>بيبدأ…</span></div>'
      + '<p class="rdl-note">تقدر تقفل الشيت وتكمّل تصفّح — التنزيل بيكمّل لوحده.</p>'
      + '<div class="rdl-btns"><button class="rdl-btn" type="button" data-stop="1">إلغاء</button>'
      + '<button class="rdl-btn solid" type="button" data-bg="1">كمّل في الخلفية</button></div>');
    bindClose();
    paintProgress();
    nextOne();
  }

  function nextOne() {
    if (!q) return;
    if (q.cancelled) { finishQueue(true); return; }
    while (q.i < q.list.length) {
      var n = q.list[q.i];
      if (doneMap[q.rid + ":" + n]) { q.done++; q.i++; continue; }
      var r = byId(q.rid);
      if (!r) { finishQueue(true); return; }
      q.current = n;
      try {
        br().downloadSurah(surahUrl(r, n), q.rid, n);
      } catch (e) {
        q.i++; q.current = 0;
        continue;
      }
      return;
    }
    finishQueue(false);
  }

  function bytesNow() {
    if (!q) return 0;
    var b = 0;
    try { b = Number(br().downloadsBytes() || 0); } catch (e) { b = 0; }
    return Math.max(0, b - q.bytes0);
  }

  function paintProgress() {
    if (!q) return;
    var card = document.getElementById("rdlCard");
    if (!card || !sheet || !sheet.classList.contains("is-open")) return;
    var pct = Math.round((q.done / q.total) * 100);
    var bar = card.querySelector(".rdl-bar i");
    if (bar) bar.style.width = Math.max(2, pct) + "%";
    var meta = card.querySelector(".rdl-meta");
    if (meta) {
      var got = mb(bytesNow());
      var elapsed = Math.max(1, (Date.now() - q.startedAt) / 1000);
      var rate = got / elapsed;                       /* ميجا في الثانية */
      var left = Math.max(0, q.total - q.done);
      var mins = rate > 0.05 ? Math.round((left * (got / Math.max(1, q.done)) ) / rate / 60) : 0;
      meta.innerHTML = '<span>' + ar(q.done) + ' من ' + ar(q.total) + ' سورة · ' + ar(got) + ' ميجا</span>'
        + '<span>' + (mins > 0 ? ("فاضل تقريبًا " + ar(mins) + " دقيقة") : "بيفتح الملفات…") + '</span>';
    }
    var title = card.querySelector(".rdl-title");
    if (title) title.textContent = "بيتحمّل… " + ar(pct) + "٪";
  }

  function finishQueue(cancelled) {
    var name = q ? q.name : "";
    var doneCount = q ? q.done : 0;
    var total = q ? q.total : 0;
    q = null;
    refreshDone();
    paintAll();
    var card = document.getElementById("rdlCard");
    if (card && sheet && sheet.classList.contains("is-open")) {
      card.innerHTML = '<p class="rdl-title">' + (cancelled ? "اتوقف التنزيل" : "خلص التنزيل") + '</p>'
        + '<p class="rdl-sub">' + name + ' — ' + ar(doneCount) + ' من ' + ar(total) + ' سورة.</p>'
        + '<div class="rdl-btns"><button class="rdl-btn solid" type="button" data-close="1">تمام</button></div>';
      bindClose();
    }
    if (typeof showNote === "function") {
      showNote(cancelled ? "التنزيل اتوقف" : ("خلص تنزيل " + name));
    }
    if (typeof refreshDl === "function") { try { refreshDl(); } catch (e) { /* تجاهل */ } }
  }

  /* ---------------- وصل التقدّم ---------------- */
  var origOnDl = null;

  function myOnDl(rid, surah, pct, done) {
    if (typeof origOnDl === "function") {
      try { origOnDl(rid, surah, pct, done); } catch (e) { /* تجاهل */ }
    }
    if (!q || q.rid !== rid) return;
    if (surah !== q.current) return;
    if (done) {
      doneMap[rid + ":" + surah] = true;
      q.done++; q.i++; q.current = 0;
      paintProgress();
      paintAll();
      nextOne();
    } else if (pct < 0) {
      q.i++; q.current = 0;
      paintProgress();
      nextOne();
    } else {
      paintProgress();
    }
  }

  /* vc195 — التطبيق بيعيد بناء window.islamicApp في أكتر من مكان، فأي هوك
     بيتحط مرة واحدة بيتشال. بنعيد تثبيته بهدوء كل شوية. */
  function ensureHook() {
    var app = window.islamicApp || {};
    if (app.onDl === myOnDl) return;
    if (!origOnDl && typeof app.onDl === "function") origOnDl = app.onDl;
    window.islamicApp = Object.assign({}, app, { onDl: myOnDl });
  }

  function boot() {
    ensureStyle();
    ensureHook();
    setInterval(ensureHook, 700);
    refreshDone();
    attachRows();
    var tries = 0;
    var iv = setInterval(function () {
      attachRows();
      if (document.querySelector("#reciterPickList .reciter-pick-row[data-id] .rdl") || ++tries > 60) clearInterval(iv);
    }, 500);
    /* زرار «كمّل في الخلفية» / «إلغاء» جوه شيت التقدّم */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var stop = t.closest("#rdlCard [data-stop]");
      if (stop) { if (q) q.cancelled = true; closeSheet(); return; }
      var bg = t.closest("#rdlCard [data-bg]");
      if (bg) { closeSheet(); }
    });
  }

  window.IqraReciterDownload = {
    open: openConfirm,
    start: startQueue,
    status: function () { return q ? { rid: q.rid, done: q.done, total: q.total } : null; },
    _refresh: function () { refreshDone(); paintAll(); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
