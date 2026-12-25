/* تلاوات محمد عمران — مختارات من تسجيلاته، مش مصحف كامل.
   كل رابط اتجاب من صفحة التسجيل على islamicmix.com واتأكد إنه بيرجع صوت
   (HTTP 206 + audio/mpeg) قبل ما يتكتب هنا. العدد: 34 تسجيل في 34 سورة. */
const OMRAN_ITEMS = [
  { surah: 1, label: "الفاتحة و البقرة المصحف", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/1/ffab0645-3c59-4e43-9cd6-08f1ae62ed83.mp3" },
  { surah: 2, label: "الآيات 106–130", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/2/8ffcacb8-2ed5-464e-856e-4cfdc9554ba0.mp3" },
  { surah: 3, label: "الآيات 145–160", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/3/97114e20-322e-4561-b588-b35a12a0c94d.mp3" },
  { surah: 5, label: "الآيات 101–120", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/5/12504932-c00a-41e4-ae89-acc62c3b1bdd.mp3" },
  { surah: 6, label: "الآيات 125–129", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/6/3d9805fc-f1d6-4915-83c2-812111e5fe87.mp3" },
  { surah: 7, label: "الآيات 171–173", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/7/5d0d187b-dc29-4d06-a60b-4ef1c1913be4.mp3" },
  { surah: 10, label: "الآيات 62–93", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/10/b9bec0e6-ab01-4a67-93c5-5f64c6badb99.mp3" },
  { surah: 12, label: "الآيات 1–29", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/12/9663eda4-ea1a-4302-82cf-31d2da4fcfe7.mp3" },
  { surah: 14, label: "بتاريخ", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/14/320c8d65-3332-4145-9d86-973fe409f924.mp3" },
  { surah: 15, label: "الآيات 1–48", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/15/e2f784f1-e98b-4fd8-bc3a-536d2641c994.mp3" },
  { surah: 16, label: "منزل الشيخ محمد يسري", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/16/942f2e65-f26f-44e3-bba5-9c2764be5fe5.mp3" },
  { surah: 17, label: "نسخة أخرى", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/17/0fe8637a-7c6c-49c5-9b78-4bdb30a9e653.mp3" },
  { surah: 20, label: "الآيات 1–15", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/20/ee09ad87-3ce5-4a3f-9f48-e5996ff11784.mp3" },
  { surah: 21, label: "الآيات 83–105", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/21/aaed6833-8c13-4aeb-9aef-518bb96cc417.mp3" },
  { surah: 24, label: "الآيات 1–31", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/24/6b9d5fcb-e01b-45e6-8c34-7a8d9e2cdd7a.mp3" },
  { surah: 25, label: "الآيات 45–52", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/25/eea79395-ad06-4e3e-87a2-d81c796d0afb.mp3" },
  { surah: 27, label: "الآيات 15–44", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/27/635858bd-9adc-42b3-b138-d2f07e7598e2.mp3" },
  { surah: 29, label: "الآيات 1–9", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/29/3fd0fcd9-4857-4552-ba51-35dcf294898c.mp3" },
  { surah: 31, label: "الآيات 12–26", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/31/f2f2fed6-2b22-4c65-b27e-b68060f8bf22.mp3" },
  { surah: 33, label: "الآيات 1–27", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/33/792a8619-5706-44a4-adb8-c2a9c1a6bb98.mp3" },
  { surah: 35, label: "الآيات 1–10", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/35/b1f5f07f-ea45-4928-aa21-32a483655757.mp3" },
  { surah: 36, label: "الآيات 33–58", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/36/ff8c1c58-5b27-483e-9ae0-95f83c5f991b.mp3" },
  { surah: 40, label: "الآيات 1–9", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/40/eca9f898-13d9-4077-8b27-c8d0811f304f.mp3" },
  { surah: 41, label: "الآيات 1–35", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/41/ec2aa72a-0dd8-44b0-b49a-b94c10046e53.mp3" },
  { surah: 47, label: "تسجيل عام 1983", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/47/155f1c87-4b06-4854-8612-d8cc9f749c0a.mp3" },
  { surah: 49, label: "جلسة خاصة بمنزل حسين فرج", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/49/05c2ebd9-0bbc-4dc9-ad70-69a62836e4cb.mp3" },
  { surah: 54, label: "القمر والرحمن نسخة أصلية", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/54/23fd205a-cd5b-4766-89d0-8784d49fe95c.mp3" },
  { surah: 55, label: "الرحمن والواقعة النسخة الأصلية", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/55/caa42bea-1734-424a-a74f-3d06853fb24f.mp3" },
  { surah: 56, label: "الآيات 1–40", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/56/6df4f8a3-cfbf-4f43-8c8c-c3f4927161b9.mp3" },
  { surah: 66, label: "الآيات 1–12", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/66/1ae3ad7b-38a5-4bb9-8430-7081e0f7f79f.mp3" },
  { surah: 75, label: "الآيات 1–31", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/75/54b56033-b40d-4492-bc03-a62858efbb36.mp3" },
  { surah: 78, label: "المشهورة مبتورة النهاية", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/78/fda47b4e-058f-4f2b-9ce7-5e2e72566ca3.mp3" },
  { surah: 93, label: "الضحي", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/93/6121133f-9be9-479b-97e5-e737374e9a47.mp3" },
  { surah: 96, label: "تسجيل رقم 1", url: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/96/05fc71f8-f2ae-460d-898e-e1b0441cd556.mp3" },
];
/* ============================================================
   اقرأ 1.5 — تلاوات محمد عمران (مختارات)
   مش مصحف كامل: دي تسجيلات مختارة من اللي موجود له فعلاً.
   التشغيل بنفس خدمة أندرويد بتاعة مشغل السور، فمفيش مشغلين بيتخانقوا:
   بدء أي واحد بياخد الطابور لوحده.
   ============================================================ */
(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const $ = (id) => document.getElementById(id);

  const digits = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  const clock = (ms) => {
    const s = Math.max(0, Math.round((ms || 0) / 1000));
    return digits(Math.floor(s / 60)) + ":" + digits(String(s % 60).padStart(2, "0"));
  };
  const surahName = (n) => (typeof allSurahs !== "undefined" && allSurahs[n - 1]) || ("سورة " + n);

  let state = { state: "idle", index: -1, total: 0, surah: "", position: 0, duration: 0 };
  // التشغيل ده بتاعنا ولا بتاع مشغل السور؟ عشان شريطنا ميعرضش سورة مشغّلة من بره.
  let mine = false;
  let basePosition = 0;
  let baseAt = 0;
  let ticker = null;

  function showNote(text) {
    const n = $("omNote");
    if (!n) return;
    n.textContent = text || "";
    n.hidden = !text;
  }

  function buildList() {
    const list = $("omList");
    if (!list || list.dataset.built === "1") return;
    if (typeof OMRAN_ITEMS === "undefined") return;
    list.dataset.built = "1";
    const frag = document.createDocumentFragment();
    OMRAN_ITEMS.forEach((item, i) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "om-row";
      row.dataset.i = String(i);
      // 1.25 — اسم السورة بس، من غير رقم السطر ولا سطر نطاق الآيات
      const num = document.createElement("span");
      num.className = "om-n";
      num.textContent = (typeof digits === "function" ? digits(item.surah) : String(item.surah));
      const box = document.createElement("span");
      box.className = "om-text";
      const name = document.createElement("b");
      name.textContent = surahName(item.surah);
      const place = document.createElement("span");
      place.className = "om-p";
      place.textContent = (window.surahPlace ? window.surahPlace(item.surah) : "");
      box.append(name, place);
      // 1.75 — نفس زر التحميل بتاع ليستة السور: نزّل / نسبة / ✓ / تأكيد مسح
      const dl = document.createElement("span");
      dl.className = "sp-dl";
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", "تحميل التلاوة");
      row.append(num, box, dl);
      if (window.IqraDl) window.IqraDl.paint("omran:" + item.surah, dl);
      row.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".sp-dl") : null;
        if (btn) {
          e.stopPropagation();
          if (window.IqraDl) {
            window.IqraDl.toggle("omran:" + item.surah, "omran", item.surah, item.url, btn,
              surahName(item.surah) + (item.label ? " — " + item.label : ""));
          }
          return;
        }
        if (window.IqraDl) window.IqraDl.cancel();
        play(i);
      });
      frag.appendChild(row);
    });
    list.appendChild(frag);
    if (window.IqraDl) window.IqraDl.refresh();
  }

  function render() {
    const playing = state.state === "playing";
    const has = state.index >= 0 && state.surah;
    const bar = $("omNow");
    if (!bar) return;
    bar.hidden = !has;
    bar.dataset.state = state.state;
    bar.classList.toggle("is-playing", playing);
    if (window.iqraDecoratePlayer) window.iqraDecoratePlayer(bar);
    const title = $("omNowTitle");
    const sub = $("omNowSub");
    const playBtn = $("omPlayBtn");
    if (title) title.textContent = has ? state.surah : "";
    if (sub) sub.textContent = "محمد عمران";
    if (playBtn) {
      if (window.iqraPlayIcon) window.iqraPlayIcon(playBtn, playing);
      else playBtn.textContent = playing ? "إيقاف مؤقت" : "تشغيل";
      // 1.16 — مايتقفلش أبدًا، ولو مفيش تلاوة مختارة بيقول للمستخدم
      playBtn.disabled = false;
    }
    let live = playing ? basePosition + (Date.now() - baseAt) : basePosition;
    if (state.duration > 0) live = Math.min(live, state.duration);
    const pos = $("omPos");
    const dur = $("omDur");
    const seek = $("omSeek");
    if (pos) pos.textContent = clock(live);
    if (dur) dur.textContent = clock(state.duration);
    if (seek && document.activeElement !== seek) {
      seek.max = String(Math.max(1, state.duration || 1));
      seek.value = String(Math.min(live, state.duration || 1));
    }
    document.querySelectorAll(".om-row").forEach((row) => {
      row.classList.toggle("is-active", Number(row.dataset.i) === state.index);
    });
  }

  function applyState(json) {
    if (!json || !mine) return;
    let next;
    try { next = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (!next) return;
    const changed = next.index !== state.index;
    state = Object.assign({}, state, next);
    if (changed || next.state === "playing" || next.state === "paused" || next.state === "buffering") {
      basePosition = Number(next.position) || 0;
      baseAt = Date.now();
    }
    render();
  }

  function play(index) {
    const offlineOk = (i) => window.IqraDl && window.IqraDl.local("omran", OMRAN_ITEMS[i].surah);
    if (navigator.onLine === false && !offlineOk(index)) {
      showNote("مفيش نت. التلاوة محتاجة اتصال.");
      return;
    }
    if (!bridge || typeof bridge.surahPlay !== "function") {
      showNote("التشغيل بيشتغل جوه التطبيق بس.");
      return;
    }
    if (typeof window.__pauseAyahAudio === "function") window.__pauseAyahAudio();
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("omran");
    // 1.75 — لو التلاوة محمّلة بنشغّلها من الملف، وإلا من النت
    const urls = OMRAN_ITEMS.map((x) => (window.IqraDl && window.IqraDl.local("omran", x.surah)) || x.url);
    const names = OMRAN_ITEMS.map((x) => surahName(x.surah) + (x.label ? " — " + x.label : ""));
    const item = OMRAN_ITEMS[index];
    const name = surahName(item.surah) + (item.label ? " — " + item.label : "");
    state = Object.assign({}, state, { index, surah: name, state: "buffering", position: 0, duration: 0 });
    basePosition = 0;
    baseAt = Date.now();
    render();
    if (!ticker) ticker = setInterval(() => { if (state.state === "playing") render(); }, 1000);
    showNote("");
    mine = true;
    try { bridge.surahPlay(JSON.stringify(urls), index, name, JSON.stringify(names)); } catch (err) { showNote("مش قادر أبدأ التشغيل."); }
  }

  function stop() {
    mine = false;
    if (bridge && typeof bridge.surahStop === "function") {
      try { bridge.surahStop(); } catch (e) { /* تجاهل */ }
    }
    state = { state: "stopped", index: -1, total: 0, surah: "", position: 0, duration: 0 };
    basePosition = 0;
    render();
  }

  // 1.28 — لما جزء تاني يبدأ، شريط عمران بيرجع فاضي ومش بيعرضش حاجة مش بتاعته
  window.IqraOmranReset = function (isMine) {
    if (isMine) return;
    mine = false;
    state = { state: "stopped", index: -1, total: 0, surah: "", position: 0, duration: 0 };
    basePosition = 0;
    render();
  };

  // أي تشغيل تاني (سورة كاملة أو آية) بيوقّف ده
  const previousStop = window.IqraSurahStop;
  window.IqraSurahStop = function () {
    if (typeof previousStop === "function") { try { previousStop(); } catch (e) { /* تجاهل */ } }
    mine = false;
    if (state.state !== "idle" && state.state !== "stopped") stop();
  };

  function openSheet() {
    buildList();
    const m = $("omranModal");
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    try { if (bridge && typeof bridge.getListenState === "function") applyState(bridge.getListenState()); } catch (e) { /* تجاهل */ }
    render();
  }

  function closeSheet() {
    const m = $("omranModal");
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }

  function omranVisible() {
    const panel = $("omranPanel");
    return !!panel && !panel.hidden;
  }

  function wire() {
    const card = $("omranCard");
    if (card) card.hidden = false;
    buildList();
    // تاب الاستماع بينادي الدالة دي لما يتبدّل المشغل
    window.__iqraOmranShown = function () {
      if (!omranVisible()) return;
      try {
        if (mine && bridge && typeof bridge.getListenState === "function") applyState(bridge.getListenState());
      } catch (e) { /* تجاهل */ }
      render();
    };
    const openBtn = $("omranOpenBtn");
    if (openBtn) openBtn.addEventListener("click", openSheet);
    const closeBtn = $("omranCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeSheet);
    const modal = $("omranModal");
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeSheet(); });

    const playBtn = $("omPlayBtn");
    if (playBtn) playBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (state.index < 0) { showNote("اختار تلاوة من اللستة الأول، وبعدها التشغيل."); return; }
      try { bridge.surahPlayPause(); } catch (e) { /* تجاهل */ }
    });
    const nextBtn = $("omNextBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (state.index < 0) { showNote("اختار تلاوة من اللستة الأول."); return; }
      try { bridge.surahNext(); } catch (e) { /* تجاهل */ }
    });
    const prevBtn = $("omPrevBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      if (!bridge) return;
      if (state.index < 0) { showNote("اختار تلاوة من اللستة الأول."); return; }
      try { bridge.surahPrev(); } catch (e) { /* تجاهل */ }
    });
    const stopBtn = $("omStopBtn");
    if (stopBtn) stopBtn.addEventListener("click", stop);
    const seek = $("omSeek");
    if (seek) {
      seek.addEventListener("input", () => {
        const pos = $("omPos");
        if (pos) pos.textContent = clock(Number(seek.value));
      });
      seek.addEventListener("change", () => {
        if (!bridge || typeof bridge.surahSeek !== "function") return;
        try { bridge.surahSeek(Number(seek.value)); } catch (e) { /* تجاهل */ }
        basePosition = Number(seek.value);
        baseAt = Date.now();
      });
    }

    if (navigator.onLine === false) showNote("مفيش نت. التلاوة محتاجة اتصال.");
    window.addEventListener("online", () => showNote(""));
    window.addEventListener("offline", () => showNote("مفيش نت. التلاوة محتاجة اتصال."));

    const prevApp = window.islamicApp || {};
    const prevOnState = prevApp.onListenState;
    window.islamicApp = Object.assign({}, prevApp, {
      onListenState: function (json) {
        if (typeof prevOnState === "function") { try { prevOnState(json); } catch (e) { /* تجاهل */ } }
        if (omranVisible()) applyState(json);
      }
    });
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(wire, 0));
  else setTimeout(wire, 0);
})();
