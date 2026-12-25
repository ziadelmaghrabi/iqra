/* web-bridge.js — نسخة المتصفح من جسر أندرويد.
   التطبيق أصله WebView، وكل حاجة أصلية (تنزيل، إشعارات، مشغل صوت، قبلة،
   نسخة احتياطية) بتعدي على window.AndroidBridge. الملف ده بيحط بديل آمن
   بيرجّع قيم فاضية بنفس الشكل اللي الكود مستنيه، عشان الصفحة تكمّل شغل
   بدل ما ترمي استثناء. الميزات نفسها مش متاحة في المتصفح. */
(function () {
  "use strict";
  if (window.AndroidBridge) return;   /* لو فيه جسر حقيقي (داخل التطبيق) منلمسوش */

  function noop() {}
  function emptyList() { return "[]"; }
  function emptyObject() { return "{}"; }

  /* --- مشغل صوت بسيط للمتصفح --- */
  var webAudio = null, webUrls = [], webIndex = 0, webState = "stopped", webErr = "", webTitle = "";
  function listenState() {
    return JSON.stringify({
      state: webState,
      index: webIndex,
      position: webAudio && isFinite(webAudio.currentTime) ? webAudio.currentTime : 0,
      duration: webAudio && isFinite(webAudio.duration) ? webAudio.duration : 0,
      title: webTitle,
      error: webErr
    });
  }
  function webStop() {
    if (webAudio) { try { webAudio.pause(); } catch (e) {} }
    webState = "stopped";
    webErr = "";
  }
  function playAt(i) {
    if (!webUrls.length) return;
    if (i < 0 || i >= webUrls.length) return;
    webStop();
    var url = webUrls[i];
    if (!url) { webState = "error"; webErr = "الرابط مش متاح"; return; }
    webAudio = new Audio(url);
    webIndex = i;
    webState = "playing";
    webErr = "";
    webAudio.addEventListener("ended", function () {
      if (i + 1 < webUrls.length) playAt(i + 1);
      else { webState = "stopped"; }
    });
    webAudio.addEventListener("error", function () { webState = "error"; webErr = "مش قادر أحمّل التلاوة"; });
    var pr = webAudio.play();
    if (pr && pr.catch) pr.catch(function () { webState = "paused"; });
  }

  window.AndroidBridge = {
    isNative: function () { return false; },

    /* الصوت: في المتصفح بنشغّل بنفس عنصر <audio> بتاع HTML بدل المشغل الأصلي،
       بنفس الحالة اللي الواجهة مستنياها من الجسر (state/index/position). */
    surahPlay: function (urlsJson, index, name, namesJson, sheikh) {
      try { webUrls = JSON.parse(urlsJson) || []; } catch (e) { webUrls = []; }
      webTitle = name || "";
      playAt(Number(index) || 0);
    },
    surahPlayPause: function () {
      if (!webAudio) return;
      if (webAudio.paused) { webAudio.play().catch(noop); webState = "playing"; }
      else { webAudio.pause(); webState = "paused"; }
    },
    surahStop: function () { webStop(); },
    surahNext: function () { if (webIndex + 1 < webUrls.length) playAt(webIndex + 1); },
    surahPrev: function () { if (webIndex > 0) playAt(webIndex - 1); },
    surahSeek: function (sec) { if (webAudio) { try { webAudio.currentTime = Number(sec) || 0; } catch (e) {} } },
    getListenState: function () { return listenState(); },
    localAudio: noop,
    tapSound: noop,

    /* التنزيلات */
    downloadSurah: noop,
    downloadsJson: emptyList,
    downloadsBytes: function () { return 0; },
    clearDownloads: function () { return true; },
    downloadSheikh: noop,
    sheikhJson: emptyList,

    /* الموقع والقبلة والمواقيت */
    lastLocation: function () { return ""; },
    qiblaStart: noop,
    qiblaStop: noop,
    setPrayerTimes: noop,

    /* الثيم والورد وآية اليوم */
    setTheme: noop,
    setWardReadToday: noop,
    getAyahDaily: function () { return ""; },

    /* المشاركة: في المتصفح بنستخدم Web Share لو مدعوم، وإلا بننزّل الصورة */
    shareImageWithText: function (dataUrl, name, caption) {
      try { window.__lastShare = { len: (dataUrl || "").length, name: name || "", caption: caption || "" }; } catch (e) {}
      if (typeof dataUrl !== "string" || dataUrl.indexOf("data:image/png;base64,") !== 0) return;
      var fileName = (name ? String(name).replace(/[\\/:*?"<>|]/g, "-") : "iqra") + ".png";
      function download(blob) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      }
      fetch(dataUrl).then(function (r) { return r.blob(); }).then(function (blob) {
        var file = null;
        try { file = new File([blob], fileName, { type: "image/png" }); } catch (e) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: caption || "" }).catch(function () { download(blob); });
        } else {
          download(blob);
        }
      }).catch(function () {});
    },

    /* النسخة الاحتياطية والإشعارات */
    backupSave: noop,
    shareFile: noop,
    notify: noop,
    toast: noop
  };
})();
