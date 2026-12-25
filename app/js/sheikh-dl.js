/* vc196 — تنزيل كل حاجة الشيخ بضغطة
   زرار في صف الشيخ في تاب «تلاوات» و«ابتهالات»: ينزّل كل تلاوات الشيخ
   أو كل ابتهالاته، بنفس نافذة التأكيد (حجم/وقت) وبنفس شريط التقدم
   والعلامة ✓ اللي في القراء. التحميل بيمشي على نفس مسار التطبيق
   (IqraDl.toggle ← AndroidBridge.downloadSurah) فحالة ✓ والمسح
   والـ refresh بتاعة التطبيق شغالة زي ما هي.
   التقدّم هنا بيتقاس من downloadsJson مش من onDl، عشان مفيش تعارض
   مع هوك reciter-dl.js. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function mb(b) { return Math.round(b / (1024 * 1024)); }
  function br() { return window.AndroidBridge || null; }
  function canDl() { return !!(br() && typeof br().downloadSurah === "function"); }

  var q = null;          /* الطابور الشغال */
  var sheet = null;
  var poll = null;

  /* ---------------- حالة التحميل من التطبيق ---------------- */
  function entries() {
    var list = [];
    try { list = JSON.parse((br() && br().downloadsJson()) || "[]"); } catch (e) { list = []; }
    return list;
  }
  function doneKey() {
    var m = {}, list = entries();
    for (var i = 0; i < list.length; i++) m[list[i].r + ":" + list[i].s] = list[i].b || 0;
    return m;
  }

  /* ---------------- المجموعات (شيخ ← عناصره) ---------------- */
  function tilawatSheikhs() {
    return (typeof TILAWAT_SHEIKHS !== "undefined" && TILAWAT_SHEIKHS) ? TILAWAT_SHEIKHS : [];
  }

  function collectionFor(panel, name) {
    if (panel === "tilawat") {
      var list = tilawatSheikhs();
      for (var i = 0; i < list.length; i++) {
        if (list[i].name === name) {
          var rid = "tw-" + list[i].id;
          return {
            id: rid, name: name, rid: rid,
            items: (list[i].tracks || []).map(function (tr, k) {
              return { key: rid + ":" + k, rid: rid, idx: k, url: String(tr.u).split("|")[0], label: tr.t };
            })
          };
        }
      }
      return null;
    }
    if (panel === "abtihalat") {
      var A = window.IqraAbtihalat;
      if (!A || !A.items) return null;
      var out = A.items(name).map(function (x) {
        return { key: "abtihalat:" + (x.i + 1), rid: "abtihalat", idx: x.i + 1, url: x.item.u, label: x.item.t };
      });
      return out.length ? { id: "abtihalat", name: name, rid: "abtihalat", items: out } : null;
    }
    return null;
  }

  function countDone(coll) {
    var m = doneKey(), c = 0;
    for (var i = 0; i < coll.items.length; i++) if (m[coll.items[i].key] !== undefined) c++;
    return c;
  }

  function avgBytes(coll) {
    var m = doneKey(), total = 0, c = 0, i;
    for (i = 0; i < coll.items.length; i++) {
      var b = m[coll.items[i].key];
      if (b) { total += b; c++; }
    }
    if (c >= 1) return total / c;
    return 11 * 1024 * 1024;
  }

  /* ---------------- الزرار في صف الشيخ ---------------- */
  var DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.8v10.4"/><path d="M7.8 10.2 12 14.4l4.2-4.2"/><path d="M5.6 19h12.8"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.4l4.6 4.6L19 7.4"/></svg>';

  function paintBtn(btn, coll) {
    if (!btn || !coll) return;
    var live = q && q.coll.id === coll.id && q.coll.name === coll.name;
    var done = countDone(coll);
    btn.classList.toggle("is-done", coll.items.length > 0 && done >= coll.items.length);
    btn.classList.toggle("is-live", !!live);
    if (live) {
      var pct = Math.round((q.done / q.total) * 100);
      btn.innerHTML = "<i>" + ar(pct) + "٪</i>";
      btn.setAttribute("aria-label", "بيتحمّل " + ar(pct) + " في المية");
    } else if (coll.items.length && done >= coll.items.length) {
      btn.innerHTML = TICK + "<i>محفوظ</i>";
      btn.setAttribute("aria-label", "محفوظ بالكامل");
    } else {
      btn.innerHTML = DL_ICON + "<i>تنزيل الكل</i>";
      btn.setAttribute("aria-label", "تنزيل كل حاجة الشيخ");
    }
  }

  function attach() {
    var rows = document.querySelectorAll("#twList .sp-reciter-btn, #view-listen .sp-reciter-btn");
    Array.prototype.forEach.call(rows, function (btn) {
      /* مشغل السور عنده زرار قارئ كمان — مش بتاع قايمة شيوخ */
      if (btn.id === "spReciterBtn" || (btn.closest && btn.closest(".modal-card"))) return;
      var holder = btn.parentNode;
      if (holder && holder.classList && holder.classList.contains("shd-row")) return;
      var panel = btn.closest("#twList") ? "tilawat" : "abtihalat";
      var nameEl = btn.querySelector(".sp-reciter-value");
      var name = nameEl ? nameEl.textContent.trim() : "";
      var coll = collectionFor(panel, name);
      if (!coll) return;
      var wrap = document.createElement("div");
      wrap.className = "shd-row";
      holder.insertBefore(wrap, btn);
      wrap.appendChild(btn);
      var b = document.createElement("span");
      b.className = "rdl shd-btn";
      b.setAttribute("role", "button");
      b.setAttribute("tabindex", "0");
      b.dataset.coll = panel + "|" + name;
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        openConfirm(panel, name);
      });
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openConfirm(panel, name); }
      });
      wrap.appendChild(b);
      paintBtn(b, coll);
    });
  }

  function paintAll() {
    Array.prototype.forEach.call(document.querySelectorAll(".shd-btn"), function (b) {
      var parts = String(b.dataset.coll || "").split("|");
      var coll = collectionFor(parts[0], parts[1]);
      if (coll) paintBtn(b, coll);
    });
  }

  /* ---------------- الشيت ---------------- */
  var CSS = [
    ".shd-row{display:flex;align-items:center;gap:8px;margin:0 0 10px;}",
    ".shd-row .sp-reciter-btn{flex:1 1 auto;min-width:0;margin:0;}",
    ".shd-btn{height:34px;padding:0 11px;font-size:11.5px;margin:0;}",
    ".shd-btn i{font-style:normal;white-space:nowrap;}",
    "#sdlSheet{z-index:2400;}",
    "#sdlSheet .sheet-card{border-radius:24px;padding:20px 18px 16px;}"
  ].join("");

  function ensureStyle() {
    if (document.getElementById("sdlStyle")) return;
    var st = document.createElement("style");
    st.id = "sdlStyle";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function mount() {
    ensureStyle();
    if (sheet) return sheet;
    sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.id = "sdlSheet";
    sheet.innerHTML = '<div class="sheet-card" id="sdlCard"></div>';
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    document.body.appendChild(sheet);
    return sheet;
  }

  function openSheet(html) {
    mount();
    document.getElementById("sdlCard").innerHTML = html;
    sheet.classList.add("is-open");
    bindClose();
  }

  function closeSheet() { if (sheet) sheet.classList.remove("is-open"); }

  function bindClose() {
    var card = document.getElementById("sdlCard");
    if (!card) return;
    Array.prototype.forEach.call(card.querySelectorAll("[data-close]"), function (b) {
      b.addEventListener("click", closeSheet);
    });
    var startBtn = card.querySelector("[data-start]");
    if (startBtn) {
      startBtn.addEventListener("click", function () { startQueue(startBtn.dataset.panel, startBtn.dataset.name); });
    }
  }

  function openConfirm(panel, name) {
    var coll = collectionFor(panel, name);
    if (!coll) return;
    var done = countDone(coll);
    var left = coll.items.length - done;
    var what = panel === "tilawat" ? "تلاوة" : "ابتهال";
    if (left <= 0) {
      openSheet('<p class="rdl-title">محفوظ بالكامل</p>'
        + '<p class="rdl-sub">' + name + ' — ' + ar(coll.items.length) + ' ' + what + ' موجودة على الجهاز.</p>'
        + '<div class="rdl-btns"><button class="rdl-btn solid" type="button" data-close="1">تمام</button></div>');
      return;
    }
    var avg = avgBytes(coll);
    var sizeMb = Math.max(1, Math.round((avg * left) / (1024 * 1024)));
    var mins = Math.max(1, Math.round(sizeMb / 2.4 / 60));
    openSheet('<p class="rdl-title">تنزيل ' + (panel === "tilawat" ? "تلاوات الشيخ كاملة" : "ابتهالات الشيخ كاملة") + '</p>'
      + '<p class="rdl-sub">' + name + ' · ' + ar(left) + ' ' + what + ' لسه مش محمّلة</p>'
      + '<div class="rdl-facts">'
      + '<div class="rdl-fact"><span>الحجم المتوقع</span><b>تقريبًا ' + ar(sizeMb) + ' ميجا</b></div>'
      + '<div class="rdl-fact"><span>الوقت المتوقع</span><b>تقريبًا ' + ar(mins) + ' دقيقة على واي فاي</b></div>'
      + '<div class="rdl-fact"><span>المحمّل عندك</span><b>' + ar(done) + ' من ' + ar(coll.items.length) + '</b></div>'
      + '</div>'
      + '<p class="rdl-note">التنزيل بيكمّل في الخلفية، وتقدر تسمع أثناء التحميل.</p>'
      + '<div class="rdl-btns"><button class="rdl-btn" type="button" data-close="1">بعدين</button>'
      + '<button class="rdl-btn solid" type="button" data-start="1" data-panel="' + panel + '" data-name="' + name.replace(/"/g, "&quot;") + '">ابدأ التنزيل</button></div>');
  }

  /* ---------------- الطابور ---------------- */
  function startQueue(panel, name) {
    var coll = collectionFor(panel, name);
    if (!coll) return;
    if (!canDl()) { if (typeof showNote === "function") showNote("التحميل مش متاح هنا."); return; }
    if (navigator.onLine === false) { if (typeof showNote === "function") showNote("محتاج نت عشان تحمّل."); return; }
    var m = doneKey();
    var list = coll.items.filter(function (it) { return m[it.key] === undefined; });
    if (!list.length) { openConfirm(panel, name); return; }
    q = {
      coll: coll, list: list, i: 0, done: 0, total: list.length,
      startedAt: Date.now(), bytes0: 0, cancelled: false
    };
    try { q.bytes0 = Number(br().downloadsBytes() || 0); } catch (e) { q.bytes0 = 0; }
    openSheet('<p class="rdl-title">بيتحمّل…</p>'
      + '<p class="rdl-sub">' + name + ' · ' + ar(q.total) + ' عنصر</p>'
      + '<div class="rdl-bar"><i></i></div>'
      + '<div class="rdl-meta"><span>٠ من ' + ar(q.total) + '</span><span>بيبدأ…</span></div>'
      + '<p class="rdl-note">تقدر تقفل الشيت وتكمّل تصفّح — التنزيل بيكمّل لوحده.</p>'
      + '<div class="rdl-btns"><button class="rdl-btn" type="button" data-stop="1">إلغاء</button>'
      + '<button class="rdl-btn solid" type="button" data-bg="1">كمّل في الخلفية</button></div>');
    paintAll();
    nextOne();
    startPoll();
  }

  function nextOne() {
    if (!q) return;
    if (q.cancelled) { finishQueue(true); return; }
    var m = doneKey();
    while (q.i < q.list.length && m[q.list[q.i].key] !== undefined) { q.done++; q.i++; }
    if (q.i >= q.list.length) { finishQueue(false); return; }
    var it = q.list[q.i];
    var node = document.createElement("span");
    try {
      if (window.IqraDl && typeof window.IqraDl.toggle === "function") {
        window.IqraDl.toggle(it.key, it.rid, it.idx, it.url, node, it.label);
      } else if (br() && typeof br().downloadSurah === "function") {
        br().downloadSurah(it.url, it.rid, it.idx);
      }
    } catch (e) { /* تجاهل */ }
  }

  function startPoll() {
    if (poll) return;
    poll = setInterval(tick, 800);
  }

  function tick() {
    if (!q) { clearInterval(poll); poll = null; return; }
    var m = doneKey();
    var it = q.list[q.i];
    if (it && m[it.key] !== undefined) {
      q.done++; q.i++;
      paintProgress();
      paintAll();
      if (typeof window.IqraDl === "function" && window.IqraDl.refresh) { try { window.IqraDl.refresh(); } catch (e) { /* تجاهل */ } }
      nextOne();
      if (!q) return;
      return;
    }
    paintProgress();
  }

  function bytesNow() {
    var b = 0;
    try { b = Number(br().downloadsBytes() || 0); } catch (e) { b = 0; }
    return Math.max(0, b - (q ? q.bytes0 : 0));
  }

  function paintProgress() {
    if (!q) return;
    var card = document.getElementById("sdlCard");
    if (!card || !sheet || !sheet.classList.contains("is-open")) return;
    var pct = Math.round((q.done / q.total) * 100);
    var bar = card.querySelector(".rdl-bar i");
    if (bar) bar.style.width = Math.max(2, pct) + "%";
    var meta = card.querySelector(".rdl-meta");
    if (meta) {
      var got = mb(bytesNow());
      meta.innerHTML = '<span>' + ar(q.done) + ' من ' + ar(q.total) + ' · ' + ar(got) + ' ميجا</span>'
        + '<span>' + (q.i + 1 <= q.total ? ("بيتحمّل " + ar(q.i + 1)) : "بيفتح الملفات…") + '</span>';
    }
    var title = card.querySelector(".rdl-title");
    if (title) title.textContent = "بيتحمّل… " + ar(pct) + "٪";
  }

  function finishQueue(cancelled) {
    var name = q ? q.coll.name : "";
    var doneCount = q ? q.done : 0;
    var total = q ? q.total : 0;
    q = null;
    if (poll) { clearInterval(poll); poll = null; }
    paintAll();
    var card = document.getElementById("sdlCard");
    if (card && sheet && sheet.classList.contains("is-open")) {
      card.innerHTML = '<p class="rdl-title">' + (cancelled ? "اتوقف التنزيل" : "خلص التنزيل") + '</p>'
        + '<p class="rdl-sub">' + name + ' — ' + ar(doneCount) + ' من ' + ar(total) + '.</p>'
        + '<div class="rdl-btns"><button class="rdl-btn solid" type="button" data-close="1">تمام</button></div>';
      bindClose();
    }
    if (typeof showNote === "function") showNote(cancelled ? "التنزيل اتوقف" : ("خلص تنزيل " + name));
    if (typeof window.IqraDl === "function" && window.IqraDl.refresh) { try { window.IqraDl.refresh(); } catch (e) { /* تجاهل */ } }
  }

  function boot() {
    ensureStyle();
    attach();
    var tries = 0;
    var iv = setInterval(function () {
      attach();
      if (++tries > 60) clearInterval(iv);
    }, 500);
    /* القوايم بتتعاد رسمها عند تغيير الشيخ أو التاب، فبنعيد الوصل بعد أي دوسة */
    document.addEventListener("click", function () { setTimeout(attach, 350); }, true);
    /* أزرار الشيت: إلغاء / كمّل في الخلفية */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest("#sdlCard [data-stop]")) { if (q) q.cancelled = true; closeSheet(); return; }
      if (t.closest("#sdlCard [data-bg]")) { closeSheet(); return; }
    });
  }

  window.IqraSheikhDownload = {
    open: openConfirm,
    start: startQueue,
    status: function () { return q ? { name: q.coll.name, done: q.done, total: q.total } : null; },
    _attach: attach,
    _paint: paintAll
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
