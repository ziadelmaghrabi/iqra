(function () {
  'use strict';
  /* One place for the install link and the two lines that invite installing. */
  var download = 'https://ziadelmaghrabi.github.io/iqra/';
  var invite = 'خلّي القرآن والأذكار أقرب ليك. جرّب تطبيق اقرأ.';
  var label = 'حمّل تطبيق اقرأ:';
  window.IqraShareCaption = function (parts) {
    // The verse, dhikr or hadith text stays exactly as it is in the app.
    return parts.filter(function (part) { return typeof part === 'string' && part.trim(); })
      .concat([invite, label + '\n' + download]).join('\n\n');
  };
})();
