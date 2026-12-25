/* تاب «خواطر» — خواطر الشيخ محمد متولي الشعراوي بالصوت، سورة لكل صف.
   نفس مشغل السور ونفس نظام التحميل الأوفلاين (IqraDl) اللي في التلاوات،
   وشاشة تشغيل بنفس شكل شاشة الابتهالات. */
(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const $ = (id) => document.getElementById(id);
  const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const ar = (n) => String(n).split("").map((d) => AR[+d] || d).join("");
  const SHEIKH = "الشيخ الشعراوي";

  let view = { mode: "list" };
  let state = { index: -1, playing: false, queue: null };
  let mine = false;
  const nowState = { pos: 0, dur: 0, playing: false };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function surahName(n) {
    try {
      if (typeof allSurahs !== "undefined" && allSurahs[n - 1]) return allSurahs[n - 1];
    } catch (e) { /* تجاهل */ }
    return "سورة " + ar(n);
  }

  function src(i) {
    const e = KHWATIR[i];
    return KHWATIR_BASE + e.f;
  }

  function localFor(i) {
    const e = KHWATIR[i];
    return window.IqraDl ? window.IqraDl.local("khawatir", e.k) : "";
  }

  /* الملفات الفعلية على السيرفر: سور ٥١–٦٠ في ملف واحد و٦١–١١٤ في ملف واحد،
     فالقايمة بتعرض كل ملف مشترك في سطر واحد بدل ما تكرر نفس السطر لكل سورة. */
  /* GROUP_SHARED = الملف المشترك ياخد سطر واحد مجمّع (vc190). لما تكون false
     كل سورة ليها سطرها، وده اللي في vc189 المنشور. */
  const GROUP_SHARED = true;
  const FILES = [];
  for (let i = 0; i < KHWATIR.length; i++) {
    const e = KHWATIR[i];
    const last = FILES[FILES.length - 1];
    if (GROUP_SHARED && last && last.k === e.k) last.b = i;
    else FILES.push({ k: e.k, f: e.f, a: i, b: i });
  }

  function filePos(i) {
    for (let p = 0; p < FILES.length; p++) if (i >= FILES[p].a && i <= FILES[p].b) return p;
    return 0;
  }

  function fileLabel(f) {
    return f.a === f.b ? surahName(f.a + 1) : "سور " + ar(f.a + 1) + "–" + ar(f.b + 1);
  }

  /* ملاحظة مؤقتة تحت العنوان (مش ظاهرة غير لما يكون فيه حاجة تتقال) */
  function note(text) {
    const list = $("khList");
    if (!list) return;
    let n = list.querySelector(".kh-note");
    if (!n) {
      n = el("p", "kh-note");
      list.insertBefore(n, list.children[1] || null);
    }
    n.textContent = text;
    setTimeout(() => { if (n.parentNode) n.parentNode.removeChild(n); }, 4000);
  }

  /* حجم الملف على الجهاز — بيبان في صف السورة عشان يعرف قبل ما ينزّل */
  function sizeText(b) {
    if (!b) return "";
    const mb = Math.round(b / (1024 * 1024));
    return ar(mb) + " م.ب";
  }

  /* خواطر الشعراوي ملفات طويلة (الفاتحة ١:٣٦، والمشترك ٢٣ ساعة)،
     فالساعات بتظهر زي مشغل التلاوات بالظبط. */
  function fmt(ms) {
    const total = Math.max(0, Math.round((ms || 0) / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const r = total % 60;
    const two = (n) => (n < 10 ? "٠" + ar(n) : ar(n));
    return h > 0 ? ar(h) + ":" + two(m) + ":" + two(r) : ar(m) + ":" + two(r);
  }

  function iconSVG() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M4 19.5V5.8c0-.5.4-.9.9-.9H10c1.1 0 2 .9 2 2v12.6"/>'
      + '<path d="M20 19.5V5.8c0-.5-.4-.9-.9-.9H14c-1.1 0-2 .9-2 2v12.6"/>'
      + '<path d="M4 19.5h16"/></svg>';
  }

  function paintNow() {
    const fill = $("khFill"), pos = $("khPos"), dur = $("khDur"), play = $("khPlay");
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

  function backRow(list, label) {
    const row = el("div", "ab-backrow");
    const b = el("button", "ab-back", "رجوع");
    b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
    b.addEventListener("click", () => { view = { mode: "list" }; render(); });
    row.append(b, el("span", "ab-back-title", label));
    list.appendChild(row);
  }

  function renderList(list) {
    const head = el("div", "kh-head");
    head.append(el("b", null, "خواطر الشيخ الشعراوي"));
    list.appendChild(head);
    FILES.forEach((f) => {
      const e = KHWATIR[f.a];
      const group = f.a !== f.b;
      const active = state.index >= f.a && state.index <= f.b;
      const row = el("div", "om-row kh-row" + (group ? " kh-group" : "") + (active ? " is-active" : ""));
      row.dataset.i = String(f.a);
      if (!group) row.append(el("span", "om-n", ar(f.a + 1)));
      const box = el("span", "om-text");
      box.append(el("b", null, group ? "سور " + ar(f.a + 1) + "–" + ar(f.b + 1) : surahName(f.a + 1)));
      const sz = sizeText(e.z);
      const sub = group
        ? surahName(f.a + 1) + " – " + surahName(f.b + 1) + (sz ? " · " + sz : "")
        : sz;
      if (sub) box.append(el("span", "kh-sub", sub));
      const dl = el("span", "sp-dl");
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", group ? "تحميل سور " + ar(f.a + 1) + "–" + ar(f.b + 1) : "تحميل الخواطر");
      row.append(box, dl);
      if (window.IqraDl) window.IqraDl.paint("khawatir:" + e.k, dl);
      row.addEventListener("click", (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest(".sp-dl") : null;
        if (btn) {
          ev.stopPropagation();
          if (window.IqraDl) window.IqraDl.toggle("khawatir:" + e.k, "khawatir", e.k, src(f.a), btn, "خواطر " + fileLabel(f));
          return;
        }
        play(f.a);
      });
      list.appendChild(row);
    });
  }

  function renderNow(list) {
    const item = KHWATIR[state.index];
    if (!item) { view = { mode: "list" }; render(); return; }
    const file = FILES[filePos(state.index)];
    backRow(list, fileLabel(file));

    const card = el("div", "ab-now-card");
    const ic = el("span", "ab-now-icon");
    ic.innerHTML = iconSVG();
    const name = el("div", "ab-now-name", "خواطر " + fileLabel(file));
    const sheikh = el("div", "ab-now-sheikh", SHEIKH);

    const prog = el("div", "ab-prog");
    const times = el("div", "ab-times");
    const pos = el("span", null, "٠:٠٠"); pos.id = "khPos";
    const dur = el("span", null, "٠:٠٠"); dur.id = "khDur";
    times.append(pos, dur);
    const rail = el("div", "ab-rail");
    const fill = el("i"); fill.id = "khFill";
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
    playBtn.id = "khPlay";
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
    dl.append(document.createTextNode("تحميل الخواطر"));
    const icDl = el("span", "sp-dl ab-now-dl-ic");
    icDl.setAttribute("role", "button");
    icDl.setAttribute("aria-label", "تحميل الخواطر");
    dl.appendChild(icDl);
    const key = "khawatir:" + item.k;
    dl.addEventListener("click", () => {
      if (window.IqraDl) window.IqraDl.toggle(key, "khawatir", item.k, src(state.index), icDl, "خواطر " + fileLabel(file));
    });

    card.append(ic, name, sheikh, prog, ctl, dl);
    list.appendChild(card);
    if (window.IqraDl) window.IqraDl.paint(key, icDl);
    paintNow();
  }

  function render() {
    const list = $("khList");
    if (!list) return;
    list.innerHTML = "";
    renderList(list);
    if (window.IqraDl) window.IqraDl.refresh();
  }

  function play(i) {
    if (i < 0 || i >= KHWATIR.length) return;
    const local = localFor(i);
    if (navigator.onLine === false && !local) {
      note("مفيش نت. نزّل الخواطر الأول عشان تسمعها من غير نت.");
      return;
    }
    if (!bridge || typeof bridge.surahPlay !== "function") return;
    if (typeof window.__pauseAyahAudio === "function") window.__pauseAyahAudio();
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("khawatir");

    const urls = FILES.map((f) => localFor(f.a) || (KHWATIR_BASE + f.f));
    const names = FILES.map((f) => "خواطر " + fileLabel(f));
    const title = "خواطر " + fileLabel(FILES[filePos(i)]);

    state.index = i;
    state.playing = true;
    state.queue = FILES.map((f) => f.a);
    mine = true;
    view = { mode: "list" };
    window.__iqraMiniSubOverride = SHEIKH;
    if (typeof window.iqraSectionSet === "function") {
      window.iqraSectionSet("khawatir", { title: title, sub: SHEIKH });
    }
    try {
      if (bridge.surahPlay.length >= 5) {
        bridge.surahPlay(JSON.stringify(urls), filePos(i), title, JSON.stringify(names), SHEIKH);
      } else {
        bridge.surahPlay(JSON.stringify(urls), filePos(i), title, JSON.stringify(names));
      }
    } catch (e) { /* تجاهل */ }
    render();
  }

  /* حالة المشغل من أندرويد: التقدم + زر التشغيل + التنقل بين السور */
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
          const p = Number(st.index);
          const ok = Number.isFinite(p) && p >= 0 && p < FILES.length;
          const idx = ok ? FILES[p].a : state.index;
          if (ok && idx !== state.index) {
            state.index = idx;
            render();
            return;
          }
          paintNow();
        } catch (e) { /* تجاهل */ }
      }
    });
  }

  window.__iqraKhawatirClearActive = function () { state.index = -1; render(); };

  window.__iqraKhawatirLeave = function () {
    if (!mine && !state.playing) return;
    window.__iqraMiniSubOverride = null;
    mine = false;
    state.playing = false;
    state.index = -1;
    view = { mode: "list" };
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

  window.__iqraKhawatirShown = function () { render(); };
  hookPlayerState();
  document.addEventListener("DOMContentLoaded", function () { setTimeout(render, 0); });
  if (document.readyState !== "loading") setTimeout(render, 0);
})();
