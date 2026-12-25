/* ============================================================
   اقرأ 1.6 — التنقّل السفلي، الحفظ، وقفاتي، الإحصائيات، الاستماع، والأذكار
   ملف واحد، بدون مكتبات، وكل شيء محلي على الجهاز.
   ============================================================ */
"use strict";

(function () {
  const $ = (id) => document.getElementById(id);

  // ---------- أدوات ----------
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function todayKeySafe() {
    return typeof todayKey === "function" ? todayKey() : new Date().toISOString().slice(0, 10);
  }

  function surahName(id) {
    return (typeof allSurahs !== "undefined" && allSurahs[id - 1]) || ("سورة " + id);
  }

  /* vc206 — عدد آيات السورة، عشان في وضع الحفظ تعرف السورة بتنتهي عند أنهي آية */
  function ayahCount(id) {
    const c = window.IqraAyahCounts;
    const n = (c && c[id - 1]) || 0;
    return n;
  }
  function ayahCountLabel(id) {
    const n = ayahCount(id);
    return n ? digits(n) + " آية" : "";
  }
  function surahLabel(id, name) {
    const t = ayahCountLabel(id);
    return t ? (name || surahName(id)) + " · " + t : (name || surahName(id));
  }
  window.IqraAyahCountLabel = ayahCountLabel;
  /* vc206 — اسم السورة + عدد آياتها في وضع الحفظ (بيتحدّث أول ما البيانات تجهز) */
  function refreshHifzSurahLabel() {
    const nameEl = document.getElementById("hifzSurahName");
    if (!nameEl) return;
    const st = window.__hifzState;
    if (!st || !st.surahId) return;
    const txt = surahLabel(st.surahId);
    if (nameEl.textContent !== txt) nameEl.textContent = txt;
  }
  window.IqraRefreshHifzLabel = refreshHifzSurahLabel;

  function digits(n) {
    return typeof arabicDigits === "function" ? arabicDigits(n) : String(n);
  }

  // 1.63 — كارت الأدعية بيستخدم اسم السورة والأرقام العربية
  window.IqraSurahName = surahName;
  window.IqraDigits = digits;

  function say(text) {
    if (typeof toast === "function") toast(text);
  }

  // ============================================================
  // 1) التنقّل السفلي
  // ============================================================
  const TABS = [
    { id: "home", label: "الرئيسية", icon: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>' },
    { id: "read", label: "القراءة", icon: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5A2.5 2.5 0 0 1 20 21.5z"/>' },
    { id: "hifz", label: "الحفظ", icon: '<path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5z"/><path d="M6.5 10.2v5.4c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-5.4"/>' },
    { id: "listen", label: "الاستماع", icon: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13.5" width="4.5" height="7" rx="2"/><rect x="17" y="13.5" width="4.5" height="7" rx="2"/>' },
    /* 2.04 — «ميزاني» بقى سكشن في الشريط السفلي مكان «المزيد»،
       و«المزيد» طلع فوق على شمال الهيدر. الأيقونة سبحة. */
    { id: "meezan", label: "ميزاني", icon: '<circle cx="12" cy="8.6" r="6.3" fill="none" stroke="currentColor" stroke-width="0.9" opacity=".65"/><circle cx="12.00" cy="2.30" r="1.28"/><circle cx="16.45" cy="4.15" r="1.28"/><circle cx="18.30" cy="8.60" r="1.28"/><circle cx="16.45" cy="13.05" r="1.28"/><circle cx="12.00" cy="14.90" r="1.28"/><circle cx="7.55" cy="13.05" r="1.28"/><circle cx="5.70" cy="8.60" r="1.28"/><circle cx="7.55" cy="4.15" r="1.28"/><path d="M12 15.6v3.0" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="20.4" r="1.3"/>' },
    /* vc196 — «المزيد» نزل الشريط السفلي كآخر عنصر على الشمال، والأيقونة تلات نقط فوق بعض */
    { id: "more", label: "المزيد", icon: '<circle cx="12" cy="5.2" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="18.8" r="1.75"/>' },
  ];

  let currentTab = "home";
  // 1.13 — تاريخ التابات: رجوع النظام بيرجع للتاب اللي جه منه، مش بيقفل التطبيق
  const navStack = [];
  const tabButtons = {};
  // موضع التمرير في كل تاب، عشان الرجوع يرجّع الشاشة زي ما كانت
  const tabScroll = {};

  function buildViews() {
    const content = document.querySelector(".content");
    if (!content) return;

    // شاشة الرئيسية القديمة تبقى حاوية للأقسام
    const home = $("home");

    // --- قسم الرئيسية ---
    const viewHome = el("section", "view is-active");
    viewHome.id = "view-home";
    const innerHome = el("div", "view-inner");
    const strip = el("div", "stat-strip");
    strip.id = "statStrip";
    innerHome.appendChild(strip);
    viewHome.appendChild(innerHome);

    // --- قسم القراءة ---
    const viewRead = el("section", "view");
    viewRead.id = "view-read";
    const innerRead = el("div", "view-inner");
    const modeRow = el("div", "hifz-actions");
    const modeSwitch = el("button", "ghost-btn");
    modeSwitch.id = "readModeSwitch";
    modeSwitch.type = "button";
    const pickSurah = el("button", "ghost-btn");
    pickSurah.type = "button";
    pickSurah.textContent = "اختار سورة";
    pickSurah.addEventListener("click", () => {
      if (typeof toggleMenu === "function") toggleMenu(true);
    });
    modeRow.append(modeSwitch, pickSurah);
    /* vc245 — A+/A- بينزلوا تحت الهيدر (تحت الباند مباشرة) ومتوسّطين،
       مش جوه الهيدر. النقل بيحصل مرة واحدة وقت بناء الشاشة. */
    const segBox = document.querySelector(".header-tools .seg");
    if (segBox) {
      const ctl = el("div", "read-fontctl");
      ctl.appendChild(segBox);
      innerRead.appendChild(ctl);
    }
    innerRead.append(modeRow, el("div", "read-spacer"));
    viewRead.appendChild(innerRead);

    // --- قسم الحفظ ---
    const viewHifz = el("section", "view");
    viewHifz.id = "view-hifz";
    const innerHifz = el("div", "view-inner");
    innerHifz.appendChild(el("h2", "view-title", "وضع الحفظ"));
    viewHifz.appendChild(innerHifz);

    // --- قسم وقفاتي ---
    const viewNotes = el("section", "view");
    viewNotes.id = "view-notes";
    const innerNotes = el("div", "view-inner");
    innerNotes.appendChild(el("h2", "view-title", "وقفاتي"));
    const notesList = el("div");
    notesList.id = "notesList";
    innerNotes.appendChild(notesList);
    viewNotes.appendChild(innerNotes);

    // --- قسم المزيد ---
    const viewMore = el("section", "view");
    viewMore.id = "view-more";
    const innerMore = el("div", "view-inner");
    innerMore.appendChild(el("h2", "view-title", "المزيد"));
    viewMore.appendChild(innerMore);

    // --- 1.36 قسم «مِيزاني»: الأرقام والعدادات لوحدهم، مش على الرئيسية ---
    const viewMeezan = el("section", "view");
    viewMeezan.id = "view-meezan";
    const innerMeezan = el("div", "view-inner");
    // 2.06 — مِيزاني بقى تاب في الشريط السفلي، فزرار «رجوع» اتشال.
    const mzHead = el("div", "meezan-head");
    mzHead.appendChild(el("h2", "view-title", "مِيزاني"));
    innerMeezan.appendChild(mzHead);
    // 2.06 — السبحة: حلقة حبات وخيط، والعدد الكلي في نصها.
    const mzHero = el("div", "mz-hero");
    mzHero.id = "mzHero";
    innerMeezan.appendChild(mzHero);
    // 2.06 — صفوف مجمّعة: اللي التطبيق بيتتبعه فعلاً، كل صف عنوان ورقم.
    const mzRows = el("div", "mz-rows");
    mzRows.id = "mzRows";
    innerMeezan.appendChild(mzRows);
    /* 2.07 — العدّاد التفاعلي لـ«صلى على النبي» بقى هنا: ضغطة تزوّد،
       وضغطة مطوّلة تصفّر. اللي في الرئيسية بقى للعرض بس. */
    const mzSalat = el("div", "mz-salat");
    mzSalat.id = "mzSalat";
    mzSalat.setAttribute("role", "button");
    mzSalat.setAttribute("tabindex", "0");
    mzSalat.appendChild(el("span", "mz-salat-lbl", "صلى على النبي ﷺ"));
    const mzSalatNum = el("span", "mz-salat-num");
    mzSalatNum.id = "mzSalatNum";
    mzSalat.appendChild(mzSalatNum);
    innerMeezan.appendChild(mzSalat);
    viewMeezan.appendChild(innerMeezan);
    content.appendChild(viewMeezan);

    // --- قسم الاستماع: المشغل نفسه هنا، مش مدفون في المزيد ---
    const viewListen = el("section", "view");
    viewListen.id = "view-listen";
    viewListen.classList.add("listen-queue-mode");
    document.body.classList.add("listen-queue-mode");
    const innerListen = el("div", "view-inner");
    // 1.73 — شيلنا عنوان «الاستماع»: التاب تحت أصلاً اسمه كده، والعنوان كان تكرار.
    // 1.22 — رجّعنا الجزئين جنب بعض: جزء الشيوخ وجزء تلاوات الشيخ
    // محمد عمران، بزرارين فوق بعض في سطر واحد.
    const panelSurah = el("div", "listen-panel");
    panelSurah.id = "surahPanel";
    const panelOmran = el("div", "listen-panel listen-panel-omran");
    panelOmran.id = "omranPanel";
    // 1.24 — تلات أجزاء: القرآن كامل، تلاوات عمران، تلاوات رفعت.
    const panelRefaat = el("div", "listen-panel listen-panel-refaat");
    panelRefaat.id = "refaatPanel";
    panelRefaat.hidden = true;
    // 2.18 — قسم الابتهالات (طوبار والنقشبندي)
    const panelAbtihalat = el("div", "listen-panel listen-panel-abtihalat");
    panelAbtihalat.id = "abtihalatPanel";
    panelAbtihalat.hidden = true;
    /* vc188 — تاب رابع «خواطر»: خواطر الشيخ الشعراوي سورة لكل صف. */
    const panelKhawatir = el("div", "listen-panel listen-panel-khawatir");
    panelKhawatir.id = "khawatirPanel";
    const khList = el("div", "sp-list");
    khList.id = "khList";
    panelKhawatir.appendChild(khList);
    panelKhawatir.hidden = true;
    // 1.70 — كل جزء لوحده: عمران كان ظاهر مع جزء الشيوخ في نفس الوقت،
    // فكان مشغّله وقايمته بيتلخبطوا مع قايمة السور.
    panelOmran.hidden = true;
    /* 2.27 — تاب التلاوات الجديد: كروت شيوخ بتتفتح في مكانها.
       التلات تابات القديمة (القرآن كامل / عمران / رفعت) اتلمّوا جوه التاب
       الجديد، فمبقوش يظهروا في الشريط عشان مفيش تكرار. */
    const panelTilawat = el("div", "listen-panel listen-panel-tilawat");
    panelTilawat.id = "tilawatPanel";
    const twList = el("div", "tw-list");
    twList.id = "twList";
    panelTilawat.appendChild(twList);

    const listenSwitch = el("div", "listen-switch");
    const parts = [
      ["quran", "القرآن كامل"],
      ["tilawat", "تلاوات"],
      ["abtihalat", "ابتهالات"],
      ["khawatir", "خواطر"]
    ];
    parts.forEach(([key, label], i) => {
      const b = el("button", "ghost-btn" + (i === 0 ? " is-on" : ""), label);
      b.type = "button";
      b.dataset.panel = key;
      b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => setListenPanel(key));
      listenSwitch.appendChild(b);
    });
    innerListen.append(listenSwitch, panelTilawat, panelSurah, panelOmran, panelRefaat, panelAbtihalat, panelKhawatir);
    /* 2.31 — القرآن كامل رجع تاب مستقل، والتلاوات للجزئيين بس */
    panelSurah.hidden = false;
    panelTilawat.hidden = true;
    panelOmran.hidden = true;
    panelRefaat.hidden = true;
    panelAbtihalat.hidden = true;
    panelKhawatir.hidden = true;
    viewListen.appendChild(innerListen);

    content.appendChild(viewHome);
    content.appendChild(viewRead);
    content.appendChild(viewHifz);
    content.appendChild(viewNotes);
    content.appendChild(viewListen);
    content.appendChild(viewMore);

    // المشغلين الاتنين بيتنقلوا جوه تاب الاستماع بدل المودالات
    const surahSheet = $("surahSheet");
    if (surahSheet) {
      surahSheet.classList.add("inline-sheet");
      panelSurah.appendChild(surahSheet);
    }
    const omranSheet = $("omranSheet");
    if (omranSheet) {
      omranSheet.classList.add("inline-sheet");
      panelOmran.appendChild(omranSheet);
    }
    const abSheet = $("abtihalatSheet");
    if (abSheet) {
      abSheet.classList.add("inline-sheet");
      panelAbtihalat.appendChild(abSheet);
    }

    // نقل المحتوى الموجود إلى أقسامه
    const moveTo = (node, parent) => { if (node && parent) parent.appendChild(node); };
    /* vc180 — كارت «آية اليوم» بيتنقل هو كمان، وترتيبه بعد «صلى على النبي»
       وقبل التاريخ والمواقيت عشان يبان من غير سكرول. */
    /* vc253 - متابعة القراءة بقت آخر كارت في الرئيسية (كانت فوق المواقيت).
       بتتنقل لوحدها: آخر الصفحة، أو قبل المشغل لو ظاهر. */
    [ $("salatBox"), $("ayahCard"), $("stopCard") ].forEach((n) => moveTo(n, innerHome));
    // 1.99 — الرئيسية اتعملت من جديد: مواقيت الصلاة بقت أول حاجة العين
    // بتقع عليها بعد «صلى على النبي»، وبعدها سور بنرجع لها، وبعدهم صف
    // اختصارات واحد (أذكار/أدعية/تفسير) بدل تلات كروت متراكمة كل واحد
    // فيه زرار لوحده وبياخد مساحة قد كارت كامل.

    // --- 2.01: التاريخ الهجري (أم القرى) فوق كارت المواقيت ---
    const hijriLine = el("div", "hijri-line");
    hijriLine.id = "hijriLine";
    innerHome.appendChild(hijriLine);
    if (window.IqraHijri && typeof window.IqraHijri.start === "function") {
      try { window.IqraHijri.start(); } catch (err) { /* التاريخ مش حرج */ }
    }

    // --- مواقيت الصلاة حسب الموقع: اسم + وقت، واللي جاي مميّز ---
    const prayerCard = el("section", "card prayer-card");
    prayerCard.id = "prayerCard";
    const prayerTitle = el("h2", "section-title", "مواقيت الصلاة");
    const prayerList = el("div", "prayer-list");
    prayerCard.append(prayerTitle, prayerList);
    innerHome.appendChild(prayerCard);
    if (window.IqraPrayer && typeof window.IqraPrayer.render === "function") {
      try { window.IqraPrayer.render(); } catch (err) { /* تجاهل */ }
    }

    // --- سور بنرجع لها: دوسة واحدة تفتحها في القراءة ---
    const picks = el("section", "card surah-picks");
    picks.id = "surahPicks";
    picks.appendChild(el("h2", "section-title", "سور بنرجع لها"));
    const chips = el("div", "pick-chips");
    [[18, "الكهف"], [67, "الملك"], [36, "يس"], [55, "الرحمن"], [56, "الواقعة"]].forEach(([sid, sname]) => {
      const b = el("button", "pick-chip", sname);
      b.type = "button";
      b.addEventListener("click", () => {
        if (typeof loadSurah === "function") loadSurah(sid, sname, {});
        if (window.IqraNav && typeof window.IqraNav.show === "function") window.IqraNav.show("read");
      });
      chips.appendChild(b);
    });
    picks.appendChild(chips);
    innerHome.appendChild(picks);

    // --- اختصارات: صف واحد بتلات مربعات بنفس لغة أقراص السور ---
    const quickRow = el("div", "quick-row");
    quickRow.id = "homeQuick";
    const quickTile = (label, handler) => {
      const b = el("button", "quick-tile", label);
      b.type = "button";
      b.addEventListener("click", handler);
      quickRow.appendChild(b);
      return b;
    };
    quickTile("الأذكار", () => {
      const o = $("adhkarOpenBtn");
      if (o) o.click();
    });
    quickTile("الأدعية", () => {
      if (window.IqraDuas && typeof window.IqraDuas.open === "function") window.IqraDuas.open();
    });
    quickTile("التفسير", () => {
      if (window.IqraTafsir && typeof window.IqraTafsir.section === "function") window.IqraTafsir.section();
    });
    /* vc226 — الأحاديث جنب الأذكار والأدعية والتفسير */
    quickTile("الأحاديث", () => {
      if (window.IqraHadith && typeof window.IqraHadith.open === "function") window.IqraHadith.open();
    });
    innerHome.appendChild(quickRow);

    // --- 2.16: كارت رمضان أول حاجة في الرئيسية (قبل «صلى على النبي») ---
    if (window.IqraRamadan && typeof window.IqraRamadan.mount === "function") {
      try { window.IqraRamadan.mount(innerHome, innerHome.firstChild); } catch (err) { /* مش حرج */ }
    }

    /* vc253 - مكان متابعة القراءة: آخر كارت في الرئيسية، وقبل المشغل
       مباشرة لو المشغل ظاهر (مكان المشغل وسلوكه ما اتغيروش). */
    const placeResume = () => {
      const resume = $("resumeCard");
      if (!resume || !innerHome) return;
      /* المشغل لو ظاهر جوه الرئيسية: متابعة القراءة تيجي قبله مباشرة */
      let player = null;
      const sel = [".mini-player", ".player-bar", "#miniPlayer", ".audio-bar", ".now-bar", "[data-home-player]"];
      for (let i = 0; i < sel.length && !player; i++) {
        const c = innerHome.querySelector(sel[i]);
        if (c && c.offsetParent !== null) player = c;
      }
      if (player) {
        if (resume.nextElementSibling !== player) innerHome.insertBefore(resume, player);
      } else if (innerHome.lastElementChild !== resume) {
        innerHome.appendChild(resume);
      }
    };
    placeResume();
    try {
      const mo = new MutationObserver(placeResume);
      mo.observe(innerHome, { childList: true });
      window.__placeResume = placeResume;
    } catch (err) { /* مش حرج */ }

    // العدادات والأرقام انتقلوا لقسم «مِيزاني»
    moveTo($("tasbeeh-container"), innerMeezan);
    innerMeezan.appendChild(strip);

    moveTo($("readClock"), innerRead);
    moveTo($("readHint"), innerRead);
    moveTo($("reader"), innerRead);
    moveTo($("mushaf"), innerRead);
    moveTo($("scrollInfo"), innerRead);

    [ $("qiblaCard"), $("notifCard"), $("diagCard"), $("reciterCard"), $("adhkarCard"), $("settingsCard") ].forEach((n) => moveTo(n, innerMore));

    // 1.36 — كارت «مِيزاني» أول حاجة في المزيد، بيدخل قسم لوحده
    const mzCard = el("section", "card meezan-card");
    mzCard.id = "meezanCard";
    mzCard.appendChild(el("h2", "section-title", "مِيزاني"));
    const mzOpen = el("button", "resume-btn meezan-open", "افتح مِيزاني");
    mzOpen.type = "button";
    mzOpen.addEventListener("click", () => showTab("meezan", false, true));
    mzCard.appendChild(mzOpen);
    /* 2.04 — «ميزاني» بقى تاب في الشريط، فالكارت اللي كان بيفتحه اتشال */
    void mzCard;

    const extra = el("div", "settings-actions");
    const onboardBtn = el("button", "ghost-btn", "إزاي أستخدم اقرأ؟");
    onboardBtn.type = "button";
    onboardBtn.addEventListener("click", () => {
      const m = $("onboardModal");
      if (m) { m.classList.add("is-open"); m.setAttribute("aria-hidden", "false"); }
    });
    extra.appendChild(onboardBtn);
    innerMore.appendChild(extra);

    const footer = document.querySelector(".footer");
    if (footer) content.appendChild(footer);

    // العناصر القديمة اللي كانت بتظهر فوق القراءة تتشال من مسارها
    const homeOld = $("home");
    if (homeOld) homeOld.hidden = true;

    return { viewHome, viewRead, viewHifz, viewNotes, viewListen, viewMore, viewMeezan,
      innerHifz, innerNotes, notesList, panelSurah, panelOmran };
  }

  // ---------- التبديل بين المشغلين جوه تاب الاستماع ----------
  function setListenPanel(which) {
    /* 2.27 — كل التلاوات بقت في تاب واحد، فأي مفتاح قديم بيتحوّل ليه */
    /* 2.31 — رجعنا تلات تابات: القرآن كامل / تلاوات / ابتهالات */
    if (which === "surah" || which === "quran") which = "quran";
    if (which === "omran" || which === "refaat") which = "tilawat";
    const panels = { quran: "surahPanel", tilawat: "tilawatPanel", abtihalat: "abtihalatPanel", khawatir: "khawatirPanel" };
    const pinned = which === "quran" || which === "tilawat" || which === "abtihalat" || which === "khawatir";
    const v = $("view-listen");
    if (v) v.classList.toggle("listen-queue-mode", pinned);
    document.body.classList.toggle("listen-queue-mode", pinned);
    if (pinned && currentTab === "listen" && window.scrollY) window.scrollTo(0, 0);
    Object.keys(panels).forEach((key) => {
      const node = $(panels[key]);
      if (node) node.hidden = key !== which;
    });
    document.querySelectorAll(".listen-switch .ghost-btn").forEach((btn) => {
      const on = btn.dataset.panel === which;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    /* 2.22 — مشغل الابتهال يفضل جوه تاب الابتهالات بس */
    if (which !== "abtihalat" && typeof window.__iqraAbtihalatLeave === "function") {
      window.__iqraAbtihalatLeave();
    }
    if (which !== "tilawat" && typeof window.__iqraTilawatLeave === "function") {
      window.__iqraTilawatLeave();
    }
    if (which === "tilawat" && typeof window.__iqraTilawatShown === "function") {
      window.__iqraTilawatShown();
    }
    if (which === "omran" && typeof window.__iqraOmranShown === "function") window.__iqraOmranShown();
    if (which === "abtihalat" && typeof window.__iqraAbtihalatShown === "function") window.__iqraAbtihalatShown();
    if (which !== "khawatir" && typeof window.__iqraKhawatirLeave === "function") window.__iqraKhawatirLeave();
    if (which === "khawatir" && typeof window.__iqraKhawatirShown === "function") window.__iqraKhawatirShown();
    if (which === "refaat" && typeof window.IqraBuildRefaatPanel === "function") {
      window.IqraBuildRefaatPanel($("refaatPanel"));
    }
    /* 2.38 — الكارت يتحرك مع الجزء المفتوح، ويرسم حالته الحالية */
    placeNowCard();
    syncNowCard(window.__iqraLastListen);
  }

  /* 2.34 — نفس شيت اختيار القارئ بالحرف (نفس .modal/.reciter-sheet/.reciter-pick
     و.nفس الصفوف وعلامة الصح)، لكن ببيانات التاب اللي فاتحه. */
  window.IqraReciterPicker = (function () {
    let modal = null, listEl = null, onPickCb = null;
    function ensure() {
      if (modal) return;
      modal = el("div", "modal reciter-modal");
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-hidden", "true");
      const card = el("div", "modal-card reciter-sheet");
      card.appendChild(el("div", "reciter-grab"));
      const head = el("div", "adhkar-head");
      const title = el("h2", "modal-title", "القارئ");
      const close = el("button", "icon-btn");
      close.type = "button";
      close.setAttribute("aria-label", "إغلاق");
      close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      close.addEventListener("click", () => hide());
      head.append(title, close);
      listEl = el("div", "reciter-pick");
      listEl.setAttribute("role", "radiogroup");
      card.append(head, listEl);
      modal.appendChild(card);
      modal.addEventListener("click", (e) => { if (e.target === modal) hide(); });
      document.body.appendChild(modal);
    }
    /* vc201 — نفس حركة شيت «القرآن كامل»: بينزلق بره بهدوء */
    let hideTimer = null;
    function hide() {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.classList.add("is-closing");
      modal.setAttribute("aria-hidden", "true");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (modal) modal.classList.remove("is-closing"); }, 270);
    }
    return function open(titleText, entries, currentId, onPick) {
      ensure();
      modal.querySelector(".modal-title").textContent = titleText || "القارئ";
      listEl.innerHTML = "";
      onPickCb = onPick;
      entries.forEach((e) => {
        const row = el("button", "reciter-pick-row" + (e.id === currentId ? " is-on" : ""));
        row.type = "button";
        row.dataset.id = e.id;
        row.setAttribute("role", "radio");
        row.setAttribute("aria-checked", String(e.id === currentId));
        if (e.groupStart) row.classList.add("is-group-start");
        const mark = '<span class="reciter-pick-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.6l4.4 4.4L19 7.4"/></svg></span>';
        if (e.sub) {
          /* vc186 — نفس شكل قايمة «القرآن كامل»: اسم فوق وسطر صغير تحته */
          row.innerHTML = '<span class="reciter-pick-main"><span class="reciter-pick-name"></span>'
            + '<span class="reciter-pick-sub"></span></span>' + mark;
          row.querySelector(".reciter-pick-name").textContent = e.name || e.label || "";
          row.querySelector(".reciter-pick-sub").textContent = e.sub;
        } else {
          row.innerHTML = '<span class="reciter-pick-name"></span>' + mark;
          row.querySelector(".reciter-pick-name").textContent = e.label || e.name || "";
        }
        row.addEventListener("click", () => {
          /* vc201 — التحديث بيحصل والشيت لسه مغطّي القايمة، بعدها بيقفل
             بحركة، فمفيش نص تحديث بيبان وهو بينزلق. */
          if (typeof onPickCb === "function") onPickCb(e.id);
          hide();
        });
        listEl.appendChild(row);
      });
      clearTimeout(hideTimer);
      modal.classList.remove("is-closing");
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
    };
  })();

  /* 2.34 — كارت «الشغّال دلوقتي» نفسه اللي في «القرآن كامل»، بنفس الماركب
     والكلاسات، عشان التلاوات والابتهالات يبقوا مطابقين له بالحرف. */
  window.IqraNowCard = function (host) {
    const card = el("div", "sp-now");
    card.hidden = true;
    const text = el("div", "sp-now-text");
    const title = el("b");
    const sub = el("span");
    text.append(title, sub);
    const seek = el("div", "sp-seek-row");
    const pos = el("span", null, "٠:٠٠");
    const range = document.createElement("input");
    range.type = "range";
    range.min = "0"; range.max = "1"; range.value = "0"; range.step = "1000";
    range.setAttribute("aria-label", "الموضع");
    const dur = el("span", null, "٠:٠٠");
    seek.append(pos, range, dur);
    const ctl = el("div", "sp-controls");
    const mk = (cls, label) => {
      const b = el("button", cls, label);
      b.type = "button";
      return b;
    };
    const prev = mk("ghost-btn", "السابقة");
    const play = mk("resume-btn", "تشغيل");
    const next = mk("ghost-btn", "التالية");
    const stop = mk("ghost-btn", "وقف");
    prev.addEventListener("click", () => { try { window.AndroidBridge.surahPrev(); } catch (e) { /* تجاهل */ } });
    next.addEventListener("click", () => { try { window.AndroidBridge.surahNext(); } catch (e) { /* تجاهل */ } });
    play.addEventListener("click", () => { try { window.AndroidBridge.surahPlayPause(); } catch (e) { /* تجاهل */ } });
    stop.addEventListener("click", () => { try { window.AndroidBridge.surahStop(); } catch (e) { /* تجاهل */ } });
    range.addEventListener("change", () => {
      try { window.AndroidBridge.surahSeek(Number(range.value)); } catch (e) { /* تجاهل */ }
    });
    ctl.append(prev, play, next, stop);
    card.append(text, seek, ctl);
    host.appendChild(card);
    const fmt = (ms) => {
      const t = Math.max(0, Math.round((Number(ms) || 0) / 1000));
      const m = Math.floor(t / 60);
      const s2 = t % 60;
      const d = (n) => String(n).replace(/[0-9]/g, (x) => "٠١٢٣٤٥٦٧٨٩"[+x]);
      return d(m) + ":" + (s2 < 10 ? "٠" + d(s2) : d(s2));
    };
    return {
      el: card,
      show: function (on) { card.hidden = !on; },
      set: function (t, sb, p, d, playing) {
        title.textContent = t || "";
        sub.textContent = sb || "";
        pos.textContent = fmt(p);
        dur.textContent = fmt(d);
        range.max = String(Math.max(1, d || 1));
        range.value = String(p || 0);
        play.textContent = playing ? "إيقاف مؤقت" : "تشغيل";
      }
    };
  };

  // ---------- شريط التشغيل الصغير فوق شريط التابات ----------
  let miniBar = null;
  /* 2.35 — كارت «الشغّال دلوقتي» بقى عنصر واحد عام على مستوى الصفحة،
     فبيفضل ظاهر ومتزامن في كل التابات زي الراديو. */
  let globalNow = null;

  function buildGlobalNow() {
    if (globalNow) return;
    /* 2.38 — كارت «الشغّال دلوقتي» عنصر واحد بس: نفس كارت «القرآن كامل»
       (#spNow). مكانه فوق، أول حاجة بعد الهيدر جوه الشاشة اللي فاتحة،
       ومش ثابت تحت ولا بياخد مساحة وهو فاضي. */
    const el = document.getElementById("spNow");
    if (!el) return;
    el.classList.add("sp-now-fixed");
    globalNow = {
      el: el,
      show: (on) => { el.hidden = !on; },
      set: () => { /* الكارت بيتحدّث من صاحبه (surah.js) أو من syncNowCard */ }
    };
  }

  /* 2.40 — كل سكشن ليه مشغله وحالته لوحده: القرآن كامل / تلاوات / ابتهالات.
     الكارت الواحد بيروح جوه الجزء اللي ماسك الصوت، وبيعرض بياناته هو بس. */
  const SECTION_OF_OWNER = {
    surah: "quran", quran: "quran",
    refaat: "tilawat", tilawat: "tilawat", omran: "tilawat",
    abtihalat: "abtihalat", khawatir: "khawatir"
  };
  const SECTION_PANEL = { quran: "surahPanel", tilawat: "tilawatPanel", abtihalat: "abtihalatPanel", khawatir: "khawatirPanel" };
  /* عنوان كل سكشن وقارئه من مصدره هو، مش من البثّ العام */
  const sectionData = { quran: null, tilawat: null, abtihalat: null, khawatir: null };
  let activeSection = "";

  window.iqraSectionSet = function (section, info) {
    if (!sectionData.hasOwnProperty(section)) return;
    if (!sectionData[section]) sectionData[section] = {};
    if (info && info.title) sectionData[section].title = info.title;
    if (info && info.sub) sectionData[section].sub = info.sub;
  };

  function nowCardSlot() {
    const view = document.querySelector(".view.is-active");
    if (!view) return null;
    /* الرئيسية: مرآة للجزء الشغّال، تحت الكروت وقبل الفوتر */
    if (view.id === "view-home") {
      const inner = view.querySelector(".view-inner");
      if (!inner) return null;
      return { host: inner, before: null };
    }
    /* تاب الاستماع: الكارت جوه جزء صاحبه بس */
    if (view.id === "view-listen") {
      const key = SECTION_PANEL[activeSection];
      if (!key) return null;
      const p = $(key);
      if (!p || p.hidden) return null;
      const sheet = p.querySelector(".inline-sheet") || p;
      const own = sheet.querySelector(":scope > .sp-reciter-btn");
      return { host: sheet, before: own || sheet.firstElementChild };
    }
    /* باقي الشاشات: مفيش كارت */
    return null;
  }

  function placeNowCard() {
    const card = globalNow && globalNow.el;
    if (!card) return false;
    const slot = nowCardSlot();
    if (!slot || !slot.host) return false;
    /* لو الكارت هو نفسه أول عنصر في المكان، يبقى في مكانه خلاص */
    if (slot.before === card) return true;
    const before = slot.before && slot.before.parentNode === slot.host && slot.before !== card
      ? slot.before
      : null;
    try {
      if (!before) {
        if (card.parentNode !== slot.host || card !== slot.host.lastElementChild) slot.host.appendChild(card);
        return true;
      }
      if (card.parentNode === slot.host && card.nextSibling === before) return true;
      slot.host.insertBefore(card, before);
      return true;
    } catch (e) { return false; }
  }

  /* vc200 — كارت السورة الموقوفة: بيتحط في تاب الاستماع بعد ما التطبيق
     يرجع من القفل، من غير ما الصوت يبدأ لوحده. */
  window.iqraShowPausedCard = function (section) {
    if (!globalNow) buildGlobalNow();
    const card = globalNow && globalNow.el;
    if (!card) return false;
    activeSection = SECTION_OF_OWNER[section] || section || "quran";
    if (!placeNowCard()) { card.hidden = true; return false; }
    card.hidden = false;
    document.body.classList.add("has-mini");
    return true;
  };

  function nowCardLive(s) {
    if (!s) return false;
    const st = s.state;
    if (!(st === "playing" || st === "paused" || st === "buffering")) return false;
    return Number(s.index) >= 0;
  }

  /* 2.41 — مؤقّت السكشن بيمشي لوحده: التلاوات والابتهالات بقوا زي «القرآن كامل»
     بالحرف، الوقت بيتحرك كل ثانية وبيقف مكانه مع pause/stop. */
  const sectionLive = { state: "", base: 0, at: 0, dur: 0 };
  let sectionTicker = null;

  function sectionLivePos() {
    if (sectionLive.state !== "playing") return sectionLive.base;
    const p = sectionLive.base + (Date.now() - sectionLive.at);
    return sectionLive.dur > 0 ? Math.min(p, sectionLive.dur) : p;
  }

  function paintSectionProgress() {
    /* 1.0/vc167 — كارت «القرآن كامل» بيكتبه surah.js بنفسه (عنوان/وقت/شريط).
       لو تيكر السكاشن كتب فيه كمان، الشريط بيترمش بين رقمين كل نص ثانية
       (كان بيحصل بعد ما تشغّل تلاوة وتيجي على القرآن كامل). */
    if (activeSection === "quran") return;
    if (typeof window.__iqraSpMine === "function" && window.__iqraSpMine()) return;
    const posEl = $("spPos");
    const seek = $("spSeek");
    const p = sectionLivePos();
    const d = sectionLive.dur;
    if (posEl) posEl.textContent = clockText(d > 0 ? Math.min(p, d) : p);
    if (seek) {
      const ratio = d > 0 ? Math.min(1, p / d) : 0;
      seek.style.setProperty("--p", (ratio * 100).toFixed(2) + "%");
      const ringCard = seek.closest ? seek.closest(".sp-now") : null;
      if (ringCard) ringCard.style.setProperty("--sp-p", (ratio * 100).toFixed(2));
      if (document.activeElement !== seek) {
        seek.max = String(Math.max(1, d || 1));
        seek.value = String(Math.min(p, d || p || 1));
      }
    }
  }

  function ensureSectionTicker() {
    if (sectionTicker) return;
    sectionTicker = setInterval(() => {
      if (sectionLive.state === "playing") paintSectionProgress();
    }, 250);
  }

  /* 1.0/vc167 — التيكر ميفضلش شغّال بعد ما الصوت يقف أو لما الكارت يبقى
     بتاع «القرآن كامل»، وإلا بيكتب أرقام قديمة على شريط مش بتاعه. */
  function stopSectionTicker() {
    if (sectionTicker) { clearInterval(sectionTicker); sectionTicker = null; }
  }

  /* 2.41 — لما التشغيل يقف، السكشن بيرجع لحالته العادية: الكارت يختفي
     وصف السورة/الابتهال ميفضلش متعلّم كأنه شغّال. */
  function resetSectionRows(owner) {
    const host = SECTION_PANEL[owner] ? $(SECTION_PANEL[owner]) : null;
    if (host) host.querySelectorAll(".om-row.is-active").forEach((r) => r.classList.remove("is-active"));
    if (owner === "tilawat" && typeof window.__iqraTilawatClearActive === "function") {
      try { window.__iqraTilawatClearActive(); } catch (e) { /* تجاهل */ }
    }
    if (owner === "abtihalat" && typeof window.__iqraAbtihalatClearActive === "function") {
      try { window.__iqraAbtihalatClearActive(); } catch (e) { /* تجاهل */ }
    }
    if (owner === "khawatir" && typeof window.__iqraKhawatirClearActive === "function") {
      try { window.__iqraKhawatirClearActive(); } catch (e) { /* تجاهل */ }
    }
  }

  function syncNowCard(s) {
    if (!globalNow) buildGlobalNow();
    const card = globalNow && globalNow.el;
    if (!card) return;
    window.__iqraLastListen = s || null;
    const owner = SECTION_OF_OWNER[String(window.__playbackOwner || "")] || "";
    if (!nowCardLive(s) || !owner) {
      activeSection = "";
      sectionLive.state = "";
      sectionLive.base = 0;
      stopSectionTicker();
      if (owner) resetSectionRows(owner);
      card.hidden = true;
      document.body.classList.remove("has-mini");
      return;
    }
    activeSection = owner;
    const data = sectionData[owner] || {};
    /* مفيش بيانات من السكشن ده؟ يبقى منعرضش حاجة بدل ما نعرض بيانات غيره */
    if (!data.title) {
      card.hidden = true;
      document.body.classList.remove("has-mini");
      return;
    }
    if (!placeNowCard()) {
      card.hidden = true;
      document.body.classList.remove("has-mini");
      return;
    }
    card.hidden = false;
    document.body.classList.add("has-mini");
    if (owner === "quran" && typeof window.__iqraSpMine === "function" && window.__iqraSpMine()) {
      /* «القرآن كامل» بيكتب في الكارت بنفسه وقت ما هو اللي شغّال */
      stopSectionTicker();
      return;
    }
    const title = $("spNowTitle");
    const sub = $("spNowSub");
    /* 2.41 — العنوان والقارئ من حالة المشغل نفسها: لما تتغيّر السورة من
       زراير التالي/السابق أو من الإشعار، الكارت يتغيّر معاها فورًا. */
    const liveTitle = s && s.surah ? String(s.surah) : "";
    const liveSub = s && s.reciter ? String(s.reciter) : "";
    if (title) title.textContent = liveTitle || data.title || "";
    if (sub) sub.textContent = liveSub || data.sub || "";
    const playBtn = $("spPlayBtn");
    if (playBtn) {
      if (window.iqraPlayIcon) window.iqraPlayIcon(playBtn, s.state === "playing");
      else playBtn.textContent = s.state === "playing" ? "إيقاف مؤقت" : "تشغيل";
    }
    card.dataset.state = s.state || "idle";
    card.classList.toggle("is-playing", s.state === "playing");
    const p = Math.max(0, Number(s.position) || 0);
    const d = Math.max(0, Number(s.duration) || 0);
    sectionLive.state = s.state || "";
    sectionLive.base = p;
    sectionLive.at = Date.now();
    sectionLive.dur = d;
    ensureSectionTicker();
    paintSectionProgress();
    const durEl = $("spDur");
    if (durEl) durEl.textContent = d > 0 ? clockText(d) : "٠٠:٠٠";
  }

  /* 2.40 — التنقل بين التابات بيرسم على طول من آخر حالة */
  window.__iqraSyncNowCard = function () {
    syncNowCard(window.__iqraLastListen);
  };

  /* 2.09 — شريط التشغيل بشكل «راديو»: مؤشر حي (إيكولايزر)، اسم السورة
     والقارئ، شريط تقدم أنيق، وأزرار السابق/تشغيل-إيقاف/التالي. */
  function buildMiniNow() {
    const bar = el("div", "mini-now");
    bar.id = "miniNow";
    bar.hidden = true;

    const top = el("div", "mini-top");

    const eq = el("div", "mini-eq");
    eq.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) eq.appendChild(el("span"));

    const open = el("button", "mini-main");
    open.type = "button";
    open.id = "miniOpen";
    open.setAttribute("aria-label", "افتح المشغل");
    const title = el("b");
    title.id = "miniTitle";
    const sub = el("span");
    sub.id = "miniSub";
    open.append(title, sub);
    /* 2.31 — الشريط راديو: الضغط عليه يوسّع المشغل ويقفله، من غير ما
       نسيب الصفحة ولا نغيّر تاب. */
    open.addEventListener("click", () => {
      bar.classList.toggle("is-open");
      open.setAttribute("aria-expanded", String(bar.classList.contains("is-open")));
    });

    const play = el("button", "mini-btn mini-play");
    play.type = "button";
    play.id = "miniPlay";
    play.setAttribute("aria-label", "تشغيل أو إيقاف");
    play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
    play.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!miniBar || miniBar.hidden) { say("مفيش سورة شغالة دلوقتي."); return; }
      try { window.AndroidBridge.surahPlayPause(); } catch (err) { /* تجاهل */ }
    });

    top.append(eq, open, play);

    const bottom = el("div", "mini-bottom");
    const prev = el("button", "mini-btn mini-step");
    prev.type = "button";
    prev.id = "miniPrev";
    prev.setAttribute("aria-label", "السورة السابقة");
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/></svg>';
    prev.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!miniBar || miniBar.hidden) { say("مفيش سورة شغالة دلوقتي."); return; }
      try { window.AndroidBridge.surahPrev(); } catch (err) { /* تجاهل */ }
    });

    const track = el("div", "mini-track");
    const times = el("div", "mini-times");
    const pos = el("span");
    pos.id = "miniPos";
    pos.textContent = "٠:٠٠";
    const dur = el("span");
    dur.id = "miniDur";
    dur.textContent = "٠:٠٠";
    times.append(pos, dur);
    const rail = el("div", "mini-rail");
    const fill = el("i");
    fill.id = "miniFill";
    rail.appendChild(fill);
    track.append(times, rail);

    const next = el("button", "mini-btn mini-step");
    next.type = "button";
    next.id = "miniNext";
    next.setAttribute("aria-label", "السورة التالية");
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5l-9 7 9 7z"/><path d="M6 5v14"/></svg>';
    next.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!miniBar || miniBar.hidden) { say("مفيش سورة شغالة دلوقتي."); return; }
      try { window.AndroidBridge.surahNext(); } catch (err) { /* تجاهل */ }
    });

    bottom.append(prev, track, next);
    bar.append(top, bottom);
    document.body.appendChild(bar);
    miniBar = bar;
    return bar;
  }

  // 1.53 — بعد ما الأقسام تتبني، بننقل الشريط جوه الرئيسية قبل الفوتر
  // بالظبط، فيبقى في مسار الصفحة تحت آخر كارت.
  function placeMiniNow() {
    /* 2.31 — الشريط مش بيتنقل جوه الرئيسية خلاص: بيفضل على مستوى الصفحة
       وثابت فوق شريط التابات، فبيبان وبيتحكم منه في كل الشاشات. */
    if (!miniBar) return;
    if (miniBar.parentNode !== document.body) document.body.appendChild(miniBar);
  }

  /* 2.39 — نفس صيغة surah.js بالحرف: دقايق برقمين، وساعات لو زادت. */
  function clockText(ms) {
    const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    const two = (n) => digits(String(n).padStart(2, "0"));
    return h > 0 ? digits(h) + ":" + two(m) + ":" + two(sec) : two(m) + ":" + two(sec);
  }

  function updateMini(json) {
    let s = json;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch (err) { return; } }
    if (!s) return;
    /* 2.38 — الشريط الصغير القديم اتشال، والكارت الموحّد هو المشغل الوحيد. */
    if (miniBar) miniBar.hidden = true;
    syncNowCard(s);
  }

  function hookMiniState() {
    const prevApp = window.islamicApp || {};
    const prevState = prevApp.onListenState;
    window.islamicApp = Object.assign({}, prevApp, {
      onListenState: function (json) {
        if (typeof prevState === "function") { try { prevState(json); } catch (err) { /* تجاهل */ } }
        updateMini(json);
      }
    });
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getListenState === "function") {
        const known = window.AndroidBridge.getListenState();
        if (known) updateMini(known);
      }
    } catch (err) { /* تجاهل */ }
  }

  function wireMoreButton() {
    const b = $("moreBtn");
    if (!b || b.dataset.wired === "1") return;
    b.dataset.wired = "1";
    b.addEventListener("click", () => showTab("more", false, true));
  }

  function buildTabbar() {
    const bar = el("nav", "tabbar");
    bar.id = "tabbar";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "أقسام التطبيق");
    TABS.forEach((tab) => {
      const btn = el("button", "tab-btn");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(tab.id === "home"));
      btn.dataset.tab = tab.id;
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + tab.icon + "</svg>" +
        '<span class="tab-lbl">' + tab.label + "</span>";
      // 1.14 — النقرة على الشريط بس هي اللي بتتسجل في تاريخ الرجوع؛
      // التنقّل من الكود (فتح سورة، إلخ) ميدخلش التاب في المكدس
      btn.addEventListener("click", () => showTab(tab.id, false, true));
      bar.appendChild(btn);
      tabButtons[tab.id] = btn;
    });
    document.body.appendChild(bar);
  }

  function showTab(id, fromBack, userTap) {
    const leftRead = currentTab === "read" && id !== "read";
    if (userTap && currentTab && currentTab !== id && TABS.some((t) => t.id === id)) {
      if (navStack[navStack.length - 1] !== currentTab) navStack.push(currentTab);
      if (navStack.length > 12) navStack.shift();
    }
    if (currentTab) tabScroll[currentTab] = Math.round(window.scrollY);
    currentTab = id;
    document.body.classList.toggle("tab-home", id === "home");
    // 1.14 — القسم الحالي على body، عشان CSS يقدر يوسّع المصحف
    document.body.setAttribute("data-tab", id);
    /* 2.20 — وضع المصحف بيقفل overscroll الـWebView (كان بيبان زي ريفريش). */
    try {
      const ab = window.AndroidBridge;
      if (ab && typeof ab.setMushafMode === "function") ab.setMushafMode(id === "read");
    } catch (e) { /* تجاهل */ }
    if (leftRead && typeof stopReadClock === "function") stopReadClock();
    // 1.77 — آية الآية الواحدة مكمّلة؟ لأ: الخروج من تاب القراءة بيسكّتها
    if (leftRead && typeof window.IqraAyahStop === "function") window.IqraAyahStop();
    /* 1.0/vc168 — زر «علامات المصحف» في وضع القراءة بس */
    const marksBtnEl = $("marksBtn");
    /* vc184 — الزر بقى ظاهر في كل التابات، مش في وضع القراءة بس */
    /* vc186 — A+/A- بتظهر في وضع القراءة بس */
    document.body.classList.toggle("tab-read", id === "read");
    ["home", "read", "hifz", "notes", "listen", "more", "meezan"].forEach((key) => {
      const view = $("view-" + key);
      if (view) view.classList.toggle("is-active", key === id);
      if (tabButtons[key]) tabButtons[key].setAttribute("aria-selected", String(key === id));
    });
    /* vc206 — في وضع الحفظ: عدد آيات السورة جنب اسمها بيتحدّث كل مرة
       القسم يتفتح، لأن بيانات الآيات ممكن تكون اتحمّلت بعد رسم الشاشة. */
    if (id === "hifz") {
      refreshHifzSurahLabel();
      setTimeout(refreshHifzSurahLabel, 600);
      setTimeout(refreshHifzSurahLabel, 1800);
    }
    // 1.14 — عنوان الرأس يتبع القسم: «القراءة» بس هي اللي بتعرض اسم السورة
    if (id !== "read" && titleText) window.iqraSetTitle("اقرأ");
    if (id === "read") {
      // 1.14 — قسم القراءة كان بيفتح فاضي: مفيش سورة ولا صفحة إلا لو
      // المستخدم دخلها بنفسه. بقى بيفتح على آخر موضع محفوظ.
      ensureReadReady();
      if (window.__readTitle && titleText) window.iqraSetTitle(window.__readTitle);
      if (typeof layoutMushaf === "function") layoutMushaf();
      syncReadModeButton();
      if (typeof startReadClock === "function") startReadClock();
    }
    if (id === "home") renderStatStrip();
    if (id === "meezan") {
      // 1.50 — العدادات لازم تبان أول ما يدخل مِيزاني مهما كان جاي منين
      if (typeof tasbeehContainer !== "undefined" && tasbeehContainer) tasbeehContainer.hidden = false;
      renderStatStrip();
      renderMeezan();
      wireMzSalat();
    }
    if (id === "listen") {
      ["spNow", "omNow", "rfNow"].forEach((k) => {
        const b = $(k);
        if (b && window.iqraDecoratePlayer) window.iqraDecoratePlayer(b);
      });
    }
    /* 2.38 — الكارت فوق في كل شاشة، وبيرسم اللي شغّال فعلاً */
    if (!globalNow) buildGlobalNow();
    placeNowCard();
    syncNowCard(window.__iqraLastListen);
    if (id === "listen" && typeof window.IqraRestoreLast === "function") window.IqraRestoreLast();
    if (id === "notes") renderNotes();
    if (id === "hifz") ensureHifzReady();
    const keep = fromBack ? (tabScroll[id] || 0) : 0;
    window.scrollTo(0, keep);
    try { localStorage.setItem("tab", JSON.stringify(id)); } catch (err) { /* لا تخزين */ }
  }

  // ---------- 1.14: قسم القراءة يفتح على آخر موضع بدل ما يفتح فاضي ----------
  let readBootstrapping = false;
  function ensureReadReady() {
    if (readBootstrapping) return;
    const r = $("reader");
    const m = $("mushaf");
    if ((r && !r.hidden) || (m && !m.hidden)) return;
    readBootstrapping = true;
    try {
      const pos = typeof getPosition === "function" ? getPosition() : null;
      const mushafMode = typeof readMode !== "undefined" && readMode === "mushaf";
      if (mushafMode && typeof loadMushafPage === "function") {
        const page = (pos && pos.mode === "mushaf" && pos.page)
          ? pos.page
          : ((typeof mushafPage !== "undefined" && mushafPage) ? mushafPage : 1);
        loadMushafPage(page, {});
      } else if (typeof loadSurah === "function") {
        const sid = (pos && pos.surahId) ? pos.surahId : 1;
        const name = (typeof allSurahs !== "undefined" && allSurahs[sid - 1]) || "";
        loadSurah(sid, name, { ayah: pos && pos.ayah ? pos.ayah : 0, flash: false });
      }
    } catch (err) { /* تجاهل */ }
    setTimeout(() => { readBootstrapping = false; }, 0);
  }

  // الواجهة بتاعة app.js بتنقّل من غير ما تعرف الشريط؛ بنسلّمها المدخل ده
  window.IqraNav = {
    show: showTab,
    current: () => currentTab
  };

  const marksBtnEl = $("marksBtn");
  if (marksBtnEl) marksBtnEl.addEventListener("click", openMarksSheet);

  function syncReadModeButton() {
    const btn = $("readModeSwitch");
    if (!btn) return;
    const mushafOn = typeof readMode !== "undefined" && readMode === "mushaf";
    btn.textContent = mushafOn ? "وضع السور" : "وضع المصحف";
    btn.setAttribute("aria-pressed", String(mushafOn));
  }

  // ============================================================
  // 3) الإحصائيات
  // ============================================================
  const STATS_KEY = "stats15";
  let stats = null;

  function loadStats() {
    try {
      stats = JSON.parse(localStorage.getItem(STATS_KEY) || "null") || { days: {}, lastPage: 0 };
    } catch (err) {
      stats = { days: {}, lastPage: 0 };
    }
    if (!stats.days) stats.days = {};
    return stats;
  }

  function saveStats() {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (err) { /* لا تخزين */ }
  }

  /* 1.44 — التطبيق بيقول للنظام إذا كان ورده اتقرأ النهارده، عشان تنبيه
     «لم تقرأ وردك اليوم» يطلع بس لو لسه مقرأش. */
  function pushWardReadToday() {
    try {
      const done = dayStats(todayKeySafe()).done;
      if (window.AndroidBridge && typeof window.AndroidBridge.setWardReadToday === "function") {
        window.AndroidBridge.setWardReadToday(!!done);
      }
    } catch (err) { /* مش حرج */ }
  }

  function dayRow(key) {
    if (!stats.days[key]) stats.days[key] = { pages: 0, minutes: 0, done: false };
    return stats.days[key];
  }

  // الصفحات: نحسب فرق موضع القراءة الحقيقي
  function trackPages() {
    if (typeof currentReadingPage !== "function") return;
    const page = currentReadingPage();
    const last = Number(stats.lastPage) || 0;
    if (!last) { stats.lastPage = page; saveStats(); return; }
    if (page === last) return;
    const delta = page - last;
    if (delta > 0 && delta < 40) {
      const row = dayRow(todayKeySafe());
      row.pages += delta;
      saveStats();
      pushWardReadToday();
    }
    stats.lastPage = page;
    saveStats();
  }

  // اليوم بيتحسب يوم قراءة لما يقرا فيه صفحة أو يقعد دقيقة
  function dayStats(key) {
    const row = stats.days[key] || { pages: 0, minutes: 0 };
    const pages = row.pages || 0;
    const fromClock = typeof readMinutesFor === "function" ? readMinutesFor(key) : 0;
    const minutes = Math.max(row.minutes || 0, fromClock);
    return { pages: pages, minutes: minutes, done: pages > 0 || minutes >= 1 };
  }

  function sumRange(from, to) {
    let pages = 0, minutes = 0, days = 0;
    const d = new Date(from);
    while (d <= to) {
      const key = dateKeySafe(d);
      const row = dayStats(key);
      pages += row.pages;
      minutes += row.minutes;
      if (row.done) days++;
      d.setDate(d.getDate() + 1);
    }
    return { pages: pages, minutes: minutes, days: days };
  }

  function dateKeySafe(d) {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }

  function streakNow() {
    let n = 0;
    const d = new Date();
    if (!dayStats(dateKeySafe(d)).done) d.setDate(d.getDate() - 1);
    while (dayStats(dateKeySafe(d)).done) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function minutesText(m) {
    const v = Math.round(m);
    if (v <= 0) return "٠ د";
    if (v < 60) return digits(v) + " د";
    const h = Math.floor(v / 60);
    const rest = v % 60;
    return digits(h) + " س" + (rest ? " " + digits(rest) + " د" : "");
  }

  // 1.34 — أرقام شريط الرئيسية عربية هندية زي باقي التطبيق، وبحجم كبير،
  // ووحدة القياس جنب الرقم عشان السطر يتقرا رقم حتى لو الصفر نقطة.
  function renderStatStrip() {
    const strip = $("statStrip");
    if (!strip) return;
    const today = dayStats(todayKeySafe());
    strip.innerHTML = "";
    const cell = (num, unit, label) => {
      const box = el("div", "wird-stat");
      const row = el("div", "wird-stat-row");
      row.appendChild(el("span", "wird-stat-num", num));
      if (unit) row.appendChild(el("span", "wird-stat-unit", unit));
      box.appendChild(row);
      box.appendChild(el("span", "wird-stat-lbl", label));
      return box;
    };
    const minutes = Math.max(0, Math.round(today.minutes || 0));
    strip.appendChild(cell(digits(today.pages), "صفحة", "النهاردة"));
    strip.appendChild(cell(digits(minutes), "دقيقة", "النهاردة"));
    strip.appendChild(cell(digits(streakNow()), "يوم", "متتالية"));
  }

  // ---------- 2.06: سكشن «مِيزاني» — سبحة + صفوف عدادات ----------
  // السبحة عنصر بصري أساسي: ٣٣ حبة على خيط دائري، والحبات اللي اتعدّت
  // بتتلوّن، والرقم الكلي في النص. الصفوف تحتها: وقت القراءة، الصلاة على
  // النبي، وكمان الصفحات والأيام المتتالية. (2.14: شيلنا صف «إجمالي الأذكار» لأنه نفس رقم الحلقة.)
  function mzNum(key) {
    try {
      const v = (typeof storage !== "undefined" && storage.get) ? storage.get(key, 0) : localStorage.getItem(key);
      return Number(v) || 0;
    } catch (err) { return 0; }
  }

  function mzTotals() {
    let dhikr = 0;
    if (typeof tasbeehs !== "undefined" && tasbeehs.length) {
      tasbeehs.forEach((t) => { dhikr += mzNum("tasbeeh-" + t.id); });
    }
    /* 2.11 — عدّاد «صلى على النبي» هنا مستقل تمامًا عن اللي في الرئيسية. */
    const salat = mzNum("mzSalat");
    const today = dayStats(todayKeySafe());
    return {
      dhikr,
      salat,
      total: dhikr + salat,
      minutes: Math.max(0, Math.round(today.minutes || 0)),
      pages: Math.max(0, Number(today.pages) || 0),
      streak: streakNow()
    };
  }

  function renderMeezan() {
    const hero = $("mzHero");
    const rows = $("mzRows");
    if (!hero || !rows) return;
    const t = mzTotals();

    const N = 33;
    const filled = t.total <= 0 ? 0 : (t.total % N === 0 ? N : t.total % N);
    const R = 76;
    let beads = "";
    for (let i = 0; i < N; i++) {
      const a = (Math.PI * 2 * i) / N - Math.PI / 2;
      const x = (100 + R * Math.cos(a)).toFixed(2);
      const y = (100 + R * Math.sin(a)).toFixed(2);
      beads += '<circle class="mz-bead' + (i < filled ? " is-on" : "") + '" cx="' + x + '" cy="' + y + '" r="4.4"/>';
    }
    hero.innerHTML =
      '<svg class="mz-svg" viewBox="0 0 200 200" aria-hidden="true">' +
        '<circle class="mz-string" cx="100" cy="100" r="' + R + '"/>' +
        beads +
        '<path class="mz-tail" d="M100 176v12"/>' +
        '<circle class="mz-tassel" cx="100" cy="192" r="5"/>' +
      '</svg>' +
      '<div class="mz-core">' +
        '<span class="mz-num">' + digits(t.total) + '</span>' +
        '<span class="mz-cap">ذِكر</span>' +
      '</div>';

    const row = (label, value) => {
      const r = el("div", "mz-row");
      r.appendChild(el("span", "mz-row-lbl", label));
      r.appendChild(el("span", "mz-row-val", value));
      return r;
    };
    rows.innerHTML = "";
    rows.appendChild(row("وقت القراءة النهاردة", minutesText(t.minutes)));
    rows.appendChild(row("الصلاة على النبي", digits(t.salat)));
    rows.appendChild(row("الصفحات النهاردة", digits(t.pages) + " صفحة"));
    rows.appendChild(row("أيام متتالية", digits(t.streak) + " يوم"));

    const num = $("mzSalatNum");
    if (num) num.textContent = digits(t.salat);
  }

  /* 2.07 — عدّاد «صلى على النبي» التفاعلي: ضغطة تزوّد، وضغطة مطوّلة
     (٧٠٠ مللي) تصفّر بعد اهتزازة خفيفة، عشان ميتصفّرش بالغلط. */
  function wireMzSalat() {
    const box = $("mzSalat");
    if (!box || box.dataset.wired === "1") return;
    box.dataset.wired = "1";
    let timer = null;
    let fired = false;
    const bump = () => {
      const n = (mzNum("mzSalat")) + 1;
      try { storage.set("mzSalat", n); } catch (err) { /* تجاهل */ }
      try { if (typeof playTasbeehSound === "function") playTasbeehSound(); } catch (err) { /* تجاهل */ }
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* لا اهتزاز */ }
      renderMeezan();
    };
    box.addEventListener("pointerdown", () => {
      fired = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        fired = true;
        try { storage.set("mzSalat", 0); } catch (err) { /* تجاهل */ }
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (err) { /* لا اهتزاز */ }
        renderMeezan();
      }, 700);
    });
    const cancel = () => clearTimeout(timer);
    box.addEventListener("pointerup", cancel);
    box.addEventListener("pointerleave", cancel);
    box.addEventListener("pointercancel", cancel);
    box.addEventListener("contextmenu", (e) => e.preventDefault());
    box.addEventListener("click", () => {
      if (fired) { fired = false; return; }
      bump();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bump(); }
    });
  }
  window.renderMeezan = renderMeezan;

  // أي نقرة على عدّاد بتحدّث السبحة والصفوف على طول
  let mzRefreshQueued = false;
  function queueMeezanRefresh() {
    if (mzRefreshQueued) return;
    mzRefreshQueued = true;
    requestAnimationFrame(() => {
      mzRefreshQueued = false;
      if (document.body.getAttribute("data-tab") === "meezan") renderMeezan();
    });
  }
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#tasbeeh-container, #salatBox")) queueMeezanRefresh();
  }, true);

  // ---------- شاشة الإحصائيات (داخل المزيد) ----------
  // ---------- 1.37 صوت العدادات (داخل المزيد) ----------
  // صوت واحد بس: خبطة خشب طبيعية. مفيش اختيار أصوات.
  function buildTapSoundCard() {
    const inner = document.querySelector("#view-more .view-inner");
    if (!inner || $("tapSoundCard")) return;
    const card = el("section", "card");
    card.id = "tapSoundCard";
    card.appendChild(el("h2", "section-title", "صوت العدادات"));

    /* vc174 — سويتش زي كارت التذكيرات بدل الـcheckbox الافتراضي */
    const toggleRow = el("div", "notif-row");
    toggleRow.appendChild(el("span", "notif-label", "تشغيل الصوت"));
    const swLabel = el("label", "switch");
    const sw = el("input");
    sw.type = "checkbox";
    sw.id = "tapSoundToggle";
    sw.checked = (typeof window.tasbeehSoundEnabled === "function") ? window.tasbeehSoundEnabled() : true;
    const track = el("span", "switch-track");
    track.appendChild(el("span", "switch-knob"));
    swLabel.append(sw, track);
    toggleRow.appendChild(swLabel);
    card.appendChild(toggleRow);

    sw.addEventListener("change", () => {
      storage.set("tapSoundOn", sw.checked);
      if (sw.checked && typeof window.playTasbeehSound === "function") window.playTasbeehSound(true);
    });

    const anchor = inner.lastElementChild;
    if (anchor && anchor !== card) inner.insertBefore(card, anchor); else inner.appendChild(card);
  }

  function buildStatsCard() {
    const inner = document.querySelector("#view-more .view-inner");
    if (!inner || $("statsCard")) return;
    const card = el("section", "card");
    card.id = "statsCard";
    card.appendChild(el("h2", "section-title", "الإحصائيات"));

    const grid = el("div", "stats-grid");
    grid.id = "statsGrid";
    card.appendChild(grid);

    const yearBox = el("div");
    yearBox.id = "yearBox";
    card.appendChild(yearBox);

    const note = el("p", "notif-note", "اليوم بيتحسب يوم قراءة لما تقرا فيه.");
    card.appendChild(note);

    const anchor = inner.lastElementChild;
    if (anchor && anchor !== card) inner.insertBefore(card, anchor); else inner.appendChild(card);
    renderStatsCard();
  }

  function renderStatsCard() {
    const grid = $("statsGrid");
    if (!grid) return;
    const now = new Date();
    const today = dayStats(todayKeySafe());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const month = sumRange(monthStart, now);
    const year = sumRange(yearStart, now);

    grid.innerHTML = "";
    const cell = (num, label) => {
      const box = el("div", "stats-cell");
      box.appendChild(el("b", null, num));
      box.appendChild(el("span", null, label));
      return box;
    };
    grid.appendChild(cell(digits(today.pages), "صفحات النهاردة"));
    grid.appendChild(cell(digits(month.pages), "صفحات الشهر"));
    grid.appendChild(cell(digits(year.pages), "صفحات السنة"));
    grid.appendChild(cell(minutesText(today.minutes), "دقايق النهاردة"));
    grid.appendChild(cell(minutesText(month.minutes), "دقايق الشهر"));
    grid.appendChild(cell(minutesText(year.minutes), "دقايق السنة"));
    grid.appendChild(cell(digits(streakNow()), "أيام متتالية"));
    grid.appendChild(cell(digits(month.days), "أيام الشهر"));
    grid.appendChild(cell(digits(year.days), "أيام السنة"));

    /* vc174 — خريطة السنة بقت ١٢ صف بإسم الشهر: الجدول القديم كان مربعات
       صغيرة بتسيب فراغ كبير من غير أي معنى، ومكانش باين أي شهر إيه. */
    const yearBox = $("yearBox");
    if (yearBox) {
      yearBox.innerHTML = "";
      yearBox.appendChild(el("p", "notif-explain", "السنة " + digits(now.getFullYear())));
      const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
      const wrap = el("div", "year-months");
      const todayKeyStr = todayKeySafe();
      const endDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (let mi = 0; mi < 12; mi++) {
        const rowEl = el("div", "year-row");
        rowEl.appendChild(el("span", "year-m", months[mi]));
        const daysEl = el("div", "year-days");
        const dim = new Date(now.getFullYear(), mi + 1, 0).getDate();
        for (let d = 1; d <= dim; d++) {
          const cur = new Date(now.getFullYear(), mi, d);
          const cell = el("div", "year-cell");
          if (cur > endDay) {
            cell.classList.add("future");
          } else {
            const key = dateKeySafe(cur);
            const row = dayStats(key);
            if (row.pages >= 8 || row.minutes >= 40) cell.classList.add("l4");
            else if (row.pages >= 4 || row.minutes >= 20) cell.classList.add("l3");
            else if (row.pages >= 2 || row.minutes >= 10) cell.classList.add("l2");
            else if (row.pages > 0 || row.minutes > 0) cell.classList.add("l1");
            if (key === todayKeyStr) cell.style.outline = "1px solid var(--accent)";
            cell.title = key + " · " + digits(row.pages) + " صفحة";
          }
          daysEl.appendChild(cell);
        }
        rowEl.appendChild(daysEl);
        wrap.appendChild(rowEl);
      }
      yearBox.appendChild(wrap);
      const legend = el("div", "year-legend");
      legend.appendChild(el("span", null, "أقل"));
      ["", "l1", "l2", "l3", "l4"].forEach((cls) => {
        const i = el("i");
        if (cls) i.className = cls;
        legend.appendChild(i);
      });
      legend.appendChild(el("span", null, "أكتر"));
      yearBox.appendChild(legend);
    }
  }

  // ============================================================
  // 4) وقفاتي — ملاحظات خاصة على الآيات
  // ============================================================
  const NOTES_KEY = "notes15";

  function getNotes() {
    try {
      const list = JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function setNotes(list) {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(list)); } catch (err) { /* لا تخزين */ }
  }

  function noteSheet() {
    let sheet = $("noteSheet");
    if (sheet) return sheet;
    sheet = el("div", "sheet");
    sheet.id = "noteSheet";
    sheet.innerHTML =
      '<div class="sheet-card">' +
      '<p class="sheet-title" id="noteSheetTitle">وقفة</p>' +
      '<textarea id="noteText" placeholder="اكتب اللي فهمته أو حابب تفتكره من الآية…"></textarea>' +
      '<div class="sheet-actions">' +
      '<button class="resume-btn" id="noteSave" type="button">احفظ الوقفة</button>' +
      '<button class="ghost-btn" id="noteSkip" type="button">بعدين</button>' +
      "</div></div>";
    document.body.appendChild(sheet);
    return sheet;
  }

  let pendingNote = null;

  function openNoteSheet(bm) {
    if (!bm) return;
    pendingNote = bm;
    /* 1.0/vc168 — شيل توست «وقفتي هنا» عشان ميفضلش معروض فوق شيت حفظ
       الوقفة (المستخدم مش عايزه يظهر هناك خالص). */
    if (typeof window.iqraHideToast === "function") window.iqraHideToast();
    const sheet = noteSheet();
    $("noteSheetTitle").textContent = "وقفة على " + surahName(bm.surahId) + "، آية " + digits(bm.verse);
    const area = $("noteText");
    const existing = getNotes().find((n) => n.surahId === bm.surahId && n.ayah === bm.verse);
    area.value = existing ? existing.text : "";
    sheet.classList.add("is-open");
    setTimeout(() => area.focus({ preventScroll: true }), 60);
  }

  /* ============================================================
     1.0/vc168 — علامات المصحف: شرح مختصر لكل علامة بتظهر في الصفحة.
     المحتوى من مصحف المدينة النبوية (مجمع الملك فهد لطباعة المصحف الشريف)
     ومن «التجويد الميسّر» لنفس المجمع.
     ============================================================ */
  const MARKS_WAQF = [
    {"g": "ـۘ", "name": "الوقف اللازم", "desc": "لازم تقف هنا. لو وصلت، الكلام يتلبّس بمعنى تاني غلط.", "ex": "… يَحْزُنكَ قَوْلُهُمْ ۘ إِنَّا نَعْلَمُ مَا …", "ref": "يس ٣٦:٧٦"},
    {"g": "ـۙ", "name": "الوقف الممنوع", "desc": "ممنوع تقف هنا. لو النَّفَس خلص، ارجع للكلمة اللي قبلها وابدأ منها.", "ex": "… ٱلْبَنَـٰتِ سُبْحَـٰنَهُۥ ۙ وَلَهُم مَّا يَشْتَهُونَ", "ref": "النحل ١٦:٥٧"},
    {"g": "ـۚ", "name": "الوقف الجائز", "desc": "الوقف والوصل زي بعض، اختار اللي يريح نَفَسك.", "ex": " قٓ ۚ وَٱلْقُرْءَانِ ٱلْمَجِيدِ", "ref": "ق ٥٠:١"},
    {"g": "ـۖ", "name": "الوصل أولى", "desc": "ينفع تقف، لكن الأحسن توصل الكلام ببعضه.", "ex": "كَلَّآ ۖ إِنَّهَا لَظَىٰ", "ref": "المعارج ٧٠:١٥"},
    {"g": "ـۗ", "name": "الوقف أولى", "desc": "ينفع توصل، لكن الأحسن تقف.", "ex": "… لَّا يَخْلُقُ ۗ أَفَلَا تَذَكَّرُونَ", "ref": "النحل ١٦:١٧"},
    {"g": "ـۛـۛ", "name": "تعانق", "desc": "علامتين قريبين من بعض: تقف على واحدة بس، مش على الاتنين.", "ex": "… لَا رَيْبَ ۛ فِيهِ ۛ هُدًى …", "ref": "البقرة ٢:٢"},
    {"g": "ـۜ", "name": "السكتة", "desc": "وقفة صغيرة من غير نفس، وبعدها تكمّل عادي.", "ex": "وَقِيلَ مَنْ ۜ رَاقٍ", "ref": "القيامة ٧٥:٢٧"}
  ];

  const MARKS_PAGE = [
    {"g": "۩", "name": "سجدة تلاوة", "desc": "لما توصل هنا تسجد سجدة تلاوة، أو تسجد لما تسمعها.", "ex": "… وَٱسْجُدْ وَٱقْتَرِب ۩", "ref": "العلق ٩٦:١٩"},
    {"g": "۞", "name": "ربع الحزب", "desc": "علامة تقسيم: هنا بداية ربع حزب.", "ex": "۞ إِنَّ ٱلْإِنسَـٰنَ خُلِقَ …", "ref": "المعارج ٧٠:١٩"},
    {"g": "ـۥ", "name": "صلة", "desc": "واو وياء صغيرة بتوصل هاء الضمير بالكلمة اللي بعدها.", "ex": "فَأُمُّهُۥ هَاوِيَةٌ", "ref": "القارعة ١٠١:٩"},
    {"g": "ـ۟", "name": "ضبط الحرف", "desc": "دايرة صغيرة فوق الحرف: الحرف زايد أو ساكن.", "ex": "يَفْقَهُوا۟ قَوْلِى", "ref": "طه ٢٠:٢٨"},
    {"g": "ـۢ", "name": "إقلاب وإدغام", "desc": "ميم صغيرة: إقلاب أو إدغام بغنة عند الباء والميم.", "ex": "بِأَىِّ ذَنۢبٍ قُتِلَتْ", "ref": "التكوير ٨١:٩"}
  ];

  /* vc175 — علامات الوقف في AmiriQuran بترسم فوق السطر، فتوسيط السطر
     مش بيوسّط الحبر. بنقيس صندوق الحبر بالـcanvas ونزقّه جوه المربع بالظبط. */
  function fitMarkGlyphs(sheet) {
    if (!sheet) return;
    const ctx = document.createElement("canvas").getContext("2d");
    const boxes = sheet.querySelectorAll(".marks-glyph");
    Array.prototype.forEach.call(boxes, (box) => {
      const inner = box.querySelector(".marks-glyph-in");
      if (!inner || !ctx) return;
      const text = inner.textContent || "";
      const boxRect = box.getBoundingClientRect();
      const side = boxRect.height || 40;
      inner.style.transform = "none";
      /* vc205 — المربع بقى ٤٦px فالحرف يبدأ أكبر ويملأ المربع */
      let fs = 32;
      let m = null;
      for (let i = 0; i < 10; i++) {
        ctx.font = fs + "px AmiriQuran, serif";
        m = ctx.measureText(text);
        const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        if (inkH <= side - 10 && inkW <= side - 10) break;
        fs = Math.max(10, fs - 1.5);
      }
      inner.style.fontSize = fs + "px";
      ctx.font = fs + "px AmiriQuran, serif";
      m = ctx.measureText(text);
      const asc = m.actualBoundingBoxAscent;
      const desc = m.actualBoundingBoxDescent;
      /* الخط الأساسي الحقيقي: صندوق بعرض/طول صفر بيتسند على الـbaseline */
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      inner.appendChild(probe);
      const baseY = probe.getBoundingClientRect().bottom;
      probe.remove();
      const inkCenterY = baseY - asc + (asc + desc) / 2;
      const dy = (boxRect.top + boxRect.height / 2) - inkCenterY;
      inner.style.transform = "translateY(" + dy.toFixed(2) + "px)";
    });
  }

  function marksSheet() {
    let sheet = $("marksSheet");
    if (sheet) return sheet;
    sheet = el("div", "sheet marks-sheet");
    sheet.id = "marksSheet";
    const card = el("div", "sheet-card marks-card");
    const head = el("div", "marks-head");
    head.appendChild(el("p", "sheet-title", "علامات المصحف"));
    const close = el("button", "marks-close", "\u00d7");
    close.type = "button";
    close.setAttribute("aria-label", "إغلاق");
    close.addEventListener("click", () => sheet.classList.remove("is-open"));
    head.appendChild(close);
    card.appendChild(head);
    card.appendChild(el("p", "marks-sub", "كل علامة بمعناها ومثالها من المصحف — الوقفة في المكان الغلط بتغيّر معنى الآية"));
    const body = el("div", "marks-body");
    const group = (title, rows) => {
      body.appendChild(el("p", "marks-group", title));
      rows.forEach((m) => {
        /* vc174 — العلامة بقت جوه سطر الاسم نفسه: متوسّطة على قسمها،
           قريبة من الكلام، وجوه الـpadding بدل ما كانت طالعة فوق وعلى الحرف. */
        const row = el("div", "marks-row");
        const txt = el("span", "marks-text");
        const line = el("span", "marks-line");
        const gWrap = el("span", "marks-glyph");
        gWrap.appendChild(el("span", "marks-glyph-in", m.g.replace(/^\u0640+/, "")));
        line.appendChild(gWrap);
        line.appendChild(el("b", null, m.name));
        txt.appendChild(line);
        txt.appendChild(el("span", "marks-desc", m.desc));
        const ex = el("span", "marks-ex");
        ex.appendChild(el("span", "marks-ayah", m.ex));
        ex.appendChild(el("span", "marks-ref", m.ref));
        txt.appendChild(ex);
        row.appendChild(txt);
        body.appendChild(row);
      });
    };
    group("علامات الوقف", MARKS_WAQF);
    group("علامات في الصفحة", MARKS_PAGE);
    card.appendChild(body);
    const src = el("p", "marks-src", "\u200Fالمصدر: مصحف المدينة النبوية، مجمع الملك فهد لطباعة المصحف الشريف، كتاب علامات الوقف ومعانيها، وكتاب «التجويد الميسّر» لنفس المجمع.");
    card.appendChild(src);
    sheet.appendChild(card);
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.classList.remove("is-open"); });
    document.body.appendChild(sheet);
    return sheet;
  }

  function openMarksSheet() {
    const sheet = marksSheet();
    sheet.classList.add("is-open");
    const body = sheet.querySelector(".marks-body");
    if (body) body.scrollTop = 0;
    const fit = () => { try { fitMarkGlyphs(sheet); } catch (err) { /* تجاهل */ } };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  window.IqraMarksOpen = openMarksSheet;

  function closeNoteSheet() {
    const sheet = $("noteSheet");
    if (sheet) sheet.classList.remove("is-open");
  }

  function saveNote() {
    if (!pendingNote) return;
    const text = ($("noteText").value || "").trim();
    const list = getNotes();
    const at = list.findIndex((n) => n.surahId === pendingNote.surahId && n.ayah === pendingNote.verse);
    if (!text) {
      if (at !== -1) { list.splice(at, 1); setNotes(list); }
      closeNoteSheet();
      return;
    }
    const note = {
      surahId: pendingNote.surahId,
      surah: surahName(pendingNote.surahId),
      ayah: pendingNote.verse,
      page: pendingNote.page || 0,
      text: text,
      ts: Date.now()
    };
    if (at !== -1) list[at] = note; else list.push(note);
    setNotes(list);
    closeNoteSheet();
    say("اتحفظت وقفتك");
  }

  function renderNotes() {
    const list = $("notesList");
    if (!list) return;
    const notes = getNotes().slice().sort((a, b) => a.surahId - b.surahId || a.ayah - b.ayah);
    list.innerHTML = "";
    if (!notes.length) {
      const empty = el("div", "empty-note");
      empty.textContent = "لسه مفيش وقفات.";
      list.appendChild(empty);
      return;
    }
    const groups = {};
    notes.forEach((n) => {
      (groups[n.surahId] || (groups[n.surahId] = [])).push(n);
    });
    Object.keys(groups).sort((a, b) => a - b).forEach((sid) => {
      const group = el("div", "notes-group");
      group.appendChild(el("h3", null, surahName(Number(sid))));
      groups[sid].forEach((n) => {
        const item = el("div", "note-item");
        item.appendChild(el("p", "note-where", "آية " + digits(n.ayah) + (n.page ? " · صفحة " + digits(n.page) : "")));
        item.appendChild(el("p", "note-text", n.text));
        const actions = el("div", "note-actions");
        const go = el("button", "ghost-btn", "اذهب للآية");
        go.type = "button";
        go.addEventListener("click", () => {
          if (typeof rememberReadState === "function") rememberReadState();
          showTab("read");
          if (n.page && typeof loadMushafPage === "function") {
            if (typeof setReadMode === "function") setReadMode("mushaf");
            loadMushafPage(n.page, { ayah: n.ayah, flash: true });
          } else if (typeof loadSurah === "function") {
            if (typeof setReadMode === "function") setReadMode("surah");
            loadSurah(n.surahId, surahName(n.surahId), { ayah: n.ayah, flash: true });
          }
        });
        const del = el("button", "ghost-btn", "امسح");
        del.type = "button";
        del.addEventListener("click", () => {
          const rest = getNotes().filter((x) => !(x.surahId === n.surahId && x.ayah === n.ayah));
          setNotes(rest);
          renderNotes();
          say("اتشالت الوقفة");
        });
        actions.append(go, del);
        item.appendChild(actions);
        group.appendChild(item);
      });
      list.appendChild(group);
    });
  }

  // ============================================================
  // 5) وضع الحفظ
  // ============================================================
  const HIFZ_KEY = "hifz15";
  let hifz = window.__hifzState = {
    surahId: 1,
    from: 1,
    to: 3,
    stage: "hide",       // hide | test | reveal
    verses: [],
    hidden: {},          // "s:a" -> عدد الكلمات المخفية
    wrong: []            // [{surahId, ayah}]
  };

  function loadHifz() {
    try {
      const saved = JSON.parse(localStorage.getItem(HIFZ_KEY) || "null");
      if (saved) {
        hifz.surahId = saved.surahId || 1;
        hifz.from = saved.from || 1;
        hifz.to = saved.to || 3;
        hifz.wrong = Array.isArray(saved.wrong) ? saved.wrong : [];
      }
    } catch (err) { /* نبدأ من جديد */ }
  }

  function saveHifz() {
    try {
      localStorage.setItem(HIFZ_KEY, JSON.stringify({
        surahId: hifz.surahId, from: hifz.from, to: hifz.to, wrong: hifz.wrong
      }));
    } catch (err) { /* لا تخزين */ }
  }

  // 1.79 — شيت اختيار السورة: بلون الثيم زي شيت القارئ، بدل ليستة
  // الراديو الرمادية اللي أندرويد بيفتحها لوحده لـ<select>.
  let surahPickModal = null;
  let surahPickOnPick = null;

  function buildSurahPickSheet() {
    if (surahPickModal) return surahPickModal;
    const modal = el("div", "modal");
    modal.id = "surahPickModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("aria-label", "اختيار السورة");
    const card = el("div", "modal-card surah-sheet");
    const head = el("div", "adhkar-head");
    head.appendChild(el("h2", "modal-title", "اختار سورة"));
    const close = el("button", "icon-btn");
    close.type = "button";
    close.setAttribute("aria-label", "إغلاق");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    head.appendChild(close);
    const list = el("div", "reciter-pick");
    list.id = "surahPickList";
    list.setAttribute("role", "radiogroup");
    list.setAttribute("aria-label", "السور");
    card.append(head, list);
    modal.appendChild(card);
    document.body.appendChild(modal);

    const names = (typeof allSurahs !== "undefined" ? allSurahs : []);
    names.forEach((name, i) => {
      const row = el("button", "reciter-pick-row");
      row.type = "button";
      row.dataset.id = String(i + 1);
      row.setAttribute("role", "radio");
      row.setAttribute("aria-checked", "false");
      row.innerHTML = '<span class="reciter-pick-name"></span>'
        + '<span class="surah-pick-count"></span>'
        + '<span class="reciter-pick-mark" aria-hidden="true">'
        + '<svg viewBox="0 0 24 24"><path d="M5 12.6 10 17.6 19 8.2"/></svg></span>';
      row.querySelector(".reciter-pick-name").textContent = name;
      row.querySelector(".surah-pick-count").textContent = ayahCountLabel(i + 1);
      row.addEventListener("click", () => {
        const pick = surahPickOnPick;
        closeSurahPickSheet();
        if (pick) pick(i + 1, name);
      });
      list.appendChild(row);
    });

    close.addEventListener("click", closeSurahPickSheet);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSurahPickSheet(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeSurahPickSheet();
    });
    surahPickModal = modal;
    return modal;
  }

  function markSurahPick(currentId) {
    const list = $("surahPickList");
    if (!list) return;
    Array.prototype.forEach.call(list.children, (row) => {
      const on = Number(row.dataset.id) === Number(currentId);
      row.classList.toggle("is-on", on);
      row.setAttribute("aria-checked", on ? "true" : "false");
      /* vc206 — الأعداد بتتحدّث كل مرة الشيت يتفتح (البيانات ممكن تكون
         لسه بتحمّل وقت بناء الشيت أول مرة). */
      const cnt = row.querySelector(".surah-pick-count");
      if (cnt) cnt.textContent = ayahCountLabel(Number(row.dataset.id));
    });
  }

  function openSurahPickSheet(currentId, onPick) {
    const modal = buildSurahPickSheet();
    surahPickOnPick = onPick;
    markSurahPick(currentId);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    const list = $("surahPickList");
    const on = list && list.querySelector(".is-on");
    if (on && on.scrollIntoView) on.scrollIntoView({ block: "center" });
  }

  function closeSurahPickSheet() {
    if (!surahPickModal) return;
    surahPickModal.classList.remove("is-open");
    surahPickModal.setAttribute("aria-hidden", "true");
  }

  function buildHifzUI() {
    const inner = document.querySelector("#view-hifz .view-inner");
    if (!inner || $("hifzSurah")) return;

    const setup = el("div", "hifz-setup");
    const mk = (labelText, input) => {
      const label = el("label");
      label.appendChild(el("span", null, labelText));
      label.appendChild(input);
      return label;
    };

    // 1.79 — اختيار السورة كان <select>، وأندرويد بيفتحه كليستة راديو
    // رمادية من النظام. بقى زرار بيفتح شيت بلون الثيم زي شيت القارئ.
    const surahCell = el("div", "hifz-surah-cell");
    surahCell.appendChild(el("span", "hifz-cell-cap", "السورة"));
    const surahBtn = el("button", "sp-reciter-btn");
    surahBtn.type = "button";
    surahBtn.id = "hifzSurah";
    surahBtn.setAttribute("aria-haspopup", "dialog");
    const surahVal = el("span", "sp-reciter-value", surahLabel(hifz.surahId));
    surahVal.id = "hifzSurahName";
    const surahChev = el("span");
    surahChev.innerHTML = '<svg class="sp-reciter-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
    surahBtn.append(surahVal, surahChev.firstChild);
    surahCell.appendChild(surahBtn);
    surahBtn.addEventListener("click", () => {
      openSurahPickSheet(hifz.surahId, (id, name) => {
        hifz.surahId = id;
        surahVal.textContent = surahLabel(id, name);
        saveHifz();
      });
    });

    const fromInput = el("input");
    fromInput.type = "number"; fromInput.min = "1"; fromInput.value = String(hifz.from);
    fromInput.id = "hifzFrom"; fromInput.inputMode = "numeric";
    const toInput = el("input");
    toInput.type = "number"; toInput.min = "1"; toInput.value = String(hifz.to);
    toInput.id = "hifzTo"; toInput.inputMode = "numeric";

    setup.append(surahCell, mk("من آية", fromInput), mk("لآية", toInput));
    inner.appendChild(setup);

    const actions = el("div", "hifz-actions");
    const startBtn = el("button", "resume-btn", "ابدأ");
    startBtn.type = "button"; startBtn.id = "hifzStart";
    const testBtn = el("button", "ghost-btn", "اختبرني");
    testBtn.type = "button"; testBtn.id = "hifzTest";
    const revealBtn = el("button", "ghost-btn", "أظهر");
    revealBtn.type = "button"; revealBtn.id = "hifzReveal";
    const wrongBtn = el("button", "ghost-btn", "غلطت");
    wrongBtn.type = "button"; wrongBtn.id = "hifzWrong";
    actions.append(startBtn, testBtn, revealBtn, wrongBtn);
    inner.appendChild(actions);

    inner.appendChild(el("p", "hifz-stage", ""));
    const textBox = el("div", "hifz-text");
    textBox.id = "hifzText";
    inner.appendChild(textBox);
    const meta = el("p", "hifz-meta", "");
    meta.id = "hifzMeta";
    inner.appendChild(meta);

    inner.appendChild(el("h3", "view-title", "مراجعة"));
    const review = el("ul", "hifz-list");
    review.id = "hifzReview";
    inner.appendChild(review);

    startBtn.addEventListener("click", () => {
      hifz.surahId = hifz.surahId || 1;
      hifz.from = Math.max(1, Number(fromInput.value) || 1);
      hifz.to = Math.max(hifz.from, Number(toInput.value) || hifz.from);
      hifz.stage = "hide";
      hifz.hidden = {};
      loadHifzVerses();
      saveHifz();
    });
    testBtn.addEventListener("click", () => { hifz.stage = "test"; hifz.hidden = {}; renderHifz(); });
    revealBtn.addEventListener("click", () => { hifz.stage = "reveal"; renderHifz(); });
    wrongBtn.addEventListener("click", () => {
      const current = hifz.verses[0];
      if (!current) return;
      markWrong(current.chapter_id, current.verse_number);
    });
  }

  function ensureHifzReady() {
    buildHifzUI();
    if (!hifz.verses.length) loadHifzVerses();
    renderHifz();
    renderHifzReview();
  }

  function loadHifzVerses() {
    const list = (typeof localChapter === "function" && localChapter(hifz.surahId)) || [];
    hifz.verses = list.filter((v) => v.verse_number >= hifz.from && v.verse_number <= hifz.to);
    hifz.stage = hifz.stage || "hide";
    renderHifz();
    renderHifzReview();
  }

  function markWrong(surahId, ayah) {
    if (!hifz.wrong.some((w) => w.surahId === surahId && w.ayah === ayah)) {
      hifz.wrong.push({ surahId: surahId, ayah: ayah });
      saveHifz();
      renderHifzReview();
      say("سجّلتها للمراجعة");
    } else {
      say("الآية دي في المراجعة خلاص");
    }
  }

  function renderHifz() {
    refreshHifzSurahLabel();
    const box = $("hifzText");
    if (!box) return;
    const stage = $("hifz-stage") || document.querySelector(".hifz-stage");
    box.innerHTML = "";
    if (!hifz.verses.length) {
      const empty = el("div", "empty-note");
      empty.textContent = "اختار سورة وآية واضغط «ابدأ».";
      box.appendChild(empty);
      if (stage) stage.textContent = "";
      return;
    }
    if (stage) {
      stage.textContent = hifz.stage === "hide"
        ? "دوس على الكلمة تخفيها"
        : hifz.stage === "test"
          ? "أول كلمة بس — قول الباقي"
          : "الآيات ظاهرة";
    }
    hifz.verses.forEach((v) => {
      const line = el("div");
      line.style.width = "100%";
      line.style.margin = "0 0 10px";
      const words = String(v.text_uthmani).split(/\s+/);
      const key = v.chapter_id + ":" + v.verse_number;
      const hiddenCount = hifz.stage === "test"
        ? Math.max(0, words.length - 1)
        : (hifz.hidden[key] || 0);
      words.forEach((word, index) => {
        const span = el("span", "hifz-word", word);
        const hidden = hifz.stage === "reveal" ? false : index >= (hifz.stage === "test" ? 1 : words.length - hiddenCount);
        if (hidden) {
          span.classList.add("hidden");
          span.textContent = word; // النص كما هو، بس مخفي بصريًا
          span.setAttribute("aria-label", "كلمة مخفية");
        }
        span.addEventListener("click", () => {
          if (hifz.stage === "reveal") return;
          if (span.classList.contains("hidden")) {
            span.classList.remove("hidden");
            span.classList.add("reveal");
          } else {
            span.classList.add("hidden");
            span.classList.remove("reveal");
          }
        });
        line.appendChild(span);
        line.appendChild(document.createTextNode(" "));
      });
      const tag = el("span", "hifz-word");
      tag.textContent = "﴿" + digits(v.verse_number) + "﴾";
      tag.style.color = "var(--accent)";
      tag.style.opacity = ".8";
      line.appendChild(tag);
      box.appendChild(line);
    });
    const meta = $("hifzMeta");
    if (meta) {
      const n = hifz.verses.length;
      const countWord = n >= 3 && n <= 10 ? "آيات" : "آية";
      meta.textContent = surahName(hifz.surahId) + " · " + digits(hifz.from) + "–" + digits(hifz.to) +
        " · " + digits(n) + " " + countWord;
    }
  }

  function renderHifzReview() {
    const list = $("hifzReview");
    if (!list) return;
    list.innerHTML = "";
    if (!hifz.wrong.length) {
      const li = el("li");
      li.style.justifyContent = "center";
      li.style.opacity = ".8";
      li.textContent = "مفيش آيات في المراجعة.";
      list.appendChild(li);
      return;
    }
    hifz.wrong.forEach((w) => {
      const li = el("li");
      li.appendChild(el("span", null, surahName(w.surahId) + " · آية " + digits(w.ayah)));
      const actions = el("div");
      const go = el("button", "ghost-btn", "راجع");
      go.type = "button";
      go.addEventListener("click", () => {
        hifz.surahId = w.surahId;
        hifz.from = w.ayah;
        hifz.to = w.ayah;
        const nameEl = $("hifzSurahName");
        if (nameEl) nameEl.textContent = surahLabel(w.surahId);
        const fromI = $("hifzFrom");
        const toI = $("hifzTo");
        if (fromI) fromI.value = String(w.ayah);
        if (toI) toI.value = String(w.ayah);
        hifz.stage = "test";
        hifz.hidden = {};
        loadHifzVerses();
        saveHifz();
      });
      const done = el("button", "ghost-btn", "خلصتها");
      done.type = "button";
      done.addEventListener("click", () => {
        hifz.wrong = hifz.wrong.filter((x) => !(x.surahId === w.surahId && x.ayah === w.ayah));
        saveHifz();
        renderHifzReview();
      });
      actions.append(go, done);
      li.appendChild(actions);
      list.appendChild(li);
    });
  }



  // ============================================================
  // 1.85 — شاشة القبلة: بوصلة + اتجاه الكعبة من موقعك
  // ============================================================
  const KAABA_LAT = 21.4224779;
  const KAABA_LON = 39.8251832;
  let qiblaModal = null;
  let qiblaState = { heading: -1, acc: -1, hasCompass: false, hasLoc: false, lat: 0, lon: 0 };
  let qiblaCardWired = false;

  function qiblaBearing(lat, lon) {
    const kLat = KAABA_LAT * Math.PI / 180;
    const phi = lat * Math.PI / 180;
    const dLon = (KAABA_LON - lon) * Math.PI / 180;
    const y = Math.sin(dLon);
    const x = Math.cos(phi) * Math.tan(kLat) - Math.sin(phi) * Math.cos(dLon);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  function compassWord(acc) {
    if (acc >= 3) return "البوصلة مظبوطة";
    if (acc === 2) return "البوصلة متوسطة الدقة";
    if (acc === 1) return "البوصلة ضعيفة — حرّك التليفون على شكل ٨";
    if (acc === 0) return "البوصلة محتاجة معايرة — حرّك التليفون على شكل ٨";
    return "";
  }

  function buildQiblaModal() {
    if (qiblaModal) return qiblaModal;
    const modal = el("div", "modal");
    modal.id = "qiblaModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("aria-label", "القبلة");
    const card = el("div", "modal-card qibla-sheet");

    const head = el("div", "adhkar-head");
    head.appendChild(el("h2", "modal-title", "القبلة"));
    const close = el("button", "icon-btn");
    close.type = "button";
    close.setAttribute("aria-label", "إغلاق");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    head.appendChild(close);

    const dial = el("div", "qibla-dial");
    dial.innerHTML =
      '<svg viewBox="0 0 240 240" aria-hidden="true">'
      + '<circle class="q-ring" cx="120" cy="120" r="104"/>'
      + '<g class="q-ticks">'
      + '<line x1="120" y1="18" x2="120" y2="34"/><line x1="120" y1="206" x2="120" y2="222"/>'
      + '<line x1="18" y1="120" x2="34" y2="120"/><line x1="206" y1="120" x2="222" y2="120"/>'
      + '</g>'
      + '<g id="qiblaNeedle" class="q-needle">'
      + '<path d="M120 42 L131 78 L120 70 L109 78 Z"/>'
      + '<line x1="120" y1="78" x2="120" y2="120"/>'
      + '</g>'
      + '<rect class="q-kaaba" x="111" y="111" width="18" height="18" rx="3"/>'
      + '</svg>';
    const deg = el("p", "qibla-deg", "");
    deg.id = "qiblaDeg";
    const line = el("p", "qibla-line", "");
    line.id = "qiblaLine";
    card.append(head, dial, deg, line);
    modal.appendChild(card);
    document.body.appendChild(modal);

    close.addEventListener("click", closeQibla);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeQibla(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeQibla();
    });
    qiblaModal = modal;
    return modal;
  }

  function renderQibla() {
    const needle = document.getElementById("qiblaNeedle");
    const deg = document.getElementById("qiblaDeg");
    const line = document.getElementById("qiblaLine");
    if (!needle || !deg || !line) return;
    if (!qiblaState.hasLoc) {
      needle.style.transformOrigin = "120px 120px";
      needle.style.transform = "rotate(0deg)";
      deg.textContent = "محتاج تحديد الموقع";
      line.textContent = "من غير موقع مش بنقدر نحسب اتجاه الكعبة. فعّل الموقع وجرب تاني.";
      return;
    }
    const bearing = qiblaBearing(qiblaState.lat, qiblaState.lon);
    const rot = qiblaState.hasCompass ? (bearing - qiblaState.heading) : bearing;
    needle.style.transformOrigin = "120px 120px";
    needle.style.transform = "rotate(" + rot.toFixed(1) + "deg)";
    deg.textContent = "القبلة " + digits(Math.round(bearing)) + "°";
    const parts = [];
    if (qiblaState.hasCompass) {
      parts.push("اتجاهك " + digits(Math.round(qiblaState.heading)) + "°");
      const w = compassWord(qiblaState.acc);
      if (w) parts.push(w);
    } else {
      parts.push("مفيش بوصلة في الجهاز — القبلة على " + digits(Math.round(bearing)) + "° من الشمال");
    }
    line.textContent = parts.join(" · ");
  }

  function openQibla() {
    const modal = buildQiblaModal();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    renderQibla();
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.qiblaStart === "function") {
        window.AndroidBridge.qiblaStart();
      }
    } catch (err) { /* مش شغالين جوه التطبيق */ }
  }

  function closeQibla() {
    if (!qiblaModal) return;
    qiblaModal.classList.remove("is-open");
    qiblaModal.setAttribute("aria-hidden", "true");
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.qiblaStop === "function") {
        window.AndroidBridge.qiblaStop();
      }
    } catch (err) { /* تجاهل */ }
  }

  function buildQiblaUI() {
    const card = $("qiblaCard");
    const openBtn = $("qiblaOpenBtn");
    if (!card) return;
    card.hidden = false;
    if (qiblaCardWired) return;
    qiblaCardWired = true;
    if (openBtn) openBtn.addEventListener("click", openQibla);
    const prevApp = window.islamicApp || {};
    window.islamicApp = Object.assign({}, prevApp, {
      onQibla: function (data) {
        if (!data) return;
        qiblaState = {
          heading: typeof data.heading === "number" ? data.heading : -1,
          acc: typeof data.acc === "number" ? data.acc : -1,
          hasCompass: !!data.hasCompass,
          hasLoc: !!data.hasLoc,
          lat: data.lat || 0,
          lon: data.lon || 0
        };
        renderQibla();
      }
    });
  }

  // ============================================================
  // التهيئة
  // ============================================================
  function init() {
    loadStats();
    loadHifz();
    buildTabbar();
    wireMoreButton();
    buildMiniNow();
    buildGlobalNow();
    hookMiniState();
    /* 2.38 — طبقة أخيرة بعد كل الهوكس بتاعة الشاشات: الكارت الموحّد
       بيتزامن بعد ما كل واحد يكتب، فمفيش حالة قديمة بتفضل ظاهرة. */
    window.addEventListener("load", () => {
      const app = window.islamicApp || {};
      if (app.__iqraNowFinal) return;
      const prev = app.onListenState;
      window.islamicApp = Object.assign({}, app, {
        __iqraNowFinal: true,
        onListenState: function (json) {
          if (typeof prev === "function") { try { prev(json); } catch (e) { /* تجاهل */ } }
          updateMini(json);
        }
      });
    });
    const views = buildViews();
    placeMiniNow();
    placeNowCard();
    syncNowCard(window.__iqraLastListen);
    buildHifzUI();
    buildQiblaUI();
    buildStatsCard();
    buildTapSoundCard();

    // زر تبديل الوضع جوه قسم القراءة
    const modeSwitch = $("readModeSwitch");
    if (modeSwitch) {
      syncReadModeButton();
      modeSwitch.addEventListener("click", () => {
        if (typeof toggleReadingMode === "function") toggleReadingMode();
        setTimeout(syncReadModeButton, 60);
      });
    }

    // اختيار سورة يودّينا لقسم القراءة
    document.addEventListener("click", (e) => {
      const item = e.target && e.target.closest ? e.target.closest(".surah-item") : null;
      if (item) setTimeout(() => showTab("read"), 40);
    });

    // المصحف بيحسب ارتفاعه بنفسه دلوقتي وبيحترم شريط التنقّل السفلي
    // (شوف layoutMushaf في app.js)

    // بعد كل وقفة: نعرض ورقة الملاحظة
    if (typeof markStopAt === "function") {
      const baseMark = markStopAt;
      markStopAt = function (surah, verse, surahId, page) {
        const bm = baseMark(surah, verse, surahId, page);
        openNoteSheet(bm);
        return bm;
      };
    }

    // تتبّع الصفحات + تحديث الأرقام
    setInterval(trackPages, 8000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") trackPages();
    });

    // ورقة الملاحظة
    document.addEventListener("click", (e) => {
      if (e.target && e.target.id === "noteSave") saveNote();
      if (e.target && e.target.id === "noteSkip") closeNoteSheet();
      if (e.target && e.target.id === "noteSheet") closeNoteSheet();
    });

    // 1.13 — أي تشغيل جديد بيفتح على الرئيسية مهما كان آخر تاب أو آخر صفحة،
    // والرجوع من أي شاشة بيمشي طبقة طبقة لحد الرئيسية. الرجوع من الخلفية
    // (التطبيق لسه شغال) مش بيعيد التحميل، فبيفضل زي ما هو.
    try { localStorage.removeItem("tab"); localStorage.removeItem("lastView"); } catch (err) { /* لا تخزين */ }
    showTab("home");

    renderStatStrip();
    setInterval(() => {
      if (currentTab === "home") renderStatStrip();
    }, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // ============================================================
  // 1.13 — رجوع النظام: طبقة واحدة كل مرة، والتطبيق بيقفل من الرئيسية بس.
  // بيستخدمه MainActivity.onBackPressed عن طريق window.IqraBack.back()
  // وبيرجع "handled" أو "exit".
  // ============================================================
  function closeTopModal() {
    const open = Array.prototype.slice.call(document.querySelectorAll(".modal.is-open, .sheet.is-open, .is-open[role=\"dialog\"]"));
    const m = open[open.length - 1];
    if (!m) return false;
    const btn = m.querySelector('.icon-btn[aria-label="إغلاق"], [data-close], .sheet-close, .modal-close');
    if (btn) { btn.click(); return true; }
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    return true;
  }

  function sidebarOpen() {
    const sb = document.getElementById("sidebar");
    return !!(sb && sb.classList.contains("open"));
  }

  window.IqraBack = {
    /** طبقة واحدة للورا. بترجع "handled" لو اتعمل حاجة، و"exit" لو مفيش حاجة تحصل. */
    back: function () {
      try {
        if (closeTopModal()) return "handled";
        if (sidebarOpen() && typeof window.toggleMenu === "function") { window.toggleMenu(false); return "handled"; }
        // 1.14 — جوه القراءة: ارجع للشاشة اللي كان عليها قبل ما يفتح سورة
        // أو يبدّل الوضع، مش ترجع بالوضع لغيره من غير ما يطلب.
        if (currentTab === "read" && typeof window.IqraReadBack === "function" && window.IqraReadBack()) {
          return "handled";
        }
        // تاب غير الرئيسية: ارجع للتاب اللي جه منه
        if (currentTab !== "home") {
          const prev = navStack.length ? navStack.pop() : "home";
          showTab(prev, true);
          return "handled";
        }
      } catch (err) { /* سيب الرجوع يكمّل */ }
      return "exit";
    },
    /** للاختبار: التابات المتراكمة */
    stack: function () { return navStack.slice(); }
  };

  /* ============================================================
     vc212 — نسخة احتياطية للبيانات المحلية
     كل حاجة التطبيق بيحفظها في المتصفح بتتطلع في ملف JSON واحد،
     وترجع تتحمّل تاني. الاستيراد بيتأكد من الملف، بيسأل قبل ما يكتب،
     ولو حصل أي خطأ بيرجّع كل القيم زي ما كانت (مفيش كتابة ناقصة).
     ============================================================ */
  const BACKUP_KEYS = ["bookmark", "mushafPage", "lastView", "lastPosition", "theme",
    "ayahFontSize", "tapSoundOn", "tapSoundId", "salatCount", "mzSalat", "readMode",
    "readMinutes", "stats15", "hifz15", "notes15", "reciter", "surahReciter",
    "surahLast", "onboarded", "onbSeen", "tab"];

  function backupGather() {
    const data = {};
    BACKUP_KEYS.forEach(function (k) {
      try {
        const v = window.localStorage.getItem(k);
        if (v !== null && v !== undefined) data[k] = v;
      } catch (e) { /* تجاهل */ }
    });
    return { app: "iqra", v: 1, at: new Date().toISOString(), data: data };
  }

  function backupFileName() {
    const d = new Date();
    const two = function (n) { return (n < 10 ? "0" : "") + n; };
    return "iqra-backup-" + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + ".json";
  }

  function backupExport() {
    const payload = JSON.stringify(backupGather(), null, 1);
    const name = backupFileName();
    const bridge = window.AndroidBridge;
    if (bridge && typeof bridge.shareTextFile === "function") {
      try { bridge.shareTextFile(payload, name); say("جهزت النسخة — اختار وين تحفظها"); return; }
      catch (e) { /* يكمّل على التنزيل */ }
    }
    try {
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      window.__lastBackup = payload;
      say("اتنزلت النسخة");
    } catch (e) { say("مش قادر أطلع النسخة"); }
  }

  function backupRestore(raw) {
    let obj = null;
    try { obj = JSON.parse(raw); } catch (e) { return "الملف مش مقروء."; }
    if (!obj || obj.app !== "iqra" || !obj.data || typeof obj.data !== "object") return "الملف ده مش نسخة احتياطية من اقرأ.";
    const keys = Object.keys(obj.data);
    if (!keys.length) return "النسخة فاضية.";
    const bad = keys.filter(function (k) { return BACKUP_KEYS.indexOf(k) < 0; });
    if (bad.length) return "النسخة فيها بيانات مش معروفة.";
    const snapshot = {};
    keys.forEach(function (k) { try { snapshot[k] = window.localStorage.getItem(k); } catch (e) { snapshot[k] = null; } });
    try {
      keys.forEach(function (k) {
        const v = obj.data[k];
        if (typeof v !== "string") throw new Error("bad value");
        window.localStorage.setItem(k, v);
      });
      const check = keys.every(function (k) { return window.localStorage.getItem(k) === obj.data[k]; });
      if (!check) throw new Error("verify failed");
    } catch (e) {
      keys.forEach(function (k) {
        try {
          if (snapshot[k] === null) window.localStorage.removeItem(k);
          else window.localStorage.setItem(k, snapshot[k]);
        } catch (e2) { /* تجاهل */ }
      });
      return "الاسترجاع ما كملش، والبيانات القديمة رجعت زي ما كانت.";
    }
    setTimeout(function () { location.reload(); }, 500);
    return "";
  }

  function buildBackupCard() {
    const inner = document.querySelector("#view-more .view-inner");
    if (!inner || $("backupCard")) return;
    const card = el("section", "card");
    card.id = "backupCard";
    card.appendChild(el("h2", "section-title", "النسخة الاحتياطية"));
    card.appendChild(el("p", "notif-note", "العلامات والوقفة والحفظ والملاحظات والإحصائيات والثيم كلها تتحفظ في ملف واحد، وترجع تتحمّل تاني في أي وقت."));
    const row = el("div", "sp-controls");
    const exp = el("button", "resume-btn", "حفظ نسخة");
    exp.type = "button"; exp.id = "backupExportBtn";
    const imp = el("button", "ghost-btn", "استرجاع نسخة");
    imp.type = "button"; imp.id = "backupImportBtn";
    row.appendChild(exp); row.appendChild(imp);
    card.appendChild(row);

    const box = el("div");
    box.id = "backupImportBox";
    box.hidden = true;
    const ta = document.createElement("textarea");
    ta.id = "backupText";
    ta.setAttribute("rows", "6");
    ta.placeholder = "الصق محتوى ملف النسخة هنا";
    ta.style.cssText = "width:100%;margin-top:10px;border-radius:14px;border:1px solid var(--border);background:var(--surface);color:var(--text);padding:10px;font-size:12px;line-height:1.6";
    const warn = el("p", "notif-note", "الاسترجاع بيستبدل بياناتك الحالية. متأكد؟");
    warn.id = "backupWarn";
    warn.hidden = true;
    const go = el("button", "resume-btn", "استرجاع");
    go.type = "button"; go.id = "backupDoBtn";
    box.appendChild(ta); box.appendChild(warn); box.appendChild(go);
    card.appendChild(box);

    exp.addEventListener("click", backupExport);
    imp.addEventListener("click", function () {
      box.hidden = !box.hidden;
      if (!box.hidden) { ta.focus(); }
    });
    go.addEventListener("click", function () {
      const raw = (ta.value || "").trim();
      if (!raw) { say("الصق محتوى الملف الأول"); return; }
      if (warn.hidden) { warn.hidden = false; go.textContent = "متأكد، استرجع"; return; }
      const err = backupRestore(raw);
      if (err) { say(err); warn.hidden = true; go.textContent = "استرجاع"; }
      else say("رجعت النسخة");
    });

    const anchor = inner.lastElementChild;
    if (anchor && anchor !== card) inner.insertBefore(card, anchor); else inner.appendChild(card);
  }

  window.IqraBackup = { export: backupExport, gather: backupGather, restore: backupRestore };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(buildBackupCard, 60); });
  else setTimeout(buildBackupCard, 60);
})();
