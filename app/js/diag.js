/* 1.97 — «حالة التنبيهات»: سطر صغير بيتفتح بالضغط، وبيري أقل كلام ممكن. */
(function () {
  "use strict";

  var bridge = window.nativeBridge || window.AndroidBridge || null;
  var card = document.getElementById("diagCard");
  var list = document.getElementById("diagList");
  var body = document.getElementById("diagBody");
  var toggle = document.getElementById("diagToggle");
  if (!card || !list || !bridge) return;

  function clock(ms) {
    if (!ms || ms <= Date.now()) return "";
    try {
      return new Date(ms).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    } catch (err) {
      var d = new Date(ms);
      return d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
    }
  }

  function row(label, value, bad, actionLabel, action) {
    var wrap = document.createElement("div");
    wrap.className = "diag-row";
    var l = document.createElement("span");
    l.className = "diag-label";
    l.textContent = label;
    var v = document.createElement("span");
    v.className = "diag-value" + (bad ? " is-bad" : "");
    v.textContent = value;
    wrap.append(l, v);
    if (actionLabel && action) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "diag-btn";
      b.textContent = actionLabel;
      b.addEventListener("click", function (e) { e.stopPropagation(); action(); });
      wrap.appendChild(b);
    }
    return wrap;
  }

  function when(ms) {
    if (!ms) return "";
    try {
      var d = new Date(ms);
      return d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    } catch (err) {
      return "";
    }
  }

  function diagState() {
    try {
      if (typeof bridge.getDiag === "function") return JSON.parse(bridge.getDiag() || "{}");
    } catch (err) { /* تجاهل */ }
    try { return JSON.parse(bridge.getSettings() || "{}"); } catch (err2) { return {}; }
  }

  function paint() {
    var s = diagState();
    if (!s || !Object.keys(s).length) return;
    list.textContent = "";

    var notifOk = s.permission && s.notificationsEnabled;
    list.appendChild(row("الإشعارات", notifOk ? "مسموحة" : "مقفولة", !notifOk,
      notifOk ? null : (s.permission ? "افتح" : "اسمح"),
      notifOk ? null : function () {
        try { if (s.permission) bridge.openNotificationSettings(); else bridge.requestNotifPermission(); } catch (e) { /* تجاهل */ }
      }));

    /* 2.01 — الشاشة الكاملة: على أندرويد 14 الإذن ده مش ممنوح تلقائي. */
    if (typeof s.fullScreen === "boolean") {
      list.appendChild(row("شاشة القفل", s.fullScreen ? "مسموحة" : "مقفولة", !s.fullScreen,
        s.fullScreen ? null : "افتح",
        s.fullScreen ? null : function () { try { bridge.openFullScreenSettings(); } catch (e) { /* تجاهل */ } }));
    }

    list.appendChild(row("الألارمات الدقيقة", s.exactAlarms ? "مسموحة" : "مقفولة", !s.exactAlarms,
      s.exactAlarms ? null : "افتح",
      s.exactAlarms ? null : function () { try { bridge.openExactAlarmSettings(); } catch (e) { /* تجاهل */ } }));

    list.appendChild(row("البطارية", s.batteryExempt ? "مستثنى" : "مش مستثنى", !s.batteryExempt,
      s.batteryExempt ? null : "اطلب",
      s.batteryExempt ? null : function () { try { bridge.requestBatteryExemption(); } catch (e) { /* تجاهل */ } }));

    /* 2.00 — القناة: أهمية منخفضة معناها الإشعار مش هيبان. */
    if (typeof s.channelRead === "number" && s.channelRead >= 0) {
      var chOk = s.channelRead >= 3;   // IMPORTANCE_DEFAULT فما فوق
      list.appendChild(row("القناة", chOk ? "شغالة" : "مقفولة", !chOk,
        chOk ? null : "افتح",
        chOk ? null : function () { try { bridge.openNotificationSettings(); } catch (e) { /* تجاهل */ } }));
    }

    /* 2.01 — التشغيل التلقائي (شاشة الشركة المصنعة، مفيش API موحّد). */
    list.appendChild(row("التشغيل التلقائي", "", false, "افتح", function () {
      var opened = false;
      try { opened = bridge.openAutostartSettings(); } catch (e) { opened = false; }
      say(opened ? "افتح «التشغيل التلقائي» وخلّي اقرأ مسموح."
                 : "مفيش شاشة تلقائية على الجهاز ده — دوّر على «Autostart» في الإعدادات.");
    }));

    /* 2.00 — عدد الألارمات اللي التطبيق ضبطها فعلًا وأقرب واحد. */
    var armed = (typeof s.armedCount === "number") ? s.armedCount : 0;
    var armedText = armed ? (armed + " — أقربها " + when(s.nextArmedAt)) : "مفيش";
    list.appendChild(row("المجدول", armedText, armed === 0));

    /* 2.00 — آخر محاولة إظهار إشعار: نجحت ولا لأ وليه. */
    if (s.lastAttemptAt) {
      var why = s.lastAttemptWhy || "";
      var ok = !!s.lastAttemptOk;
      var text = when(s.lastAttemptAt) + (ok ? " · وصل" : (" · " + (why || "فشل")));
      list.appendChild(row("آخر محاولة", text, !ok));
    } else {
      list.appendChild(row("آخر محاولة", "لسه مفيش", true));
    }

    var next = s.nextPrayerAt ? ((s.nextPrayerLabel || "") + " " + clock(s.nextPrayerAt)) : "";
    if (!next) next = clock(s.nextAyahAt) || clock(s.nextReadAt) || "مفيش تنبيه مفعّل";
    list.appendChild(row("الجاي", next, false));
  }

  /* 2.00 — آخر سطور السجل، عشان السبب يبان من غير ما نفتح لوجكات. */
  function paintLog() {
    var box = document.getElementById("diagLog");
    if (!box) return;
    var s = diagState();
    var log = s.log || [];
    if (!log.length) { box.textContent = ""; box.hidden = true; return; }
    var lines = log.slice(-4).map(function (e) {
      return when(e.t) + " · " + (e.m || e.k || "");
    });
    box.textContent = lines.join("\n");
    box.hidden = false;
  }

  var result = document.getElementById("diagResult");
  function say(text) {
    if (!result) return;
    result.textContent = text || "";
    result.hidden = !text;
  }

  var test = document.getElementById("diagTest");
  if (test) {
    test.addEventListener("click", function (e) {
      e.stopPropagation();
      var out = "";
      try { out = bridge.testNotificationNow() || ""; } catch (err) { out = "error"; }
      if (out === "ok") say("اتبعت تلات إشعارات.");
      else if (out === "permission") say("الصلاحية مرفوضة.");
      else if (out === "off") say("الإشعارات مقفولة من النظام.");
      else say("مفيش إشعار خرج (" + out + ").");
      setTimeout(paint, 400);
    });
  }
  var alarmTest = document.getElementById("diagAlarmTest");
  if (alarmTest) {
    alarmTest.addEventListener("click", function (e) {
      e.stopPropagation();
      try { bridge.testAlarmIn10s(); } catch (err) { /* تجاهل */ }
      say("مستنيين ١٠ ثواني…");
      setTimeout(function () { paint(); paintLog(); }, 12000);
      setTimeout(paint, 400);
    });
  }
  var refresh = document.getElementById("diagRefresh");
  if (refresh) refresh.addEventListener("click", function (e) {
    e.stopPropagation();
    paint();
    paintLog();
  });

  /* الضغط على السطر بيفتح/يقفل. الأدوات (تجربة/تحديث) بتظهر بضغطة مطوّلة. */
  function setOpen(open) {
    body.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    card.classList.toggle("is-open", open);
    if (open) { paint(); paintLog(); }
  }
  var pressTimer = null;
  function startPress() {
    clearTimeout(pressTimer);
    pressTimer = setTimeout(function () {
      var actions = document.getElementById("diagActions");
      if (actions) actions.hidden = false;
    }, 700);
  }
  function stopPress() { clearTimeout(pressTimer); }

  toggle.addEventListener("click", function () { setOpen(body.hidden); });
  toggle.addEventListener("touchstart", startPress, { passive: true });
  toggle.addEventListener("touchend", stopPress);
  toggle.addEventListener("mousedown", startPress);
  toggle.addEventListener("mouseup", stopPress);
  toggle.addEventListener("mouseleave", stopPress);

  card.hidden = false;
  paint();
  paintLog();
})();
