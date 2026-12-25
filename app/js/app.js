/* ============================================================
   اقرأ — js/app.js
   كل المنطق هنا، بدون أي مكتبات خارجية.
   ============================================================ */
"use strict";

// ---------- Storage ----------
const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* التخزين غير متاح (وضع خاص أو مساحة ممتلئة): نكمل بدون حفظ */
    }
  }
};

// ---------- Elements ----------
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const surahList = document.getElementById("surahList");
const surahSearch = document.getElementById("surahSearch");
const home = document.getElementById("home");
const reader = document.getElementById("reader");
const title = document.getElementById("title");
const scrollInfo = document.getElementById("scrollInfo");
const juzBar = document.getElementById("juz-bar");
const hizbBar = document.getElementById("hizb-bar");
const tasbeehContainer = document.getElementById("tasbeeh-container");
const bmCircle = document.getElementById("bookmarkCircle");
const bmSurah = document.getElementById("bmSurah");
const bmAyah = document.getElementById("bmAyah");
const onboardModal = document.getElementById("onboardModal");
const closeOnboard = document.getElementById("closeOnboard");
const menuOnboardBtn = document.getElementById("menuOnboardBtn");
const menuReciterBtn = document.getElementById("menuReciterBtn");
const toastEl = document.getElementById("toast");
const readHint = document.getElementById("readHint"); // 1.47 — التلميح اتشال
const readClock = document.getElementById("readClock");
const readClockText = document.getElementById("readClockText");
const stopCard = document.getElementById("stopCard");
const stopText = document.getElementById("stopText");
const stopGoBtn = document.getElementById("stopGoBtn");
const stopClearBtn = document.getElementById("stopClearBtn");
const themeLabel = document.getElementById("themeLabel");
const aboutBtn = document.getElementById("aboutBtn");
const menuAboutBtn = document.getElementById("menuAboutBtn");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");
const aboutVersion = document.getElementById("aboutVersion");
const aboutVersionInline = document.getElementById("aboutVersionInline");
const reciterList = document.getElementById("reciterList");
const menuBtn = document.getElementById("menuBtn");
const themeBtn = document.getElementById("themeBtn");
const homeBtn = document.getElementById("homeBtn");
const fontUpBtn = document.getElementById("fontUpBtn");
const fontDownBtn = document.getElementById("fontDownBtn");
const titleText = document.getElementById("titleText");
/* 2.15 — عنوان الرأس: اسم التطبيق بس هو اللي بيتكتب بخط شاشة الإقلاع
   (amiri-splash) عشان «اقرأ» المشكّلة تطلع بنفس شكل الافتتاحية. */
const TITLE_APP = "اقرأ";
function iqraSetTitle(t) {
  if (!titleText) return;
  var txt = String(t);
  /* 2.16 — على الشاشات الضيقة «المصحف · صفحة ١» مش بتفصل بين الأزرار،
     فبنكتب «صفحة ١» بس (رقم الصفحة موجود تحت في الشريط برضه). */
  if (window.innerWidth <= 380 && txt.indexOf("المصحف · ") === 0) {
    txt = txt.slice("المصحف · ".length);
  }
  titleText.textContent = txt;
  titleText.classList.toggle("wordmark", txt === TITLE_APP);
  var h = titleText.parentElement;
  if (h) {
    h.classList.toggle("title-long", txt.length > 8);
    /* vc184 — علامة المصحف الصغيرة في الرأس بتظهر جنب اسم التطبيق بس.
       في وضع القراءة (اسم سورة أو «صفحة ١») بتتشال، لأنها كانت بتتقري
       كأنها جزء من اسم السورة. */
    h.classList.toggle("title-no-mark", txt !== TITLE_APP);
  }
}
window.iqraSetTitle = iqraSetTitle;
const mushaf = document.getElementById("mushaf");
const mushafPaper = document.getElementById("mushafPaper");
const pageInput = document.getElementById("pageInput");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const modeBtn = document.getElementById("modeBtn");
const modeLabel = document.getElementById("modeLabel");
const resumeCard = document.getElementById("resumeCard");
const resumeText = document.getElementById("resumeText");
const resumeBtn = document.getElementById("resumeBtn");

// ---------- Surahs ----------
const allSurahs=[ "الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة",
"يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
"الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم",
"لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى",
"الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم",
"القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون",
"التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر",
"القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الإنفطار","المطففين","الإنشقاق",
"البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين",
"العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل",
"قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];

// ---------- Constants & state ----------
const THEMES = ["default", "light", "green", "zaman", "navy"];
const MIN_FONT = 12;
const MAX_FONT = 40;
const DEFAULT_FONT = 22;

let ayahFontSize = clampFont(storage.get("ayahFontSize", DEFAULT_FONT));
let currentAudio = null;
let lastActiveAyah = null;
let lastView = { type: "home" };
let saveScrollTimer = null;

// ---------- Font size ----------
function clampFont(size) {
  const n = Number(size);
  if (!Number.isFinite(n)) return DEFAULT_FONT;
  return Math.min(MAX_FONT, Math.max(MIN_FONT, Math.round(n)));
}

function applyFontSize() {
  document.documentElement.style.setProperty("--ayah-font", ayahFontSize + "px");
}

function changeFontSize(delta) {
  ayahFontSize = clampFont(ayahFontSize + delta);
  applyFontSize();
  storage.set("ayahFontSize", ayahFontSize);
  // المصحف بيحسب مقاسه بنفسه، فلازم يتعاد حسابه بعد أي تكبير أو تصغير
  if (typeof layoutMushaf === "function") layoutMushaf();
  // 1.14 — الزرار كان بيغيّر الحجم من غير أي إشارة على الرئيسية، فمبانهوش شغال
  toast("حجم النص: " + arabicDigits(ayahFontSize));
}

// ---------- Theme ----------
const THEME_ICONS = {
  default: '<path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/>',
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.2M12 19.2v2.2M4.5 4.5l1.6 1.6M17.9 17.9l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.5 19.5l1.6-1.6M17.9 6.1l1.6-1.6"/>',
  green: '<path d="M12 20c0-5.6 3.3-9.2 7.6-10.2C18.6 15.4 15.4 19 12 20z"/><path d="M12 20c0-5.6-3.3-9.2-7.6-10.2C5.4 15.4 8.6 19 12 20z"/><path d="M12 20v-4"/>',
  // زمان: مفتاح توليف راديو قديم
  zaman: '<rect x="3" y="6" width="18" height="12" rx="2.4"/><path d="M6.6 10.4v3.2M17.4 10.4v3.2"/><path d="M10.6 12h2.8"/>',
  // كحلي: هلال ونجمة
  navy: '<path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/><path d="M17.4 4.1l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>'
};
const THEME_NAMES = { default: "داكن", light: "فاتح", green: "أخضر", zaman: "زمان", navy: "كحلي" };

function applyTheme(theme) {
  document.body.classList.remove("light", "green", "zaman", "navy");
  if (theme === "light") document.body.classList.add("light");
  else if (theme === "green") document.body.classList.add("green");
  else if (theme === "zaman") document.body.classList.add("zaman");
  else if (theme === "navy") document.body.classList.add("navy");
  const key = theme === "light" || theme === "green" || theme === "zaman" || theme === "navy" ? theme : "default";
  if (themeBtn) {
    themeBtn.querySelector("svg").innerHTML = THEME_ICONS[key];
    themeBtn.setAttribute("aria-label", "الثيم: " + THEME_NAMES[key] + " — اضغط للتغيير");
    themeBtn.setAttribute("title", "الثيم: " + THEME_NAMES[key]);
  }
  if (themeLabel) themeLabel.textContent = THEME_NAMES[key];
  // 1.15 — نبلّغ التطبيق بالثيم عشان شاشة الإقلاع الجاية تطلع بنفس لونه
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.setTheme === "function") {
      window.AndroidBridge.setTheme(key);
    }
  } catch (err) { /* مش حرج */ }
}

// تعديل الثيم ليعمل على الثلاث أوضاع
function toggleTheme() {
  const current = storage.get("theme", "default");
  const index = THEMES.indexOf(current);
  const next = THEMES[(index + 1) % THEMES.length];
  applyTheme(next);
  storage.set("theme", next);
}

// ---------- Menu ----------
function toggleMenu(force) {
  const open = typeof force === "boolean" ? force : !sidebar.classList.contains("open");
  sidebar.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  if (!open) menuBtn.focus({ preventScroll: true });
}

// ---------- Last view (position memory) ----------
// ---------- التنقّل ----------
// الشاشات بقت أقسام تحت شريط سفلي (شوف app15.js). أي دالة بتنقّل لازم
// تقول للشريط يفتح القسم الصح، وإلا المحتوى بيتحمّل في قسم مش ظاهر.
function navTab(id) {
  /* vc244 — شبكة أمان للاسكرول: أي قفل سايب من شيت أو مودال بيتفك
     أول ما تتنقل بين التابات، فالصفحة مستحيل تفضل ميتة. */
  unlockScroll();
  if (window.IqraNav && typeof window.IqraNav.show === "function") window.IqraNav.show(id);
}

/* vc244 — فك كل أقفال الاسكرول المعروفة */
function unlockScroll() {
  try {
    document.body.style.overflow = "";
    document.body.style.position = "";
    /* vc246 — لو شاشة الترحيب مفتوحة منسيبش قفلها يتشال */
    if (!document.getElementById("onb")) document.body.classList.remove("is-locked");
    document.body.classList.remove("hd-lock", "deck-full");
    document.documentElement.style.overflow = "";
    var sheets = document.querySelectorAll(".hd-detail.is-open");
    for (var i = 0; i < sheets.length; i++) sheets[i].classList.remove("is-open");
  } catch (e) { /* تجاهل */ }
}
window.IqraUnlockScroll = unlockScroll;

/* وكمان لما التطبيق يرجع للمقدمة: أي قفل قديم بيتشال */
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) unlockScroll();
});
window.addEventListener("pageshow", unlockScroll);

function setView(view) {
  lastView = view;
  storage.set("lastView", view);
}

// الصفحة كلها هي التي تُمرَّر، لذا نحفظ موضع النافذة
function scheduleSaveScroll() {
  if (saveScrollTimer) clearTimeout(saveScrollTimer);
  saveScrollTimer = setTimeout(() => {
    if (lastView.type === "surah") {
      lastView.scroll = Math.round(window.scrollY);
      storage.set("lastView", lastView);
    }
    trackPosition();
  }, 250);
}

// ---------- Sidebar ----------
function normArabic(s) {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/\s+/g, " ")
    .trim();
}
function renderSurahList(filter = "") {
  surahList.innerHTML = "";
  let shown = 0;
  const q = normArabic(filter);
  allSurahs.forEach((name, id) => {
    if (q && !normArabic(name).includes(q)) return;
    shown++;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "surah-item";
    // 1.26 — رقم السورة + الاسم + مكية/مدنية
    const nEl = document.createElement("span");
    nEl.className = "si-n";
    nEl.textContent = (typeof digits === "function" ? digits(id + 1) : String(id + 1));
    const nameEl = document.createElement("span");
    nameEl.className = "si-name";
    nameEl.textContent = name;
    const pEl = document.createElement("span");
    pEl.className = "si-p";
    pEl.textContent = (window.surahPlace ? window.surahPlace(id + 1) : "");
    btn.append(nEl, nameEl, pEl);
    btn.addEventListener("click", () => {
      rememberReadState();
      if (readMode === "mushaf") {
        openSurahInMushaf(id + 1);
      } else {
        loadSurah(id + 1, name);
      }
      toggleMenu(false);
    });
    surahList.appendChild(btn);
  });

  if (!shown) {
    const empty = document.createElement("p");
    empty.className = "side-empty";
    empty.textContent = filter.trim()
      ? "مفيش سورة بالاسم ده. جرّب حرفين من الاسم، زي «الرحمن»."
      : "مفيش سور متاحة دلوقتي.";
    surahList.appendChild(empty);
  }
}

// ---------- Bookmark ----------
function saveBookmark(surah, verse, surahId, page) {
  const bm = {
    surah: surah,
    verse: Number(verse),
    surahId: Number(surahId) || (allSurahs.indexOf(surah) + 1),
    page: Number(page) || 0,
    ts: Date.now()
  };
  storage.set("bookmark", bm);
  if (bmSurah) bmSurah.textContent = surah;
  if (bmAyah) bmAyah.textContent = arabicDigits(bm.verse);
  updateStopCard();
  return bm;
}

function loadBookmark() {
  const bm = storage.get("bookmark", null);
  if (bm && bm.surah) {
    if (bmSurah) bmSurah.textContent = bm.surah;
    if (bmAyah) bmAyah.textContent = arabicDigits(bm.verse);
  }
  updateStopCard();
}

// 1.24 — شيل علامة الوقفة من مكانها (من غير ما تلمس حاجة تانية)
function clearBookmarkMark() {
  storage.set("bookmark", null);
  if (bmSurah) bmSurah.textContent = "-";
  if (bmAyah) bmAyah.textContent = "-";
  document.querySelectorAll(".ayah-number.bookmark, .m-num.bookmark")
    .forEach((n) => n.classList.remove("bookmark"));
  document.querySelectorAll(".ayah-pin").forEach((p) => p.remove());
  updateStopCard();
}

// «وقفت عند سورة كذا، آية كذا» في الرئيسية
function updateStopCard() {
  if (!stopCard) return;
  const bm = storage.get("bookmark", null);
  const has = !!(bm && bm.surah && bm.verse);
  if (bmCircle) bmCircle.hidden = !has;
  if (!has) { stopCard.hidden = true; return; }
  stopText.textContent = "وقفت عند سورة " + bm.surah + "، آية " + arabicDigits(bm.verse);
  stopCard.hidden = false;
}

// الضغط المطوّل على آية: «وقفتي هنا» — نفس التوست ونفس بطاقة الرئيسية
function markStopAt(surah, verse, surahId, page) {
  const bm = saveBookmark(surah, verse, surahId, page);
  markBookmarkVisual(surahId, bm.verse);
  toast("وقفتي هنا: سورة " + bm.surah + "، آية " + arabicDigits(bm.verse));
  storage.set("readHintSeen", true);
  hideReadHint();
  return bm;
}

// تلميح الضغط المطوّل: يظهر لحد أول مرة يعلّم فيها وقفته
function showReadHint() {
  if (!readHint) return;
  const seen = storage.get("readHintSeen", false) || !!storage.get("bookmark", null);
  readHint.hidden = !!seen;
}

function hideReadHint() {
  if (readHint) readHint.hidden = true;
}

// نعلّم الآية في الشاشة الحالية بعلامة واضحة
function markBookmarkVisual(surahId, ayah) {
  document.querySelectorAll(".ayah-number.bookmark, .m-num.bookmark")
    .forEach((n) => n.classList.remove("bookmark"));
  // 1.24 — دبوس صغير على الآية نفسها، بلون الثيم، ملزوق فوق من غير
  // ما يزق النص (absolute)، وبيتشال لما الوقفة تتغيّر.
  document.querySelectorAll(".ayah-pin").forEach((p) => p.remove());
  const nodes = document.querySelectorAll(".ayah, .m-ayah");
  nodes.forEach((node) => {
    if (Number(node.dataset.surah) === Number(surahId) &&
        Number(node.dataset.ayah) === Number(ayah)) {
      const num = node.querySelector(".ayah-number, .m-num");
      if (num) num.classList.add("bookmark");
      const pin = document.createElement("span");
      pin.className = "ayah-pin";
      pin.setAttribute("aria-hidden", "true");
      pin.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 2.5h11a1 1 0 0 1 1 1v18l-6.5-4.3L5.5 21.5v-18a1 1 0 0 1 1-1Z"/></svg>';
      // 1.56 — العلامة بتتحط فوق رقم الآية بالظبط، مش على جنب الآية
      (num || node).appendChild(pin);
    }
  });
}

// 1.37 — الدبوس بيفضل مكانه: لما السورة تترسم تاني (فتح التطبيق أو
// تبديل سورة والرجوع) بنرجّعه من التخزين بدل ما يختفي.
function restoreBookmarkPin() {
  const bm = storage.get("bookmark", null);
  if (!bm || !bm.surah) return;
  const sid = Number(bm.surahId) || (allSurahs.indexOf(bm.surah) + 1);
  if (!sid) return;
  markBookmarkVisual(sid, bm.verse);
}

async function goToBookmark() {
  const bm = storage.get("bookmark", null);
  if (!bm || !bm.surah) { toast("مفيش وقفة معلّمة لسه"); return; }
  const surahId = bm.surahId || (allSurahs.indexOf(bm.surah) + 1);
  if (!surahId) { toast("مفيش وقفة معلّمة لسه"); return; }
  rememberReadState();
  if (readMode === "mushaf" && bm.page) {
    loadMushafPage(bm.page, { ayah: bm.verse, flash: true });
    markBookmarkVisual(surahId, bm.verse);
    return;
  }
  await loadSurah(surahId, bm.surah);
  const target = [...document.querySelectorAll(".ayah-number")]
    .find((n) => n.closest(".ayah") && n.closest(".ayah").dataset.ayah == bm.verse);
  if (target) {
    const ayahEl = target.closest(".ayah");
    requestAnimationFrame(() => {
      (ayahEl || target).scrollIntoView({ behavior: "auto", block: "center" });
      beginRestore();
      flashNode(ayahEl || target);   /* vc169 — الرقم ينوّر ٢.٥ ثانية */
    });
  }
}

// ---------- Home ----------
function showHome() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  reader.hidden = true;
  mushaf.hidden = true;
  home.hidden = false;
  window.iqraSetTitle("اقرأ");
  scrollInfo.hidden = true;
  tasbeehContainer.hidden = false;
  hideReadHint();
  stopReadClock();
  showReadClock(false);
  juzBar.textContent = "-";
  hizbBar.textContent = "-";
  window.scrollTo(0, 0);
  setView({ type: "home" });
  updateResumeCard();
  updateStopCard();
  navTab("home");
}

// ---------- Tasbeeh ----------

// حجم الرقم والنص يُحسب من قطر كل دائرة، والنص يُصغّر تدريجيًا حتى يستقر كاملًا
// داخل الدائرة (النصوص الطويلة مثل «لا حول ولا قوة إلا بالله») دون قص أو خروج
function fitTasbeehLabels() {
  document.querySelectorAll(".circle-box").forEach((box) => {
    const inner = box.querySelector(".circle-inner");
    const num = box.querySelector(".circle-number");
    const label = box.querySelector(".circle-text");
    if (!inner || !num || !label) return;
    const size = box.clientWidth;
    if (!size) return;

    const numFs = Math.round(Math.max(24, Math.min(42, size * 0.27)));
    const gap = Math.max(4, Math.round(size * 0.035));
    num.style.fontSize = numFs + "px";
    inner.style.gap = gap + "px";

    const availW = inner.clientWidth;
    const room = inner.clientHeight - num.offsetHeight - gap;
    // العبارات الأطول تبدأ أصغر أصلًا، ثم يُصغّرها التكرار أدناه إن لزم
    const len = label.textContent.trim().length;
    const scale = len <= 12 ? 1 : (len <= 17 ? 0.92 : 0.84);
    let fs = Math.min(17, Math.max(11, size * 0.135)) * scale;
    label.style.fontSize = fs.toFixed(1) + "px";
    // حدود الدائرة نفسها: أي زاوية من صندوق النص يجب أن تبقى داخلها
    const rect = box.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const safeR = rect.width / 2 * 0.97;
    const outside = () => {
      const l = label.getBoundingClientRect();
      return Math.max(
        Math.hypot(l.left - cx, l.top - cy),
        Math.hypot(l.right - cx, l.top - cy),
        Math.hypot(l.left - cx, l.bottom - cy),
        Math.hypot(l.right - cx, l.bottom - cy)
      ) > safeR;
    };
    let guard = 0;
    while (guard++ < 40 && fs > 9.5 &&
           (label.offsetHeight > room || label.scrollWidth > availW + 1 || outside())) {
      fs -= 0.5;
      label.style.fontSize = fs.toFixed(1) + "px";
    }
  });
}

let tasbeehFitQueued = false;
window.addEventListener("resize", () => {
  if (tasbeehFitQueued) return;
  tasbeehFitQueued = true;
  requestAnimationFrame(() => {
    tasbeehFitQueued = false;
    fitTasbeehLabels();
  });
});
const tasbeehs = [
  { id: "c1", text: "سبحان الله" },
  { id: "c2", text: "الحمد لله" },
  { id: "c3", text: "الله أكبر" },
  { id: "c4", text: "لا إله إلا الله" },
  { id: "c5", text: "أشهد أن لا إله إلا الله" },
  { id: "c6", text: "لا حول ولا قوة إلا بالله" }
];

// ---------- 1.27 صوت العدادات ----------
// الإعداد بيتظبط من «المزيد»: سويتش تشغيل/إطفاء + اختيار الصوت.
// 1.41 — صوت واحد بس: كليك ميكروسويتش حاد وقصير، من غير أي نغمة
const TAP_SOUND_IDS = ["knock1"];

function tasbeehSoundEnabled() {
  return storage.get("tapSoundOn", true) !== false;
}

function tasbeehSoundChoice() {
  const id = storage.get("tapSoundId", "knock1");
  return TAP_SOUND_IDS.indexOf(id) >= 0 ? id : "knock1";
}

// preview = معاينة وقت الاختيار، بتشتغل حتى لو السويتش مقفول
function playTasbeehSound(preview) {
  if (!preview && !tasbeehSoundEnabled()) return;
  const id = tasbeehSoundChoice();
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.tapSound === "function") {
      window.AndroidBridge.tapSound(id);
    }
  } catch (err) { /* مش شغالين جوه التطبيق */ }
}
window.playTasbeehSound = playTasbeehSound;

/* 2.02 — مفتاح صوت واحد بيحكم صوت التطبيق كله: العدادات، وزراير تفعيل
   الإشعارات، وأي زرار إعداد. النقرة قصيرة وهادية (نفس صوت العدادات)،
   وبتتحكم بنفس المفتاح: لو الصوت مقفول مفيش نقرة خالص. */
function playUiClick() {
  try { playTasbeehSound(); } catch (err) { /* تجاهل */ }
}
window.playUiClick = playUiClick;

document.addEventListener("change", function (e) {
  var t = e.target;
  if (!t || !t.id) return;
  if (t.id === "readToggle" || t.id === "prayerToggle" || t.id === "ayahToggle") playUiClick();
}, true);

document.addEventListener("click", function (e) {
  var t = e.target;
  var btn = (t && t.closest) ? t.closest("#diagCard button, #notifCard button, #notifCard .switch") : null;
  if (btn) playUiClick();
}, true);
window.tasbeehSoundEnabled = tasbeehSoundEnabled;
window.tasbeehSoundChoice = tasbeehSoundChoice;
window.TAP_SOUND_IDS = TAP_SOUND_IDS;

const RING_LENGTH = 471;

function ringOffset(count) {
  return RING_LENGTH - ((count % 33) / 33) * RING_LENGTH;
}

function initTasbeeh() {
  tasbeehContainer.innerHTML = "";
  tasbeehs.forEach((t) => {
    const box = document.createElement("button");
    box.type = "button";
    box.className = "circle-box";
    box.id = t.id + "-circle";
    box.innerHTML = `
      <svg class="circle-svg" viewBox="0 0 160 160" aria-hidden="true">
        <circle class="circle-bg" cx="80" cy="80" r="75"/>
        <circle class="circle-progress" id="${t.id}-progress" cx="80" cy="80" r="75"/>
      </svg>
      <span class="circle-inner">
        <span class="circle-number" id="${t.id}">0</span>
        <span class="circle-text"></span>
      </span>
    `;
    box.querySelector(".circle-text").textContent = t.text;
    tasbeehContainer.appendChild(box);

    const numEl = document.getElementById(t.id);
    const ring = document.getElementById(t.id + "-progress");

    const savedCount = storage.get("tasbeeh-" + t.id, 0);
    numEl.textContent = arabicDigits(savedCount);
    ring.style.setProperty("--dash", ringOffset(savedCount));

    let longPressTimer = null;
    let pressFired = false;
    // العدّاد بيتحفظ كرقم، والنص بيتعرض بالعربي الهندي زي باقي التطبيق
    let count = Number(savedCount) || 0;

    const startLongPress = () => {
      pressFired = false;
      longPressTimer = setTimeout(() => {
        pressFired = true;
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (err) { /* لا اهتزاز */ }
        count = 0;
        numEl.textContent = arabicDigits(0);
        ring.style.setProperty("--dash", RING_LENGTH);
        storage.set("tasbeeh-" + t.id, 0);
      }, 800);
    };
    const cancelLongPress = () => { clearTimeout(longPressTimer); };

    box.addEventListener("pointerdown", startLongPress);
    box.addEventListener("pointerup", cancelLongPress);
    box.addEventListener("pointerleave", cancelLongPress);
    box.addEventListener("pointercancel", cancelLongPress);
    box.addEventListener("contextmenu", (e) => e.preventDefault());

    box.addEventListener("click", () => {
      // الضغط المطوّل بيصفّر ومبيشغّلش صوت
      if (pressFired) { pressFired = false; return; }
      playTasbeehSound();
      count += 1;
      numEl.textContent = arabicDigits(count);
      ring.style.setProperty("--dash", ringOffset(count));
      storage.set("tasbeeh-" + t.id, count);
    });
  });

  fitTasbeehLabels();
}

// ---------- ضغط مطوّل مشترك (قارئ ومصحف) ----------
// يرجّع دالة تقول هل الضغطة دي كانت ضغط مطوّل، عشان النقرة اللي بعدها متشغّلش الصوت.
function attachVersePress(node, onLongPress) {
  let timer = null;
  let fired = false;
  const clear = () => {
    clearTimeout(timer);
    node.classList.remove("pressing");
    if (fired) setTimeout(() => { fired = false; }, 350);
  };
  node.addEventListener("pointerdown", () => {
    fired = false;
    node.classList.add("pressing");
    timer = setTimeout(() => {
      fired = true;
      node.classList.remove("pressing");
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* لا اهتزاز متاح */ }
      onLongPress();
    }, 550);
  });
  node.addEventListener("pointerup", clear);
  node.addEventListener("pointerleave", clear);
  node.addEventListener("pointercancel", clear);
  node.addEventListener("contextmenu", (e) => e.preventDefault());
  return () => {
    if (fired) { fired = false; return true; }
    return false;
  };
}

// ============================================================
// النص القرآني المحلي: quran.json في assets، نفس نص الواجهة بالحرف.
// الشبكة تبقى احتياطًا فقط، فالتطبيق يشتغل كامل بلا إنترنت.
// ============================================================
const QURAN_ASSET = "quran.json";
let quranData = null;          // { verses: [[id, surah, ayah, page, juz, hizb, text], ...] }
let quranByChapter = null;     // { surahId: [verse, ...] }
let quranByPage = null;        // { page: [verse, ...] }
let quranById = null;          // { globalAyahId: verse }
let quranReady = null;         // Promise

function verseFromRow(row) {
  return {
    id: row[0],
    chapter_id: row[1],
    verse_number: row[2],
    page_number: row[3],
    juz_number: row[4],
    hizb_number: row[5],
    text_uthmani: row[6]
  };
}

function buildQuranIndex() {
  quranByChapter = {};
  quranByPage = {};
  quranById = {};
  const rows = (quranData && quranData.verses) || [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const verse = verseFromRow(row);
    (quranByChapter[row[1]] || (quranByChapter[row[1]] = [])).push(verse);
    (quranByPage[row[3]] || (quranByPage[row[3]] = [])).push(verse);
    quranById[row[0]] = verse;
  }
  // 1.64 — عدد آيات كل سورة، عشان التفسير يترابط بالآية برقمها الصح
  window.IqraAyahCounts = [];
  for (let s = 1; s <= 114; s++) {
    window.IqraAyahCounts.push((quranByChapter[s] || []).length);
  }
  /* vc206 — أول ما الأعداد تجهز، اسم السورة في وضع الحفظ يتحدّث بعدد الآيات */
  try {
    if (typeof window.IqraRefreshHifzLabel === "function") window.IqraRefreshHifzLabel();
  } catch (e) { /* تجاهل */ }
}

/* vc244 — أي طلب شبكة بمهلة: ممنوع أي «جاري التحميل» يفضل معلّق للأبد. */
function fetchT(url, ms) {
  var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var timer = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, ms || 10000);
  var p = ctrl ? fetch(url, { signal: ctrl.signal }) : fetch(url);
  return p.then(function (r) { clearTimeout(timer); return r; },
                function (e) { clearTimeout(timer); throw e; });
}

function loadQuranText() {
  if (quranReady) return quranReady;
  quranReady = fetchT(QURAN_ASSET, 15000)
    .then((res) => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then((data) => {
      quranData = data;
      buildQuranIndex();
      return true;
    })
    .catch(() => {
      quranData = null;
      return false;
    });
  return quranReady;
}

// 1.63 — نص آية واحدة لأي سورة/آية (بيستخدمه كارت الأدعية)
window.IqraVerseText = function (surahId, ayah) {
  const list = localChapter(Number(surahId));
  if (!list) return "";
  const v = list.filter((x) => Number(x.verse_number) === Number(ayah))[0];
  return v ? v.text_uthmani : "";
};

function localChapter(surahId) {
  return (quranByChapter && quranByChapter[surahId]) || null;
}

function localPage(page) {
  return (quranByPage && quranByPage[page]) || null;
}

// ---------- Ayah building blocks ----------
function createJuzObserver() {
  return new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        juzBar.textContent = arabicDigits(e.target.dataset.juz);
        hizbBar.textContent = arabicDigits(e.target.dataset.hizb);
      }
    });
  }, { root: reader, rootMargin: "-50% 0px -50% 0px", threshold: 0 });
}

function buildAyah(verse, surahName) {
  const a = document.createElement("div");
  a.className = "ayah";
  a.dataset.juz = verse.juz_number;
  a.dataset.hizb = verse.hizb_number;
  a.dataset.ayah = verse.verse_number;
  if (verse.page_number) a.dataset.page = verse.page_number;

  const txt = document.createElement("span");
  txt.className = "ayah-text";
  txt.textContent = verse.text_uthmani;

  const num = document.createElement("button");
  num.type = "button";
  num.className = "ayah-number";
  num.textContent = arabicDigits(verse.verse_number);
  num.dataset.ayah = verse.verse_number;
  num.setAttribute("aria-label", "الآية " + arabicDigits(verse.verse_number));

  // الضغط المطوّل على الآية نفسها = «وقفتي هنا»، والنقرة على الرقم = استماع
  // 1.24 — الضغط المطوّل بيحط الدبوس، وضغطة مطوّلة تانية بتشيله
  // 1.55 — العلامة بقت على رقم الآية: الضغط المطوّل على الميدالية نفسها
  const suppressed = attachVersePress(num, () => {
    const bm = storage.get("bookmark", null);
    const same = bm && Number(bm.surahId) === Number(allSurahs.indexOf(surahName) + 1)
      && Number(bm.verse) === Number(verse.verse_number);
    if (same) {
      clearBookmarkMark();
      toast("اتشالت علامة الوقفة من الآية دي");
      return;
    }
    markStopAt(surahName, verse.verse_number, allSurahs.indexOf(surahName) + 1, verse.page_number);
  });

  num.addEventListener("click", (e) => {
    if (suppressed()) return;
    if (ayahIsPlaying(num)) { stopAyahAudio(); return; }
    // 1.64 — رقم الآية بيسأل الأول: تفسير ولا استماع
    if (window.IqraTafsir && typeof window.IqraTafsir.choice === "function") {
      window.IqraTafsir.choice(allSurahs.indexOf(surahName) + 1, verse.verse_number,
        () => playVerseAudio(verse.id, num, a), a,
        (e && typeof e.clientX === "number") ? { x: e.clientX, y: e.clientY } : null);
      return;
    }
    playVerseAudio(verse.id, num, a);
  });

  a.append(txt, num);
  return a;
}

function skeletonBlock(caption) {
  const wrap = document.createElement("div");
  wrap.className = "skeleton";
  wrap.setAttribute("role", "status");
  wrap.setAttribute("aria-live", "polite");
  const bar = document.createElement("div");
  bar.className = "sk-bar";
  bar.appendChild(document.createElement("span"));
  const cap = document.createElement("p");
  cap.className = "sk-caption";
  cap.textContent = caption;
  wrap.append(bar, cap);
  ["w90", "w75", "w90", "w60", "w75", "w45"].forEach((cls) => {
    const line = document.createElement("div");
    line.className = "sk-line " + cls;
    wrap.appendChild(line);
  });
  return wrap;
}

function stateBlock(title, text, actionLabel, onAction) {
  const box = document.createElement("div");
  box.className = "state";
  const head = document.createElement("p");
  head.className = "state-title";
  head.textContent = title;
  const body = document.createElement("p");
  body.className = "state-text";
  body.textContent = text;
  box.append(head, body);
  if (actionLabel && onAction) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "state-btn";
    btn.textContent = actionLabel;
    btn.addEventListener("click", onAction);
    box.appendChild(btn);
  }
  return box;
}

function renderStatus(text) {
  reader.innerHTML = "";
  reader.appendChild(skeletonBlock(text || "جاري التحميل…"));
}

function renderSkeleton() {
  reader.innerHTML = "";
  reader.appendChild(skeletonBlock("جاري تحميل السورة…"));
}

function renderLoadError(retry) {
  reader.innerHTML = "";
  scrollInfo.hidden = true;
  reader.appendChild(stateBlock(
    "مفيش اتصال",
    "مقدرناش نجيب السورة دلوقتي. اتأكد من الإنترنت وجرّب تاني.",
    "إعادة المحاولة",
    retry
  ));
}

// ---------- Load Surah ----------
async function loadSurah(id, name, opts) {
  opts = opts || {};
  stopAyahAudio();   // 1.16 — تبديل السورة ميسيبش آية شغالة ولا مظللة
  navTab("read");
  home.hidden = true;
  reader.hidden = false;
  mushaf.hidden = true;
  window.iqraSetTitle(name);
  window.__readTitle = name;   // 1.14 — الرأس يرجع لاسم السورة لما نرجع للقراءة
  // 1.50 — العدادات مكانها في «مِيزاني» من 1.36، فإخفاؤها هنا كان بيمسحها
  // من الشاشة للأبد بعد ما يفتح أي سورة. مبنلمسهاش وهي مش في القراءة.
  scrollInfo.hidden = true;
  showReadHint();
  startReadClock();
  juzBar.textContent = "-";
  hizbBar.textContent = "-";
  window.scrollTo(0, 0);
  renderSkeleton();
  setView({ type: "surah", surahId: id, scroll: 0 });

  let data = null;
  await loadQuranText();
  const local = localChapter(id);
  if (local && local.length) {
    data = { verses: local };
  } else {
    try {
      const res = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${id}?fields=text_uthmani,juz_number,hizb_number,verse_number,page_number&per_page=400`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      data = await res.json();
    } catch (err) {
      renderLoadError(() => loadSurah(id, name, opts));
      return;
    }
  }

  reader.innerHTML = "";

  // 1.21 — سطر البسملة التزييني كان بيتطبع فوق الآية الأولى وهي نفسها
  // البسملة (الفاتحة وأي سورة آيتها الأولى بسملة) → كانت بتظهر مرتين.
  // لو أول آية في السورة هي البسملة نفسها، منكتبش السطر الزيادة.
  const __normAyah = (s) => String(s || "")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0671\u0622\u0623\u0625]/g, "\u0627")
    .replace(/\s+/g, " ")
    .trim();
  const __firstVerse = (data.verses[0] && data.verses[0].text_uthmani) || "";
  const __firstIsBasmala = __normAyah(__firstVerse).startsWith("بسم الله الرحمن الرحيم");

  if (name !== "التوبة" && !__firstIsBasmala) {
    const basmalaDiv = document.createElement("div");
    basmalaDiv.id = "basmala";
    basmalaDiv.textContent = "بسم الله الرحمن الرحيم";
    reader.appendChild(basmalaDiv);
  }

  const observer = createJuzObserver();

  data.verses.forEach((v, index) => {
    const a = buildAyah(v, name);
    a.dataset.surah = id;
    reader.appendChild(a);
    observer.observe(a);

    /* 2.03 — بدل السهم الصغير: زرار عادي بلغة أزرار التطبيق، تحت على
       الشمال في آخر السورة، ونصّه واضح: «السورة التالية». */
    if (index === data.verses.length - 1 && id < allSurahs.length) {
      reader.appendChild(nextSurahRow(id));
    }
  });

  const firstAyah = reader.querySelector(".ayah");
  if (firstAyah) {
    juzBar.textContent = arabicDigits(firstAyah.dataset.juz);
    hizbBar.textContent = arabicDigits(firstAyah.dataset.hizb);
    scrollInfo.hidden = false;
  }

  // العودة إلى الآية المحفوظة: نمرّرها إلى منتصف الشاشة ونومض عليها لحظة
  if (opts.ayah) revealAyah(opts.ayah, opts.flash);

  restoreBookmarkPin();
  trackPosition();
}

// ---------- Restore where he stopped ----------
// الأولوية للموضع الدقيق (سورة + آية)، وموضع التمرير يبقى احتياطًا.
function restoreLastView() {
  const view = storage.get("lastView", null);
  const pos = getPosition();

  // إذا كان قد رجع للرئيسية بنفسه نفتحها، وبطاقة «متابعة القراءة» تدلّه على موضعه
  if (view && view.type === "home") {
    showHome();
    return;
  }

  if (pos && pos.surahId && pos.ayah) {
    if (pos.mode === "mushaf" && pos.page) {
      loadMushafPage(pos.page, { ayah: pos.ayah, flash: true });
      return;
    }
    loadSurah(pos.surahId, surahNameOf(pos.surahId), { ayah: pos.ayah, flash: true });
    return;
  }

  if (!view || !view.type) { showHome(); return; }

  if (view.type === "surah" && view.surahId >= 1 && view.surahId <= allSurahs.length) {
    const id = view.surahId;
    loadSurah(id, allSurahs[id - 1]).then(() => {
      if (view.scroll) window.scrollTo(0, view.scroll);
    });
    return;
  }

  if (view.type === "mushaf" && view.page) {
    loadMushafPage(view.page, {});
    return;
  }

  showHome();
}

// ===============================
// 🔔 التذكيرات (إشعارات أندرويد)
// ===============================
// تعمل داخل التطبيق فقط: الويب لا يملك إشعارات، فالبطاقة تبقى مخفية في المتصفح.
const notifCard = document.getElementById("notifCard");
const readToggle = document.getElementById("readToggle");
const notifHint = document.getElementById("notifHint");
const notifSoundBtn = document.getElementById("notifSoundBtn");
const notifTestBtn = document.getElementById("notifTestBtn");
const notifTestAlarmBtn = document.getElementById("notifTestAlarmBtn");
const notifFixRow = document.getElementById("notifFixRow");
const notifSettingsBtn = document.getElementById("notifSettingsBtn");
const notifExactBtn = document.getElementById("notifExactBtn");
const notifBatteryBtn = document.getElementById("notifBatteryBtn");

const nativeBridge =
  (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;

let notifState = {
  readEnabled: true,
  readTime: "20:00",
  notificationsAllowed: true
};

function parseSettings(raw) {
  try {
    if (typeof raw === "string") return JSON.parse(raw) || {};
    return raw || {};
  } catch (err) {
    return {};
  }
}

function showNotifHint(text) {
  if (!notifHint) return;
  notifHint.textContent = text || "";
  notifHint.hidden = !text;
}

// «٢٠:٠٠» ← «٨:٠٠ م»
function arabicClock(hhmm) {
  const t = split24(hhmm);
  const period = t.hour >= 12 ? "م" : "ص";
  let hour12 = t.hour % 12;
  if (hour12 === 0) hour12 = 12;
  // 1.12: النقطتين في خط أميري بيدوبوا في حجم صغير ويبانوا زي صفر تالت،
  // فبنرسمهم في span بخط النظام (نقطتين واضحتين) — النص نفسه «٨:٠٠ م».
  return arabicDigits(hour12) + '<span class="tmc">:</span>'
    + arabicDigits(twoDigit(t.minute)) + " " + period;
}

// ---------- منتقي الوقت بنظام ١٢ ساعة ----------
// 1.44 — بقى شيت بلون الثيم: الوقت نفسه كبير بالأرقام العربي، وتحته ص/م
// وشبكة ساعات ودقايق. مفيش قوايم منسدلة بتاعة النظام.
const MINUTE_STEP = 5;
let pickHour12 = 8;
let pickMinute = 0;
let pickPm = true;

const timeModal = document.getElementById("timeModal");
const timeBtn = document.getElementById("readTimeBtn");
const timeValue = document.getElementById("readTimeValue");
const timeBig = document.getElementById("timeBig");
const timeHours = document.getElementById("timeHours");
const timeMinutes = document.getElementById("timeMinutes");
const timeAm = document.getElementById("timeAm");
const timePm = document.getElementById("timePm");
const timeDone = document.getElementById("timeDone");
const timeClose = document.getElementById("timeCloseBtn");

function split24(hhmm) {
  const parts = String(hhmm || "20:00").split(":");
  let hour = parseInt(parts[0], 10);
  let minute = parseInt(parts[1], 10);
  if (Number.isNaN(hour)) hour = 20;
  if (Number.isNaN(minute)) minute = 0;
  hour = Math.min(23, Math.max(0, hour));
  minute = Math.min(59, Math.max(0, minute));
  return { hour: hour, minute: minute };
}

function pickerTo24() {
  let hour = pickHour12 % 12;
  if (pickPm) hour += 12;
  return { hour: hour, minute: pickMinute };
}

/* vc175 — الصفر الهندي نقطة رفيعة وحواليه فراغ كبير في الخط، فبينفصل عن
   الرقم اللي جنبه. بنلفّه في span بمارجن سالب بسيط يقفّل الفراغ. */
function zeroHtml(txt) {
  return String(txt).replace(/\u0660/g, '<span class="z">\u0660</span>');
}

function timeText() {
  const t = pickerTo24();
  return arabicDigits(pickHour12) + ":" + arabicDigits(twoDigit(t.minute)) + " " + (pickPm ? "م" : "ص");
}

function paintTime() {
  const txt = timeText();
  if (timeValue) timeValue.innerHTML = zeroHtml(txt);
  if (timeBig) {
    /* vc172 — الساعة الكبيرة: الأرقام ملزوقة، النقطتين في نصّهم واضحة،
       و«ص/م» بمقاس أصغر جنب الأرقام بدل ما تكون بعيدة. */
    /* vc175 — الساعات على الشمال والدقايق على اليمين: الأرقام في مجموعة
       ltr معزولة، و«ص/م» برّاها فتفضل على أقصى الشمال زي الكتابة العربية. */
    timeBig.innerHTML =
      '<span class="tb-run">' +
        '<span class="tb-num">' + zeroHtml(arabicDigits(pickHour12)) + '</span>' +
        '<span class="tb-colon">:</span>' +
        '<span class="tb-num">' + zeroHtml(arabicDigits(twoDigit(pickMinute))) + '</span>' +
      '</span>' +
      '<span class="tb-ampm">' + (pickPm ? "م" : "ص") + '</span>';
  }
  if (timeAm) timeAm.setAttribute("aria-pressed", String(!pickPm));
  if (timePm) timePm.setAttribute("aria-pressed", String(pickPm));
  if (timeHours) {
    Array.prototype.forEach.call(timeHours.children, (b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.h) === pickHour12));
    });
  }
  if (timeMinutes) {
    Array.prototype.forEach.call(timeMinutes.children, (b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.m) === pickMinute));
    });
  }
}

function saveTime() {
  refreshReminderCopy();
  const t = pickerTo24();
  try {
    if (nativeBridge) nativeBridge.setReadTime(t.hour, t.minute);
  } catch (err) { /* نسيب القيمة زي ما هي */ }
}

function buildTimeGrids() {
  if (timeHours && !timeHours.children.length) {
    for (let h = 1; h <= 12; h++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "time-cell";
      b.dataset.h = String(h);
      b.innerHTML = zeroHtml(arabicDigits(h));
      b.addEventListener("click", () => { pickHour12 = h; paintTime(); saveTime(); });
      timeHours.appendChild(b);
    }
  }
  if (timeMinutes && !timeMinutes.children.length) {
    for (let m = 0; m < 60; m += MINUTE_STEP) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "time-cell";
      b.dataset.m = String(m);
      b.innerHTML = zeroHtml(arabicDigits(twoDigit(m)));
      b.addEventListener("click", () => { pickMinute = m; paintTime(); saveTime(); });
      timeMinutes.appendChild(b);
    }
  }
}

function setPickerFrom24(hhmm) {
  const t = split24(hhmm);
  pickHour12 = t.hour % 12 === 0 ? 12 : t.hour % 12;
  pickMinute = (Math.round(t.minute / MINUTE_STEP) * MINUTE_STEP) % 60;
  pickPm = t.hour >= 12;
  paintTime();
}

function openTimeSheet() {
  if (!timeModal) return;
  buildTimeGrids();
  paintTime();
  timeModal.classList.add("is-open");
  timeModal.setAttribute("aria-hidden", "false");
  if (timeDone) timeDone.focus({ preventScroll: true });
}

function closeTimeSheet() {
  if (!timeModal) return;
  timeModal.classList.remove("is-open");
  timeModal.setAttribute("aria-hidden", "true");
}

function refreshReminderCopy() {
  const el = document.getElementById("readWhatHappens");
  if (!el) return;
  const t = pickerTo24();
  el.innerHTML = "التنبيه الساعة " + arabicClock(twoDigit(t.hour) + ":" + twoDigit(t.minute));
}

function renderNotifState() {
  if (!notifCard) return;
  if (readToggle) readToggle.checked = !!notifState.readEnabled;
  if (notifState.readTime) setPickerFrom24(notifState.readTime);
  // المنتقي بيشتغل بخمس دقايق، فلو الوقت المحفوظ مش على خمس دقايق بنظبطه مرة
  // واحدة عشان اللي مكتوب هو اللي هيرن فعلاً.
  const picked = pickerTo24();
  const stored = split24(notifState.readTime || "20:00");
  if (nativeBridge && (picked.hour !== stored.hour || picked.minute !== stored.minute)) {
    try {
      nativeBridge.setReadTime(picked.hour, picked.minute);
      notifState.readTime = twoDigit(picked.hour) + ":" + twoDigit(picked.minute);
    } catch (err) { /* نسيب القيمة زي ما هي */ }
  }
  refreshReminderCopy();

  if (notifState.notificationsAllowed === false) {
    showNotifHint("الإشعارات متوقفة من إعدادات النظام، فعّلها لتصل التذكيرات.");
  } else {
    showNotifHint("");
  }
  renderNotifStatus();
}

// 1.44 — الكلام التوضيحي الطويل اتشال؛ فضلت أزرار الحل لما يكون فيه مشكلة.
function renderNotifStatus() {
  if (!notifState) return;
  const granted = notifState.permission !== false && notifState.notificationsAllowed !== false;
  const exact = notifState.exactAlarms !== false;
  const batteryOk = notifState.batteryExempt !== false;
  const readOn = !!notifState.readEnabled;
  if (notifFixRow) notifFixRow.hidden = !(!granted || (granted && readOn && (!exact || !batteryOk)));
  if (notifSettingsBtn) notifSettingsBtn.hidden = granted;
  if (notifExactBtn) notifExactBtn.hidden = !granted || exact || !readOn;
  if (notifBatteryBtn) notifBatteryBtn.hidden = !granted || batteryOk || !readOn;
}

function applyNotifSettings(raw) {
  notifState = Object.assign({}, notifState, parseSettings(raw));
  renderNotifState();
}

// يناديها التطبيق بعد أي تغيير في الإعدادات
window.islamicApp = {
  onSettings(raw) {
    applyNotifSettings(raw);
  },
  onPermissionResult(granted, raw) {
    applyNotifSettings(raw);
    if (!granted) {
      showNotifHint("مش مسموح بالإشعارات. تذكيرك زي ما هو، وهيرجع يشتغل أول ما تسمح به من إعدادات النظام.");
    }
  }
};

/* vc174 — منتقي الوقت بقى مستقل عن nativeBridge: كان مربوط جوه
   initNotifications اللي بترجع بدري لو مفيش بريدج، فالشيت مكانش بيفتح
   والشغل عليه مكان مستحيل يتجرّب بره الجهاز. */
function initTimeSheet() {
  if (timeBtn) timeBtn.addEventListener("click", openTimeSheet);
  if (timeClose) timeClose.addEventListener("click", closeTimeSheet);
  if (timeDone) timeDone.addEventListener("click", closeTimeSheet);
  if (timeModal) timeModal.addEventListener("click", (e) => { if (e.target === timeModal) closeTimeSheet(); });
  [timeAm, timePm].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      pickPm = btn === timePm;
      paintTime();
      saveTime();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && timeModal && timeModal.classList.contains("is-open")) closeTimeSheet();
  });
}

function initNotifications() {
  if (!notifCard || !nativeBridge) return;

  notifCard.hidden = false;
  try {
    applyNotifSettings(nativeBridge.getSettings());
  } catch (err) {
    applyNotifSettings(null);
  }

  if (readToggle) {
    readToggle.addEventListener("change", () => {
      const on = readToggle.checked;
      try {
        nativeBridge.setReadEnabled(on);
      } catch (err) {
        readToggle.checked = !on;
      }
      if (!on) showNotifHint("");
    });
  }

  refreshReminderCopy();

  if (notifTestBtn) {
    notifTestBtn.addEventListener("click", () => {
      try { nativeBridge.testNotification(); } catch (err) { showNotifHint("مش متاح في النسخة دي."); }
      showNotifHint("لو مفيش إشعار طلع، شوف الحالة تحت.");
      setTimeout(() => { try { nativeBridge.refreshSettings(); } catch (err) { /* تجاهل */ } }, 900);
    });
  }
  if (notifTestAlarmBtn) {
    notifTestAlarmBtn.addEventListener("click", () => {
      try { nativeBridge.testAlarm(); } catch (err) { showNotifHint("مش متاح في النسخة دي."); return; }
      showNotifHint("التنبيه هيوصل بعد دقيقة من غير ما التطبيق يكون مفتوح.");
    });
  }
  if (notifSettingsBtn) {
    notifSettingsBtn.addEventListener("click", () => {
      try { nativeBridge.openNotificationSettings(); } catch (err) { /* تجاهل */ }
    });
  }
  if (notifSoundBtn) {
    notifSoundBtn.addEventListener("click", () => {
      try { nativeBridge.playNotifSound(); } catch (err) { showNotifHint("الصوت مش متاح في النسخة دي."); }
    });
  }
  if (notifBatteryBtn) {
    notifBatteryBtn.addEventListener("click", () => {
      try { nativeBridge.requestBatteryExemption(); } catch (err) { /* تجاهل */ }
      setTimeout(() => { try { applyNotifSettings(nativeBridge.getSettings()); } catch (err) { /* تجاهل */ } }, 800);
    });
  }
  if (notifExactBtn) {
    notifExactBtn.addEventListener("click", () => {
      try { nativeBridge.openExactAlarmSettings(); } catch (err) { /* تجاهل */ }
    });
  }
}
// ---------- عن اقرأ ----------
function initAbout() {
  const bridge = nativeBridge;
  // 2.17 — رقم الإصدار بالأرقام العربية الهندية (١.٠) مش اللاتينية
  const arNum = (v) => String(v).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
  let version = "١.٠";
  try {
    const raw = bridge && typeof bridge.getVersion === "function" ? String(bridge.getVersion()) : "";
    if (raw) version = arNum(raw);
  } catch (err) { /* نسيب الافتراضي */ }
  if (aboutVersion) aboutVersion.textContent = version;
  if (aboutVersionInline) aboutVersionInline.textContent = version;

  const open = () => {
    if (!aboutModal) return;
    aboutModal.classList.add("is-open");
    aboutModal.setAttribute("aria-hidden", "false");
    if (closeAbout) closeAbout.focus({ preventScroll: true });
  };
  const close = () => {
    if (!aboutModal) return;
    aboutModal.classList.remove("is-open");
    aboutModal.setAttribute("aria-hidden", "true");
  };
  if (aboutBtn) aboutBtn.addEventListener("click", open);
  if (menuAboutBtn) menuAboutBtn.addEventListener("click", () => { toggleMenu(false); open(); });
  if (closeAbout) closeAbout.addEventListener("click", close);
  if (aboutModal) {
    aboutModal.addEventListener("click", (e) => { if (e.target === aboutModal) close(); });
  }
}

// ===============================
// 📖 وضع المصحف (صفحة بصفحة)
// ===============================
// الصفحات تأتي من نفس واجهة التطبيق الحالية (api.quran.com):
//   /api/v4/verses/by_page/{1..604}  → كل آيات الصفحة بالترتيب مع رقم السورة والآية
// الصفحة الواحدة تُجلب بطلب واحد، والمجموع ٦٢٣٦ آية على ٦٠٤ صفحات.

const TOTAL_PAGES = 604;
const POS_KEY = "lastPosition";
const MODE_KEY = "readMode";
const PAGE_FIELDS = "fields=text_uthmani,juz_number,hizb_number,verse_number,chapter_id,page_number";

let readMode = storage.get(MODE_KEY, "surah") === "mushaf" ? "mushaf" : "surah";
let mushafPage = 1;
let pageCache = {};
let pageOrder = [];
let mushafRequest = 0;
let pageSurahIndex = null;
let renderedPage = null;
let lastActiveWrap = null;
// أثناء استعادة الموضع نتجاهل التمرير الذي نصنعه بأنفسنا حتى لا ينزاح المحفوظ
let restoreGuardUntil = 0;

function arabicDigits(value) {
  return String(value).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}

function clampPage(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 1;
  return Math.min(TOTAL_PAGES, Math.max(1, v));
}

function surahNameOf(id) {
  return allSurahs[id - 1] || "";
}

// ---------- الوضع (سور / مصحف) ----------
function applyMode() {
  const toMushaf = readMode !== "mushaf";
  if (modeLabel) modeLabel.textContent = toMushaf ? "المصحف" : "السور";
  // 1.13 — زرار الوضع اتشال من الرأس وبقى في القائمة الجانبية (☰)
  const menuMode = document.getElementById("menuModeBtn");
  if (menuMode) {
    menuMode.textContent = toMushaf ? "وضع المصحف" : "وضع السور";
    menuMode.setAttribute("aria-pressed", String(readMode === "mushaf"));
  }
  if (modeBtn) {
    modeBtn.setAttribute("aria-pressed", String(readMode === "mushaf"));
    modeBtn.setAttribute("aria-label", toMushaf ? "التبديل إلى وضع المصحف" : "التبديل إلى وضع السور");
  }
  // 1.14 — زرار الوضع جوه قسم القراءة كان بيفضل بنص قديم لو الصفحة
  // اتحمّلت في وضع المصحف من غير ما المستخدم يدوس عليه
  const readSwitch = document.getElementById("readModeSwitch");
  if (readSwitch) {
    readSwitch.textContent = toMushaf ? "وضع المصحف" : "وضع السور";
    readSwitch.setAttribute("aria-pressed", String(readMode === "mushaf"));
  }
}

function setReadMode(mode) {
  const next = mode === "mushaf" ? "mushaf" : "surah";
  if (readMode === next) { applyMode(); return; }
  readMode = next;
  storage.set(MODE_KEY, next);
  applyMode();
}

// ---------- 1.14: تاريخ داخل القراءة ----------
// كل مرة المستخدم يفتح سورة من القائمة، أو يرجع لوقفته، أو يبدّل الوضع،
// بنسجّل الشاشة اللي كان عليها. رجوع النظام بيرجّعه لها بالظبط،
// بدل ما يقفز لوضع تاني أو يخرج من التطبيق.
const readBack = [];

function rememberReadState() {
  const st = {};
  if (mushaf && !mushaf.hidden) {
    st.mode = "mushaf";
    st.page = mushafPage;
  } else if (reader && !reader.hidden) {
    st.mode = "surah";
    st.surahId = (lastView && lastView.surahId) || 0;
    st.scroll = Math.round(window.scrollY);
  } else {
    return;
  }
  const last = readBack[readBack.length - 1];
  if (last && last.mode === st.mode && last.page === st.page && last.surahId === st.surahId) return;
  readBack.push(st);
  if (readBack.length > 8) readBack.shift();
}

window.__readBack = readBack;   // للتشخيص والاختبار

window.IqraReadBack = function () {
  if (!readBack.length) return false;
  const st = readBack.pop();
  if (st.mode === "mushaf") {
    loadMushafPage(st.page || 1, {});
    return true;
  }
  if (st.mode === "surah" && st.surahId) {
    loadSurah(st.surahId, surahNameOf(st.surahId), {}).then(() => {
      if (st.scroll) window.scrollTo(0, st.scroll);
    });
    return true;
  }
  return false;
};

// ---------- الموضع الدقيق (سورة + آية) ----------
function getPosition() {
  const pos = storage.get(POS_KEY, null);
  return pos && typeof pos === "object" ? pos : null;
}

function savePosition(pos) {
  if (!pos || !pos.surahId || !pos.ayah) return;
  pos.ts = Date.now();
  storage.set(POS_KEY, pos);
}
/* vc205 — «اربط»: شاشة التفسير بتقرأ موضع القراءة الحالي (سورة + آية)
   عشان تفتح على نفس المكان اللي انت واقف عليه في المصحف. */
window.IqraReadPosition = getPosition;

function topVisibleNode(scope, selector) {
  if (!scope) return null;
  const nodes = scope.querySelectorAll(selector);
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].getBoundingClientRect().bottom > 110) return nodes[i];
  }
  return nodes.length ? nodes[nodes.length - 1] : null;
}

function trackPosition() {
  if (Date.now() < restoreGuardUntil) return;
  if (mushaf && !mushaf.hidden) {
    const node = topVisibleNode(mushafPaper, ".m-ayah");
    if (!node) return;
    const surahId = Number(node.dataset.surah);
    savePosition({
      mode: "mushaf",
      page: mushafPage,
      surahId: surahId,
      surahName: surahNameOf(surahId),
      ayah: Number(node.dataset.ayah)
    });
    return;
  }
  if (reader && !reader.hidden) {
    const node = topVisibleNode(reader, ".ayah");
    if (!node) return;
    const surahId = Number(node.dataset.surah) || (lastView.type === "surah" ? lastView.surahId : 0);
    if (!surahId) return;
    savePosition({
      mode: "surah",
      surahId: surahId,
      surahName: surahNameOf(surahId),
      ayah: Number(node.dataset.ayah),
      page: Number(node.dataset.page) || 0
    });
  }
}

function updateResumeCard() {
  if (!resumeCard) return;
  const pos = getPosition();
  // 1.36 — الرئيسية مبقتش فيها عدادات، فالكارت ده بيبقى ظاهر دايماً:
  // لو مفيش موضع محفوظ بيبقى بداية من الفاتحة.
  if (!pos || !pos.surahId || !pos.ayah) {
    // 1.60 — «ابدأ من الفاتحة» اتشال خالص: الكارت مش بيظهر غير لما يكون
    // فيه موضع محفوظ فعلاً (وقتها بيبقى «متابعة القراءة»).
    resumeText.textContent = "";
    resumeCard.hidden = true;
    return;
  }
  if (resumeBtn) resumeBtn.textContent = "متابعة القراءة";
  const name = pos.surahName || surahNameOf(pos.surahId);
  let text = "تكمل من سورة " + name + "، آية " + arabicDigits(pos.ayah);
  if (pos.mode === "mushaf" && pos.page) text += " — صفحة " + arabicDigits(pos.page);
  resumeText.textContent = text;
  resumeCard.hidden = false;
}

function resumeReading() {
  const pos = getPosition();
  if (!pos || !pos.surahId) {
    // مفيش موضع محفوظ: نفتح الفاتحة من أولها
    loadSurah(1, surahNameOf(1), {});
    if (window.IqraNav && typeof window.IqraNav.show === "function") window.IqraNav.show("read");
    return;
  }
  rememberReadState();
  if (pos.mode === "mushaf" && pos.page) {
    loadMushafPage(pos.page, { ayah: pos.ayah, flash: true });
    return;
  }
  loadSurah(pos.surahId, surahNameOf(pos.surahId), { ayah: pos.ayah, flash: true });
}

function beginRestore() {
  restoreGuardUntil = Date.now() + 2500;
}

function flashNode(node) {
  node.classList.add("resume-flash");
  setTimeout(() => node.classList.remove("resume-flash"), 2500);
}

function revealAyah(ayah, flash) {
  beginRestore();
  const nodes = reader.querySelectorAll(".ayah");
  for (let i = 0; i < nodes.length; i++) {
    if (Number(nodes[i].dataset.ayah) === Number(ayah)) {
      const node = nodes[i];
      requestAnimationFrame(() => {
        node.scrollIntoView({ block: "center", behavior: "auto" });
        if (flash !== false) flashNode(node);
      });
      return;
    }
  }
}

function revealMushafAyah(ayah, flash) {
  beginRestore();
  const nodes = mushafPaper.querySelectorAll(".m-ayah");
  for (let i = 0; i < nodes.length; i++) {
    if (Number(nodes[i].dataset.ayah) === Number(ayah)) {
      const node = nodes[i];
      const box = node.getBoundingClientRect();
      const frame = mushafPaper.getBoundingClientRect();
      mushafPaper.scrollTop += (box.top - frame.top) - 12;
      if (flash !== false) flashNode(node);
      return;
    }
  }
}

// ---------- تشغيل الصوت (مشترك بين الوضعين) ----------
// 1.16 — الحالة بقت واضحة ومقفولة: لما الآية تخلص أو الصوت يفشل، الحالة
// بتترجع فورًا، فأي دوسة بعدها بتشتغل من أول مرة. قبل كده الآية كانت تفضل
// «شغالة» للأبد، فأول دوسة عليها بعد ما تخلص كانت بتقفل ومش بتشغّل.
// 1.55 — شبكة أمان: أي رفع صباع في أي مكان بيشيل أي «pressing» عالق.
document.addEventListener("pointerup", () => {
  document.querySelectorAll(".ayah.pressing, .m-ayah.pressing").forEach((n) => n.classList.remove("pressing"));
}, true);
document.addEventListener("pointercancel", () => {
  document.querySelectorAll(".ayah.pressing, .m-ayah.pressing").forEach((n) => n.classList.remove("pressing"));
}, true);

function nativeAudioBridge() {
  try {
    return !!(window.AndroidBridge && window.AndroidBridge.isNative
      && window.AndroidBridge.isNative()
      && typeof window.AndroidBridge.surahPlay === "function");
  } catch (err) { return false; }
}

function stopAyahAudio() {
  if (currentAudio) {
    try { currentAudio.pause(); } catch (err) { /* تجاهل */ }
    currentAudio = null;
  }
  if (lastActiveAyah) lastActiveAyah.classList.remove("active");
  if (lastActiveWrap) lastActiveWrap.classList.remove("active-voice");
  lastActiveAyah = null;
  lastActiveWrap = null;
}

// 1.22 — قارئ الآية مالوش علاقة بقارئ وضع الاستماع: الاتنين منفصلين.
// الدالة دي بتقول لمشغل السور هل فيه آية شغالة دلوقتي، عشان تبديل
// الشيخ في الاستماع ما يقطعش تلاوة آية شغالة.
// 1.65 — نفس الآية شغالة؟ دوسة على رقمها توقفها على طول من غير شيت
function ayahIsPlaying(markEl) {
  return lastActiveAyah === markEl;
}

window.__ayahActive = function () {
  return !!(currentAudio && !currentAudio.paused);
};

// 1.77 — «وضع الاستماع للآية» ميمشيش معاك: أول ما تسيب الشاشة اللي
// بتسمع فيها الآية (تاب تاني / البرنامج في الخلفية / قفل الشاشة) بيتوقف
// لوحده. تشغيل السورة الكاملة مش داخل في ده، بيفضل شغال في الخلفية.
window.IqraAyahStop = function () {
  if (currentAudio) stopAyahAudio();
};

function playVerseAudio(globalId, markEl, wrapEl) {
  // المشغل الكامل والآية الواحدة ميتخانقوش: تشغيل آية بيوقّف السورة
  if (typeof window.IqraSurahStop === "function") {
    try { window.IqraSurahStop(); } catch (err) { /* تجاهل */ }
  }

  // نفس الآية اللي شغالة: دوسة توقف، ودوسة تانية تكمّل من نفس المكان
  // 1.24 — دوسة تانية على نفس الآية = وقف كامل، والدوسة اللي بعدها
  // بتبدأ الآية من الأول (مش بتكمّل من مكان الوقوف).
  if (lastActiveAyah === markEl && currentAudio) {
    if (currentAudio.paused) {
      try { currentAudio.currentTime = 0; } catch (err) { /* تجاهل */ }
      const again = currentAudio.play();
      if (again && typeof again.catch === "function") {
        again.catch(() => { stopAyahAudio(); toast("مش قادر أشغّل التلاوة دلوقتي."); });
      }
      markEl.classList.add("active");
      wrapEl.classList.add("active-voice");
    } else {
      stopAyahAudio();
    }
    return;
  }

  stopAyahAudio();

  if (navigator.onLine === false) {
    toast("التلاوة محتاجة إنترنت — النص والورد وكل حاجة تانية شغالين من غير نت");
    return;
  }
  if (!globalId) return;
  const url = recitationUrl(globalId);
  if (!url) {
    const rc = RECITERS.filter((r) => r.id === currentReciterId())[0];
    if (rc && (rc.everyayahGaps || rc.noAyah)) {
      toast(rc.name + " مش متاح آية بآية — اسمعه من وضع الاستماع");
      return;
    }
    toast("مش قادر ألاقي تلاوة الآية دي، جرّب قارئ تاني من المزيد.");
    return;
  }

  const audio = new Audio(url);
  currentAudio = audio;
  lastActiveAyah = markEl;
  lastActiveWrap = wrapEl;
  markEl.classList.add("active");
  // 1.55 — أي «pressing» عالق بيتشال أول ما الصوت يبدأ، عشان ميفضلش
  // غسلة دهبية كبيرة مرسومة على الآية قبل/مع تظليل الاستماع.
  try { wrapEl.classList.remove("pressing"); } catch (err) { /* تجاهل */ }
  wrapEl.classList.add("active-voice");

  const clear = () => { if (currentAudio === audio) stopAyahAudio(); };
  audio.addEventListener("ended", clear);
  audio.addEventListener("error", () => {
    if (currentAudio !== audio) return;
    clear();
    toast("التلاوة مش راضية تشتغل، اتأكد من النت أو جرّب قارئ تاني.");
  });

  const started = audio.play();
  if (started && typeof started.catch === "function") {
    started.catch(() => {
      if (currentAudio !== audio) return;
      clear();
      toast("مش قادر أشغّل التلاوة دلوقتي.");
    });
  }
}

// ---------- جلب الصفحات ----------
async function fetchMushafPage(page) {
  if (pageCache[page]) return pageCache[page];
  await loadQuranText();
  let verses = localPage(page);
  if (!verses || !verses.length) {
    const res = await fetchT(`https://api.quran.com/api/v4/verses/by_page/${page}?${PAGE_FIELDS}`, 9000);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    verses = Array.isArray(data.verses) ? data.verses : [];
  }
  if (!verses.length) throw new Error("empty page");
  pageCache[page] = verses;
  pageOrder.push(page);
  while (pageOrder.length > 24) {
    delete pageCache[pageOrder.shift()];
  }
  return verses;
}

async function surahStartPage(surahId) {
  if (!pageSurahIndex) {
    pageSurahIndex = {};
    await loadQuranText();
    if (quranByChapter) {
      Object.keys(quranByChapter).forEach((id) => {
        const first = quranByChapter[id][0];
        if (first && first.page_number) pageSurahIndex[id] = first.page_number;
      });
    }
    if (!Object.keys(pageSurahIndex).length) {
      try {
        const res = await fetch("https://api.quran.com/api/v4/chapters?language=ar");
        const data = await res.json();
        (data.chapters || []).forEach((c) => {
          pageSurahIndex[c.id] = c.pages && c.pages[0] ? c.pages[0] : 1;
        });
      } catch (err) {
        /* بدون فهرس: نرجع للصفحة الأولى */
      }
    }
  }
  return pageSurahIndex[surahId] || 1;
}

function mushafStatus(text) {
  mushafPaper.innerHTML = "";
  mushafPaper.appendChild(skeletonBlock(text || "جاري تحميل الصفحة…"));
}

function mushafSkeleton(page) {
  mushafStatus("جاري تحميل صفحة " + arabicDigits(page) + "…");
}

function mushafError(page) {
  mushafPaper.innerHTML = "";
  mushafPaper.appendChild(stateBlock(
    "مفيش اتصال",
    "مقدرناش نجيب صفحة " + arabicDigits(page) + ". اتأكد من الإنترنت وجرّب تاني.",
    "إعادة المحاولة",
    () => loadMushafPage(page, {})
  ));
}

// ---------- بناء آية المصحف ----------
/* 2.03 — صف «السورة التالية» في آخر كل سورة: نفس شكل وحجم أزرار التطبيق،
   وتحت على الشمال (آخر السطر في اتجاه القراءة). */
function nextSurahRow(id) {
  const row = document.createElement("div");
  row.className = "next-surah-row";
  if (id >= allSurahs.length) return row;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ghost-btn next-surah-btn";
  btn.textContent = "السورة التالية";
  btn.setAttribute("aria-label", "السورة التالية: " + allSurahs[id]);
  btn.addEventListener("click", () => loadSurah(id + 1, allSurahs[id]));
  row.appendChild(btn);
  return row;
}

function buildMushafAyah(v) {
  const wrap = document.createElement("span");
  wrap.className = "m-ayah";
  wrap.dataset.ayah = v.verse_number;
  wrap.dataset.surah = v.chapter_id;
  wrap.dataset.page = v.page_number || mushafPage;

  const txt = document.createElement("span");
  txt.className = "m-text";
  // 1.71 — علامات الوقف كانت بتفصل عن كلمتها لأن قبلها مسافة، والسطر
  // المطبّق (justify) كان بيمطّط المسافة دي. بنشيل المسافة اللي قبل العلامة
  // بس، من غير أي تغيير في الحرف ولا في العلامة نفسها.
  txt.textContent = String(v.text_uthmani).replace(/\s+([\u06D6-\u06DD\u06DE\u06E9])/g, "$1");

  const num = document.createElement("button");
  num.type = "button";
  num.className = "m-num";
  num.textContent = arabicDigits(v.verse_number);
  num.setAttribute("aria-label", "الآية " + v.verse_number + " — استماع");

  // الضغط المطوّل على الآية = «وقفتي هنا»، والنقرة = استماع
  const suppressed = attachVersePress(num, () => {
    markStopAt(surahNameOf(v.chapter_id), v.verse_number, v.chapter_id, v.page_number || mushafPage);
  });

  num.addEventListener("click", (e) => {
    e.stopPropagation();
    if (suppressed()) return;
    if (ayahIsPlaying(num)) { stopAyahAudio(); return; }
    if (window.IqraTafsir && typeof window.IqraTafsir.choice === "function") {
      /* vc198 — بنبعت نقطة اللمس، عشان القائمة تتعلّق بمقطع السطر اللي فيه الآية */
      window.IqraTafsir.choice(v.chapter_id, v.verse_number, () => playVerseAudio(v.id, num, wrap), wrap,
        { x: e.clientX, y: e.clientY });
      return;
    }
    playVerseAudio(v.id, num, wrap);
  });

  txt.addEventListener("click", () => {
    if (suppressed()) return;
    playVerseAudio(v.id, num, wrap);
  });

  wrap.append(txt, num);
  return wrap;
}

// ترويسة الصفحة: اسم الجزء واسم الحزب في أعلى الصفحة
function mushafHeadNode(juz, hizb, surahLabel) {
  const head = document.createElement("div");
  head.className = "mushaf-head";
  const j = document.createElement("span");
  j.className = "mushaf-head-cell";
  j.textContent = "الجزء " + arabicDigits(juz || 1);
  // 1.70 — اسم السورة في وسط الترويسة: يبان طول ما هو في الصفحة
  const mid = document.createElement("span");
  mid.className = "mushaf-head-mark";
  if (surahLabel) {
    mid.classList.add("mushaf-head-surah");
    mid.textContent = surahLabel;
  } else {
    mid.setAttribute("aria-hidden", "true");
    mid.textContent = "\u06DE";
  }
  const h = document.createElement("span");
  h.className = "mushaf-head-cell";
  h.textContent = "الحزب " + arabicDigits(hizb || 1);
  head.append(j, mid, h);
  return head;
}

// 1.70 — النطة لآية من خانة الصفحة: «٢:٢٥٥»
window.IqraGoToAyah = function (surah, ayah) {
  const list = localChapter(surah);
  if (!list || !list.length) return false;
  const v = list.filter((x) => Number(x.verse_number) === Number(ayah))[0] || list[0];
  const done = () => {
    const node = mushafPaper.querySelector('.m-ayah[data-surah="' + surah + '"][data-ayah="' + v.verse_number + '"]');
    if (node) {
      node.scrollIntoView({ block: "center" });
      node.classList.add("is-hit");
      setTimeout(() => node.classList.remove("is-hit"), 1300);
    }
  };
  const p = loadMushafPage(v.page_number);
  if (p && typeof p.then === "function") p.then(done); else setTimeout(done, 200);
  return true;
};

// رقم الصفحة داخل زخرفة صغيرة في أسفل الصفحة
function mushafFootNode(page) {
  const foot = document.createElement("div");
  foot.className = "mushaf-foot";
  const orn = document.createElement("span");
  orn.className = "page-ornament";
  const num = document.createElement("span");
  num.className = "page-ornament-num";
  num.textContent = arabicDigits(page);
  orn.appendChild(num);
  foot.appendChild(orn);
  return foot;
}

function renderMushafPage(page, verses) {
  mushafPaper.innerHTML = "";
  let chapter = 0;
  let body = null;
  const first = verses[0] || {};

  mushafPaper.appendChild(mushafHeadNode(first.juz_number, first.hizb_number,
    first.chapter_id ? surahNameOf(first.chapter_id) : ""));

  verses.forEach((v) => {
    if (v.chapter_id !== chapter) {
      chapter = v.chapter_id;
      // شريط عنوان السورة في بداية كل سورة
      const band = document.createElement("div");
      band.className = "mushaf-surah-band";
      const name = document.createElement("span");
      name.className = "band-name";
      name.textContent = "سُورَةُ " + surahNameOf(chapter);
      band.appendChild(name);
      mushafPaper.appendChild(band);
      body = document.createElement("div");
      body.className = "mushaf-body";
      mushafPaper.appendChild(body);
    }
    body.appendChild(buildMushafAyah(v));
    /* 2.16 — شيلنا زرار «السورة التالية» من جوه وضع المصحف: التنقل بين
       السور موجود في الشريط اللي تحت، والزرار العائم كان زيادة. */
  });

  mushafPaper.appendChild(mushafFootNode(page));
  mushafPaper.scrollTop = 0;
  fitMushafText();
}

// حجم نص الصفحة يتبع عرضها، ويكبر لحد ما الصفحة تتملى زي المطبوع.
// ده بيغيّر حجم الحرف بس، والكلمات نفسها زي ما الـAPI رجّعتها بالظبط.
function fitMushafText() {
  if (!mushafPaper) return;
  const body = mushafPaper.querySelector(".mushaf-body");
  const w = mushafPaper.clientWidth || 320;
  // مقاس ثابت لكل عرض، زي المصحف المطبوع: نفس الحرف في كل صفحة
  // 1.13 — كبّرنا الخط: كان w/22 (١٦px على ٣٦٠) وبقى w/18 (٢٠px)، والسقف ٢٦.
  // التصغير التلقائي لسه بيشتغل لو الصفحة مليانة، فمفيش كلام بيطلع برّه الورقة.
  // زرّا A+ / A- بيغيّروا --ayah-font، والمصحف كان بيتجاهلهم لأنه بيحسب مقاسه
  // من عرض الورقة. بقى بياخد نفس نسبة التكبير بتاعتهم فوق المقاس الأساسي.
  /* vc179 — زرّا A+ / A- بقوا يشتغلوا في المصحف بجد: قبل كده كانوا
     مقفولين بين ١٦ و١٩px فمكانوش بيفرقوا. دلوقتي المصحف بياخد نفس نسبة
     الزرار (١٢–٤٠ في باقي الشاشات)، والورقة بتسكرول لو النص كبر بدل ما
     يتضغط، والتشكيل وأرقام الآيات بيكبروا معاه لأنها بـ em. */
  const scale = Math.max(0.55, Math.min(1.8, (Number(ayahFontSize) || DEFAULT_FONT) / DEFAULT_FONT));
  // 1.57 — الصفحة بقت أكبر شوية: المقاس الأساسي من عرض الورقة زاد
  // 1.73 — سقف المقاس 17px: أكبر من كده الفراغات بين الكلمات بتوسع في السطور
  // القصيرة (الفاتحة)، وأصغر من 15 بيتعب العين.
  // 1.93 — كبّرنا خط المصحف شوية لراحة العين: الأساس من w/15.2 لـ w/14.4،
  // والسقف من ١٧ لـ ١٩، وأرضية التصغير من ١٥ لـ ١٦. لسه في تصغير تلقائي
  // لو الصفحة مليانة، فمفيش كلام بيطلع برّه الورقة، والتشكيل زي ما هو.
  const baseSize = Math.max(16, Math.min(19, Math.round(w / 14.4)));
  let size = Math.round(Math.max(13, Math.min(26, Math.round(baseSize * scale))));
  const apply = (v) => mushafPaper.style.setProperty("--mushaf-font", v + "px");
  apply(size);
  if (!body) return;

  /* vc179 — لو المستخدم كبّر، منصغّرش عشان رغبته: الورقة تسكرول بدل كده. */
  if (scale > 1.01) return;

  // نصقلّله بس لو الصفحة فيها آيات كتير وطلعت برّه الورقة
  let guard = 0;
  // 1.70 — مش بنصغّر أقل من ١٥px: لو الصفحة مليانة بجد، الورقة بتسكرول
  // شوية بدل ما القراءة تبقى مضغوطة.
  const minSize = scale < 0.99 ? 13 : 16;
  while (guard++ < 20 && size > minSize && body.scrollHeight > body.clientHeight + 2) {
    size -= 1;
    apply(size);
  }
  // وبعدين نكبّر لو فيه مكان فاضي، لحد السقف
  let grow = 0;
  while (grow++ < 8 && size < 19 && scale >= 0.99) {
    apply(size + 1);
    if (body.scrollHeight > body.clientHeight + 2) { apply(size); break; }
    size += 1;
  }

  /* vc179 — لو النص أكبر من الورقة، بنعمل تلاشي خفيف عند الحد السفلي
     عشان السطر اللي بيتقطع يبان إن تحته باقي بيتسكرول، مش نص مقطوع. */
  body.classList.toggle("is-scroll", body.scrollHeight > body.clientHeight + 2);
}

// نجعل صفحة المصحف بارتفاع الشاشة كي لا يختفي شريط الصفحات
// 1.14 — الحساب القديم كان بياخد الرأس والفوتر بس، فشريط الصفحات
// (التالية/السابقة) كان بيقع ورا شريط التابات السفلي ومش بيتلمس.
// بقى بياخد المساحة اللي فوق المصحف فعلًا + شريط التابات.
function layoutMushaf() {
  if (!mushaf || mushaf.hidden) return;
  const nav = document.getElementById("tabbar");
  const navH = nav ? nav.offsetHeight : 60;
  const top = Math.max(0, Math.round(mushaf.getBoundingClientRect().top));
  const avail = window.innerHeight - top - navH - 10;
  mushaf.style.height = Math.max(260, avail) + "px";
  // 1.71 — المقاس بيتحسب بعد ما ارتفاع الورقة يتحدد، عشان الصفحة تتملى فعلًا
  fitMushafText();
}

function updatePageChrome(page) {
  if (pageInput) pageInput.value = String(page);
  if (prevPageBtn) prevPageBtn.disabled = page <= 1;
  if (nextPageBtn) nextPageBtn.disabled = page >= TOTAL_PAGES;
}

// ---------- فتح صفحة ----------
async function loadMushafPage(page, opts) {
  opts = opts || {};
  page = clampPage(page);
  const token = ++mushafRequest;

  stopAyahAudio();   // 1.16 — نفس الحكاية عند تقليب الصفحة
  navTab("read");
  home.hidden = true;
  reader.hidden = true;
  mushaf.hidden = false;
  tasbeehContainer.hidden = true;
  scrollInfo.hidden = true;
  window.scrollTo(0, 0);

  mushafPage = page;
  storage.set("mushafPage", page);
  showReadHint();
  startReadClock();
  setReadMode("mushaf");
  setView({ type: "mushaf", page: page });
  updatePageChrome(page);
  layoutMushaf();
  window.iqraSetTitle("المصحف · صفحة " + arabicDigits(page));
  window.__readTitle = titleText.textContent;

  if (!pageCache[page]) mushafSkeleton(page);
  var watchdog = setTimeout(function () {
    if (token !== mushafRequest) return;
    if (renderedPage && renderedPage.page === page) return;
    if (mushafPaper.querySelector(".skeleton")) mushafError(page);
  }, 12000);

  let verses;
  try {
    verses = await fetchMushafPage(page);
  } catch (err) {
    clearTimeout(watchdog);
    if (token === mushafRequest) mushafError(page);
    return;
  }
  clearTimeout(watchdog);
  if (token !== mushafRequest) return;

  renderMushafPage(page, verses);
  renderedPage = { page: page, verses: verses };
  if (opts.ayah) revealMushafAyah(opts.ayah, opts.flash);
  trackPosition();
}

function goToPage(page) {
  const target = clampPage(page);
  if (target === mushafPage && renderedPage && renderedPage.page === target) return;
  loadMushafPage(target, {});
}

function nextPage() { if (mushafPage < TOTAL_PAGES) goToPage(mushafPage + 1); }
function prevPage() { if (mushafPage > 1) goToPage(mushafPage - 1); }

// ---------- التبديل بين الوضعين ----------
function currentSurahAyah() {
  if (mushaf && !mushaf.hidden) {
    const node = topVisibleNode(mushafPaper, ".m-ayah");
    if (node) return { surahId: Number(node.dataset.surah), ayah: Number(node.dataset.ayah) };
    if (renderedPage && renderedPage.verses.length) {
      const v = renderedPage.verses[0];
      return { surahId: v.chapter_id, ayah: v.verse_number };
    }
  } else if (reader && !reader.hidden) {
    const node = topVisibleNode(reader, ".ayah");
    if (node) {
      const surahId = Number(node.dataset.surah) || (lastView.type === "surah" ? lastView.surahId : 0);
      return { surahId: surahId, ayah: Number(node.dataset.ayah) };
    }
  }
  const pos = getPosition();
  if (pos && pos.surahId) return { surahId: pos.surahId, ayah: pos.ayah };
  return null;
}

function pageOfCurrentReading() {
  if (mushaf && !mushaf.hidden) return mushafPage;
  const node = reader && !reader.hidden ? topVisibleNode(reader, ".ayah") : null;
  if (node && node.dataset.page) return clampPage(node.dataset.page);
  const pos = getPosition();
  if (pos && pos.page) return clampPage(pos.page);
  return 1;
}

function toggleReadingMode() {
  rememberReadState();
  if (readMode === "mushaf" || (mushaf && !mushaf.hidden)) {
    const at = currentSurahAyah();
    setReadMode("surah");
    if (at && at.surahId) {
      loadSurah(at.surahId, surahNameOf(at.surahId), { ayah: at.ayah, flash: false });
    } else {
      showHome();
    }
    return;
  }
  const page = pageOfCurrentReading();
  const at = currentSurahAyah();
  setReadMode("mushaf");
  loadMushafPage(page, { ayah: at && at.ayah ? at.ayah : 0, flash: false });
}

async function openSurahInMushaf(surahId) {
  const page = await surahStartPage(surahId);
  setReadMode("mushaf");
  loadMushafPage(page, {});
}

// ---------- Wire up ----------
menuBtn.addEventListener("click", () => toggleMenu());
themeBtn.addEventListener("click", toggleTheme);
if (homeBtn) homeBtn.addEventListener("click", showHome);
fontUpBtn.addEventListener("click", () => changeFontSize(2));
fontDownBtn.addEventListener("click", () => changeFontSize(-2));
bmCircle.addEventListener("click", goToBookmark);
if (modeBtn) modeBtn.addEventListener("click", toggleReadingMode);
const menuModeBtn = document.getElementById("menuModeBtn");
if (menuModeBtn) menuModeBtn.addEventListener("click", () => {
  toggleReadingMode();
  if (typeof toggleMenu === "function") toggleMenu(false);
});
resumeBtn.addEventListener("click", resumeReading);
prevPageBtn.addEventListener("click", prevPage);
nextPageBtn.addEventListener("click", nextPage);

// 1.70 — الخانة بتاخد رقم صفحة، أو «٢:٢٥٥» (سورة:آية) وتوديك على صفحتها
function parseJump(raw) {
  const s = String(raw || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim();
  const m = s.match(/^(\d{1,3})\s*[:\/\-\s]\s*(\d{1,3})$/);
  if (m) return { surah: Number(m[1]), ayah: Number(m[2]) };
  return null;
}
pageInput.addEventListener("change", () => {
  const j = parseJump(pageInput.value);
  if (j && typeof window.IqraGoToAyah === "function") { window.IqraGoToAyah(j.surah, j.ayah); return; }
  goToPage(pageInput.value);
});
pageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); pageInput.blur(); goToPage(pageInput.value); }
});

// أسهم الكيبورد لتقليب الصفحات (من اليمين لليسار: يمين = السابقة)
document.addEventListener("keydown", (e) => {
  if (mushaf.hidden) return;
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); nextPage(); }
  else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); prevPage(); }
});

// سحب الصفحة بالإصبع
let swipeStart = null;
mushafPaper.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse") return;
  swipeStart = { x: e.clientX, y: e.clientY, t: Date.now() };
}, { passive: true });
mushafPaper.addEventListener("pointerup", (e) => {
  if (!swipeStart) return;
  const dx = e.clientX - swipeStart.x;
  const dy = e.clientY - swipeStart.y;
  const dt = Date.now() - swipeStart.t;
  swipeStart = null;
  if (dt > 900 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  if (dx > 0) nextPage(); else prevPage();
}, { passive: true });

// نحفظ الموضع قبل مغادرة الصفحة
window.addEventListener("resize", layoutMushaf);
window.addEventListener("orientationchange", layoutMushaf);
window.addEventListener("pagehide", trackPosition);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    trackPosition();
    stopReadClock();
    // 1.77 — الخروج من البرنامج بيوقف آية الآية الواحدة (السورة بتكمل)
    if (typeof window.IqraAyahStop === "function") window.IqraAyahStop();
  } else if (!reader.hidden || !mushaf.hidden) {
    startReadClock();
  }
});
overlay.addEventListener("click", () => toggleMenu(false));
surahSearch.addEventListener("input", (e) => renderSurahList(e.target.value));
window.addEventListener("scroll", scheduleSaveScroll, { passive: true });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidebar.classList.contains("open")) toggleMenu(false);
});

// ---------- «صلى على النبي ﷺ»: عدّاد ----------
// 1.14 — كان سطر ثابت شكله زرار ومش بيعمل حاجة. بقى يعدّ الصلوات
// ويحفظ العدد على الجهاز، من غير أي تغيير في الصيغة نفسها.
function initSalatBox() {
  const box = document.getElementById("salatBox");
  if (!box) return;
  /* 2.07 — السطر ده بقى للعرض والقراءة بس: مفيش عدّ ولا ضغطة مطوّلة.
     العدّاد التفاعلي اتنقل لسكشن «ميزاني». */
  const render = () => {
    const n = Number(storage.get("salatCount", 0)) || 0;
    box.innerHTML = 'صلى على النبي ﷺ<span class="salat-count'
      + (n ? "" : " is-zero") + '" aria-hidden="true">'
      + arabicDigits(n) + "</span>";
    box.setAttribute("aria-label", "صلى على النبي ﷺ — العدد: " + n);
  };
  render();
}

// ---------- 2.12: شكل «راديو» للمشغل الكبير في تاب الاستماع ----------
// نفس هوية الشريط الصغير: كارت بحواف دايرة، مؤشر إيكولايزر حي، اسم السورة
// والقارئ، شريط تقدم دهبي، وأزرار مدورة (سابق/تشغيل-إيقاف/تالي/وقف).
window.iqraPlayIcon = function (btn, playing) {
  if (!btn) return;
  btn.innerHTML = playing
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 5h2.6v14H9.2zM13.2 5h2.6v14h-2.6z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  btn.setAttribute("aria-label", playing ? "إيقاف مؤقت" : "تشغيل");
  btn.classList.toggle("is-playing", !!playing);
};

window.iqraDecoratePlayer = function (bar) {
  if (!bar || bar.dataset.radio === "1") return;
  bar.dataset.radio = "1";
  bar.classList.add("radio-card");

  const text = bar.querySelector(".sp-now-text");
  if (text && !bar.querySelector(".radio-head")) {
    const head = document.createElement("div");
    head.className = "radio-head";
    const eq = document.createElement("div");
    eq.className = "mini-eq";
    eq.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) eq.appendChild(document.createElement("span"));
    text.parentNode.insertBefore(head, text);
    head.appendChild(eq);
    head.appendChild(text);
  }

  // vc203 — موجات الراديو: أعمدة صوت تحت اسم السورة، بتتحرك وقت التشغيل بس
  const waveHost = bar.querySelector(".sp-now-text");
  if (waveHost && !waveHost.querySelector(".mini-wave")) {
    const wave = document.createElement("div");
    wave.className = "mini-wave";
    wave.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 16; i++) wave.appendChild(document.createElement("i"));
    waveHost.appendChild(wave);
  }

  const ICONS = {
    PrevBtn: '<path d="M5.6 5l9.2 7-9.2 7z"/><rect x="15.8" y="5" width="2" height="14" rx="1"/>',
    NextBtn: '<path d="M18.4 5l-9.2 7 9.2 7z"/><rect x="6.2" y="5" width="2" height="14" rx="1"/>',
    StopBtn: '<path d="M7.05 5.64l4.95 4.95 4.95-4.95 1.41 1.41-4.95 4.95 4.95 4.95-1.41 1.41-4.95-4.95-4.95 4.95-1.41-1.41 4.95-4.95-4.95-4.95z"/>'
  };
  Object.keys(ICONS).forEach((suffix) => {
    const btn = bar.querySelector('[id$="' + suffix + '"]');
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[suffix] + "</svg>";
  });

  const play = bar.querySelector('[id$="PlayBtn"]');
  if (play && !play.querySelector("svg")) {
    window.iqraPlayIcon(play, bar.dataset.state === "playing");
  }
};

// ---------- Init ----------
function init() {
  applyTheme(storage.get("theme", "default"));
  applyFontSize();
  applyMode();
  mushafPage = clampPage(storage.get("mushafPage", 1));
  initTasbeeh();
  initSalatBox();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitTasbeehLabels);
  }
  loadBookmark();
  initReciters();
  initStopMark();
  initTimeSheet();
  initNotifications();
  initAbout();
  renderSurahList();
  loadQuranText();
  initOnboarding();
  restoreLastView();
  updateResumeCard();
}


// ===============================================================
// 1.3 — الورد اليومي، القارئ، التعريف، وعلامة الوقفة
// ===============================================================

// ---------- رسالة تأكيد قصيرة ----------
let toastTimer = null;
/* 1.0/vc168 — إخفاء التوست فورًا (شيت حفظ الوقفة بيستخدمها عشان توست
   «وقفتي هنا» ميفضلش ظاهر فوق الشيت). */
window.iqraHideToast = function () {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.classList.remove("show");
  toastEl.hidden = true;
};

function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.hidden = false;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
    toastEl.hidden = true;
  }, 1300);
}

// ---------- القارئ ----------
// كل هؤلاء موجودون على cdn.islamic.network/quran/audio/128/<id>/<ayahId>.mp3
const RECITERS = [
  // كل شيخ عنده مصدرين: آية بآية (everyayah أو islamic.network) وسورة كاملة (mp3quran).
  // الاختيار واحد في كل التطبيق: شاشة الاستماع ومشغل السور الكاملة بيقروا نفس القيمة.
  { id: "ar.alafasy", name: "مشاري العفاسي",
    surah: "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/" },
  { id: "ar.husary", sheikh: "husary", variant: 0, name: "محمود خليل الحصري — مرتل",
    surah: "https://cdn.mp3quran.net/audio/mahmoud-husary/r5/" },
  /* vc177 — المنشاوي بقى له أكتر من رواية: المرتل والمجوّد (اللي الناس
     بتقصده بكلمة «المنشاوي»)، والتسجيل القديم ١٣٨٧هـ فضل زي ما هو بس
     اتسمّى باسمه الحقيقي عشان ما يبقاش هو «المنشاوي» الافتراضي.
     الأربع نسخ اتأكدوا ١١٤/١١٤ سورة (206 + audio/mpeg). */
  { id: "ar.minshawi", sheikh: "minshawi", variant: 2, name: "محمد صديق المنشاوي — تسجيل ١٣٨٧هـ",
    surah: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r4/" },
  { id: "ar.minshawi.murattal", sheikh: "minshawi", variant: 0, name: "محمد صديق المنشاوي — مرتل",
    surah: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/",
    noAyah: true },
  { id: "ar.minshawi.mujawwad", sheikh: "minshawi", variant: 1, name: "محمد صديق المنشاوي — مجوّد",
    surah: "https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/",
    noAyah: true },
  /* vc177 — ناصر القطامي: ١١٤/١١٤ سورة متأكدين (206 + audio/mpeg). */
  { id: "ar.qatami", name: "ناصر القطامي",
    surah: "https://cdn.mp3quran.net/audio/nasser-qatami/r1/",
    noAyah: true },
  /* vc178 — محمد عبد الوهاب الطنطاوي: مش موجود على mp3quran خالص، والمصحف
     المرتل الكامل (001.mp3…114.mp3) موجود على archive.org. اتأكدنا ١١٤/١١٤:
     206 + audio/mpeg، والمُدد مضبوطة على الترقيم (002 ≈ ١١٣ دقيقة،
     036 ≈ ١٣ دقيقة، 114 ≈ ٢٧ ثانية). فيه نفس التسجيل مرفوع تاني على
     archive.org فبنستخدمه كمرآة لو الأول وقع. */
  { id: "ar.tantawi", sheikh: "tantawi", variant: 0, name: "محمد عبد الوهاب الطنطاوي — مرتل",
    surah: "https://archive.org/download/555555555555555555alfirdwsiy2018_gmail_002_201806/",
    surahMirror: "https://archive.org/download/k18_gkmail_002_201k/",
    noAyah: true },
  /* vc179 — شعبان الصياد: على mp3quran عنده جزء من المصحف بس. عدّينا الـ١١٤
     سورة واحد واحد: ٦٥ بيرجّعوا ٢٠٦ + audio/mpeg، و٤٩ بيرجّعوا ٣٠٢ على
     ملفات المنشاوي (يعني مش موجودين عنده خالص)، فمش بنحطهم. الناقص مش
     بيظهر في اللستة أصلاً، والبادج بيقول العدد. */
  { id: "ar.shabansayyad", sheikh: "shaban", variant: 0, name: "شعبان الصياد — مرتل", noAyah: true,
    partial: "جزئي · ٦٥ سورة",
    surah: "https://cdn.mp3quran.net/audio/shaban-sayyad/r1/",
    surahList: [2,3,4,5,6,7,9,10,11,12,13,16,17,19,20,21,
      22,24,26,27,28,29,32,33,35,38,40,41,42,43,45,46,
      47,52,53,54,59,60,67,68,69,77,78,79,80,81,82,87,
      88,89,90,91,92,94,95,96,97,98,99,100,101,102,103,104,
      105], },
  { id: "ar.shaatree", name: "أبو بكر الشاطري",
    surah: "https://cdn.mp3quran.net/audio/abubakr-shatri/r1/" },
  { id: "ar.mahermuaiqly", name: "ماهر المعيقلي — مجوّد",
    surah: "https://cdn.mp3quran.net/audio/maher-muaiqly/r3/" },
  { id: "ar.abdulbasitmurattal", sheikh: "abdulbasit", variant: 0, name: "عبدالباسط عبدالصمد — مرتل",
    everyayah: "Abdul_Basit_Murattal_192kbps",
    surah: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/" },
  /* vc184 — المجوّد بقى جنب المرتل في قايمة القراء (كان في تاب التلاوات).
     نفس سيرفر صفحة mp3quran/ar/basit_mjwd، ١١٤/١١٤ سورة متأكدين. */
  { id: "ar.abdulbasitmujawwad", sheikh: "abdulbasit", variant: 1, name: "عبدالباسط عبدالصمد — مجوّد", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/" },
  { id: "ar.mahmoudalialbanna", sheikh: "banna", variant: 0, name: "محمود علي البنا — مرتل",
    everyayah: "mahmoud_ali_al_banna_32kbps",
    surah: "https://cdn.mp3quran.net/audio/mahmoud-banna/r1/" },
  // ياسر الدوسري آية بآية من EveryAyah (cdn.islamic.network مفيهوش تسجيله).
  { id: "ar.yasseraldosari", name: "ياسر الدوسري",
    everyayah: "Yasser_Ad-Dussary_128kbps",
    surah: "https://cdn.mp3quran.net/audio/yasser-dosari/r1/" },
  // محمد محمود الطبلاوي: آية بآية من EveryAyah (128kbps) والسورة كاملة من mp3quran (مرتل r1).
  { id: "ar.tablaway", sheikh: "tablawi", variant: 0, name: "محمد محمود الطبلاوي — مرتل",
    everyayah: "Mohammad_al_Tablaway_128kbps",
    surah: "https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/" },
  // مصطفى إسماعيل: السورة كاملة من mp3quran (١١٤ سورة كلها موجودة)،
  // وآية بآية من EveryAyah للسور اللي عنده بس (٣–٤٥ ناقصة عنده).
  // 1.0/vc166 — بيتشال من قايمة قرّاء الآية: عنده ١، ٢، ٤٦–١١٤ بس،
  // يعني أغلب القرآن (٣–٤٥) مش متاح آية بآية. لسه في مشغل السور الكاملة.
  { id: "ar.mustafaismail", name: "مصطفى إسماعيل — مجوّد", hideAyah: true,
    everyayah: "Mustafa_Ismail_48kbps",
    everyayahGaps: [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45],
    surah: "https://cdn.mp3quran.net/audio/mustafa-ismail/r2/" },
  // كامل يوسف البهتيمي: مش موجود لا في mp3quran ولا EveryAyah (اتأكدنا من
  // الاتنين). اللي متاح منه سور كاملة من qoranway (١٦ سورة)، وأسماء
  // الملفات عندهم «2.mp3» مش «002.mp3» فبنقول للمشغل ما يزوّدش أصفار.
  // 1.0/vc165 — اتأكدنا ١٥ ديسمبر: مفيش عنده آية بآية على أي مصدر
  // (islamic.network بيرجّع 403 ومعندوش إصدار صوتي باسمه، وeveryayah مفيهوش
  // تسجيله). فبيتشال من قايمة قرّاء الآية ويفضل في مشغل السور الكاملة.
  { id: "ar.bahtimi", name: "كامل البهتيمي", noAyah: true,
    surah: "https://media.qoranway.com/qoraa/mp3s/bahteemi1/",
    surahPad: false,
    surahList: [2,3,12,13,14,17,18,20,22,25,27,33,48,86,90,91] },
  /* vc178 — الشحات محمد أنور اتشال بقرار المستخدم، ورجع في vc185 بطلبه
     (رسالة ١٤٤٨٧١٦٩١). كود المصدر البديل (surahMirror) اللي اتعمل عشانه
     في vc176 فضل زي ما هو وبيستخدمه الطنطاوي وباقي القراء. */
  /* 2.23 — عبد المنعم الطوخي: مفيش مصحف كامل ليه على أي مصدر آلي
     (islamic.network / mp3quran / everyayah كلهم مالهموش). اللي موجود
     ١٤ سورة من archive.org، كل رابط اتأكد 206 + audio/mpeg. جزئي. */
  { id: "ar.abdulmonemeltokhy", name: "عبد المنعم الطوخي", noAyah: true, partial: "جزئي · ١٤ سورة", hideFromPicker: true,
    surah: "https://archive.org/download/way2sona_20160405_2200/",
    surahPad: false,
    surahList: [2,3,7,8,11,19,21,22,36,59,66,90,91,106],
    files: {
      2: "https://archive.org/download/way2sona_20160405_2200/008-_2.mp3",
      3: "https://archive.org/download/way2sona_20160405_2200/004-.mp3",
      7: "https://archive.org/download/way2sona_20160405_2200/005-_2.mp3",
      8: "https://archive.org/download/way2sona_20160405_2200/007-_2.mp3",
      11: "https://archive.org/download/way2sona_20160405_2200/014-_2.mp3",
      19: "https://archive.org/download/way2sona_20160405_2200/013-_2.mp3",
      21: "https://archive.org/download/way2sona_20160405_2200/006-_2.mp3",
      22: "https://archive.org/download/way2sona_20160405_2200/009-_2.mp3",
      36: "https://archive.org/download/way2sona_20160405_2200/015-_2.mp3",
      59: "https://archive.org/download/way2sona_20160405_2200/011-.mp3",
      66: "https://archive.org/download/way2sona_20160405_2200/002-_2.mp3",
      90: "https://archive.org/download/way2sona_20160405_2200/001-_2.mp3",
      91: "https://archive.org/download/way2sona_20160405_2200/012-_2.mp3",
      106: "https://archive.org/download/way2sona_20160405_2200/003-_2.mp3"
    } },
  /* vc181 — المصاحف المجودة الكاملة من mp3quran (مصدر التطبيق نفسه).
     كل واحد منهم اتأكد سورة سورة: ١١٤/١١٤ ملف بيرجّع 200 + audio/mpeg
     وحجمه أكبر من ١٠٠ كيلوبايت (HEAD مرة وGET range مرة للتأكيد).
     مفيش آية بآية عندهم، فبيدخلوا مشغل السور الكاملة بس. */
  { id: "ar.husary.mujawwad", sheikh: "husary", variant: 1, name: "محمود خليل الحصري — مجوّد", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/mahmoud-husary/r2/" },
  { id: "ar.banna.mujawwad", sheikh: "banna", variant: 1, name: "محمود علي البنا — مجوّد", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/mahmoud-banna/r2/" },
  { id: "ar.tablaway.mujawwad", sheikh: "tablawi", variant: 1, name: "محمد محمود الطبلاوي — مجوّد", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/muhammad-tablawi/r2/" },
  { id: "ar.saber.mujawwad", name: "صابر عبدالحكم — مجوّد", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/saber-abdulhakam/r5/" },
  /* vc185 — الشحات محمد أنور — المصحف المرتل كامل ١١٤ سورة (حفص عن عاصم).
     من way2quran (media.way2quran.com)، وكل الـ١١٤ رابط اتأكد: ٢٠٦ + audio/mpeg.
     مفيش نسخة مجوّدة كاملة له على المصادر اللي اتفحصت، فمفيش صف مجوّد. */
  { id: "ar.shahatanwar", sheikh: "shahatanwar", variant: 0, name: "الشحات محمد أنور — مرتل", noAyah: true,
    surah: "https://media.way2quran.com/al-shahat-muhammad-anwar/hafs-an-asim/" },

  /* vc185 — أحمد نعينع: المرتل من mp3quran (١١٤/١١٤) والمجوّد من assabile
     (١١٤/١١٤، كل رابط اتأكد ٢٠٦ + audio/mpeg). */
  { id: "ar.naina", sheikh: "naina", variant: 0, name: "أحمد نعينع — مرتل", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/ahmad-naina/r1/" },
  { id: "ar.naina.mujawwad", sheikh: "naina", variant: 1, name: "أحمد نعينع — مجوّد", noAyah: true,
    surah: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/",
    surahList: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114],
    files: {
      1: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-001-al-fatiha-26886-1532.mp3",
      2: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-002-al-baqara-26884-6345.mp3",
      3: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-003-al-i-mran-26883-4394.mp3",
      4: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-004-an-nisa-26881-7111.mp3",
      5: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-005-al-mai-dah-26880-9486.mp3",
      6: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-006-al-ana-m-26879-9974.mp3",
      7: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-007-al-a-raf-26878-7179.mp3",
      8: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-008-al-anfal-26877-4711.mp3",
      9: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-009-at-tawbah-26885-6582.mp3",
      10: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-010-younes-26875-9446.mp3",
      11: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-011-houd-26873-5087.mp3",
      12: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-012-youssef-26870-5025.mp3",
      13: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-013-ar-ra-d-26871-8183.mp3",
      14: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-014-ibrahim-26869-819.mp3",
      15: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-015-al-hijr-26872-2643.mp3",
      16: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-016-an-nahl-26867-1387.mp3",
      17: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-017-al-isra-26874-6214.mp3",
      18: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-018-al-kahf-26863-7334.mp3",
      19: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-019-maryam-26864-4627.mp3",
      20: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-020-taha-26862-8051.mp3",
      21: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-021-al-anbiya-26865-3143.mp3",
      22: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-022-al-hajj-26866-2773.mp3",
      23: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-023-al-moueminoun-26868-9616.mp3",
      24: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-024-an-nour-26876-8297.mp3",
      25: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-025-al-fourqane-26882-8641.mp3",
      26: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-026-as-shua-raa-26887-4216.mp3",
      27: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-027-an-naml-26888-2923.mp3",
      28: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-028-al-qasas-26889-2376.mp3",
      29: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-029-al-ankabout-26890-1460.mp3",
      30: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-030-ar-roum-26891-1075.mp3",
      31: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-031-louqman-26892-80.mp3",
      32: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-032-as-sajda-26893-9511.mp3",
      33: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-033-al-ahzab-26894-8409.mp3",
      34: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-034-saba-26895-4708.mp3",
      35: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-035-fater-26896-2654.mp3",
      36: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-036-ya-sin-26897-1182.mp3",
      37: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-037-as-safaat-26898-6096.mp3",
      38: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-038-sad-26899-2269.mp3",
      39: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-039-az-zoumar-26900-2002.mp3",
      40: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-040-ghafer-26901-1120.mp3",
      41: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-041-foussilat-26902-451.mp3",
      42: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-042-asshoura-26903-4645.mp3",
      43: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-043-az-zoukhrouf-26904-6208.mp3",
      44: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-044-ad-doukhan-26905-6666.mp3",
      45: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-045-al-jathiya-26906-4090.mp3",
      46: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-046-al-ahqaf-26907-4504.mp3",
      47: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-047-mouhammad-26908-1376.mp3",
      48: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-048-al-fath-26909-1269.mp3",
      49: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-049-al-houjourat-26910-4478.mp3",
      50: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-050-qaf-26911-862.mp3",
      51: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-051-ad-dariyat-26912-8381.mp3",
      52: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-052-at-tour-26913-3118.mp3",
      53: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-053-an-najm-26914-5257.mp3",
      54: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-054-al-qamar-26915-4726.mp3",
      55: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-055-ar-rahman-26916-9700.mp3",
      56: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-056-al-waqi-a-26917-6790.mp3",
      57: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-057-al-hadid-26918-8942.mp3",
      58: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-058-al-moujadalah-26919-2622.mp3",
      59: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-059-al-hashr-26920-9167.mp3",
      60: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-060-al-moumtahina-26921-401.mp3",
      61: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-061-as-saff-26922-3698.mp3",
      62: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-062-al-joumou-a-26923-9247.mp3",
      63: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-063-al-mounafiqoun-26924-9913.mp3",
      64: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-064-at-taghaboun-26925-2107.mp3",
      65: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-065-at-talaq-26926-3955.mp3",
      66: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-066-at-tahrim-26927-2566.mp3",
      67: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-067-al-moulk-26928-3289.mp3",
      68: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-068-al-qalam-26929-50.mp3",
      69: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-069-al-haqqah-26930-4835.mp3",
      70: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-070-al-maarij-26931-5291.mp3",
      71: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-071-nooh-26932-1171.mp3",
      72: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-072-al-jinn-26933-5287.mp3",
      73: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-073-al-muzzammil-26934-9937.mp3",
      74: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-074-al-muddathir-26935-7379.mp3",
      75: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-075-al-qiyamah-26936-1952.mp3",
      76: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-076-al-insan-26937-4027.mp3",
      77: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-077-al-moursalat-26938-1883.mp3",
      78: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-078-an-naba-26939-3329.mp3",
      79: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-079-an-nazi-at-26940-5297.mp3",
      80: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-080-abasa-26941-6361.mp3",
      81: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-081-at-takwir-26942-4192.mp3",
      82: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-082-al-infitar-26943-3677.mp3",
      83: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-083-al-moutaffifin-26944-9480.mp3",
      84: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-084-al-inshiqaq-26945-9450.mp3",
      85: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-085-al-bourouj-26946-8403.mp3",
      86: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-086-at-tariq-26947-9179.mp3",
      87: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-087-al-ala-26948-6239.mp3",
      88: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-088-al-ghashiya-26949-7345.mp3",
      89: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-089-al-fajr-26950-1801.mp3",
      90: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-090-al-balad-26951-5405.mp3",
      91: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-091-ash-shams-26952-7746.mp3",
      92: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-092-al-layl-26953-5500.mp3",
      93: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-093-ad-dhuha-26954-4651.mp3",
      94: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-094-ash-sharh-26955-7658.mp3",
      95: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-095-at-tin-26956-7607.mp3",
      96: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-096-al-alaq-26957-8607.mp3",
      97: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-097-al-qadr-26958-224.mp3",
      98: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-098-al-bayyinah-26959-896.mp3",
      99: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-099-al-zalzalah-26960-8657.mp3",
      100: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-100-al-adiyat-26961-5059.mp3",
      101: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-101-al-qariah-26962-6188.mp3",
      102: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-102-at-takathour-26963-9829.mp3",
      103: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-103-al-asr-26964-346.mp3",
      104: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-104-al-humaza-26965-6125.mp3",
      105: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-105-al-fil-26966-7208.mp3",
      106: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-106-quraish-26967-2298.mp3",
      107: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-107-al-maun-26968-151.mp3",
      108: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-108-al-kawtar-26969-9091.mp3",
      109: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-109-al-kafiroune-26970-5627.mp3",
      110: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-110-an-nasr-26971-5449.mp3",
      111: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-111-al-masad-26972-5452.mp3",
      112: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-112-al-ikhlas-26973-9820.mp3",
      113: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-113-al-falaq-26974-9126.mp3",
      114: "https://media.assabile.com/assabile/recitations_7892537823/mp3/ahmed-nuinaa/ahmed-nuinaa-114-an-nas-26975-4932.mp3"
    } },
  /* vc186 — محمد أيوب: مرتل (r1) وتلاوة مميزة (r2) من mp3quran، ١١٤/١١٤ لكل واحد.
     مفيش نسخة مجوّدة له على المصدر. */
  { id: "ar.ayyub", sheikh: "ayyub", variant: 0, name: "محمد أيوب — مرتل", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/" },
  { id: "ar.ayyub.special", sheikh: "ayyub", variant: 1, name: "محمد أيوب — تلاوة مميزة", noAyah: true,
    surah: "https://cdn.mp3quran.net/audio/muhammad-ayyub/r2/" },

  /* vc186 — عبد الفتاح الشعشاعي: تسجيلات مجوّدة لـ١٨ سورة بس (way2quran)،
     كل رابط اتأكد ٢٠٠ + audio/mpeg. مفيش مصحف مرتل مرقّم كامل له. */
  { id: "ar.shaashai", sheikh: "shaashai", variant: 1, name: "عبد الفتاح الشعشاعي — مجوّد", noAyah: true, partial: "جزئي · ١٨ سورة",
    surah: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/",
    surahList: [3,4,6,9,12,17,18,23,24,26,27,30,35,41,44,45,48,59],
    files: {
      3: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/003-001.mp3",
      4: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/004-001.mp3",
      6: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/006-001.mp3",
      9: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/009-001.mp3",
      12: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/012-001.mp3",
      17: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/017-001.mp3",
      18: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/018-001.mp3",
      23: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/023-001.mp3",
      24: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/024-001.mp3",
      26: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/026-001.mp3",
      27: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/027-001.mp3",
      30: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/030-001.mp3",
      35: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/035-001.mp3",
      41: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/041-001.mp3",
      44: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/044-001.mp3",
      45: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/045-001.mp3",
      48: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/048-001.mp3",
      59: "https://media.way2quran.com/abdul-fattah-al-shashaay/hafs-an-asim/mujawwad/059-001.mp3"
    } },
  /* vc182 — شعبان الصياد — مجوّد من islamicmix (نفس هوست عمران/رفعت/الطوخي).
     الصفحات اتقريت سورة سورة، وكل رابط اتأكد: ٢٠٦ + audio/mpeg. */
  { id: "ar.shabansayyad.mujawwad", sheikh: "shaban", variant: 1, name: "شعبان الصياد — مجوّد", noAyah: true, partial: "جزئي · ٤٢ سورة",
    surah: "https://media.islamicmix.com/",
    surahList: [2,3,4,5,6,7,8,9,10,12,13,14,17,18,19,22,24,25,27,29,30,33,37,40,43,44,45,48,51,53,54,55,57,58,66,70,72,76,78,85,87,93],
    files: {
      2: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/2/bd000af0-b16c-43d2-8c38-6654b5680e42.mp3",
      3: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/3/e06a11d4-a649-4a6e-9b0d-726fdad1b568.mp3",
      4: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/4/d2efbd19-11c7-405c-a62d-50f9fd6a1f75.mp3",
      5: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/5/bea225e3-d926-4df6-a15a-00362e87549d.mp3",
      6: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/6/66641a71-28d6-44cc-a82e-157ce57e99e1.mp3",
      7: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/7/a3d683e0-2d50-4dde-989b-b516fc7adb79.mp3",
      8: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/8/58de92be-7375-48ab-aa85-b6b01dbb5d37.mp3",
      9: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/9/aba6aafa-8066-4634-bd9c-756d2fe48fcd.mp3",
      10: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/10/617c0abe-9ca2-463d-8ae8-45088d04702c.mp3",
      12: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/12/8f1977b4-980e-455a-b406-9d5292ef8b54.mp3",
      13: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/13/b4e05b18-7eb1-42c2-91e7-9b8d54dc2a55.mp3",
      14: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/14/b426c095-098a-44e9-9800-53025381715b.mp3",
      17: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/17/3e5a1f4a-bac8-47bb-a6ab-d4b491d50284.mp3",
      18: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/18/8fe59c8e-7948-4cfd-9b95-e645b74dad52.mp3",
      19: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/19/80803e0a-2c58-46ff-b9f0-9517413c5f1d.mp3",
      22: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/22/120b3d26-03d5-48f9-bcd8-f8ecde7f3717.mp3",
      24: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/24/7d93d1bd-16d2-4fca-a132-ad07afbf7eb0.mp3",
      25: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/25/29446251-7fe9-4171-bdc8-7f78322821f6.mp3",
      27: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/27/8bfb2267-696f-48cb-9347-7314a3d54d53.mp3",
      29: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/29/d0da751c-ed27-4a4b-afa8-cd5fb2a10cc4.mp3",
      30: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/30/5d06c125-d7cd-4ed3-a867-f11c4be1ec08.mp3",
      33: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/33/b2138f07-08ae-4ddb-93a4-33448196b18a.mp3",
      37: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/37/9c08012f-7c25-43a4-a395-71086611fa2a.mp3",
      40: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/40/828de039-f714-48b2-8d70-d635e1707b4e.mp3",
      43: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/43/bdb0f5b8-0d0b-40da-9d01-82888197d69b.mp3",
      44: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/44/05f5a400-0591-47f4-8324-db1cc1e05423.mp3",
      45: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/45/4bd3df6b-a05e-4291-a4e4-16d2cb442ebd.mp3",
      48: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/48/da99e131-58be-49be-b036-99599322a31e.mp3",
      51: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/51/62c01474-b6ec-4904-bfaf-02ba283f540a.mp3",
      53: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/53/f7cad867-fc16-4f4a-a92f-30a0fc1d524b.mp3",
      54: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/54/9161bd91-32a9-448c-ba76-34d7ebb767f3.mp3",
      55: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/55/298d13c6-943e-4c9a-bb86-4ac2c6e97480.mp3",
      57: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/57/db74463c-71c9-4db8-b242-6f3c879249d9.mp3",
      58: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/58/612a1f08-9f65-458d-8773-cac210952f8d.mp3",
      66: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/66/6f352c74-49b2-4c53-b263-93efdc8c807a.mp3",
      70: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/70/37e25bd0-8696-40f2-bc52-d3212eb81cb0.mp3",
      72: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/72/7dfc3e1c-ceb5-4b9b-85d2-970c18b77235.mp3",
      76: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/76/6efc4b6b-5b54-4c36-8c36-1a80ab521e74.mp3",
      78: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/78/1645ca20-c6c1-40a3-8a08-fb654548c819.mp3",
      85: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/85/64674d96-2e4e-437f-bd68-518da420af64.mp3",
      87: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/87/363a5d60-eeb0-4f0d-80b3-382635a8af75.mp3",
      93: "https://media.islamicmix.com/2c42d1ed-6239-465a-b681-43c2a5f517e3/mujawwad/93/6e5be702-740b-4b18-a8b2-6cbc439981ca.mp3"
    } },
  /* vc182 — محمد عبد الوهاب الطنطاوي — مجوّد من islamicmix (نفس هوست عمران/رفعت/الطوخي).
     الصفحات اتقريت سورة سورة، وكل رابط اتأكد: ٢٠٦ + audio/mpeg. */
  { id: "ar.tantawi.mujawwad", sheikh: "tantawi", variant: 1, name: "محمد عبد الوهاب الطنطاوي — مجوّد", noAyah: true, partial: "جزئي · ٩٦ سورة",
    surah: "https://media.islamicmix.com/",
    surahList: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,46,47,48,49,50,51,52,53,54,55,56,57,58,59,61,62,63,65,66,67,68,69,71,72,73,74,75,76,77,78,79,80,81,82,84,85,86,87,88,89,90,91,93,96,97,98,99,100,103,106,108,110],
    files: {
      1: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/1/e43d4dee-4d1a-43c8-a004-478d75a908cd.mp3",
      2: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/2/4c344349-7e70-4d12-a7e5-2bdd349ee013.mp3",
      3: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/3/6f889421-24be-4738-be36-ec8e68c16386.mp3",
      4: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/4/e1702a51-699d-4401-aba5-b70563e9c949.mp3",
      5: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/5/f8777fdb-a217-4988-8e8f-718264dad9e7.mp3",
      6: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/6/9eee0303-7e72-48b3-9772-88f5142d8e63.mp3",
      7: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/7/2d09e73f-6590-45b4-9645-bbb3a2dee73a.mp3",
      8: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/8/9b91f5e1-9e3a-429e-a599-ef1a222582a6.mp3",
      9: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/9/29375f6e-3775-4033-96ff-082a28a8db84.mp3",
      10: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/10/8dd6199b-58b4-4b94-a784-86e16ec7f334.mp3",
      11: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/11/bedd2053-5dac-4016-9c94-e05c7bb5396a.mp3",
      12: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/12/663d6d6e-7de9-4d20-b31e-1c2e34ae9e16.mp3",
      13: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/13/8524b706-b7b4-44ea-b237-69031ae94d49.mp3",
      14: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/14/5e0f79f6-6661-484d-83a3-0f68d196b9bc.mp3",
      15: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/15/21572448-ece2-402e-8ebb-1071f113ba70.mp3",
      16: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/16/08c283c8-1762-463c-b4da-9d084e32b953.mp3",
      17: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/17/6ab18b9d-1329-462e-a80c-543b38773900.mp3",
      18: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/18/c29b3f5d-5f21-441a-b4d2-216195e450a8.mp3",
      19: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/19/a425f2b5-6d27-40f4-bc6a-be94128fa609.mp3",
      20: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/20/648ebf51-080b-4062-ba2a-de21bb0825e7.mp3",
      21: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/21/3332152a-9b16-4ab5-a69e-580e59b10da4.mp3",
      22: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/22/4511e884-46af-4863-9453-cdd50e2e7a13.mp3",
      23: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/23/6b87e15f-679f-437c-8ab8-9473c0c4d418.mp3",
      24: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/24/5b298fe3-dfe2-4731-a919-840540cfaadc.mp3",
      25: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/25/2254147a-c38f-4f5f-bac9-cd845eacf1cf.mp3",
      26: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/26/a4ad5ae7-8610-432a-b06d-a0bd899a3e1f.mp3",
      27: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/27/34f42ea7-2d42-4658-9e36-a54d67f28311.mp3",
      28: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/28/6b3d3a41-f4d5-4685-84a9-54228126f4f2.mp3",
      29: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/29/5acdadbb-0963-4d0a-af9f-acaa77c0404b.mp3",
      30: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/30/bf8e17c2-0d05-422d-b9e3-64ece9d07681.mp3",
      31: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/31/130353c6-46be-4f8f-8803-43986654b4e0.mp3",
      32: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/32/2cb6e401-c5df-489f-b43e-efb557fbcd56.mp3",
      33: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/33/ab41510e-965e-4c8e-bace-8c441fa08c27.mp3",
      34: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/34/51ec8292-360e-4b71-83d1-2845f95b7bad.mp3",
      35: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/35/14227fdc-99c0-4ab2-88be-904a816a3a25.mp3",
      36: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/36/7f9412d2-7a44-46ab-9f89-91c791f18169.mp3",
      37: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/37/1fb8f31e-9a7e-47bc-888d-edb623b27b25.mp3",
      38: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/38/f81cf3cd-ca89-4dc6-9bac-e7b85431695e.mp3",
      39: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/39/2712afbc-aa79-43f0-baa8-194aebd956bb.mp3",
      40: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/40/c34881c4-fc3d-4708-b20f-faada855fab1.mp3",
      41: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/41/2f6f9123-f81c-4d12-8a4a-485d9ddbf1f6.mp3",
      42: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/42/9d05dcf5-c116-4cbc-acce-5b7aa2be06ef.mp3",
      43: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/43/bf35245b-cd9c-417c-b275-474f1107e50c.mp3",
      44: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/44/4bf74370-39cd-4f96-ac61-24bcaf745463.mp3",
      46: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/46/ce7c445b-a1ce-4505-b4cb-380bad0d80e3.mp3",
      47: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/47/cdc7fa8f-e5c4-4f21-8eca-6a21441d7a65.mp3",
      48: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/48/5c313efb-857f-4924-83b1-930460690fb2.mp3",
      49: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/49/464a1b94-5d70-40b6-b922-28313b6c33ff.mp3",
      50: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/50/7d3352d3-075f-4391-b568-dde0250df5e0.mp3",
      51: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/51/97345015-7511-4d56-9330-6d18fc5b7933.mp3",
      52: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/52/ccadb1c7-35e4-44c2-8c2f-460d7d919b72.mp3",
      53: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/53/e5c17b71-c7e2-4ac7-9705-ef1603ffc39e.mp3",
      54: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/54/eb50fbf7-5204-4529-8f4a-915d03a4fd71.mp3",
      55: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/55/1bd7342e-3d0f-45d9-b454-52a7973f78bb.mp3",
      56: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/56/8ffda61a-60a2-44f5-97dc-6bd5b763cf84.mp3",
      57: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/57/4e0502a9-c238-4e3f-93c1-dbb7d62cd2fe.mp3",
      58: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/58/d49ff477-74f5-4cd2-a3e3-e7a7672d7e4f.mp3",
      59: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/59/8dbd67e8-0219-413c-b07a-55aff1fb9995.mp3",
      61: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/61/b2156c5b-2b3e-4f18-8d12-9881a1e5d189.mp3",
      62: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/62/84b285ce-0639-4576-adf9-a131b79ecf36.mp3",
      63: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/63/84b9784e-9a28-48b5-9d11-ede018b36087.mp3",
      65: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/65/01fec89b-03dd-43bb-a110-cd0d4022a36e.mp3",
      66: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/66/8ccaa466-dc59-4637-ab25-8464802d660f.mp3",
      67: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/67/eb282439-b56e-4a36-b466-1a26109b65d1.mp3",
      68: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/68/6c5fc970-b75f-4caa-914f-87a48d255bd6.mp3",
      69: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/69/a7b7ab52-f2eb-4c90-aefb-8d7da0321948.mp3",
      71: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/71/7ec3c860-e2ee-4593-8b81-238811143bf6.mp3",
      72: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/72/19a840ad-06d2-462e-a386-9a76f2118577.mp3",
      73: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/73/0ff0b646-bbfc-42ea-b9f5-37e78eabce8f.mp3",
      74: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/74/503ba411-5884-406a-baac-fe6a6a6df9ba.mp3",
      75: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/75/865fa587-2530-4eff-84e2-a3a77ace2f34.mp3",
      76: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/76/b47caac3-e835-4c39-965d-0ccdb72f50cb.mp3",
      77: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/77/26676390-b5bf-4d42-ae44-efb44ffa0fa8.mp3",
      78: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/78/014173c8-16f1-4d82-8e14-4f9620666a8f.mp3",
      79: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/79/dcbe5f33-661d-4911-a9a6-1a0904d0b4ca.mp3",
      80: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/80/540d6fd8-33c4-40e5-ac9d-6e19454fb582.mp3",
      81: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/81/3da1508a-cff2-44fb-b87a-48c6aa66b1c8.mp3",
      82: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/82/a7fd30b2-15bb-4293-8ae9-3a3204163e3d.mp3",
      84: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/84/090705f4-cfcd-4abd-ba09-a3919417a642.mp3",
      85: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/85/291bd1ed-f8be-4b9c-b4ba-3e2fe4b3640f.mp3",
      86: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/86/89bd038d-88b2-480e-a1fd-bc47734d8efb.mp3",
      87: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/87/51153fc6-f5a5-46d1-9b5e-c0fa3d9b31d3.mp3",
      88: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/88/57670d52-1a22-42fd-984b-aba4a14f6c26.mp3",
      89: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/89/f3f9b182-9dce-4f9b-b19f-e1079ee67a1f.mp3",
      90: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/90/a7cc7967-727d-4fb5-aa81-5b0445b82c7f.mp3",
      91: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/91/e14da1e8-32b9-43fd-84b8-ac7f4ab67724.mp3",
      93: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/93/dced1755-ee99-4705-a27a-f939eb819fc4.mp3",
      96: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/96/6993f28b-25ae-4e4c-bf6b-855d12427e6a.mp3",
      97: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/97/703671df-8b19-4b83-873f-b9a1a1d487c5.mp3",
      98: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/98/afce7bda-ff42-414d-975c-b01e4102c661.mp3",
      99: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/99/b1a64f16-ea4b-48cd-802f-3e4638dcfdb1.mp3",
      100: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/100/1751d173-4cd4-4ade-8c02-c55323f20208.mp3",
      103: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/103/c7dd4672-2e43-47a8-a6b6-ebca44d44f74.mp3",
      106: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/106/5bdd61d8-31d2-4ff7-9c89-ffb896d2baf7.mp3",
      108: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/108/2cfc2358-e85d-4bdb-a393-9997806e3366.mp3",
      110: "https://media.islamicmix.com/bc163ae4-5c95-46be-9f65-2ddfed3b6d62/mujawwad/110/f3bb0f74-5822-4fef-9e55-a13f6d355f6b.mp3"
    } }
];
const RECITER_KEY = "reciter";
const DEFAULT_RECITER = "ar.alafasy";

/* 1.0/vc166 — قايمة قرّاء الآية: بس اللي مصدره فيه آية بآية فعلاً.
   اللي معندوش خالص (كامل البهتيمي، عبد المنعم الطوخي)
   بيتشال، واللي عنده جزئي وأغلب القرآن ناقص (مصطفى إسماعيل: ٣–٤٥ ناقصة)
   بيتشال كمان. كلهم لسه موجودين في مشغل السور الكاملة لأن سورهم شغالة. */
const AYAH_RECITERS = RECITERS.filter((r) => !r.noAyah && !r.hideAyah && !r.hideFromPicker);

function currentReciterId() {
  const id = storage.get(RECITER_KEY, DEFAULT_RECITER);
  return AYAH_RECITERS.some((r) => r.id === id) ? id : DEFAULT_RECITER;
}

function currentReciterName() {
  const id = currentReciterId();
  const found = AYAH_RECITERS.filter((r) => r.id === id)[0];
  return found ? found.name : "";
}

function recitationUrl(ayahId) {
  const id = currentReciterId();
  const rec = RECITERS.filter((r) => r.id === id)[0] || RECITERS[0];
  // شيوخ عندهم السورة كاملة بس — مفيش ملف آية بآية أصلًا
  if (rec && rec.noAyah) return "";
  if (rec && rec.everyayah) {
    const v = verseById(ayahId);
    if (!v) return "";
    // 1.65 — في شيوخ (زي مصطفى إسماعيل) عندهم آية بآية لسور معيّنة بس
    if (rec.everyayahGaps && rec.everyayahGaps.indexOf(Number(v.chapter_id)) >= 0) return "";
    return "https://everyayah.com/data/" + rec.everyayah + "/"
      + pad3(v.chapter_id) + pad3(v.verse_number) + ".mp3";
  }
  return "https://cdn.islamic.network/quran/audio/128/" + rec.id + "/" + ayahId + ".mp3";
}

function pad3(n) {
  const v = String(Number(n) || 0);
  return v.length >= 3 ? v : ("000" + v).slice(-3);
}

// رقم الآية العام (١..٦٢٣٦) ← سورة وآية، عشان المصادر اللي بتسمّي
// الملفات بـ«سورة+آية» بدل الرقم العام
function verseById(globalId) {
  return (quranById && quranById[Number(globalId)]) || null;
}

// 1.12 — تغيير القارئ من أي مكان بيمشي من هنا: يتخزن، يتحدّث كارت «المزيد»،
// يتحدّث اختيار مشغل السور الكاملة، وتترسم لوحة الاستماع — كله في نفس اللحظة
// بدل ما كل شاشة تستنى التانية.
function setReciter(id) {
  const found = RECITERS.filter((r) => r.id === id)[0];
  if (!found) return false;
  storage.set(RECITER_KEY, id);
  renderReciters();
  // 1.22 — قارئ الآيات مالوش علاقة بشيخ وضع الاستماع: مش بنبلّغ المشغل
  // هنا خالص، عشان اختيار واحد ميجيّرش التاني في أي اتجاه.
  if (window.IqraDeck && typeof window.IqraDeck.render === "function") window.IqraDeck.render();
  return true;
}
window.IqraSetReciter = setReciter;

// حرف الشيخ في البادج الدائري — آخر كلمة في الاسم («الطبلاوي» ← ط)
// عشان ميبقوش كلهم «م» من «محمد». نفس الحرف في كارت المزيد وفي لوحة الاستماع.
function reciterInitial(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  let last = parts.length ? parts[parts.length - 1] : "";
  // نشيل «ال» التعريف عشان الحصري ← ح والطبلاوي ← ط مش كلهم «ا»
  if (last.length > 2 && last.slice(0, 2) === "ال") last = last.slice(2);
  return last ? last.charAt(0) : "ق";
}
window.IqraReciterInitial = reciterInitial;

function renderReciters() {
  if (!reciterList) return;
  const active = currentReciterId();
  reciterList.innerHTML = "";
  AYAH_RECITERS.forEach((r) => {
    const label = document.createElement("label");
    label.className = "reciter-row";
    label.classList.toggle("is-on", r.id === active);
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "reciter";
    input.value = r.id;
    input.checked = r.id === active;
    const name = document.createElement("span");
    name.className = "reciter-name";
    name.textContent = r.name;
    const mark = document.createElement("span");
    mark.className = "reciter-tag";
    /* 2.23 — القارئ الجزئي يبان عليه: «جزئي · ١٤ سورة» بدل ما الناس تتوقع مصحف كامل */
    mark.textContent = r.partial || (r.id === DEFAULT_RECITER ? "الافتراضي" : "");
    if (r.partial) mark.classList.add("is-partial");
    const check = document.createElement("span");
    check.className = "reciter-check";
    check.setAttribute("aria-hidden", "true");
    check.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.6 10 17.6 19 8.2"/></svg>';
    input.addEventListener("change", () => {
      if (!input.checked) return;
      setReciter(r.id);
      toast("هنقرا بصوت " + r.name);
    });
    label.append(input, name, mark, check);
    reciterList.appendChild(label);
  });
}

function initReciters() {
  renderReciters();
}

// ---------- وقت القراءة: دقايق النهاردة ----------
const MINUTES_KEY = "readMinutes";

function twoDigit(n) { return (n < 10 ? "0" : "") + n; }

function dateKey(d) {
  return d.getFullYear() + "-" + twoDigit(d.getMonth() + 1) + "-" + twoDigit(d.getDate());
}

function todayKey() { return dateKey(new Date()); }

function getReadMinutes() {
  const saved = storage.get(MINUTES_KEY, null);
  return (saved && typeof saved === "object") ? saved : {};
}

function setReadMinutes(map) { storage.set(MINUTES_KEY, map); }

// دقايق قراءة يوم معيّن، بتقراها الإحصائيات
function readMinutesFor(key) {
  return Number(getReadMinutes()[key]) || 0;
}

// الصفحة اللي واقف عليها دلوقتي فعلاً
function currentReadingPage() {
  if (mushaf && !mushaf.hidden) return clampPage(mushafPage);
  const pos = getPosition();
  if (pos && pos.page) return clampPage(pos.page);
  return clampPage(mushafPage || 1);
}

// ---------- عدّاد دقايق القراءة ----------
let readClockStart = 0;
let readClockTimer = null;

function startReadClock() {
  if (readClockStart) return;
  readClockStart = Date.now();
  showReadClock(true);
  renderReadClock();
  if (!readClockTimer) readClockTimer = setInterval(renderReadClock, 20000);
}

// إجمالي دقايق النهاردة = المحفوظ + الجلسة الحالية
function minutesToday() {
  const live = readClockStart ? (Date.now() - readClockStart) / 60000 : 0;
  return readMinutesFor(todayKey()) + live;
}

function minutesWord(n) {
  const v = Math.floor(n);
  if (v <= 0) return "أقل من دقيقة";
  if (v === 1) return "دقيقة";
  if (v === 2) return "دقيقتين";
  if (v <= 10) return arabicDigits(v) + " دقايق";
  return arabicDigits(v) + " دقيقة";
}

// الساعة الهادية: بتقول قعد يقرا قد إيه النهاردة
function renderReadClock() {
  if (!readClockText || !readClock) return;
  readClockText.innerHTML = "قرأت النهاردة <b>" + minutesWord(minutesToday()) + "</b>";
}

function showReadClock(show) {
  if (!readClock) return;
  readClock.hidden = !show;
  if (!show && readClockTimer) {
    clearInterval(readClockTimer);
    readClockTimer = null;
  }
}

function stopReadClock() {
  showReadClock(false);
  if (!readClockStart) return;
  const mins = (Date.now() - readClockStart) / 60000;
  readClockStart = 0;
  if (mins < 0.05) return;
  const map = getReadMinutes();
  const today = todayKey();
  map[today] = Math.round(((Number(map[today]) || 0) + mins) * 10) / 10;
  const keys = Object.keys(map).sort();
  if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((k) => { delete map[k]; });
  setReadMinutes(map);
}

// ---------- التعريف (أول فتح + من القائمة) ----------
function initOnboarding() {
  if (!onboardModal) return;

  const open = () => {
    onboardModal.classList.add("is-open");
    onboardModal.setAttribute("aria-hidden", "false");
    closeOnboard.focus({ preventScroll: true });
  };
  const close = () => {
    onboardModal.classList.remove("is-open");
    onboardModal.setAttribute("aria-hidden", "true");
    storage.set("onboarded", true);
    menuBtn.focus({ preventScroll: true });
  };

  closeOnboard.addEventListener("click", close);
  if (menuOnboardBtn) menuOnboardBtn.addEventListener("click", () => { toggleMenu(false); open(); });
  /* vc205 — «التفسير» في شيت السور: يقفل القايمة ويفتح شاشة التفسير
     على نفس السورة والآية اللي انت واقف عليها. */
  const menuTafsirBtn = document.getElementById("menuTafsirBtn");
  if (menuTafsirBtn) {
    menuTafsirBtn.addEventListener("click", () => {
      toggleMenu(false);
      if (window.IqraTafsir && typeof window.IqraTafsir.section === "function") {
        window.IqraTafsir.section();
      }
    });
  }
  /* vc256 - اختصارين جداد في آخر شيت السور: الأحاديث والأذكار،
     بيفتحوا نفس الأقسام الموجودة ويقفلوا القايمة. */
  const menuHadithBtn = document.getElementById("menuHadithBtn");
  if (menuHadithBtn) {
    menuHadithBtn.addEventListener("click", () => {
      toggleMenu(false);
      if (window.IqraHadith && typeof window.IqraHadith.open === "function") window.IqraHadith.open();
    });
  }
  const menuAdhkarBtn = document.getElementById("menuAdhkarBtn");
  if (menuAdhkarBtn) {
    menuAdhkarBtn.addEventListener("click", () => {
      toggleMenu(false);
      const o = document.getElementById("adhkarOpenBtn");
      if (o) o.click();
    });
  }

  if (menuReciterBtn) {
    menuReciterBtn.addEventListener("click", () => {
      toggleMenu(false);
      // 1.14 — بطاقة القارئ بقت في «المزيد»، فالزرار لازم يودّي هناك
      // بدل ما يعمل تمرير في الرئيسية على حاجة مش موجودة فيها.
      if (window.IqraNav && typeof window.IqraNav.show === "function") window.IqraNav.show("more");
      const card = document.getElementById("reciterCard");
      if (card) requestAnimationFrame(() => card.scrollIntoView({ behavior: "smooth", block: "center" }));
    });
  }

  if (!storage.get("onboarded", false)) {
    setTimeout(open, 500);
  }
}

// ---------- بطاقة «وقفتي» في الرئيسية ----------
function initStopMark() {
  if (stopGoBtn) stopGoBtn.addEventListener("click", goToBookmark);
  if (stopClearBtn) {
    stopClearBtn.addEventListener("click", () => {
      clearBookmarkMark();
      toast("اتشالت علامة الوقفة");
    });
  }
}


init();

/* ============================================================
   vc180 — «آية اليوم» في الرئيسية
   نفس الآية اللي في إشعار الصبح والويدجت: بنجيبها من الجسر (AyahDaily)
   وبنطابقها مع نص ayah-daily.json عشان نعرف رقم السورة والآية (للمشاركة)
   ونكتب المرجع بأرقام عربية. لو مفيش جسر (متصفح)، بنحسبها بنفس خوارزمية
   AyahDaily: java.util.Random(السنة*٣٦٦ + يوم السنة).nextInt(العدد).
   ============================================================ */
(function () {
  const AR = "٠١٢٣٤٥٦٧٨٩";
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => AR[+d]);
  let pool = null;
  let current = null;

  /* java.util.Random بالحرف: LCG 48-bit + nextInt(bound) */
  function javaNextInt(seed, bound) {
    const MASK = (1n << 48n) - 1n;
    const MULT = 0x5DEECE66Dn;
    let s = (BigInt(seed) ^ MULT) & MASK;
    const next = (bits) => {
      s = (s * MULT + 0xBn) & MASK;
      return Number(s >> BigInt(48 - bits));
    };
    if ((bound & -bound) === bound) return Math.floor((bound * next(31)) / 2147483648);
    let bits, val;
    do {
      bits = next(31);
      val = bits % bound;
    } while (bits - val + (bound - 1) < 0);
    return val;
  }

  function dayIndex() {
    const now = new Date();
    const y = now.getFullYear();
    // يوم السنة من مكوّنات التاريخ نفسها (مش من فرق المللي ثانية) عشان ساعة
    // التوقيت الصيفي اللي بتضيع/بتزيد ما تزقّش اليوم كله — نفس DAY_OF_YEAR
    // اللي java.util.Calendar بيطلعها بالحرف.
    const doy = Math.round((Date.UTC(y, now.getMonth(), now.getDate()) - Date.UTC(y, 0, 1)) / 86400000) + 1;
    return y * 366 + doy;
  }

  function loadPool() {
    if (pool) return Promise.resolve(pool);
    return fetch("ayah-daily.json")
      .then((r) => r.json())
      .then((d) => { pool = Array.isArray(d) ? d : []; return pool; })
      .catch(() => { pool = []; return pool; });
  }

  function render(entry) {
    const card = document.getElementById("ayahCard");
    const textEl = document.getElementById("ayahCardText");
    const refEl = document.getElementById("ayahCardRef");
    if (!card || !textEl || !refEl || !entry || !entry.t) return;
    textEl.textContent = entry.t;
    refEl.textContent = entry.s ? ("سورة " + entry.s + " · الآية " + ar(entry.v)) : (entry.ref || "");
    card.hidden = false;
    current = entry;
  }

  /* اسم السورة من مرجع الجسر («سورة غافر · الآية ٤٠») */
  function refName(ref) {
    const m = /^سورة\s+(.+?)\s*·/.exec(String(ref || ""));
    return m ? m[1] : "";
  }

  /* الجسر هو المصدر على الموبايل: نص الآية + المرجع + (من vc181) أرقام السورة والآية */
  function entryFromBridge(b) {
    if (!b || !b.text) return null;
    return {
      t: b.text,
      s: refName(b.ref),
      n: parseInt(b.n, 10) || 0,
      v: parseInt(b.v, 10) || 0,
      ref: b.ref || ""
    };
  }

  function boot() {
    const card = document.getElementById("ayahCard");
    if (!card) return;
    let bridged = null;
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getAyahDaily === "function") {
        const raw = window.AndroidBridge.getAyahDaily();
        if (raw) bridged = JSON.parse(raw);
      }
    } catch (err) { /* تجاهل */ }
    const fromBridge = entryFromBridge(bridged);
    // لو الجسر معاه السورة والآية، بنعرض على طول من غير ما نستنى الملف
    if (fromBridge && fromBridge.s && fromBridge.n && fromBridge.v) render(fromBridge);
    loadPool().then((list) => {
      if (fromBridge) {
        render(list.filter((x) => x && x.t === fromBridge.t)[0] || fromBridge);
        return;
      }
      if (list.length) render(list[javaNextInt(dayIndex(), list.length)]);
    });
  }

  window.IqraAyahCard = { refresh: boot, current: () => current, javaNextInt: javaNextInt, dayIndex: dayIndex };

  const ayahCardEl = document.getElementById("ayahCard");
  if (ayahCardEl) {
    ayahCardEl.addEventListener("click", () => {
      if (!current || !current.n || !current.v) return;
      if (typeof window.IqraShareAyah === "function") window.IqraShareAyah(current.n, current.v);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


/* ============================================================
   vc244 — أي خطأ غير متوقع يظهر للمستخدم برسالة عربية مفهومة،
   من غير أي كود أو نص تقني.
   ============================================================ */
(function () {
  var shown = 0;
  function friendly() {
    var now = Date.now();
    if (now - shown < 8000) return;
    shown = now;
    try {
      if (typeof window.showNote === "function") {
        window.showNote("حصلت مشكلة مؤقتة. جرّب تاني، ولو كررت اقفل التطبيق وافتحه.");
      }
    } catch (e) { /* تجاهل */ }
  }
  window.addEventListener("error", friendly);
  window.addEventListener("unhandledrejection", friendly);
})();
