/* vc226 — قسم الأحاديث: 200 حديث من صحيح البخاري وصحيح مسلم، أوفلاين بالكامل.
   النصوص منشورة بالحرف من سنّة.كوم (عبر AhmedBaset/hadith-json) — مفيش أي تأليف
   ولا ترجمة. كل حديث معاه الكتاب ورقم الحديث والراوي. */
(function () {
  "use strict";

  var DATA = null;
  var loading = null;
  var cat = "الكل";
  var q = "";
  var shown = 40;
  var sheet = null;
  var listEl = null;
  var searchEl = null;
  var countEl = null;
  var catsEl = null;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }

  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (loading) return loading;
    loading = fetch("data/hadith.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        DATA = (d && d.hadiths) ? d.hadiths : [];
        return DATA;
      })
      .catch(function () { DATA = []; return DATA; });
    return loading;
  }

  function cats() {
    var out = ["الكل"];
    (DATA || []).forEach(function (h) {
      if (out.indexOf(h.category) < 0) out.push(h.category);
    });
    return out;
  }

  function matches(h) {
    if (cat !== "الكل" && h.category !== cat) return false;
    if (!q) return true;
    var t = (h.matn + " " + h.isnad + " " + h.narrator + " " + (h.chapter || "") + " " + h.book + " " + (h.sharh || "")).toLowerCase();
    return t.indexOf(q.toLowerCase()) >= 0;
  }

  function card(h) {
    var el = document.createElement("article");
    el.className = "hd-card";
    var isnad = document.createElement("p");
    isnad.className = "hd-isnad";
    isnad.innerHTML = parenHTML(h.isnad);
    var matn = document.createElement("p");
    matn.className = "hd-matn";
    matn.innerHTML = parenHTML(h.matn);
    var foot = document.createElement("p");
    foot.className = "hd-foot";
    var ref = document.createElement("span");
    ref.className = "hd-ref";
    ref.textContent = h.book + " · حديث " + arNum(h.number);
    var rw = document.createElement("span");
    rw.className = "hd-rawi";
    rw.textContent = "الراوي: " + h.narrator;
    foot.appendChild(rw);
    foot.appendChild(ref);
    var share = document.createElement("button");
    share.type = "button";
    share.className = "hd-share";
    share.setAttribute("aria-label", "مشاركة الحديث");
    share.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="M8 8l4-4 4 4"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></svg>';
    share.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (window.IqraShareHadith) window.IqraShareHadith(h);
    });
    foot.appendChild(share);
    el.appendChild(isnad);
    el.appendChild(matn);
    el.appendChild(foot);
    el.addEventListener("click", function () { openDetail(h); });
    return el;
  }

  /* vc242 — الأقواس: بنلفّ الاقتباس كله (كلمة) في span معزول اتجاهيًا
     (unicode-bidi:isolate) بدل ما نلفّ كل قوس لوحده — لفّ القوس لوحده كان
     بيكسر اتجاه RTL فالقوس القافل بيطير بعيد عن الكلمة. النص ما بيتغيرش. */
  function parenHTML(str) {
    return String(str == null ? "" : str)
      .replace(/[&<>]/g, function (c) { return c === "&" ? "&amp;" : (c === "<" ? "&lt;" : "&gt;"); })
      .replace(/[ \t\u00A0]{2,}/g, " ")
      .replace(/\s+([\u060C.,:;\u061B\u061F!])/g, "$1")
      .replace(/\n/g, "<br>")
      /* vc244 — القوسين بشكل ثابت مهما كان الخط أو المحرك:
         القوس اللي على اليمين شكله «)» وفتحته ناحية الكلمة،
         واللي على الشمال شكله «(» وفتحته ناحية الكلمة.
         بنعزل كل قوس في مقطع LTR عشان ميتعكسش تاني. */
      .replace(/\(([^()]*)\)/g, '<span class="pq"><span class="pb">)</span>$1<span class="pb">(</span></span>');
  }

  /* vc239 — تقفيل الأقواس على مستوى العرض فقط: القوس اللي مش متقفل بيتقفل
     على آخر الجملة، والقوس الزيادة اللي ملوش فتحة بيتشال. الكلمات ما بتتلمسش. */
  function balanceParens(str) {
    var s = String(str == null ? "" : str);
    if (s.indexOf("(") < 0 && s.indexOf(")") < 0) return s;
    var segs = s.split(/(?<=[.\u061F!\n])/);
    return segs.map(function (seg) {
      var op = (seg.match(/\(/g) || []).length;
      var cl = (seg.match(/\)/g) || []).length;
      if (op === cl) return seg;
      var i, out;
      if (cl > op) {
        var drop = cl - op;
        out = "";
        for (i = 0; i < seg.length; i++) {
          if (seg[i] === ")" && drop > 0) { drop--; continue; }
          out += seg[i];
        }
        return out;
      }
      var need = op - cl;
      out = "";
      for (i = 0; i < seg.length; i++) {
        if (need > 0 && /[.\u061F!\n]/.test(seg[i])) { out += new Array(need + 1).join(")"); need = 0; }
        out += seg[i];
      }
      if (need > 0) out += new Array(need + 1).join(")");
      return out;
    }).join("").replace(/\(\s*\)/g, "");
  }

  /* vc232 — شاشة تفاصيل الحديث: المتن والسند والمرجع، وتحتها الشرح من
     الكتاب المعتمد باسمه. الشرح مش في الكارت نفسه. */

  /* 2.85 — تقطيع الشرح فقرات عند علامات الشرح المعروفة (قوله / وقوله / قال)
     مع تجاهل التشكيل في البحث، وعناوين الأبواب كسطور ذهبية. */
  var SH_DIAC = /[\u064B-\u0652\u0670\u06D6-\u06ED]/;
  function stripWithMap(text) {
    var plain = "", map = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (SH_DIAC.test(ch)) continue;
      plain += ch; map.push(i);
    }
    return { plain: plain, map: map };
  }
  function splitSharh(raw) {
    var text = String(raw || "").replace(/\s+/g, " ").trim();
    if (!text) return [];
    var sm = stripWithMap(text), plain = sm.plain;
    var cuts = [0];
    var re = /(?:^|[\s)»\]])(و?قوله)/g, m;
    while ((m = re.exec(plain)) !== null) {
      var at = sm.map[m.index + (m[0].length - m[1].length)] || 0;
      if (at > 60) cuts.push(at);
    }
    /* أي مقطع طويل أوي: نقسمه كمان عند «قال» و«وفيه» */
    var parts = [];
    for (var i = 0; i < cuts.length; i++) {
      var a = cuts[i], b = i + 1 < cuts.length ? cuts[i + 1] : text.length;
      var chunk = text.slice(a, b).trim();
      if (!chunk) continue;
      if (chunk.length > 700) {
        var sub = chunk.split(/\s+(?=(?:وَ?قَالَ|وَفِيهِ|فِيهِ)\s)/);
        parts = parts.concat(sub.filter(Boolean));
      } else parts.push(chunk);
    }
    /* دمج المقاطع الصغيرة جدًا مع اللي قبلها */
    var out = [];
    for (var k = 0; k < parts.length; k++) {
      var seg = parts[k].trim();
      if (!seg) continue;
      if (out.length && seg.length < 120) out[out.length - 1] += " " + seg;
      else out.push(seg);
    }
    return out;
  }
  var SH_HEAD = /^(باب|فصل|تنبيه|فائدة|ذكر|الْبَابُ|الْفَصْلُ)\b/;
  function renderSharh(target, raw) {
    target.textContent = "";
    var segs = splitSharh(raw);
    if (!segs.length) {
      var none = document.createElement("p");
      none.className = "hd-sharh-p";
      none.textContent = "مفيش شرح معتمد متاح للحديث ده في المصدر.";
      target.appendChild(none);
      return;
    }
    segs.forEach(function (seg) {
      var isHead = SH_HEAD.test(stripWithMap(seg).plain);
      var p = document.createElement(isHead ? "h3" : "p");
      p.className = isHead ? "hd-sharh-h" : "hd-sharh-p";
      p.innerHTML = parenHTML(balanceParens(seg));
      target.appendChild(p);
    });
  }

  function openDetail(h) {
    var d = document.createElement("div");
    d.className = "hd-sheet hd-detail is-open";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");

    var bar = document.createElement("div");
    bar.className = "hd-bar";
    var back = document.createElement("button");
    back.type = "button";
    back.className = "hd-back";
    back.setAttribute("aria-label", "رجوع");
    back.setAttribute("data-close", "1");
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    var title = document.createElement("p");
    title.className = "hd-title";
    title.textContent = "الحديث " + arNum(h.number);
    var cnt = document.createElement("p");
    cnt.className = "hd-count";
    cnt.textContent = h.book;
    bar.appendChild(back);
    bar.appendChild(title);
    bar.appendChild(cnt);
    /* vc245 — زرار مشاركة جوه شاشة الحديث نفسها */
    var shareBar = document.createElement("button");
    shareBar.type = "button";
    shareBar.className = "hd-share hd-share-bar";
    shareBar.setAttribute("aria-label", "مشاركة الحديث");
    shareBar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="M8 8l4-4 4 4"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></svg>';
    shareBar.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (window.IqraShareHadith) window.IqraShareHadith(h);
    });
    bar.appendChild(shareBar);

    /* 2.72 — بعد ما التفاصيل تفتح، جهّز كارت المشاركة في وقت سكون
       عشان زرار المشاركة يبقى فوري. */
    setTimeout(function () {
      try { if (window.IqraShareHadithPrewarm) window.IqraShareHadithPrewarm(h); } catch (err) { }
    }, 1200);

    var body = document.createElement("div");
    body.className = "hd-detail-body";

    if (h.isnad) {
      var is = document.createElement("p");
      is.className = "hd-isnad hd-detail-isnad";
      is.innerHTML = parenHTML(h.isnad);
      body.appendChild(is);
    }
    var mt = document.createElement("p");
    mt.className = "hd-matn hd-detail-matn";
    mt.innerHTML = parenHTML(h.matn);
    body.appendChild(mt);

    /* 2.84 — «المعنى بالعامية» تحت المتن: مقفول افتراضيًا وبيتفتح بزرار */
    var egText = (window.IqraHadithEgyptian || {})[h.book + ":" + h.number];
    if (egText) {
      var egWrap = document.createElement("div");
      egWrap.className = "hd-eg";
      var egBtn = document.createElement("button");
      egBtn.type = "button";
      egBtn.className = "hd-eg-btn";
      egBtn.setAttribute("aria-expanded", "false");
      egBtn.textContent = "المعنى بالعامية";
      var egBody = document.createElement("p");
      egBody.className = "hd-eg-body";
      egBody.textContent = egText;
      egBody.hidden = true;
      egBtn.addEventListener("click", function () {
        var open = egBody.hidden;
        egBody.hidden = !open;
        egBtn.setAttribute("aria-expanded", open ? "true" : "false");
        egWrap.classList.toggle("is-open", open);
      });
      egWrap.appendChild(egBtn);
      egWrap.appendChild(egBody);
      body.appendChild(egWrap);
    }

    var meta = document.createElement("p");
    meta.className = "hd-detail-meta";
    meta.textContent = h.book + " · حديث " + arNum(h.number) + " · الراوي: " + h.narrator;
    body.appendChild(meta);

    var sep = document.createElement("div");
    sep.className = "hd-detail-sep";
    body.appendChild(sep);

    /* 2.85 — الشرح مقفول افتراضيًا وبيتفتح بزرار، ومقسم فقرات مقروءة */
    var shWrap = document.createElement("div");
    shWrap.className = "hd-sh";
    var shBtn = document.createElement("button");
    shBtn.type = "button";
    shBtn.className = "hd-sh-btn";
    shBtn.setAttribute("aria-expanded", "false");
    shBtn.textContent = "الشرح";
    var shBox = document.createElement("div");
    shBox.className = "hd-sh-box";
    shBox.hidden = true;
    var head = document.createElement("p");
    head.className = "hd-detail-src";
    head.textContent = h.sharhBook ? "الشرح — " + h.sharhBook : "الشرح";
    var sh = document.createElement("div");
    sh.className = "hd-detail-sharh";
    renderSharh(sh, h.sharh);
    shBox.appendChild(head);
    shBox.appendChild(sh);
    shBtn.addEventListener("click", function () {
      var open = shBox.hidden;
      shBox.hidden = !open;
      shBtn.setAttribute("aria-expanded", open ? "true" : "false");
      shWrap.classList.toggle("is-open", open);
    });
    shWrap.appendChild(shBtn);
    shWrap.appendChild(shBox);
    body.appendChild(shWrap);

    d.appendChild(bar);
    d.appendChild(body);

    back.addEventListener("click", function () {
      d.parentNode && d.parentNode.removeChild(d);
    });
    document.body.appendChild(d);
    body.scrollTop = 0;
  }

  function render() {
    if (!listEl || !DATA) return;
    var rows = DATA.filter(matches);
    listEl.textContent = "";
    var slice = rows.slice(0, shown);
    slice.forEach(function (h) { listEl.appendChild(card(h)); });
    if (countEl) countEl.textContent = arNum(rows.length) + " حديث";
    if (rows.length > shown) {
      var more = document.createElement("button");
      more.type = "button";
      more.className = "ghost-btn hd-more";
      more.textContent = "اعرض المزيد";
      more.addEventListener("click", function () { shown += 40; render(); });
      listEl.appendChild(more);
    }
  }

  function buildCats() {
    catsEl.textContent = "";
    cats().forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hd-chip" + (c === cat ? " is-on" : "");
      b.textContent = c;
      b.addEventListener("click", function () {
        cat = c; shown = 40;
        catsEl.querySelectorAll(".hd-chip").forEach(function (x) { x.classList.remove("is-on"); });
        b.classList.add("is-on");
        render();
      });
      catsEl.appendChild(b);
    });
  }

  function build() {
    sheet = document.createElement("div");
    sheet.className = "hd-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");

    var bar = document.createElement("div");
    bar.className = "hd-bar";
    var back = document.createElement("button");
    back.type = "button";
    back.className = "hd-back";
    back.setAttribute("aria-label", "رجوع");
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    back.addEventListener("click", close);
    var title = document.createElement("p");
    title.className = "hd-title";
    title.textContent = "الأحاديث";
    countEl = document.createElement("p");
    countEl.className = "hd-count";
    countEl.textContent = "";
    bar.appendChild(back);
    bar.appendChild(title);
    bar.appendChild(countEl);

    catsEl = document.createElement("div");
    catsEl.className = "hd-cats";

    var search = document.createElement("div");
    search.className = "hd-search";
    search.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    searchEl = document.createElement("input");
    searchEl.type = "search";
    searchEl.placeholder = "ابحث في المتن أو الراوي أو الكتاب";
    searchEl.setAttribute("aria-label", "بحث في الأحاديث");
    searchEl.addEventListener("input", function () {
      q = searchEl.value.trim(); shown = 40; render();
    });
    search.appendChild(searchEl);

    listEl = document.createElement("div");
    listEl.className = "hd-list";

    sheet.appendChild(bar);
    sheet.appendChild(catsEl);
    sheet.appendChild(search);
    sheet.appendChild(listEl);
    document.body.appendChild(sheet);
  }

  function open() {
    if (!sheet) build();
    sheet.classList.add("is-open");
    document.body.classList.add("hd-lock");
    buildCats();
    render();
    load().then(function () { buildCats(); render(); });
    window.scrollTo(0, 0);
  }

  function close() {
    if (!sheet) return;
    sheet.classList.remove("is-open");
    document.body.classList.remove("hd-lock");
  }

  window.IqraParenHTML = parenHTML;
  window.IqraHadith = { open: open, close: close, _count: function () { return (DATA || []).length; } };
})();
