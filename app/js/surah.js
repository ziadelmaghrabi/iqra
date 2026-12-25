/* ============================================================
   اقرأ 1.4 — مشغل السور الكاملة
   التلاوة نفسها في خدمة أندرويد (ListenService): صوت، شاشة مقفولة،
   وإشعار ميديا. الصفحة بتملك الواجهة بس: القايمة، شريط التشغيل، والموضع.

   المصدر: mp3quran.net — كل قارئ هنا اتأكد إن ملفات السور بتاعته بترجع
   صوت فعلاً (audio/mpeg) قبل ما يتكتب في القايمة.
   1.7: عبدالباسط عبدالصمد (حفص مرتل) — الـ١١٤ سورة اتأكدوا واحد واحد
   (206 + audio/mpeg) قبل ما يتضاف.
   ============================================================ */
// قائمة مشغل السور الكاملة بتتولد من نفس قائمة القراء بتاعة التطبيق،
// عشان اختيار الشيخ يبقى واحد في كل حاجة.
const SURAH_RECITERS = (typeof RECITERS !== "undefined" ? RECITERS : [])
  .filter((r) => (r.surah || r.files) && !r.hideFromPicker)
  .map((r) => ({ id: r.id, name: r.name, server: r.surah, list: r.surahList || null,
                 sheikh: r.sheikh || r.id, variant: r.variant || 0,
                 pad: r.surahPad !== false, files: r.files || null, partial: r.partial || "",
                 /* vc176 — مصدر بديل لنفس السورة، بيتحط بعد «|» في نفس الرابط
                    والمشغل بيجرّبه لو الأول ما فتحش. */
                 mirror: r.surahMirror || "", mirrorPad: r.surahMirrorPad !== false,
                 /* vc208 — بيانات «آية بآية»: منها بنبني طابور ملفات الآيات */
                 everyayah: r.everyayah || "", everyayahGaps: r.everyayahGaps || null,
                 noAyah: !!r.noAyah, hideAyah: !!r.hideAyah }));

/* vc182 — نسخ نفس الشيخ (مرتل / مجوّد) لازم تبقى جنب بعضها في القايمة.
   الترتيب: مكان أول نسخة ظهرت في RECITERS، وجوّه المجموعة المرتل قبل المجوّد. */
(function groupReciterVariants() {
  const seen = new Map();
  let n = 0;
  SURAH_RECITERS.forEach((r) => {
    if (!seen.has(r.sheikh)) seen.set(r.sheikh, n++);
    r._g = seen.get(r.sheikh);
  });
  SURAH_RECITERS.sort((a, b) => (a._g - b._g) || (a.variant - b.variant));
})();

// 1.22 — محمد رفعت: على mp3quran مسجّل ٣١ سورة بس (اتأكدنا من الرد:
// الباقي بيرجع 302). فبندخّله هنا في مشغل السور بس، وبقايمة سوره،
// عشان أي سورة مش عنده تبان مقفولة بدل ما تتشغّل وتسكت.
SURAH_RECITERS.push({
  id: "ar.muhammadrefaat",
  name: "محمد رفعت",
  local: true,
  server: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/",
  list: [1, 10, 11, 12, 17, 18, 19, 20, 48, 54, 55, 56, 69, 72, 73, 75, 76,
    77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 96, 98, 100]
});

(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const $ = (id) => document.getElementById(id);

  const digits = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  const pad3 = (n) => String(n).padStart(3, "0");
  // 1.75 — بعض المصادر بتسمّي الملف «2.mp3» مش «002.mp3».
  const fileNo = (r, n) => (r && r.pad === false ? String(n) : pad3(n));
  /* 2.39 — صيغة واحدة للوقتين: الدقايق دايمًا رقمين (٠١:٢٨) عشان
     «١٠:٠٠» ميتقريش غلط «١:٠٠» جنب وقت منقضي أكبر. */
  const clock = (ms) => {
    const s = Math.max(0, Math.round((ms || 0) / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const two = (n) => digits(String(n).padStart(2, "0"));
    return h > 0 ? digits(h) + ":" + two(m) + ":" + two(r) : two(m) + ":" + two(r);
  };

  // 1.22 — شيخ الاستماع ليه مفتاحه الخاص، مش نفس مفتاح قارئ الآيات.
  const SURAH_RECITER_KEY = "surahReciter";
  const savedSurahReciter = (typeof storage !== "undefined" && storage.get)
    ? storage.get(SURAH_RECITER_KEY, SURAH_RECITERS[0].id)
    : SURAH_RECITERS[0].id;
  let reciter = SURAH_RECITERS.find((r) => r.id === savedSurahReciter) || SURAH_RECITERS[0];
  /* vc178 — لو القارئ المحفوظ بقى مش موجود (زي الشحات اللي اتشال)،
     بنثبّت الاختيار على الافتراضي بدل ما يفضل مكسور في التخزين. */
  if (reciter.id !== savedSurahReciter) {
    try { if (typeof storage !== "undefined" && storage.set) storage.set(SURAH_RECITER_KEY, reciter.id); } catch (err) { /* تجاهل */ }
  }
  let state = { state: "idle", index: -1, total: 0, surah: "", position: 0, duration: 0 };
  let basePosition = 0;
  let baseAt = 0;
  let ticker = null;
  // 1.28 — كل جزء ليه مشغّله. spMine = الشريط ده بيعرض اللي شغّال فعلاً.
  let spMine = true;

  /* vc200 — آخر حاجة اتسمعت بتتحفظ محليًا (القارئ والسورة والموضع وواقف/شغّال)،
     فلما التطبيق يتقفل ويتفتح تاني الكارت بيرجع زي ما هو من غير ما الصوت
     يبدأ لوحده. */
  const LAST_KEY = "surahLast";
  let saveTimer = null;
  let savedSnap = "";
  /* vc200 — الكارت اللي رجع من التخزين مش شغّال فعلاً: المشغل نفسه فاضي.
     أول ضغطة تشغيل لازم تبدأ السورة من الموضع المحفوظ. */
  let restoredOnly = false;
  let pendingResume = 0;
  let resumeSeek = null;

  function lastPayload() {
    if (state.index < 0) return null;
    const q = queueNumbers();
    const n = q[state.index];
    if (!n) return null;
    const dur = Number(state.duration) || 0;
    let live = state.state === "playing" ? basePosition + (Date.now() - baseAt) : basePosition;
    if (dur > 0) live = Math.min(live, dur);
    return {
      n: n,
      name: state.surah || surahName(n),
      pos: Math.round(Math.max(0, live)),
      dur: Math.round(dur),
      playing: state.state === "playing",
      reciter: reciter.id
    };
  }

  function saveLast() {
    if (typeof storage === "undefined" || !storage.set) return;
    const p = lastPayload();
    if (!p) return;
    const snap = JSON.stringify(p);
    if (snap === savedSnap) return;
    savedSnap = snap;
    storage.set(LAST_KEY, p);
  }

  function queueSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => { saveTimer = null; saveLast(); }, 1500);
  }

  function forgetLast() {
    savedSnap = "";
    try { if (typeof storage !== "undefined" && storage.set) storage.set(LAST_KEY, null); } catch (e) { /* تجاهل */ }
  }

  function liveNative() {
    const st = state.state;
    return state.index >= 0 && (st === "playing" || st === "paused" || st === "buffering");
  }

  function restoreLast() {
    if (liveNative()) return;
    if (typeof storage === "undefined" || !storage.get) return;
    const saved = storage.get(LAST_KEY, null);
    if (!saved || !saved.n) return;
    const q = queueNumbers();
    const idx = q.indexOf(Number(saved.n));
    if (idx < 0) return;
    const dur = Number(saved.dur) || 0;
    let pos = Number(saved.pos) || 0;
    pos = Math.max(0, dur > 0 ? Math.min(pos, dur) : pos);
    spMine = true;
    window.__playbackOwner = "surah";
    state = {
      state: "paused",
      index: idx,
      total: q.length,
      surah: saved.name || surahName(Number(saved.n)),
      position: pos,
      duration: dur
    };
    basePosition = pos;
    baseAt = Date.now();
    restoredOnly = true;
    pendingResume = pos;
    resumeSeek = null;
    if (typeof window.iqraSectionSet === "function") {
      window.iqraSectionSet("quran", { title: state.surah, sub: reciter.name });
    }
    render();
    ensureTicker();
    if (typeof window.iqraShowPausedCard === "function") window.iqraShowPausedCard("quran");
  }
  window.IqraRestoreLast = restoreLast;

  /* ---------------- vc179 — مؤقت النوم ----------------
     المؤقت نفسه بيتحسب في ListenService (Handler جوه الخدمة) عشان يوقف
     المشغل بجد حتى لو الشاشة مقفولة أو الصفحة اتجمّدت. اللي هنا عرض بس:
     عدّاد بالعكس على الزرار، وقايمة مدد، وإلغاء. */
  let sleepAt = 0;      // وقت الإيقاف بالمللي، و٠ يعني مفيش مؤقت
  let sleepMins = 0;    // المدة اللي اتاختارت
  const SLEEP_OPTIONS = [5, 10, 15, 30, 45, 60];
  const arSleep = (v) => String(v).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

  /* vc180 — الوقت الباقي لوحده، عشان يتحط في السطر تحت الأزرار */
  function sleepRemain() {
    if (!sleepAt) return "";
    const left = Math.max(0, Math.round((sleepAt - Date.now()) / 1000));
    const m = Math.floor(left / 60), sec = left % 60;
    return arSleep(m) + ":" + (sec < 10 ? "٠" + arSleep(sec) : arSleep(sec));
  }

  function sleepLabel() {
    if (!sleepAt) return "مؤقت النوم";
    return "مؤقت " + sleepRemain();
  }

  /* vc180 — الزرار بقى أيقونة في كارت الراديو (الكلام بيتشال بـfont-size:0)،
     فالوقت الباقي بيتكتب في سطر صغير تحت الأزرار، والزرار نفسه بياخد
     aria-label محدّث عشان قارئ الشاشة. */
  function paintSleep() {
    const on = !!sleepAt;
    const left = sleepRemain();
    const buttons = document.querySelectorAll("[data-sleep-btn]");
    Array.prototype.forEach.call(buttons, (btn) => {
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-label", on ? ("مؤقت النوم شغّال، باقي " + left) : "مؤقت النوم");
      btn.title = on ? ("مؤقت النوم — باقي " + left) : "مؤقت النوم";
      const txt = btn.querySelector(".sp-btn-text");
      if (txt) txt.textContent = on ? left : "مؤقت النوم";
    });
    const lines = document.querySelectorAll("[data-sleep-left]");
    Array.prototype.forEach.call(lines, (el) => {
      el.hidden = !on;
      el.textContent = on ? ("الصوت هيقف بعد " + left) : "";
    });
    const list = $("sleepList");
    if (!list) return;
    Array.prototype.forEach.call(list.children, (row) => {
      const sel = on && Number(row.dataset.min) === sleepMins;
      row.classList.toggle("is-on", sel);
      row.setAttribute("aria-checked", sel ? "true" : "false");
    });
  }

  function setSleep(mins) {
    sleepMins = mins > 0 ? mins : 0;
    sleepAt = sleepMins ? Date.now() + sleepMins * 60000 : 0;
    try {
      if (bridge && typeof bridge.surahSleep === "function") bridge.surahSleep(sleepMins);
    } catch (err) { /* تجاهل */ }
    paintSleep();
    closeSleepSheet();
    if (sleepMins) showNote("الصوت هيقف بعد " + arSleep(sleepMins) + " دقيقة");
    else showNote("المؤقت اتلغى");
  }

  function tickSleep() {
    if (!sleepAt) return;
    if (Date.now() >= sleepAt) { sleepAt = 0; sleepMins = 0; }
    paintSleep();
  }

  function openSleepSheet() {
    const m = $("sleepModal");
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    paintSleep();
  }
  function closeSleepSheet() {
    const m = $("sleepModal");
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }

  /* ---------------- 1.67 — تحميل السور أوفلاين ---------------- */
  const DL = {};                 // "reciterId:surah" -> {state:'idle'|'dl'|'done', pct}
  const dlKey = (n) => reciter.id + ":" + n;
  /* 2.23 — قارئ جزئي عنده روابط جاهزة لكل سورة (مش بترقيم mp3quran) */
  const remoteFor = (n) => (reciter.files && reciter.files[n])
    ? reciter.files[n]
    : reciter.server + fileNo(reciter, n) + ".mp3";

  // 1.74 — شكل زر التحميل: أيقونة نزّل حقيقية في دايرة ذهبية، ونسبة مئوية
  // أثناء التحميل، وعلامة صح مليانة لما تخلص.
  const DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v10.5"/><path d="M7.6 10.2 12 14.6l4.4-4.4"/><path d="M5.5 19h13"/></svg>';
  const DL_TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.4l4.6 4.6L19 7.4"/></svg>';
  const DL_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.6 7l.8 11.2a1.8 1.8 0 0 0 1.8 1.7h5.6a1.8 1.8 0 0 0 1.8-1.7L18.4 7"/><path d="M10.4 10.6v6"/><path d="M13.6 10.6v6"/></svg>';

  // 1.74 — مفيش مسح بدوسة واحدة: أول دوسة على ✓ بتحوّل الزرار لسلة،
  // والدوسة التانية هي اللي بتمسح. أي دوسة في مكان تاني بتلغي.
  let pendingDel = null;
  function cancelPendingDel() {
    if (pendingDel) {
      const node = pendingDel.node;
      const key = pendingDel.key;
      pendingDel = null;
      paintDlKey(key, node);
    }
  }

  // 1.75 — نفس زر التحميل بقى بيشتغل في أي ليستة (سور / عمران / رفعت):
  // المفتاح نصّي، والزرار نفسه شايل مفتاحه في data-dlkey.
  function paintDlKey(key, node) {
    if (!node) return;
    node.dataset.dlkey = key;
    const st = DL[key] || { state: "idle" };
    node.dataset.state = st.state;
    if (st.state === "done") {
      node.innerHTML = DL_TICK;
    } else if (st.state === "dl") {
      const pct = Math.max(0, Math.min(99, Number(st.pct) || 0));
      node.innerHTML = '<span class="dl-pct">' + (typeof digits === "function" ? digits(pct) : String(pct)) + '</span>';
      node.style.setProperty("--pct", String(pct));
    } else {
      node.innerHTML = DL_ICON;
      node.style.removeProperty("--pct");
    }
    node.setAttribute("aria-label", st.state === "done" ? "محذوفة؟ اضغط للمسح" : "تحميل السورة");
  }
  function paintDl(n, node) { paintDlKey(dlKey(n), node); }

  function paintSize() {
    const bar = document.getElementById("dlBar");
    const out = document.getElementById("dlSize");
    if (!bar || !out) return;
    let bytes = 0;
    try { bytes = Number(window.AndroidBridge.downloadsBytes() || 0); } catch (err) { bytes = 0; }
    bar.hidden = !(bytes > 0);
    const mb = Math.round((bytes / (1024 * 1024)) * 10) / 10;
    const txt = String(mb).replace(".", "٫");
    out.textContent = (typeof digits === "function" ? digits(txt) : txt) + " ميجا";
  }

  /* vc181 — قايمة السور بتتبني مرة واحدة بمفاتيح القارئ اللي كانت مختارة
     وقت البناء. لما القارئ يتغيّر، الأزرار كانت بتفضل شايلة مفتاح القارئ
     القديم، فسورة محمّلة عند شيخ تبان ✓ عند شيخ تاني. بنعيد رسم المفاتيح
     كلها على القارئ الحالي. */
  function repaintSurahDlKeys() {
    const list = $("surahPlayerList");
    if (!list) return;
    list.querySelectorAll(".om-row").forEach((row) => {
      const n = Number(row.dataset.n);
      const node = row.querySelector(".sp-dl");
      if (node && n) paintDlKey(dlKey(n), node);
    });
  }

  function refreshDl() {
    let list = [];
    try { list = JSON.parse((window.AndroidBridge && window.AndroidBridge.downloadsJson()) || "[]"); } catch (err) { list = []; }
    Object.keys(DL).forEach((k) => { if (DL[k].state === "done") delete DL[k]; });
    list.forEach((o) => { DL[o.r + ":" + o.s] = { state: "done", pct: 100 }; });
    document.querySelectorAll("[data-dlkey]").forEach((node) => paintDlKey(node.dataset.dlkey, node));
    paintSize();
  }

  function toggleKey(key, reciterId, surah, url, node, label) {
    const bridge = window.AndroidBridge;
    if (!bridge || typeof bridge.downloadSurah !== "function") { showNote("التحميل مش متاح هنا."); return; }
    const k = key;
    const n = surah;
    const title = label || surahName(n);
    const st = DL[k] || { state: "idle" };
    if (st.state === "dl") return;
    if (st.state === "done") {
      if (!pendingDel || pendingDel.node !== node) {
        cancelPendingDel();
        pendingDel = { key: key, node: node };
        node.dataset.state = "confirm";
        node.innerHTML = DL_TRASH;
        node.setAttribute("aria-label", "اضغط تاني عشان تمسح التحميل");
        showNote("اضغط تاني عشان تمسح " + title);
        setTimeout(() => { if (pendingDel && pendingDel.node === node) cancelPendingDel(); }, 5000);
        return;
      }
      pendingDel = null;
      try { bridge.deleteDownload(reciterId, n); } catch (err) { /* تجاهل */ }
      DL[k] = { state: "idle" };
      paintDlKey(k, node);
      paintSize();
      showNote("اتشالت: " + title);
      return;
    }
    if (navigator.onLine === false) { showNote("محتاج نت عشان تحمّل."); return; }
    DL[k] = { state: "dl", pct: 0 };
    paintDlKey(k, node);
    try {
      bridge.downloadSurah(url, reciterId, n);
    } catch (err) {
      DL[k] = { state: "idle" };
      paintDlKey(k, node);
      showNote("مش قادر أبدأ التحميل.");
    }
  }
  function toggleDownload(n, node) { toggleKey(dlKey(n), reciter.id, n, remoteFor(n), node); }

  // 1.75 — باقي اللوحات (عمران / رفعت) بتستخدم نفس الزرار ونفس الحالة
  window.IqraDl = {
    paint: paintDlKey,
    toggle: toggleKey,
    cancel: cancelPendingDel,
    refresh: refreshDl,
    local: function (reciterId, surah) {
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.localAudio === "function") {
          return window.AndroidBridge.localAudio(reciterId, surah) || "";
        }
      } catch (err) { /* تجاهل */ }
      return "";
    }
  };

  window.IqraDownloads = {
    refresh: refreshDl,
    clearAll: function () {
      try { window.AndroidBridge.clearDownloads(); } catch (err) { /* تجاهل */ }
      Object.keys(DL).forEach((k) => delete DL[k]);
      refreshDl();
      showNote("اتمسح كله");
    },
    local: localFor
  };

  // 1.67 — لو السورة محمّلة على الجهاز بنفس القارئ، بنشغّلها من الملف
  function localFor(n) {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.localAudio === "function") {
        return window.AndroidBridge.localAudio(reciter.id, n) || "";
      }
    } catch (err) { /* تجاهل */ }
    return "";
  }
  /* vc176 — لو القارئ ليه مصدر بديل، الرابط بيطلع "أساسي|بديل" والمشغل
     بيجرّب البديل لما الأساسي يفشل (مصدر أساسي بيرفض يتفتح على بعض
     الشبكات، زي ما كان بيحصل مع archive.org و islamic.network). */
  const mirrorFor = (n) => (reciter.mirror ? reciter.mirror + (reciter.mirrorPad ? pad3(n) : String(n)) + ".mp3" : "");
  const urlFor = (n) => {
    const local = localFor(n);
    if (local) return local;
    /* vc183 — القارئ اللي عنده خريطة ملفات (files) لازم المشغل يستخدمها،
       مش يبني رابط من server. قبل كده كان بيبني .../002.mp3 على هوست
       islamicmix (404) فالمشغل يقول «المصدر مش بيوصل» بدل ما يشغّل. */
    const base = (reciter.files && reciter.files[n])
      ? reciter.files[n]
      : (reciter.server + fileNo(reciter, n) + ".mp3");
    const alt = mirrorFor(n);
    return alt ? base + "|" + alt : base;
  };
  const surahName = (n) => (typeof allSurahs !== "undefined" && allSurahs[n - 1]) || ("سورة " + n);

  // 1.22 — قايمة أرقام السور المتاحة للقارئ الحالي (١..١١٤ لو كلهن).
  function queueNumbers() {
    const out = [];
    for (let n = 1; n <= 114; n++) {
      if (reciter.list && reciter.list.indexOf(n) < 0) continue;
      out.push(n);
    }
    return out;
  }
  const isAvailable = (n) => !reciter.list || reciter.list.indexOf(n) >= 0;

  // السور اللي مش عند القارئ بتتقفل في اللستة (مش بتختفي، عشان يعرف إنها ناقصة).
  // 1.85 — البهتيمي استثناء: عنده ١٦ سورة بس، فبدل ما الـ٩٨ الباقيين يظهروا
  // رماديين مقفولين، بيتشالوا خالص من اللستة.
  // 1.87 — رجعنا زي 1.85 بالحرف: الترشيح للبهتيمي بس، وباقي القراء ١١٤ صف
  // زي ما كانوا (الناقص بيظهر مقفول).
  /* vc184 — أي سورة مش عند القارئ الحالي بتتشال من القايمة خالص بدل ما
     تظهر مقفولة. الترقيم بيفضل رقم السورة الحقيقي (مش ترتيب الصف)، فالقايمة
     بتقرا صح عند القارئ الجزئي. */
  /* vc232 — أوفلاين: السور المحمّلة عند القارئ الحالي بس اللي تظهر،
     وبترجع القايمة الكاملة لوحدها أول ما النت يرجع. */
  function downloadedSet() {
    const set = new Set();
    try {
      const br = window.AndroidBridge || window.nativeBridge;
      if (br && typeof br.downloadsJson === "function") {
        JSON.parse(br.downloadsJson() || "[]").forEach((x) => {
          if (x && x.r === reciter.id) set.add(Number(x.s));
        });
      }
    } catch (err) { /* تجاهل */ }
    return set;
  }

  function applyAvailability() {
    const list = $("surahPlayerList");
    if (!list) return;
    const offline = (navigator.onLine === false);
    const have = offline ? downloadedSet() : null;
    list.querySelectorAll(".om-row").forEach((row) => {
      const n = Number(row.dataset.n);
      const off = !isAvailable(n);
      row.classList.toggle("is-off", off);
      row.setAttribute("aria-disabled", off ? "true" : "false");
      row.hidden = off || (offline && !have.has(n));
    });
  }

  window.addEventListener("offline", () => { try { applyAvailability(); } catch (err) { /* تجاهل */ } });
  window.addEventListener("online", () => { try { applyAvailability(); } catch (err) { /* تجاهل */ } });

  // قايمة السور كلها: الاتنين والماية وأربعتاشر سورة
  function buildSurahList() {
    const list = $("surahPlayerList");
    if (!list || list.dataset.built === "1") return;
    list.dataset.built = "1";
    const frag = document.createDocumentFragment();
    for (let n = 1; n <= 114; n++) {
      const row = document.createElement("button");
      row.type = "button";
      /* 2.02 — نفس صفوف جزء عمران بالحرف: رقم + (اسم + مكية/مدنية تحتيه) + تحميل */
      row.className = "om-row";
      row.dataset.n = String(n);
      const num = document.createElement("span");
      num.className = "om-n";
      num.textContent = (typeof digits === "function" ? digits(n) : String(n));
      const box = document.createElement("span");
      box.className = "om-text";
      const name = document.createElement("b");
      name.textContent = surahName(n);
      const place = document.createElement("span");
      place.textContent = (window.surahPlace ? window.surahPlace(n) : "");
      box.append(name, place);
      const dl = document.createElement("span");
      dl.className = "sp-dl";
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", "تحميل السورة");
      row.append(num, box, dl);
      /* 1.87 — نفس زرار التحميل بالظبط زي ليستة رفعت: أيقونة نزّل في
         دايرة، مش علامة ↓ نصّية. */
      paintDlKey(dlKey(n), dl);
      row.addEventListener("click", (e) => {
        const dlEl = e.target && e.target.closest ? e.target.closest(".sp-dl") : null;
        if (dlEl) {
          e.stopPropagation();
          toggleDownload(n, dlEl);
          return;
        }
        cancelPendingDel();
        const q = queueNumbers();
        const at = q.indexOf(n);
        if (at < 0) { showNote("السورة دي مش متاحة عند " + reciter.name + "."); return; }
        playSurah(at);
      });
      frag.appendChild(row);
    }
    list.appendChild(frag);
    applyAvailability();
  }

  function markActive(index) {
    const q = queueNumbers();
    const on = q[index] || -1;
    document.querySelectorAll("#surahPlayerList .om-row").forEach((row) => {
      row.classList.toggle("is-active", Number(row.dataset.n) === on);
    });
  }

  function render() {
    /* 2.40 — الكارت بتاع السكشن بس: لو مش «القرآن كامل» هو اللي شغّال
       ممنوع نكتب فيه (ده كان سبب خلط عنوان ابتهال مع قارئ القرآن). */
    if (!spMine) return;
    const bar = $("spNow");
    const title = $("spNowTitle");
    const sub = $("spNowSub");
    const playBtn = $("spPlayBtn");
    const seek = $("spSeek");
    const pos = $("spPos");
    const dur = $("spDur");
    if (!bar) return;

    const playing = state.state === "playing";
    const buffering = state.state === "buffering";
    const hasTrack = state.index >= 0 && state.surah;

    bar.hidden = !hasTrack;
    bar.dataset.state = state.state;
    bar.classList.toggle("is-playing", playing);
    if (window.iqraDecoratePlayer) window.iqraDecoratePlayer(bar);
    if (title) title.textContent = hasTrack ? state.surah : "";
    if (sub) sub.textContent = reciter.name;
    if (playBtn) {
      if (window.iqraPlayIcon) window.iqraPlayIcon(playBtn, playing);
      else playBtn.textContent = playing ? "إيقاف مؤقت" : "تشغيل";
      // 1.16 — مايتقفلش أبدًا: الزرار المقفول بيبان ميت. لو مفيش سورة
      // مختارة بيقول للمستخدم يختار، بدل ما يسكت.
      playBtn.disabled = false;
    }
    // 1.51 — الوقت المنقضي ميتعداش المدة أبدًا (كان بيطلع ٧٩:٤٦ مقابل ٦٤:٠٩)
    let live = playing ? basePosition + (Date.now() - baseAt) : basePosition;
    if (state.duration > 0) live = Math.min(live, state.duration);
    if (pos) pos.textContent = clock(live);
    if (dur) dur.textContent = clock(state.duration);
    if (seek) {
      /* 2.39 — نفس الحساب اللي بيتحدد بيه الوقتين: نسبة واحدة للشريط */
      const total = state.duration || 0;
      const ratio = total > 0 ? Math.min(1, live / total) : 0;
      seek.style.setProperty("--p", (ratio * 100).toFixed(2) + "%");
      bar.style.setProperty("--sp-p", (ratio * 100).toFixed(2));
      if (document.activeElement !== seek) {
        seek.max = String(Math.max(1, total || 1));
        seek.value = String(Math.min(live, total || 1));
      }
    }
    queueSave();
    markActive(state.index);
  }

  function applyState(json) {
    try {
      const st = typeof json === "string" ? JSON.parse(json) : json;
      if (st && (st.state === "playing" || st.state === "paused" || st.state === "stopped" || st.state === "error")) {
        clearTimeout(playWatchdog);
        if (st.state === "playing") showNote("");
      }
    } catch (e) { /* تجاهل */ }
    if (!spMine) return;
    if (!json) return;
    let next;
    try { next = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (!next) return;
    const changedTrack = next.index !== state.index;
    state = Object.assign({}, state, next);
    /* vc200 — رجّعنا الكارت من التخزين، ولما الصوت يبدأ فعلاً ننقله للموضع
       المحفوظ بدل ما يبدأ السورة من أولها. */
    let seekedTo = -1;
    if (resumeSeek && next.state === "playing" && Number(next.index) === resumeSeek.index) {
      /* بنفضّي الطلب قبل ما ننده المشغل، عشان الرد اللي بيرجع منه
         ميعملش نفس النقلة تاني. */
      seekedTo = resumeSeek.at;
      resumeSeek = null;
      if (bridge && typeof bridge.surahSeek === "function") {
        try { bridge.surahSeek(seekedTo); } catch (e) { /* تجاهل */ }
      }
    }
    if (changedTrack || next.state === "playing" || next.state === "paused" || next.state === "buffering") {
      basePosition = seekedTo >= 0 ? seekedTo : (Number(next.position) || 0);
      baseAt = Date.now();
    }
    if (next.state === "stopped" || next.finished) {
      basePosition = 0;
      /* vc179 — المشغل وقف (بالمؤقت أو بغيره): المؤقت خلص شغله. */
      sleepAt = 0;
      sleepMins = 0;
      paintSleep();
    }
    render();
  }

  function ensureTicker() {
    if (ticker) return;
    /* 1.0/vc167 — ٢٥٠ مللي بدل ثانية: الشريط يمشي بسلاسة بدل ما ينط خطوة
       كل ثانية. الحالة نفسها لسه بتيجي من المشغل كل ثانية، والوقت بينهم
       بيتحسب من الساعة. */
    ticker = setInterval(() => {
      if (state.state === "playing") render();
    }, 250);
  }

  let playWatchdog = null;

  function playSurah(index) {
    if (!bridge || typeof bridge.surahPlay !== "function") {
      showNote("المشغل بيشتغل جوه التطبيق بس.");
      return;
    }
    if (typeof window.__pauseAyahAudio === "function") window.__pauseAyahAudio();
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("surah");
    spMine = true;
    restoredOnly = false;
    pendingResume = 0;
    const q = queueNumbers();
    if (!q[index]) { showNote("السورة دي مش متاحة عند " + reciter.name + "."); return; }
    const urls = [];
    const names = [];
    q.forEach((n) => { urls.push(urlFor(n)); names.push(surahName(n)); });
    const name = surahName(q[index]);
    state = Object.assign({}, state, { index, surah: name, state: "buffering", position: 0, duration: 0 });
    basePosition = 0;
    baseAt = Date.now();
    render();
    ensureTicker();
    showNote("");
    /* 2.40 — بيانات سكشن «القرآن كامل» من مصدره هو */
    if (typeof window.iqraSectionSet === "function") {
      window.iqraSectionSet("quran", { title: name, sub: reciter.name });
    }
    try {
      bridge.surahPlay(JSON.stringify(urls), index, name, JSON.stringify(names), reciter.name);
    } catch (err) {
      showNote("مش قادر أبدأ التشغيل.");
    }
    /* 2.27 — لو المصدر مش بيوصل، المشغل بيفضل على «جاري التحميل» للأبد.
       بعد ١٢ ثانية بنقف ونقول السبب — بس لو فيه نت فعلاً (vc209). */
    clearTimeout(playWatchdog);
    const startedIndex = index;
    playWatchdog = setTimeout(function () {
      if (state.state === "playing" || state.index !== startedIndex) return;
      try { if (bridge.surahStop) bridge.surahStop(); } catch (e) { /* تجاهل */ }
      if (navigator.onLine !== false) showNote("المصدر ده مش بيوصل من الشبكة اللي انت عليها (" + reciter.name + "). جرّب قارئ تاني، أو نزّل التلاوة أوفلاين لما النت يبقى أحسن.");
    }, 12000);
  }

  function showNote(text) {
    const n = $("spNote");
    if (!n) return;
    n.textContent = text || "";
    n.hidden = !text;
  }

  /* 2.24 — أي خطأ من مشغل أندرويد بيظهر على الشاشة بدل الصمت.
     قبل كده الخطأ كان بيعدّي الآية في سكوت، فالمستخدم يشوف المشغل
     ومفيش صوت ولا سبب. */
  function surfaceError(st) {
    if (!st || !st.error) return;
    if (navigator.onLine === false) return;
    const msg = String(st.error);
    /* vc244 — ممنوع أي نص تقني إنجليزي للمستخدم: رسالة عربية واضحة بس. */
    showNote("مش قادر أشغّل التلاوة من المصدر ده. جرّب قارئ تاني من اللستة، أو نزّل السورة أوفلاين لما النت يبقى أحسن.");
  }
  window.IqraSurfaceListenError = surfaceError;

  function stopPlayer() {
    if (!bridge) return;
    try { if (typeof bridge.surahStop === "function") bridge.surahStop(); } catch (e) { /* تجاهل */ }
    state = { state: "stopped", index: -1, total: 0, surah: "", position: 0, duration: 0 };
    basePosition = 0;
    forgetLast();
    render();
  }

  // ---------- 1.28 — جزء رفعت ليه مشغّله وحالته لوحده ----------
  // قبل كده كان بيستخدم مشغل «القرآن كامل»، فأي سورة من رفعت كانت بتظهر
  // وتشتغل جوه جزء القرآن كامل. دلوقتي كل جزء بيعرض اللي هو شغّله بس.
  const REFAAT_ID = "ar.muhammadrefaat";
  let refaatMine = false;
  let refaatState = { state: "stopped", index: -1, surah: "", position: 0, duration: 0 };
  let refaatBase = 0;
  let refaatAt = 0;

  function refaatLive() {
    return refaatState.state === "playing" ? refaatBase + (Date.now() - refaatAt) : refaatBase;
  }

  function refaatRender() {
    const bar = $("rfNow");
    if (!bar) return;
    const has = refaatState.index >= 0 && !!refaatState.surah;
    bar.hidden = !has;
    bar.dataset.state = refaatState.state;
    bar.classList.toggle("is-playing", refaatState.state === "playing");
    const t = $("rfTitle");
    if (t) t.textContent = has ? refaatState.surah : "";
    const btn = $("rfPlayBtn");
    if (btn) {
      if (window.iqraPlayIcon) window.iqraPlayIcon(btn, refaatState.state === "playing");
      else btn.textContent = refaatState.state === "playing" ? "إيقاف مؤقت" : "تشغيل";
    }
    const pos = $("rfPos");
    const dur = $("rfDur");
    let rlive = refaatLive();
    if (refaatState.duration > 0) rlive = Math.min(rlive, refaatState.duration);
    if (pos) pos.textContent = clock(rlive);
    if (dur) dur.textContent = clock(refaatState.duration || 0);
    const seek = $("rfSeek");
    if (seek && document.activeElement !== seek) {
      seek.max = String(Math.max(1, refaatState.duration || 1));
      seek.value = String(Math.min(rlive, refaatState.duration || 1));
    }
    document.querySelectorAll("#refaatList .om-row").forEach((row, i) => {
      row.classList.toggle("is-active", i === refaatState.index);
    });
  }

  function refaatReset() {
    refaatMine = false;
    refaatState = { state: "stopped", index: -1, surah: "", position: 0, duration: 0 };
    refaatBase = 0;
    refaatRender();
  }

  function refaatApply(json) {
    if (!refaatMine) return;
    let next;
    try { next = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (!next) return;
    refaatState = Object.assign({}, refaatState, next);
    if (next.state === "playing" || next.state === "paused" || next.state === "buffering") {
      refaatBase = Number(next.position) || 0;
      refaatAt = Date.now();
    }
    if (next.state === "stopped" || next.finished) refaatBase = 0;
    refaatRender();
  }

  function refaatPlay(index) {
    const r = SURAH_RECITERS.find((x) => x.id === REFAAT_ID);
    if (!r) return;
    const localAt = (i) => (window.IqraDl ? window.IqraDl.local(r.id, r.list[i]) : "");

    if (!bridge || typeof bridge.surahPlay !== "function") { showNote("المشغل بيشتغل جوه التطبيق بس."); return; }
    if (typeof window.__pauseAyahAudio === "function") window.__pauseAyahAudio();
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("refaat");
    const urls = r.list.map((n) => (window.IqraDl ? window.IqraDl.local(r.id, n) : "") || (r.server + fileNo(r, n) + ".mp3"));
    const names = r.list.map((n) => surahName(n));
    const name = surahName(r.list[index]);
    refaatMine = true;
    refaatState = { state: "buffering", index, surah: name, position: 0, duration: 0 };
    refaatBase = 0;
    refaatAt = Date.now();
    refaatRender();
    showNote("");
    try { bridge.surahPlay(JSON.stringify(urls), index, name, JSON.stringify(names), r.name); }
    catch (e) { showNote("مش قادر أبدأ التشغيل."); }
  }

  /* 2.38 — هل «القرآن كامل» هو اللي بيملك الكارت دلوقتي؟ */
  window.__iqraSpMine = function () { return spMine; };

  // أي جزء يبدأ تشغيل بياخد المشغل، والباقي بيرجّع شريطه لحالته الفاضية
  window.IqraClaimPlayback = function (owner) {
    window.__playbackOwner = owner;
    if (owner !== "refaat") refaatReset();
    if (owner !== "surah") {
      spMine = false;
      state = { state: "stopped", index: -1, total: 0, surah: "", position: 0, duration: 0 };
      basePosition = 0;
      render();
    }
    if (typeof window.IqraOmranReset === "function") window.IqraOmranReset(owner === "omran");
  };

  // الواجهة بتاعة app.js بتنادي الدالة دي قبل ما تشغّل آية، عشان الاتنين ميتخانقوش
  // 1.24 — جزء «تلاوات محمد رفعت»: قايمة بالسور اللي مسجّلها هو بس،
  // دوسة على أي واحدة تشغّلها بصوته من غير ما تلمس اختيار الشيوخ.
  window.IqraBuildRefaatPanel = function (host) {
    if (!host || host.dataset.built === "1") return;
    host.dataset.built = "1";
    const refaat = SURAH_RECITERS.find((r) => r.id === "ar.muhammadrefaat");
    if (!refaat) return;
    // شريط مشغل خاص برفعت، جوه الجزء بتاعه
    const bar = document.createElement("div");
    bar.className = "sp-now";
    bar.id = "rfNow";
    bar.hidden = true;
    bar.innerHTML =
      '<div class="sp-now-text"><b id="rfTitle"></b><span>محمد رفعت</span></div>' +
      '<div class="sp-seek-row"><span id="rfPos">٠:٠٠</span>' +
      '<input type="range" id="rfSeek" min="0" max="1" value="0" step="1000" aria-label="الموضع في السورة">' +
      '<span id="rfDur">٠:٠٠</span></div>' +
      '<div class="sp-controls">' +
      '<button class="ghost-btn" id="rfPrevBtn" type="button">السابقة</button>' +
      '<button class="resume-btn" id="rfPlayBtn" type="button">تشغيل</button>' +
      '<button class="ghost-btn" id="rfNextBtn" type="button">التالية</button>' +
      '<button class="ghost-btn" id="rfStopBtn" type="button">وقف</button></div>';
    host.appendChild(bar);
    if (window.iqraDecoratePlayer) window.iqraDecoratePlayer(bar);

    const rfPlay = $("rfPlayBtn");
    if (rfPlay) rfPlay.addEventListener("click", () => {
      if (!bridge) return;
      if (refaatState.index < 0) { showNote("اختار سورة من لستة رفعت الأول."); return; }
      try { bridge.surahPlayPause(); } catch (e) { /* تجاهل */ }
    });
    const rfNext = $("rfNextBtn");
    if (rfNext) rfNext.addEventListener("click", () => {
      if (refaatState.index < 0 || refaatState.index >= refaat.list.length - 1) return;
      try { bridge.surahNext(); } catch (e) { /* تجاهل */ }
    });
    const rfPrev = $("rfPrevBtn");
    if (rfPrev) rfPrev.addEventListener("click", () => {
      if (refaatState.index <= 0) return;
      try { bridge.surahPrev(); } catch (e) { /* تجاهل */ }
    });
    const rfStop = $("rfStopBtn");
    if (rfStop) rfStop.addEventListener("click", () => {
      try { if (bridge && typeof bridge.surahStop === "function") bridge.surahStop(); } catch (e) { /* تجاهل */ }
      refaatReset();
    });
    const rfSeek = $("rfSeek");
    if (rfSeek) rfSeek.addEventListener("change", () => {
      if (!bridge || typeof bridge.surahSeek !== "function") return;
      try { bridge.surahSeek(Number(rfSeek.value)); } catch (e) { /* تجاهل */ }
      refaatBase = Number(rfSeek.value);
      refaatAt = Date.now();
    });

    const list = document.createElement("div");
    list.className = "sp-list";
    list.id = "refaatList";
    refaat.list.forEach((n) => {
      const row = document.createElement("button");
      row.type = "button";
      /* 2.02 — نفس صفوف جزء عمران بالحرف */
      row.className = "om-row";
      const num = document.createElement("span");
      num.className = "om-n";
      num.textContent = (typeof digits === "function" ? digits(n) : String(n));
      const box = document.createElement("span");
      box.className = "om-text";
      const name = document.createElement("b");
      name.textContent = surahName(n);
      const place = document.createElement("span");
      place.textContent = (window.surahPlace ? window.surahPlace(n) : "");
      box.append(name, place);
      // 1.75 — نفس زر التحميل (نزّل / نسبة / ✓ / تأكيد مسح)
      const dl = document.createElement("span");
      dl.className = "sp-dl";
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", "تحميل السورة");
      row.append(num, box, dl);
      if (window.IqraDl) window.IqraDl.paint("refaat:" + n, dl);
      row.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".sp-dl") : null;
        if (btn) {
          e.stopPropagation();
          if (window.IqraDl) {
            window.IqraDl.toggle("refaat:" + n, r.id, n, r.server + fileNo(r, n) + ".mp3", btn);
          }
          return;
        }
        if (window.IqraDl) window.IqraDl.cancel();
        // 1.28 — بيشغّل في مشغل رفعت نفسه، مش في مشغل القرآن كامل
        refaatPlay(refaat.list.indexOf(n));
      });
      list.appendChild(row);
    });
    host.appendChild(list);
    if (window.IqraDl) window.IqraDl.refresh();
  };

  window.IqraSurahStop = function () {
    if (state.state === "playing" || state.state === "buffering" || state.state === "paused") stopPlayer();
  };

  function openSheet() {
    buildSurahList();
    const m = $("surahModal");
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    // مفيش تشغيل تلقائي: بنقرا آخر حالة بس
    try {
      if (bridge && typeof bridge.getListenState === "function") applyState(bridge.getListenState());
    } catch (e) { /* تجاهل */ }
    render();
  }

  function closeSheet() {
    const m = $("surahModal");
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }

  function wire() {
    const card = $("surahCard");
    if (card) card.hidden = false;
    // القايمة بقت جوه تاب الاستماع، فبتبني نفسها على طول
    buildSurahList();
    // لو فيه سورة شغالة قبل ما الصفحة تتفتح، الشريط يبان صح من أول لحظة
    try {
      if (bridge && typeof bridge.getListenState === "function") {
        const known = bridge.getListenState();
        if (known) applyState(known);
      }
    } catch (err) { /* تجاهل */ }
    /* vc200 — مفيش صوت شغّال؟ نرجّع آخر حاجة اتسمعت في تاب الاستماع بس. */
    if (!liveNative()) {
      const activeView = document.querySelector(".view.is-active");
      if (activeView && activeView.id === "view-listen") restoreLast();
    }
    /* vc200 — بنحفظ الموضع قبل ما التطبيق يتقفل أو الشاشة تتقفل */
    document.addEventListener("visibilitychange", () => { if (document.hidden) saveLast(); });
    window.addEventListener("pagehide", saveLast);
    const openBtn = $("surahOpenBtn");
    if (openBtn) openBtn.addEventListener("click", openSheet);
    const closeBtn = $("surahCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeSheet);
    const modal = $("surahModal");
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeSheet(); });

    /* 1.43 — اختيار القارئ بقى شيت بلون الثيم بدل ليستة الراديو بتاعة النظام. */
    const pickList = $("reciterPickList");
    const pickBtn = $("spReciterBtn");
    const pickValue = $("spReciterValue");
    const pickModal = $("reciterModal");
    const pickClose = $("reciterCloseBtn");
    const ICON_TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg>';

    /* vc186 — اسم الشيخ والرواية منفصلين: «محمود خليل الحصري» + «مجوّد». */
    function reciterParts(r) {
      const m = /^(.*?)\s+—\s+(.+)$/.exec(String(r.name || ""));
      return m ? { name: m[1], variant: m[2] } : { name: String(r.name || ""), variant: "" };
    }
    function reciterCount(r) {
      if (r.partial) return r.partial;
      const n = r.list ? r.list.length : 114;
      return (typeof digits === "function" ? digits(n) : String(n)) + " سورة";
    }
    function reciterMeta(r) {
      const parts = reciterParts(r);
      return parts.variant ? parts.variant + " · " + reciterCount(r) : reciterCount(r);
    }
    function paintReciterMeta() {
      const meta = $("spReciterMeta");
      if (!meta) return;
      const txt = reciterMeta(reciter);
      meta.textContent = txt;
      meta.hidden = !txt;
    }

    function refreshPickRows() {
      const parts = reciterParts(reciter);
      if (pickValue) pickValue.textContent = parts.name;
      paintReciterMeta();
      if (!pickList) return;
      Array.prototype.forEach.call(pickList.children, (row) => {
        const on = row.dataset.id === reciter.id;
        row.classList.toggle("is-on", on);
        row.setAttribute("aria-checked", on ? "true" : "false");
        row.setAttribute("tabindex", on ? "0" : "-1");
      });
    }

    function chooseReciter(id) {
      const found = SURAH_RECITERS.find((r) => r.id === id);
      if (!found) return;
      reciter = found;
      // 1.22 — بنحفظه في مفتاح الاستماع بس. قارئ الآيات (زرار رقم الآية)
      // بيتغير من «المزيد» بس، ومحدش هنا بيلمسه.
      try { if (typeof storage !== "undefined") storage.set(SURAH_RECITER_KEY, found.id); } catch (err) { /* تجاهل */ }
      refreshPickRows();
      /* vc201 — القايمة اللي ورا الشيت بتتحدّث وهو لسه مقفول فوقها (نفس
         الفريم)، فمفيش نص تحديث بيبان وهي بتقفل. بنحافظ على مكان السكرول
         عشان القايمة ما تنطش لما سطور تظهر/تختفي مع القارئ الجديد. */
      const listEl = $("surahPlayerList");
      const keepTop = listEl ? listEl.scrollTop : 0;
      const pageTop = window.scrollY;
      /* vc182 — اختيار القارئ من الشيت بيمشي من هنا (مش من IqraSurahSetReciter)،
         فلازم نعيد رسم مفاتيح التحميل على القارئ الجديد هنا كمان، وإلا ال✓
         بتفضل شايلة مفتاح القارئ القديم. */
      repaintSurahDlKeys();
      applyAvailability();
      if (listEl) listEl.scrollTop = keepTop;
      if (window.scrollY !== pageTop) window.scrollTo(0, pageTop);
      const playing = state.index;
      const surahLive = playing >= 0
        && (state.state === "playing" || state.state === "paused" || state.state === "buffering");
      const ayahLive = typeof window.__ayahActive === "function" && window.__ayahActive();
      // لو فيه آية شغالة، منلمسش التشغيل خالص: تبديل الشيخ ما يقطعش الآية
      const restartAt = (surahLive && !ayahLive) ? playing : -1;
      closeReciterSheet(() => {
        if (restartAt >= 0) playSurah(restartAt);
        else render();
      });
    }

    /* vc201 — الشيت بيتفتح ويتقفل بحركة انزلاق، والقفل بيستنى الحركة
       تخلص قبل ما نرجّع الحالة (عشان القايمة اللي وراه تتحدّث بهدوء). */
    let pickCloseTimer = null;
    let pickAfterClose = null;

    function openReciterSheet() {
      if (!pickModal) return;
      clearTimeout(pickCloseTimer);
      pickModal.classList.remove("is-closing");
      pickModal.classList.add("is-open");
      pickModal.setAttribute("aria-hidden", "false");
      refreshPickRows();
      const on = pickList && pickList.querySelector(".reciter-pick-row.is-on");
      if (on) on.focus({ preventScroll: true });
    }

    function closeReciterSheet(after) {
      const done = typeof after === "function" ? after : null;
      if (!pickModal) { if (done) done(); return; }
      pickAfterClose = done;
      pickModal.classList.remove("is-open");
      pickModal.classList.add("is-closing");
      pickModal.setAttribute("aria-hidden", "true");
      clearTimeout(pickCloseTimer);
      pickCloseTimer = setTimeout(() => {
        pickModal.classList.remove("is-closing");
        const fn = pickAfterClose;
        pickAfterClose = null;
        if (fn) fn();
      }, 270);
    }

    if (pickList) {
      // 1.24 — محمد رفعت ليه جزئه الخاص في شاشة الاستماع، فمش بيتكرر
      // في قايمة الشيوخ (ومفيش سطور مقفولة في أي مكان).
      let lastSheikh = null;
      SURAH_RECITERS.filter((r) => !r.local).forEach((r) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "reciter-pick-row";
        row.dataset.id = r.id;
        row.setAttribute("role", "radio");
        row.setAttribute("aria-checked", "false");
        const parts = reciterParts(r);
        if (lastSheikh !== null && r.sheikh !== lastSheikh) row.classList.add("is-group-start");
        lastSheikh = r.sheikh;
        row.innerHTML = '<span class="reciter-pick-main">'
          + '<span class="reciter-pick-name"></span>'
          + '<span class="reciter-pick-sub"></span>'
          + '</span>'
          + '<span class="reciter-pick-mark" aria-hidden="true">' + ICON_TICK + '</span>';
        row.querySelector(".reciter-pick-name").textContent = parts.name;
        row.querySelector(".reciter-pick-sub").textContent = parts.variant
          ? parts.variant + " · " + reciterCount(r)
          : reciterCount(r);
        row.addEventListener("click", () => chooseReciter(r.id));
        pickList.appendChild(row);
      });
      refreshPickRows();
    }
    // 1.43 — نفس مسار اختيار القارئ من الشيت، متاح للاختبارات والأتمتة
    window.IqraPickReciter = chooseReciter;
    /* vc179 — مؤقت النوم: الزرار جوه أزرار المشغل، والقايمة شيت زي القارئ. */
    const sleepListEl = $("sleepList");
    if (sleepListEl) {
      SLEEP_OPTIONS.forEach((mins) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "reciter-pick-row";
        row.dataset.min = String(mins);
        row.setAttribute("role", "radio");
        row.setAttribute("aria-checked", "false");
        row.innerHTML = '<span class="reciter-pick-name"></span>'
          + '<span class="reciter-pick-mark" aria-hidden="true">' + ICON_TICK + '</span>';
        row.querySelector(".reciter-pick-name").textContent = arSleep(mins) + " دقيقة";
        row.addEventListener("click", () => setSleep(mins));
        sleepListEl.appendChild(row);
      });
      const offRow = document.createElement("button");
      offRow.type = "button";
      offRow.className = "reciter-pick-row";
      offRow.dataset.min = "0";
      offRow.setAttribute("role", "radio");
      offRow.setAttribute("aria-checked", "false");
      offRow.innerHTML = '<span class="reciter-pick-name">إلغاء المؤقت</span>';
      offRow.addEventListener("click", () => setSleep(0));
      sleepListEl.appendChild(offRow);
    }
    const sleepBtns = document.querySelectorAll("[data-sleep-btn]");
    Array.prototype.forEach.call(sleepBtns, (btn) => btn.addEventListener("click", openSleepSheet));
    const sleepCloseEl = $("sleepCloseBtn");
    if (sleepCloseEl) sleepCloseEl.addEventListener("click", closeSleepSheet);
    const sleepModalEl = $("sleepModal");
    if (sleepModalEl) sleepModalEl.addEventListener("click", (e) => { if (e.target === sleepModalEl) closeSleepSheet(); });
    setInterval(tickSleep, 1000);
    paintSleep();
    /* متاح للاختبارات والأتمتة */
    window.IqraSleepTimer = { set: setSleep, left: () => sleepAt, label: sleepLabel };

    if (pickBtn) pickBtn.addEventListener("click", openReciterSheet);
    if (pickClose) pickClose.addEventListener("click", () => closeReciterSheet());
    if (pickModal) pickModal.addEventListener("click", (e) => { if (e.target === pickModal) closeReciterSheet(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pickModal && pickModal.classList.contains("is-open")) closeReciterSheet();
    });


    /* 1.0 — الأزرار بتشتغل لصاحب التشغيل الحالي (قرآن/تلاوات/ابتهالات).
       قبل كده كانت بتقيس على حالة «القرآن كامل» لوحده، فلما تكون التلاوات
       هي الشغّالة كانت بتعدّي من غير ما تعمل حاجة. */
    const liveIndex = () => {
      const s = window.__iqraLastListen;
      return s && Number(s.index) >= 0 ? Number(s.index) : -1;
    };
    /* vc200 — الكارت اللي رجع من التخزين مالوش حالة حيّة من المشغل،
       فالسورة المختارة بتتاخد من حالته هو. */
    const idxNow = () => {
      const li = liveIndex();
      return li >= 0 ? li : (restoredOnly ? state.index : -1);
    };
    const playBtn = $("spPlayBtn");
    if (playBtn) playBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (idxNow() < 0) { showNote("اختار سورة من اللستة الأول، وبعدها التشغيل."); return; }
      /* vc200 — المشغل لسه فاضي بعد الرجوع من القفل: نبدأ السورة المحفوظة
         من الموضع المحفوظ. */
      if (restoredOnly && typeof bridge.surahPlay === "function") {
        const at = Math.max(0, Math.min(pendingResume, state.duration || pendingResume));
        const idx = idxNow();
        playSurah(idx);
        if (at > 1500) resumeSeek = { index: idx, at: at };
        return;
      }
      try { bridge.surahPlayPause(); } catch (e) { /* تجاهل */ }
    });
    const nextBtn = $("spNextBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (idxNow() < 0) { showNote("اختار سورة من اللستة الأول."); return; }
      if (restoredOnly && typeof bridge.surahPlay === "function") { playSurah(idxNow() + 1); return; }
      try { bridge.surahNext(); } catch (e) { /* تجاهل */ }
    });
    const prevBtn = $("spPrevBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (idxNow() < 0) { showNote("اختار سورة من اللستة الأول."); return; }
      try { bridge.surahPrev(); } catch (e) { /* تجاهل */ }
    });
    const stopBtn = $("spStopBtn");
    if (stopBtn) stopBtn.addEventListener("click", stopPlayer);

    const seek = $("spSeek");
    if (seek) {
      seek.addEventListener("input", () => {
        const pos = $("spPos");
        if (pos) pos.textContent = clock(Number(seek.value));
      });
      seek.addEventListener("change", () => {
        if (!bridge || typeof bridge.surahSeek !== "function") return;
        try { bridge.surahSeek(Number(seek.value)); } catch (e) { /* تجاهل */ }
        basePosition = Number(seek.value);
        baseAt = Date.now();
        saveLast();
      });
    }


    window.addEventListener("online", () => showNote(""));


    // 1.16 — كل ملف بيضيف على اللي قبله بدل ما يغطيه. قبل كده كان بيستبدل
    // الهاندلر بتاع الشريط الصغير (app15) فيختفي شريط «بيتشغل دلوقتي» خالص.
    const prev = window.islamicApp || {};
    const prevOnState = prev.onListenState;
    window.islamicApp = Object.assign({}, prev, {
      onDl: function (rid, surah, pct, done) {
        const k = rid + ":" + surah;
        if (done) {
          DL[k] = { state: "done", pct: 100 };
        } else if (pct < 0) {
          DL[k] = { state: "idle" };
          showNote("التحميل ماقدرش يكمل.");
        } else {
          DL[k] = { state: "dl", pct: pct };
        }
        if (reciter && reciter.id === rid) {
          const row = document.querySelector('#surahPlayerList .om-row[data-n="' + surah + '"]');
          if (row) paintDl(surah, row.querySelector(".sp-dl"));
        }
        /* 1.0/vc168 — نفس الزرار في تلاوات وابتهالات لازم يتحدّث مع التقدّم
           كمان، مش قايمة السور بس. */
        document.querySelectorAll('[data-dlkey="' + k + '"]').forEach(function (node) {
          paintDlKey(k, node);
        });
        paintSize();
      },
      onListenState: function (json) {
        if (typeof prevOnState === "function") { try { prevOnState(json); } catch (e) { /* تجاهل */ } }
        refaatApply(json);
        applyState(json);
        try {
          const st = typeof json === "string" ? JSON.parse(json) : json;
          if (st && st.error) surfaceError(st);
        } catch (e) { /* تجاهل */ }
      }
    });
    render();
    refreshDl();
    const bar = document.getElementById("dlBar");
    if (bar) {
      bar.addEventListener("click", function () {
        if (window.IqraDownloads) window.IqraDownloads.clearAll();
      });
    }
  }

  // بيتغيّر من شاشة الاستماع: نفس الاختيار من غير ما يقطع التلاوة
  window.IqraSurahSetReciter = function (id) {
    const found = SURAH_RECITERS.find((r) => r.id === id);
    if (!found || found === reciter) return;
    reciter = found;
    repaintSurahDlKeys();
    if (typeof refreshPickRows === "function") refreshPickRows();
    // 1.76 — السور اللي مش عند القارئ الجديد تتقفل، وأزرار التحميل تتحدّث
    if (typeof applyAvailability === "function") applyAvailability();
    if (typeof window.IqraDl !== "undefined" && window.IqraDl) window.IqraDl.refresh();
    render();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(wire, 0));
  else setTimeout(wire, 0);
})();
