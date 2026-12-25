/* vc198 — بوكس تعريف التطبيق
   بيظهر أول مرة يفتح بعد التحديث، وفيه كل أيقونة وكل قسم في التطبيق.
   وبيتفتح تاني من «المزيد ← شرح التطبيق».
   نفس هوية التطبيق: خط أميري، ذهبي، توكنز الثيم. */
(function () {
  "use strict";

  var KEY = "onbSeen";
  /* vc246 — الشاشة بقت تظهر أول فتح بعد كل تحديث: الرقم بيتقرا من
     <meta name="app-version"> اللي بنحدّثه مع كل بيلد، مش رقم ثابت. */
  var VERSION = (function () {
    var m = document.querySelector('meta[name="app-version"]');
    return (m && m.content) ? m.content : "246";
  })();
  var box = null;

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg>';
  var ICON_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>';
  var ICON_READ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5A2.5 2.5 0 0 1 20 21.5z"/></svg>';
  var ICON_HIFZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5z"/><path d="M6.5 10.2v5.4c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-5.4"/></svg>';
  var ICON_LISTEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13.5" width="4.5" height="7" rx="2"/><rect x="17" y="13.5" width="4.5" height="7" rx="2"/></svg>';
  var ICON_MEEZAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8.6" r="6.3" opacity=".65"/><circle cx="12" cy="2.3" r="1.28" fill="currentColor" stroke="none"/><circle cx="16.45" cy="4.15" r="1.28" fill="currentColor" stroke="none"/><circle cx="18.3" cy="8.6" r="1.28" fill="currentColor" stroke="none"/><circle cx="16.45" cy="13.05" r="1.28" fill="currentColor" stroke="none"/><circle cx="12" cy="14.9" r="1.28" fill="currentColor" stroke="none"/><circle cx="7.55" cy="13.05" r="1.28" fill="currentColor" stroke="none"/><circle cx="5.7" cy="8.6" r="1.28" fill="currentColor" stroke="none"/><circle cx="7.55" cy="4.15" r="1.28" fill="currentColor" stroke="none"/><path d="M12 15.6v3" stroke-width="1.3"/><circle cx="12" cy="20.4" r="1.3" fill="currentColor" stroke="none"/></svg>';
  var ICON_MORE = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.2" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="18.8" r="1.75"/></svg>';

  var HEADER_ROWS = [
    [ICON_SEARCH, "البحث", "دوّر بكلمة في القرآن والتفسير"],
    [ICON_MOON, "الثيمات", "خمسة أشكال: داكن، فاتح، أخضر، زمان، كحلي"],
    ['<span class="onb-waqf">وقف</span>', "علامات الوقف", "شرح علامات الوقف اللي جوه المصحف"],
    [ICON_MENU, "القائمة", "السور، والتفسير، والأحاديث، والأذكار، واختيار القارئ"]
  ];
  var CHIPS = [
    ["القرآن كامل", "تلاوة السورة كاملة"],
    ["تلاوات", "تلاوات مختارة للشيوخ"],
    ["ابتهالات", "طوبار والنقشبندي"],
    ["خواطر", "خواطر صوتية قصيرة"]
  ];
  var SHARE_CHIPS = [
    ["كارت عادي", "صورة 4K للمشاركة في الشات"],
    ["كارت للحالة", "مقاس 9:16 يملا شاشة الحالة"]
  ];
  var TABS = [
    [ICON_HOME, "الرئيسية"],
    [ICON_READ, "القراءة"],
    [ICON_HIFZ, "الحفظ"],
    [ICON_LISTEN, "الاستماع"],
    [ICON_MEEZAN, "ميزاني"],
    [ICON_MORE, "المزيد"]
  ];

  var CSS = [
    "#onb{position:fixed;inset:0;z-index:5000;background:rgba(0,0,0,.58);display:flex;align-items:flex-end;}",
    "#onb .onb-card{width:100%;max-height:92vh;overflow:auto;background:var(--panel);",
    "border-top:1px solid var(--accent-line,rgba(201,164,92,.28));border-radius:26px 26px 0 0;",
    "padding:18px 18px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;",
    "animation:onbUp .28s cubic-bezier(.2,.8,.2,1);}",
    "@keyframes onbUp{from{transform:translateY(26px);opacity:.6}to{transform:none;opacity:1}}",
    "#onb .onb-grip{width:38px;height:4px;border-radius:99px;background:var(--border);margin:0 auto 10px;}",
    "#onb h2{margin:0 0 3px;font-family:'Amiri',serif;font-weight:400;font-size:23px;color:var(--accent);text-align:center;}",
    "#onb .onb-sub{margin:0 0 4px;font-size:12px;color:var(--muted);text-align:center;}",
    "#onb .onb-sec{display:flex;align-items:center;gap:9px;margin:16px 0 2px;}",
    "#onb .onb-sec i{height:1px;flex:1;background:var(--accent-line,rgba(201,164,92,.28));}",
    "#onb .onb-sec b{font-family:'Amiri',serif;font-weight:400;font-size:13px;color:var(--accent);}",
    "#onb .onb-row{display:flex;align-items:center;gap:11px;padding:9px 0;border-top:1px solid var(--border);}",
    "#onb .onb-ic{width:36px;height:36px;flex:0 0 36px;border-radius:12px;",
    "border:1px solid var(--accent-line,rgba(201,164,92,.28));background:var(--accent-soft,rgba(201,164,92,.12));",
    "color:var(--accent);display:flex;align-items:center;justify-content:center;}",
    "#onb .onb-ic svg{width:19px;height:19px;}",
    "#onb .onb-waqf{font-family:'Amiri',serif;font-size:15px;line-height:1;}",
    "#onb .onb-txt{display:flex;flex-direction:column;gap:2px;}",
    "#onb .onb-txt b{font-family:'Amiri',serif;font-weight:400;font-size:15.5px;color:var(--text);}",
    "#onb .onb-txt span{font-size:11.5px;color:var(--muted);}",
    "#onb .onb-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;}",
    "#onb .onb-chip{border:1px solid var(--border);border-radius:14px;padding:10px 11px;background:var(--surface);}",
    "#onb .onb-chip b{display:block;font-family:'Amiri',serif;font-weight:400;font-size:14.5px;color:var(--text);}",
    "#onb .onb-chip span{font-size:11px;color:var(--muted);}",
    "#onb .onb-bar{display:flex;align-items:stretch;justify-content:space-around;margin-top:10px;",
    "border:1px solid var(--border);border-radius:16px;background:var(--surface);padding:9px 4px;}",
    "#onb .onb-tab{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1 1 0;min-width:0;color:var(--muted);}",
    "#onb .onb-tab.is-on{color:var(--accent);}",
    "#onb .onb-tab svg{width:19px;height:19px;}",
    "#onb .onb-tab span{font-size:9.5px;white-space:nowrap;}",
    "#onb .onb-foot{display:flex;flex-direction:column;gap:9px;margin-top:16px;}",
    "#onb .onb-done{height:48px;border:0;border-radius:15px;font-family:'Amiri',serif;font-size:17px;",
    "color:var(--on-accent);background:var(--accent);}",
    "#onb .onb-hint{text-align:center;font-size:11px;color:var(--muted);}",
    "#onb .onb-back{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;}"
  ].join("");

  function ensureStyle() {
    if (document.getElementById("onbStyle")) return;
    var st = document.createElement("style");
    st.id = "onbStyle";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function build() {
    ensureStyle();
    var wrap = el("div");
    wrap.id = "onb";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "شرح التطبيق");

    var card = el("div", "onb-card");
    card.appendChild(el("div", "onb-grip"));
    var h = el("h2", null, "أهلًا بيك في اقرأ");
    var sub = el("p", "onb-sub", "جولة قصيرة على الأيقونات والأقسام");
    card.append(h, sub);

    function sec(t) {
      var s = el("div", "onb-sec");
      s.append(el("i"), el("b", null, t), el("i"));
      return s;
    }

    card.appendChild(sec("أيقونات فوق"));
    HEADER_ROWS.forEach(function (r) {
      var row = el("div", "onb-row");
      var ic = el("span", "onb-ic");
      ic.innerHTML = r[0];
      var tx = el("span", "onb-txt");
      tx.append(el("b", null, r[1]), el("span", null, r[2]));
      row.append(ic, tx);
      card.appendChild(row);
    });

    card.appendChild(sec("مشاركة الصورة"));
    var shareChips = el("div", "onb-chips");
    SHARE_CHIPS.forEach(function (c) {
      var chip = el("div", "onb-chip");
      chip.append(el("b", null, c[0]), el("span", null, c[1]));
      shareChips.appendChild(chip);
    });
    card.appendChild(shareChips);

    card.appendChild(sec("أقسام الاستماع"));
    var chips = el("div", "onb-chips");
    CHIPS.forEach(function (c) {
      var chip = el("div", "onb-chip");
      chip.append(el("b", null, c[0]), el("span", null, c[1]));
      chips.appendChild(chip);
    });
    card.appendChild(chips);

    card.appendChild(sec("الشريط السفلي"));
    var bar = el("div", "onb-bar");
    TABS.forEach(function (t, i) {
      var b = el("span", "onb-tab" + (i === 0 ? " is-on" : ""));
      var ic = el("span");
      ic.innerHTML = t[0];
      b.append(ic.firstChild || el("span"), el("span", null, t[1]));
      bar.appendChild(b);
    });
    card.appendChild(bar);

    var foot = el("div", "onb-foot");
    var done = el("button", "onb-done", "تم");
    done.type = "button";
    done.addEventListener("click", close);
    var hint = el("span", "onb-hint", "تقدر ترجع للجولة في أي وقت من «المزيد ← شرح التطبيق»");
    foot.append(done, hint);
    card.appendChild(foot);

    var back = el("button", "onb-back");
    back.type = "button";
    back.setAttribute("data-close", "1");
    back.setAttribute("aria-label", "إغلاق");
    back.addEventListener("click", close);
    card.appendChild(back);

    wrap.appendChild(card);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    return wrap;
  }

  function open() {
    if (box) return;
    box = build();
    document.body.appendChild(box);
    document.body.classList.add("is-locked");
  }

  function close() {
    if (!box) return;
    var b = box;
    box = null;
    b.parentNode && b.parentNode.removeChild(b);
    document.body.classList.remove("is-locked");
    try { localStorage.setItem(KEY, VERSION); } catch (e) { /* تجاهل */ }
  }

  function seen() {
    try { return localStorage.getItem(KEY) === VERSION; } catch (e) { return true; }
  }

  /* كارت الدخول في «المزيد» — إضافة فوق الكروت الموجودة */
  function addMoreCard() {
    var host = document.querySelector("#view-more .view-inner") || document.getElementById("view-more");
    if (!host || document.getElementById("onbMoreCard")) return;
    var card = el("section", "card onb-more-card");
    card.id = "onbMoreCard";
    card.innerHTML = '<button class="onb-more-btn" type="button">'
      + '<span class="onb-more-ic">' + ICON_READ + '</span>'
      + '<span class="onb-more-txt"><b>شرح التطبيق</b><span>جولة على الأيقونات والأقسام</span></span>'
      + '<span class="onb-more-chev">‹</span></button>';
    card.querySelector(".onb-more-btn").addEventListener("click", open);
    var anchor = null;
    for (var i = 0; i < host.children.length; i++) {
      if (host.children[i].classList.contains("card")) { anchor = host.children[i]; break; }
    }
    host.insertBefore(card, anchor);
  }

  var moreCSS = [
    ".onb-more-card{padding:0;overflow:hidden;}",
    ".onb-more-btn{width:100%;display:flex;align-items:center;gap:12px;padding:14px;border:0;background:transparent;",
    "color:inherit;font:inherit;text-align:right;}",
    ".onb-more-ic{width:38px;height:38px;flex:0 0 38px;border-radius:13px;border:1px solid var(--accent-line,rgba(201,164,92,.26));",
    "background:var(--accent-soft,rgba(201,164,92,.14));color:var(--accent,#c9a45c);display:flex;align-items:center;justify-content:center;}",
    ".onb-more-ic svg{width:18px;height:18px;}",
    ".onb-more-txt{display:flex;flex-direction:column;gap:3px;}",
    ".onb-more-txt b{font-family:'Amiri',serif;font-size:17px;font-weight:400;color:var(--text,#e9e2d5);}",
    ".onb-more-txt span{font-size:11.5px;color:var(--muted,#a79d8c);}",
    ".onb-more-chev{margin-inline-start:auto;color:var(--muted,#a79d8c);font-size:20px;line-height:1;}"
  ].join("");

  function boot() {
    var st = document.createElement("style");
    st.id = "onbMoreStyle";
    st.textContent = moreCSS;
    document.head.appendChild(st);
    addMoreCard();
    var tries = 0;
    var iv = setInterval(function () {
      addMoreCard();
      if (document.getElementById("onbMoreCard") || ++tries > 40) clearInterval(iv);
    }, 500);
    if (!seen()) {
      /* البوكس ده بياخد مكان «إيه اللي بيعمله اقرأ؟» في أول فتح، عشان ما يفتحوش
         الاتنين فوق بعض. الدليل التفصيلي لسه موجود زي ما هو من «إزاي أستخدم اقرأ؟». */
      try { localStorage.setItem("onboarded", "true"); } catch (e) { /* تجاهل */ }
      /* app.js بيكون جدول فتح الدليل القديم قبل ما إحنا نشتغل، فبنقفله بهدوء
         لو فتح، وبعدها بنفتح بوكس الجولة. */
      setTimeout(function () {
        var old = document.getElementById("onboardModal");
        if (old && old.classList.contains("is-open")) {
          old.classList.remove("is-open");
          old.setAttribute("aria-hidden", "true");
        }
      }, 560);
      setTimeout(open, 900);
    }
  }

  window.IqraOnboarding = { open: open, close: close };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
