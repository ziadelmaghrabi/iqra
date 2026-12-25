window.LOGO_SVG = `
<svg viewBox="0 0 360 500" xmlns="http://www.w3.org/2000/svg" fill="none">
  <!-- هلال فوق المحراب (فرق دايرتين بـ evenodd) -->
  <path fill-rule="evenodd" fill="currentColor"
        d="M178 4a17 17 0 1 0 0.1 0z M187 8a13.6 13.6 0 1 0 0.1 0z"/>
  <!-- قوس المحراب -->
  <path d="M62 322V186c0-48 30-76 118-126 88 50 118 78 118 126v136"
        stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M78 322V188c0-42 26-68 102-112 76 44 102 70 102 112v134"
        stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <!-- 2.17 — «اِقْرَأْ» المشكّلة جوه المحراب بخط عثماني (Amiri) عشان التشكيل يبان -->
  <text x="180" y="248" text-anchor="middle" font-family="Elm, Amiri, serif" font-size="100"
        font-weight="700" fill="currentColor" direction="rtl">اقرأ</text>
  <!-- مصحف مفتوح قدام القوس -->
  <path d="M38 330c50-14 112-10 142 12 30-22 92-26 142-12v44c-50-14-112-10-142 12-30-22-92-26-142-12z"
        fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>
  <path d="M52 340c44-11 96-7 122 13" stroke="currentColor" stroke-width="2.6" opacity=".7"/>
  <path d="M308 340c-44-11-96-7-122 13" stroke="currentColor" stroke-width="2.6" opacity=".7"/>
  <path d="M60 352c38-9 82-5 106 12" stroke="currentColor" stroke-width="2" opacity=".45"/>
  <path d="M300 352c-38-9-82-5-106 12" stroke="currentColor" stroke-width="2" opacity=".45"/>
  <!-- اسم التطبيق -->
  <text x="180" y="478" text-anchor="middle" font-family="Elm, Amiri, serif" font-size="86"
        font-weight="700" fill="currentColor" direction="rtl">اقرأ</text>
</svg>`;

/* نفس اللوجو من غير كلمة «اقرأ» السفلية — شاشة الإقلاع بتحط الكلمة فوق الصورة */
window.LOGO_SVG_MARK = window.LOGO_SVG.replace(/<!-- اسم التطبيق -->[\s\S]*?<\/text>/, '');
