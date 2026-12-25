/* ابتهالات نصر الدين طوبار والسيد النقشبندي — ملفات mp3 مباشرة من archive.org
   (اتأكد إن كل رابط بيرجع audio/mpeg). التشغيل بنفس مشغل السور في أندرويد،
   والتحميل بنفس نظام التحميل الأوفلاين بتاع التلاوات (IqraDl). */
const ABTIHALAT_ITEMS = [
  { t: "جل المنادي ينادي", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/004%20%20%D8%AC%D9%84%20%D8%A7%D9%84%D9%85%D9%86%D8%A7%D8%AF%D9%8A%20%D9%8A%D9%86%D8%A7%D8%AF%D9%8A%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1.mp3" },
  { t: "يا من آمنت يونس في بطن الحوت", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/002%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%8A%D8%A7%20%D9%85%D9%86%20%D8%A2%D9%85%D9%86%D8%AA%20%D9%8A%D9%88%D9%86%D8%B3%20%D9%81%D9%89%20%D8%A8%D8%B7%D9%86%20%D8%A7%D9%84%D8%AD%D9%88%D8%AA%20-%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1.mp3" },
  { t: "يا إله العالمين", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/007%20%20%D9%8A%D8%A7%20%D8%A5%D9%84%D9%87%20%D8%A7%D9%84%D8%B9%D8%A7%D9%84%D9%85%D9%8A%D9%86%20-%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1%20-%20%D8%AE%D8%B4%D9%88%D8%B9%20%D9%88%D8%A7%D8%AD%D8%B3%D8%A7%D8%B3%20%D9%84%D8%A7%D9%8A%D9%88%D8%B5%D9%81.mp3" },
  { t: "يا مؤنسي في وحدتي", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/008%20%20%D9%8A%D8%A7%20%D9%85%D8%A4%D9%86%D8%B3%D9%8A%20%D9%81%D9%8A%20%D9%88%D8%AD%D8%AF%D8%AA%D9%8A%20%D9%8A%D8%A7%20%D9%85%D9%86%D9%82%D8%B0%D9%8A%20%D9%81%D9%8A%20%D8%B4%D8%AF%D8%AA%D9%8A%20_.%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1.mp3" },
  { t: "دعاء الفجر", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/006%20%20%D8%AF%D8%B9%D8%A7%D8%A1%20%D8%A7%D9%84%D9%81%D8%AC%D8%B1%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D8%A7%D9%84%D9%81%D8%AC%D8%B1%20%D9%83%D8%A7%D9%85%D9%84%D8%AC%D9%85%D9%8A%D8%B9%20%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA%20%F0%9F%91%87%F0%9F%91%87.mp3" },
  { t: "الابتهال اللي أبكى المستمعين", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/003%20%20%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D8%A7%D9%84%D8%B0%D9%8A%20%D8%A7%D8%A8%D9%83%D9%8A%20%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D9%85%D8%B9%D9%8A%D9%86%20-%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1%20-%20%D8%AE%D8%B4%D9%88%D8%B9%20%D9%88%D8%A7%D8%AD%D8%B3%D8%A7%D8%B3%20%D8%B9%D8%A7%D9%84%D9%8A.mp3" },
  { t: "تبتلت مشتاقاً", s: "السيد النقشبندي", u: "https://archive.org/download/ibtihalat-na9shbandi/%D8%AA%D8%A8%D8%AA%D9%84%D8%AA%20%D9%85%D8%B4%D8%AA%D8%A7%D9%82%D8%A7.mp3" },
  { t: "جل شأن الإله", s: "السيد النقشبندي", u: "https://archive.org/download/ibtihalat-na9shbandi/%D8%AC%D9%84%20%D8%B4%D8%A3%D9%86%20%D8%A7%D9%84%D8%A7%D9%84%D9%87.mp3" },
  { t: "البديع", s: "السيد النقشبندي", u: "https://archive.org/download/ibtihalat-na9shbandi/%D8%A7%D9%84%D8%A8%D8%AF%D9%8A%D8%B9.mp3" },
  { t: "أيها الناس", s: "السيد النقشبندي", u: "https://archive.org/download/ibtihalat-na9shbandi/%D8%A7%D9%8A%D9%87%D8%A7%20%D8%A7%D9%84%D9%86%D8%A7%D8%B3.mp3" },
  { t: "أغيب", s: "السيد النقشبندي", u: "https://archive.org/download/ibtihalat-na9shbandi/ee%D8%A3%D8%BA%D9%8A%D8%A8.mp3" },
  { t: "يا رب إن عظمت ذنوبي كثرة", s: "السيد النقشبندي", u: "https://archive.org/download/20240309_20240309_1714/004%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%89%2C%20%D9%8A%D8%A7%20%D8%B1%D8%A8%20%D8%A7%D9%86%20%D8%B9%D8%B8%D9%85%D8%AA%20%D8%B0%D9%86%D9%88%D8%A8%D9%89%20%D9%83%D8%AB%D8%B1%D8%A9.mp3" },
  { t: "النفس تشكو", s: "السيد النقشبندي", u: "https://archive.org/download/20240309_20240309_1714/005%20%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A%20-%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D8%A7%D9%84%D9%86%D9%81%D8%B3%20%D8%AA%D8%B4%D9%83%D9%88%20-%20%D9%83%D8%A7%D9%85%D9%84%20-%20%D8%AC%D9%88%D8%AF%D8%A9%20%D8%B9%D8%A7%D9%84%D9%8A%D8%A9.mp3" },
  { t: "مولاي إني ببابك قد بسطت يدي", s: "السيد النقشبندي", u: "https://archive.org/download/20240309_20240309_1714/008%20%20%D9%85%D9%88%D9%84%D8%A7%D9%8A%20%D8%A5%D9%86%D9%8A%20%D8%A8%D8%A8%D8%A7%D8%A8%D9%83%20%D9%82%D8%AF%20%D8%A8%D8%B3%D8%B7%D8%AA%20%D9%8A%D8%AF%D9%8A%20%20%20%D9%84%D9%84%D8%B4%D9%8A%D8%AE%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%89.mp3" },
  { t: "يا رب كرمك علينا", s: "السيد النقشبندي", u: "https://archive.org/download/20240309_20240309_1714/012%20%20%D9%8A%D8%A7%D8%B1%D8%A8%20%D9%83%D8%B1%D9%85%D9%83%20%D8%B9%D9%84%D9%8A%D9%86%D8%A7.mp3" },
  { t: "يا من له ستر عليّ جميل", s: "السيد النقشبندي", u: "https://archive.org/download/20240309_20240309_1714/013%20%20%D9%8A%D8%A7%D9%85%D9%86%20%D9%84%D9%87%20%D8%B3%D8%AA%D8%B1%20%D8%B9%D9%84%D9%8A%20%D8%AC%D9%85%D9%8A%D9%84%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A_.mp3" },
  { t: "يا رب عدت إلى رحابك", s: "نصر الدين طوبار", u: "https://archive.org/download/20230916_20230916_0316/001%20%20%D8%A5%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%86%D8%A7%D8%AF%D8%B1-%D9%86%D8%B5%D8%B1%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20%D8%B7%D9%88%D8%A8%D8%A7%D8%B1-%20%D9%8A%D8%A7%D8%B1%D8%A8%20%D8%B9%D8%AF%D8%AA%20%D8%A5%D9%84%D9%89%20%D8%B1%D8%AD%D8%A7%D8%A8%D9%83-59%20%D8%AF%D9%82%D9%8A%D9%82%D8%A9.mp3" },
  { t: "رمضان أهلا", s: "السيد النقشبندي", u: "https://archive.org/download/20250206_20250206_1237/%D8%B1%D9%85%D8%B6%D8%A7%D9%86%20%D8%A3%D9%87%D9%84%D8%A7%20-%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A.mp3" },
];
(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const $ = (id) => document.getElementById(id);
  const SHEIKHS = ["نصر الدين طوبار", "السيد النقشبندي"];
  const AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  const ar = (n) => String(n).split("").map((d) => AR[+d] || d).join("");

  /* 2.21 — التدفّق بقى ٣ شاشات: اختيار الشيخ ← ابتهالاته ← شاشة الابتهال الشغّال */
  let view = { mode: "sheikhs", sheikh: "" };
  /* 2.26 — الكارت بيتفتح في مكانه (accordion) مش صفحة تانية */
  let openSheikh = "";
  let pickOpen = false;
  let nowCard = null;
  let state = { index: -1, playing: false };
  let mine = false;

  const itemsOf = (name) => ABTIHALAT_ITEMS.map((x, i) => ({ item: x, i })).filter((x) => x.item.s === name);
  /* vc196 — تصدير بسيط عشان زرار «تنزيل كل ابتهالاته» يعرف يجيب القايمة كاملة */
  window.IqraAbtihalat = { sheikhs: SHEIKHS, items: itemsOf };

  function iconSVG() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/></svg>';
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render() {
    const list = $("abList");
    if (!list) return;
    const note = $("abNote");
    if (note) { note.hidden = true; note.textContent = ""; }
    list.innerHTML = "";
    list.classList.toggle("is-now", view.mode === "now");
    if (view.mode === "now") renderNow(list);
    else renderSheikhs(list);
    if (window.IqraDl) window.IqraDl.refresh();
  }

  function itemRows(list, name) {
    itemsOf(name).forEach(({ item, i }, k) => {
      const row = el("div", "om-row ab-row" + (i === state.index ? " is-active" : ""));
      row.dataset.i = String(i);
      /* 2.33 — رقم الابتهال في نفس خانة رقم السورة في «القرآن كامل» */
      const num = el("span", "om-n", ar(k + 1));
      const box = el("span", "om-text");
      box.append(el("b", null, item.t));
      const dl = el("span", "sp-dl");
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", "تحميل الابتهال");
      row.append(num, box, dl);
      if (window.IqraDl) window.IqraDl.paint("abtihalat:" + (i + 1), dl);
      row.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".sp-dl") : null;
        if (btn) {
          e.stopPropagation();
          if (window.IqraDl) {
            window.IqraDl.toggle("abtihalat:" + (i + 1), "abtihalat", i + 1, item.u, btn, item.t);
          }
          return;
        }
        play(i);
      });
      list.appendChild(row);
    });
  }

  /* 2.34 — الابتهالات بنفس مكوّنات «القرآن كامل» بالحرف. */
  function reciterButton(name, onPick) {
    const btn = el("button", "sp-reciter-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.append(el("span", "sp-reciter-cap", "الشيخ"));
    btn.append(el("span", "sp-reciter-value", name));
    const chev = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chev.setAttribute("class", "sp-reciter-chev");
    chev.setAttribute("viewBox", "0 0 24 24");
    chev.setAttribute("aria-hidden", "true");
    chev.innerHTML = '<path d="M6 9.5l6 6 6-6"/>';
    btn.appendChild(chev);
    btn.addEventListener("click", onPick);
    return btn;
  }

  function renderSheikhs(list) {
    if (!openSheikh && SHEIKHS.length) openSheikh = SHEIKHS[0];
    list.appendChild(reciterButton(openSheikh, () => {
      if (typeof window.IqraReciterPicker !== "function") return;
      window.IqraReciterPicker("الشيخ", SHEIKHS.map((n) => ({ id: n, label: n + " · " + ar(itemsOf(n).length) + " ابتهالات" })), openSheikh, (id) => {
        openSheikh = id;
        render();
      });
    }));


    if (!openSheikh) return;
    const rows = el("div", "sp-list ab-surahs");
    itemRows(rows, openSheikh);
    list.appendChild(rows);
  }

  /* 2.25 — شاشة الابتهال الشغّال: شريط تقدم وزرار تشغيل حقيقي */
  const nowState = { pos: 0, dur: 0, playing: false };

  function fmt(ms) {
    const total = Math.max(0, Math.round((ms || 0) / 1000));
    const m = Math.floor(total / 60);
    const r = total % 60;
    return ar(m) + ":" + (r < 10 ? "٠" + ar(r) : ar(r));
  }

  function paintNow() {
    const fill = $("abFill"), pos = $("abPos"), dur = $("abDur"), play = $("abPlay");
    if (fill) fill.style.width = (nowState.dur > 0 ? Math.min(100, (nowState.pos / nowState.dur) * 100) : 0) + "%";
    if (pos) pos.textContent = fmt(nowState.pos);
    if (dur) dur.textContent = nowState.dur > 0 ? fmt(nowState.dur) : "٠:٠٠";
    if (play) {
      play.innerHTML = nowState.playing
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 5h2.6v14H9.2zM13.2 5h2.6v14h-2.6z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
      play.setAttribute("aria-label", nowState.playing ? "إيقاف مؤقت" : "تشغيل");
      play.classList.toggle("is-playing", nowState.playing);
    }
  }

  function backRow(list, label, to) {
    const row = el("div", "ab-backrow");
    const b = el("button", "ab-back", "رجوع");
    b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
    b.addEventListener("click", () => { view = to; render(); });
    row.append(b, el("span", "ab-back-title", label));
    list.appendChild(row);
  }

  function renderNow(list) {
    const item = ABTIHALAT_ITEMS[state.index];
    if (!item) { view = { mode: "sheikhs", sheikh: "" }; render(); return; }
    backRow(list, item.s, { mode: "sheikhs", sheikh: "" });
    const card = el("div", "ab-now-card");
    const ic = el("span", "ab-now-icon");
    ic.innerHTML = iconSVG();
    const name = el("div", "ab-now-name", item.t);
    const sheikh = el("div", "ab-now-sheikh", item.s);

    const prog = el("div", "ab-prog");
    const times = el("div", "ab-times");
    const pos = el("span", null, "٠:٠٠"); pos.id = "abPos";
    const dur = el("span", null, "٠:٠٠"); dur.id = "abDur";
    times.append(pos, dur);
    const rail = el("div", "ab-rail");
    const fill = el("i"); fill.id = "abFill";
    rail.appendChild(fill);
    prog.append(times, rail);

    const ctl = el("div", "ab-ctl");
    const prev = el("button", "ab-btn ab-step");
    prev.type = "button";
    prev.setAttribute("aria-label", "السابق");
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l9 7-9 7z"/><rect x="16.4" y="5" width="2.2" height="14" rx="1"/></svg>';
    prev.addEventListener("click", () => { try { bridge.surahPrev(); } catch (e) { /* تجاهل */ } });
    const playBtn = el("button", "ab-btn ab-play");
    playBtn.type = "button";
    playBtn.id = "abPlay";
    playBtn.addEventListener("click", () => {
      if (!bridge) return;
      try { bridge.surahPlayPause(); } catch (e) { /* تجاهل */ }
    });
    const next = el("button", "ab-btn ab-step");
    next.type = "button";
    next.setAttribute("aria-label", "التالي");
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5l-9 7 9 7z"/><rect x="5.4" y="5" width="2.2" height="14" rx="1"/></svg>';
    next.addEventListener("click", () => { try { bridge.surahNext(); } catch (e) { /* تجاهل */ } });
    ctl.append(prev, playBtn, next);

    const dl = el("button", "ab-now-dl");
    dl.type = "button";
    dl.append(document.createTextNode("تحميل الابتهال"));
    const icDl = el("span", "sp-dl ab-now-dl-ic");
    icDl.setAttribute("role", "button");
    icDl.setAttribute("aria-label", "تحميل الابتهال");
    dl.appendChild(icDl);
    const key = "abtihalat:" + (state.index + 1);
    dl.addEventListener("click", () => {
      if (window.IqraDl) window.IqraDl.toggle(key, "abtihalat", state.index + 1, item.u, icDl, item.t);
    });

    card.append(ic, name, sheikh, prog, ctl, dl);
    list.appendChild(card);
    if (window.IqraDl) window.IqraDl.paint(key, icDl);
    paintNow();
  }

  /* حالة المشغل بتوصل من أندرويد: بنحدّث بيها شريط التقدم وزرار التشغيل */
  function hookPlayerState() {
    const prevApp = window.islamicApp || {};
    const prevState = prevApp.onListenState;
    window.islamicApp = Object.assign({}, prevApp, {
      onListenState: function (json) {
        if (typeof prevState === "function") { try { prevState(json); } catch (e) { /* تجاهل */ } }
        if (!mine) return;
        try {
          const st = typeof json === "string" ? JSON.parse(json) : json;
          if (!st) return;
          nowState.pos = Number(st.position) || 0;
          nowState.dur = Number(st.duration) || 0;
          nowState.playing = st.state === "playing";
          if (nowCard) {
            const cur = ABTIHALAT_ITEMS[state.index];
            if (cur) { nowCard.show(true); nowCard.set(cur.t, cur.s, nowState.pos, nowState.dur, nowState.playing); }
          }
          /* 2.28 — سابق/تالي: الشاشة تتغيّر مع المقطع الجديد فورًا */
          const idx = Number(st.index);
          if (Number.isFinite(idx) && idx >= 0 && state.queue && state.queue[idx] != null) {
            const global = state.queue[idx];
            if (global !== state.index && ABTIHALAT_ITEMS[global]) {
              state.index = global;
              const it = ABTIHALAT_ITEMS[global];
              openSheikh = it.s;
              render();
              return;
            }
          }
          paintNow();
        } catch (e) { /* تجاهل */ }
      }
    });
  }

  function play(index) {
    const item = ABTIHALAT_ITEMS[index];
    if (!item) return;
    const local = window.IqraDl ? window.IqraDl.local("abtihalat", index + 1) : "";
    if (navigator.onLine === false && !local) {
      const n = $("abNote");
      if (n) { n.hidden = false; n.textContent = "مفيش نت. نزّل الابتهال الأول عشان تسمعه من غير نت."; }
      return;
    }
    if (!bridge || typeof bridge.surahPlay !== "function") return;
    if (typeof window.__pauseAyahAudio === "function") window.__pauseAyahAudio();
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("abtihalat");
    /* 2.33 — الطابور = ابتهالات الشيخ المختار بس، فسابق/تالي يفضلوا جوه نفس الشيخ */
    const sibs = itemsOf(item.s);
    const localIdx = Math.max(0, sibs.map((x) => x.i).indexOf(index));
    state.queue = sibs.map((x) => x.i);
    const urls = sibs.map((x) => (window.IqraDl && window.IqraDl.local("abtihalat", x.i + 1)) || x.item.u);
    /* 1.0 — أسماء المقاطع اللي بتتبعت للمشغل = عنوان الابتهال بس، عشان
       إشعار النظام وشاشة القفل يعرضوا العنوان الصحيح والشيخ في سطر تاني. */
    const names = sibs.map((x) => x.item.t);
    state.index = index;
    state.playing = true;
    mine = true;
    /* 2.31 — من غير ما نسيب الصفحة: بنفتح كارت الشيخ ونشغّل من مكاننا */
    openSheikh = item.s;
    if (view && view.mode === "now") view = { mode: "sheikhs" };
    render();
    /* 2.22 — بنبعت اسم الشيخ كـ«قارئ» للمشغل، عشان الشريط الكبير ميعرضش
       اسم قارئ السور القديم (مشاري العفاسي) تحت اسم الابتهال. */
    window.__iqraMiniSubOverride = item.s;
    if (typeof window.iqraSectionSet === "function") {
      window.iqraSectionSet("abtihalat", { title: item.t, sub: item.s });
    }
    try {
      if (typeof bridge.surahPlay === "function" && bridge.surahPlay.length >= 5) {
        bridge.surahPlay(JSON.stringify(urls), localIdx, item.t, JSON.stringify(names), item.s);
      } else {
        bridge.surahPlay(JSON.stringify(urls), localIdx, item.t, JSON.stringify(names));
      }
    } catch (e) { /* تجاهل */ }
  }

  /* 2.22 — الخروج من تاب الابتهالات بيقفل المشغل: الابتهال مش بتاع تاب
     القرآن/عمران/رفعت، فمكانه هنا بس. */
  /* 2.41 — لما التشغيل يقف، الابتهال ميفضلش متعلّم كأنه شغّال. */
  window.__iqraAbtihalatClearActive = function () { state.index = -1; render(); };

  window.__iqraAbtihalatLeave = function () {
    if (!mine && !state.playing) return;
    /* 2.35 — التنقل بين التابات مبيوقفش الصوت. */
    window.__iqraMiniSubOverride = null;
    mine = false;
    state.playing = false;
    state.index = -1;
    view = { mode: "sheikhs", sheikh: "" };
    openSheikh = "";
    const bar = $("miniNow");
    if (bar) bar.hidden = true;
    render();
  };

  const previousStop = window.IqraSurahStop;
  window.IqraSurahStop = function () {
    if (typeof previousStop === "function") { try { previousStop(); } catch (e) { /* تجاهل */ } }
    mine = false;
    state.playing = false;
    window.__iqraMiniSubOverride = null;
    render();
  };

  window.__iqraAbtihalatShown = function () { render(); };
  hookPlayerState();
  window.__iqraAbtihalatReset = function () { view = { mode: "sheikhs", sheikh: "" }; render(); };
  document.addEventListener("DOMContentLoaded", function () { setTimeout(render, 0); });
  if (document.readyState !== "loading") setTimeout(render, 0);
})();
