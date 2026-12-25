(function () {
  'use strict';
  // Resolve the same CSS colors as the screen, at the time the card is drawn.
  window.IqraShareTheme = function () {
    var probe = document.createElement('span');
    probe.hidden = true;
    document.body.appendChild(probe);
    function color(key) {
      probe.style.color = 'var(' + key + ')';
      return getComputedStyle(probe).color;
    }
    try {
      return {bg:color('--bg'), top:color('--panel'), gold:color('--accent'),
        text:color('--text'), muted:color('--muted')};
    } finally { probe.remove(); }
  };
})();
