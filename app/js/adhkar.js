/* أذكار الصباح والمساء — النص منشور كما هو في «حصن المسلم» (sunnah.com/hisn، ٧٥–٩٨).
   1.8: كل ذكر له مقطعه الصوتي في res/raw باسم adhkar_<رقم حصن المسلم>.mp3،
   ومفيش ذكر من غير صوت.
   لا تعديل ولا إضافة ولا حذف: نفس السطور ونفس الرسم. رقم كل ذكر هو رقمه في حصن المسلم. */
const ADHKAR_ITEMS = [
  { n: 75, text: "(أعوذ بالله من الشيطان الرجيم)\n﴿اللّهُ لاَ إِلَـهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ\nلاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ\nلَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْضِ\nمَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ\nيَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ\nوَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاء\nوَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالأَرْضَ\nوَلاَ يَؤُودُهُ حِفْظُهُمَا\nوَهُوَ الْعَلِيُّ الْعَظِيمُ﴾" },
  { n: 76, text: "بسم الله الرحمن الرحيم\n{ قُلْ هُوَ اللَّهُ أَحَدٌ *\nاللَّهُ الصَّمَدُ *\nلَمْ يَلِدْ وَلَمْ يُولَدْ *\nلَمْ يَكُن لَّهُ كُفُواً أَحَدٌ }\nبسم الله الرحمن الرحيم\n{ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ *\nمِن شَرِّ مَا خَلَقَ *\nوَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ *\nوَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ *\nوَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ }\nبسم الله الرحمن الرحيم\n{ قُلْ أَعُوذُ بِرَبِّ النَّاسِ *\nمَلِكِ النَّاسِ *\nإِلَهِ النَّاسِ *\nمِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ *\nالَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ *\nمِنَ الْجِنَّةِ وَالنَّاسِ }\n(ثلاث مرات)" },
  { n: 77, text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ،\nلاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ،\nلَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ،\nرَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيرَ مَا بَعْدَهُ،\nوَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ،\nرَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ،\nرَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي القَـبْر." },
  { n: 78, text: "اللّهُـمَّ بِكَ أَصْـبَحْنا وَبِكَ أَمْسَـينا\nوَبِكَ نَحْـيا وَبِكَ نَمـوتُ\nوَإِلَـيْكَ النِّـشور\n\nوإذا أمسي فليقل :\nاللهم بك أمسينا وبك أصبحنا\nوبك نحيا وبك نموت\nوإليك المصير" },
  { n: 79, text: "اللّهـمَّ أَنْتَ رَبِّـي لا إلهَ إلاّ أَنْتَ\nخَلَقْتَنـي وَأَنا عَبْـدُك\nوَأَنا عَلـى عَهْـدِكَ وَوَعْـدِكَ ما اسْتَـطَعْـت\nأَعـوذُ بِكَ مِنْ شَـرِّ ما صَنَـعْت\nأَبـوءُ لَـكَ بِنِعْـمَتِـكَ عَلَـيَّ\nوَأَبـوءُ بِذَنْـبي فَاغْفـِرْ لي\nفَإِنَّـهُ لا يَغْـفِرُ الذُّنـوبَ إِلاّ أَنْتَ" },
  { n: 80, text: "اللّهُـمَّ إِنِّـي أَصْبَـحْتُ أَُشْـهِدُك ،\nوَأُشْـهِدُ حَمَلَـةَ عَـرْشِـك ،\nوَمَلائِكَتِك ، وَجَمـيعَ خَلْـقِك ،\nأَنَّـكَ أَنْـتَ اللهُ لا إلهَ إلاّ أَنْـتَ\nوَحْـدَكَ لا شَريكَ لَـك ،\nوَأَنَّ ُ مُحَمّـداً عَبْـدُكَ وَرَسـولُـك .\n(أربع مرات حينَ يصْبِح أوْ يمسي)" },
  { n: 81, text: "اللّهُـمَّ ما أَصْبَـَحَ بي مِـنْ نِعْـمَةٍ\nأَو بِأَحَـدٍ مِـنْ خَلْـقِك ،\nفَمِـنْكَ وَحْـدَكَ لا شريكَ لَـك ،\nفَلَـكَ الْحَمْـدُ وَلَـكَ الشُّكْـر" },
  { n: 82, text: "اللّهُـمَّ عافِـني في بَدَنـي،\nاللّهُـمَّ عافِـني في سَمْـعي،\nاللّهُـمَّ عافِـني في بَصَـري،\nلا إلهَ إلاّ اللّه أَنْـتَ.\nاللّهُـمَّ إِنّـي أَعـوذُبِكَ مِنَ الْكُـفر، وَالفَـقْر،\nوَأَعـوذُ بِكَ مِنْ عَذابِ القَـبْر،\nلا إلهَ إلاّ أَنْـتَ.\n(ثلاث مرات)" },
  { n: 83, text: "حَسْبِـيَ اللّهُ لا إلهَ إلاّ هُوَ عَلَـيهِ تَوَكَّـلتُ\nوَهُوَ رَبُّ العَرْشِ العَظـيم.\n(سبع مرات)" },
  { n: 84, text: "اللّهُـمَّ إِنِّـي أسْـأَلُـكَ العَـفْوَ وَالعـافِـيةَ\nفي الدُّنْـيا وَالآخِـرَة ،\nاللّهُـمَّ إِنِّـي أسْـأَلُـكَ العَـفْوَ وَالعـافِـيةَ\nفي ديني وَدُنْـيايَ وَأهْـلي وَمالـي ،\nاللّهُـمَّ اسْتُـرْ عـوْراتي\nوَآمِـنْ رَوْعاتـي ،\nاللّهُـمَّ احْفَظْـني مِن بَـينِ يَدَيَّ وَمِن خَلْفـي\nوَعَن يَمـيني وَعَن شِمـالي ،\nوَمِن فَوْقـي ،\nوَأَعـوذُ بِعَظَمَـتِكَ أَن أُغْـتالَ مِن تَحْتـي" },
  { n: 85, text: "اللّهُـمَّ عالِـمَ الغَـيْبِ وَالشّـهادَةِ\nفاطِـرَ السّماواتِ وَالأرْضِ\nرَبَّ كـلِّ شَـيءٍ وَمَليـكَه ،\nأَشْهَـدُ أَنْ لا إِلـهَ إِلاّ أَنْت ،\nأَعـوذُ بِكَ مِن شَـرِّ نَفْسـي\nوَمِن شَـرِّ الشَّيْـطانِ وَشِـرْكِه ،\nوَأَنْ أَقْتَـرِفَ عَلـى نَفْسـي سوءاً\nأَوْ أَجُـرَّهُ إِلـى مُسْـلِم" },
  { n: 86, text: "بِسـمِ اللهِ الذي لا يَضُـرُّ مَعَ اسمِـهِ\nشَيءٌ في الأرْضِ وَلا في السّمـاءِ\nوَهـوَ السّمـيعُ العَلـيم .\n(ثلاث مرات)" },
  { n: 87, text: "رَضيـتُ بِاللهِ رَبَّـاً\nوَبِالإسْلامِ ديـناً\nوَبِمُحَـمَّدٍ نَبِيّـاً .\n\n(ثلاث مرات)" },
  { n: 88, text: "يا حَـيُّ يا قَيّـومُ بِـرَحْمَـتِكِ أَسْتَـغـيث ،\nأَصْلِـحْ لي شَـأْنـي كُلَّـه ،\nوَلا تَكِلـني إِلى نَفْـسي طَـرْفَةَ عَـين" },
  { n: 89, text: "أَصْبَـحْـنا وَأَصْبَـحْ المُـلكُ للهِ رَبِّ العـالَمـين ، اللّهُـمَّ إِنِّـي أسْـأَلُـكَ خَـيْرَ هـذا الـيَوْم ،\nفَـتْحَهُ ، وَنَصْـرَهُ ، وَنـورَهُ وَبَـرَكَتَـهُ ، وَهُـداهُ ،\nوَأَعـوذُ بِـكَ مِـنْ شَـرِّ ما فـيهِ وَشَـرِّ ما بَعْـدَه\n\nوإذا أمسى قال:\nأَمْسَيْـنا وَأَمْسـى المُـلكُ للهِ رَبِّ العـالَمـين ،\nاللّهُـمَّ إِنِّـي أسْـأَلُـكَ خَـيْرَ هـذهِ اللَّـيْلَة ،\nفَتْحَهـا ، وَنَصْـرَهـا ، وَنـورَهـا وَبَـرَكَتَـهـا ، وَهُـداهـا ،\nوَأَعـوذُ بِـكَ مِـنْ شَـرِّ ما فـيهـاِ وَشَـرِّ ما بَعْـدَهـا" },
  { n: 90, text: "أَصْـبَحْنا[أَمْسَـينا] علـى فِطْـرَةِ الإسْلام،\nوَعَلـى كَلِـمَةِ الإخْـلاص،\nوَعلـى دينِ نَبِـيِّنا مُحَـمَّدٍ\nوَعَلـى مِلَّـةِ أبينـا إِبْـراهيـمَ\nحَنيـفاً مُسْلِـماً\nوَمـا كـانَ مِنَ المُشـرِكيـن" },
  { n: 91, text: "سُبْحـانَ اللهِ وَبِحَمْـدِهِ . (مائة مرة)" },
  { n: 92, text: "لا إلهَ إلاّ اللّهُ وحْـدَهُ لا شَـريكَ لهُ،\nلهُ المُـلْكُ ولهُ الحَمْـد،\nوهُوَ على كُلّ شَيءٍ قَدير .\n(عشر مرات أَوْ مرَّةً واحدةً عندَ الكَسَلِ)" },
  { n: 93, text: "لا إلهَ إلاّ اللّهُ وحْـدَهُ لا شَـريكَ لهُ،\nلهُ المُـلْكُ ولهُ الحَمْـد،\nوهُوَ على كُلّ شَيءٍ قَدير .\n(مائة مرة إذا أصبح)" },
  { n: 94, text: "سُبْحـانَ اللهِ وَبِحَمْـدِهِ\nعَدَدَ خَلْـقِه ،\nوَرِضـا نَفْسِـه ،\nوَزِنَـةَ عَـرْشِـه ،\nوَمِـدادَ كَلِمـاتِـه .\n(ثلاث مرات إذا أصبح)" },
  { n: 95, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً،\nوَرِزْقاً طَيِّباً،\nوَعَمَلاً مُتَقَبَّلاً\n(إذا أصبحَ)" },
  { n: 96, text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ\n(مِائَةَ مَرَّةٍ فِي الْيَوْمِ)" },
  { n: 97, text: "أَعـوذُ بِكَلِمـاتِ اللّهِ التّـامّـاتِ مِنْ شَـرِّ ما خَلَـق\n(ثلاث مرات إِذا أمسى)" },
  { n: 98, text: "اللَّهُمَّ صَلِّ وَ سَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ\n(عشر مرات)" },
];

/* ---- 1.81: صوت الأذكار بقى تلاوة Muhammad Jumah من OpenDua ------------
   النص الجديد منشور بالحرف من كتالوج OpenDua v0.0.5 (hisn-al-muslim)،
   والصوت من OpenDua (رخصة CC BY 4.0). مفيش أي تعديل على النص. */
const ADHKAR_AUDIO = {
  55: ["adhkar_55"],
  56: ["adhkar_56"],
  57: ["adhkar_57"],
  58: ["adhkar_58"],
  59: ["adhkar_59"],
  60: ["adhkar_60"],
  61: ["adhkar_61"],
  62: ["adhkar_62"],
  63: ["adhkar_63"],
  64: ["adhkar_64"],
  65: ["adhkar_65"],
  66: ["adhkar_66"],
  67: ["adhkar_67"],
  68: ["adhkar_68"],
  69: ["adhkar_69"],
  70: ["adhkar_70"],
  71: ["adhkar_71"],
  72: ["adhkar_72"],
  73: ["adhkar_73"],
  75: ["adhkar_75"],
  76: ["adhkar_76"],
  77: ["adhkar_77_1", "adhkar_77_2"],
  78: ["adhkar_78_1", "adhkar_78_2"],
  79: ["adhkar_79"],
  80: ["adhkar_80_1", "adhkar_80_2"],
  81: ["adhkar_81_1", "adhkar_81_2"],
  82: ["adhkar_82"],
  83: ["adhkar_83"],
  84: ["adhkar_84"],
  85: ["adhkar_85"],
  86: ["adhkar_86"],
  87: ["adhkar_87"],
  88: ["adhkar_88"],
  89: ["adhkar_89_1", "adhkar_89_2"],
  90: ["adhkar_90_1", "adhkar_90_2"],
  91: ["adhkar_91"],
  92: ["adhkar_92"],
  93: ["adhkar_93"],
  94: ["adhkar_94"],
  95: ["adhkar_95"],
  96: ["adhkar_96"],
  97: ["adhkar_97"],
  98: ["adhkar_98"],
  99: ["adhkar_99"],
  100: ["adhkar_100"],
  101: ["adhkar_101"],
  102: ["adhkar_102"],
  103: ["adhkar_103"],
  104: ["adhkar_104"],
  105: ["adhkar_105"],
  106: ["adhkar_106"],
  107: ["adhkar_107"],
  108: ["adhkar_108"],
  109: ["adhkar_109"],
  110: [],
  111: ["adhkar_111"],
};

const ADHKAR_SETS = [
  { id: "morning", title: "أذكار الصباح والمساء", items: ADHKAR_ITEMS },
  { id: "tashahhud", title: "بعد التشهد", items: [
    { n: 55, text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ عَذَابِ جَهَنَّمَ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ" },
    { n: 56, text: "اللَّهُمَّ إِنِّي أَعوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَأَعوذُ بِكَ مِنْ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ، وَأَعوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ. اللَّهُمَّ إِنِّي أَعوذُ بِكَ مِنَ الْمَأْثَمِ وَالْمَغْرَمِ" },
    { n: 57, text: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْماً كَثِيراً، وَلاَ يَغْفِرُ الذُّنوبَ إِلاَّ أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الغَفورُ الرَّحيمُ" },
    { n: 58, text: "اللَّهُمَّ اغْفِرْ لِي مَا قَدَّمْتُ، وَمَا أَخَّرْتُ، وَمَا أَسْرَرْتُ، وَمَا أَعْلَنْتُ، وَمَا أَسْرَفْتُ، وَمَا أَنْتَ أَعْلَمُ بِهِ مِنِّي. أَنْتَ الْمُقَدِّمُ، وَأَنْتَ الْمُؤَخِّرُ لاَ إِلَهَ إِلاَّ أَنْتَ" },
    { n: 59, text: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبادَتِكَ" },
    { n: 60, text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْبُخْلِ، وَأَعوذُ بِكَ مِنَ الْجُبْنِ، وَأَعُوذُ بِكَ مِنْ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ، وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الدُّنْيَا وَعَذَابِ الْقَبْرِ" },
    { n: 61, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ" },
    { n: 62, text: "اللَّهُمَّ بِعِلْمِكَ الغَيْبَ وَقُدْرَتِكَ عَلَى الْخَلقِ أَحْيِنِي مَا عَلِمْتَ الْحَيَاةَ خَيْراً لِي، وَتَوَفَّنِي إِذَا عَلِمْتَ الْوَفَاةَ خَيْراً لِي، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَشْيَتَكَ فِي الْغَيْبِ وَالشَّهَادَةِ، وَأَسْأَلُكَ كَلِمَةَ الْحَقِّ فِي الرِّضَا وَالْغَضَبِ، وَأَسْأَلُكَ الْقَصْدَ فِي الْغِنَى وَالْفَقْرِ، وَأَسْأَلُكَ نَعِيماً لاَ يَنْفَدُ، وَأَسْأَلُكَ قُرَّةَ عَيْنٍ لاَ تَنْقَطِعُ، وَأَسْأَلُكَ الرِّضَا بَعْدَ الْقَضَاءِ، وَأَسْأَلُكَ بَرْدَ الْعَيْشِ بَعْدَ الْمَوْتِ، وَأَسْأَلُكَ لَذَّةَ النَّظَرِ إِلَى وَجْهِكَ، وَالشَّوْقَ إِلَى لِقائِكَ فِي غَيرِ ضَرَّاءَ مُضِرَّةٍ، وَلاَ فِتْنَةٍ مُضِلَّةٍ، اللَّهُمَّ زَيِّنَا بِزِينَةِ الإِيمَانِ، وَاجْعَلْنَا هُدَاةً مُهْتَدِينَ" },
    { n: 63, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ يَا أَللَّهُ بِأَنَّكَ الْوَاحِدُ الْأَحَدُ الصَّمَدُ الَّذِي لَمْ يَلِدْ وَلَمْ يولَدْ، وَلَمْ يَكنْ لَهُ كُفُواً أَحَدٌ، أَنْ تَغْفِرَ لِي ذُنُوبِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِّيمُ" },
    { n: 64, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنَّ لَكَ الْحَمْدَ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، الْمَنَّانُ، يَا بَدِيعَ السَّمَوَاتِ وَالْأَرْضِ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ، يَا حَيُّ يَا قَيُّومُ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ" },
    { n: 65, text: "((اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنَّي أَشْهَدُ أَنَّكَ أَنْتَ اللَّهُ لاَ إِلَهَ إِلاَّ أَنْتَ الْأَحَدُ الصَّمَدُ الَّذِي لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُواً أَحَدٌ))" },
  ] },
  { id: "afterprayer", title: "بعد الصلاة", items: [
    { n: 66, text: "أَسْتَغْفِرُ اللَّهَ\nاللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ" },
    { n: 67, text: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ\nاللَّهُمَّ لاَ مَانِعَ لِمَا أَعْطَيْتَ، وَلاَ مُعْطِيَ لِمَا مَنَعْتَ، وَلاَ يَنْفَعُ ذَا الْجَدِّ مِنْكَ الجَدُّ" },
    { n: 68, text: "لَا إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ، وَلاَ نَعْبُدُ إِلاَّ إِيَّاهُ, لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلاَّ اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الكَافِرُونَ" },
    { n: 69, text: "سُبْحَانَ اللَّهِ\nوَالْحَمْدُ لِلَّهِ\nوَاللَّهُ أَكْبَرُ\nلاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ" },
    { n: 70, text: "بسم الله الرحمن الرحيم ﴿قُلْ هُوَ اللَّهُ أَحَدٌ* اللَّهُ الصَّمَدُ* لَمْ يَلِدْ وَلَمْ يُولَدْ* وَلَمْ يَكُن لَّهُ كُفُواً أَحَدٌ﴾، بسم الله الرحمن الرحيم ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ* مِن شَرِّ مَا خَلَقَ* وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ* وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ* وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾،بسم الله الرحمن الرحيم ﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ* مَلِكِ النَّاسِ* إِلَهِ النَّاسِ* مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ* الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ* مِنَ الْجِنَّةِ وَ النَّاسِ﴾" },
    { n: 71, text: "﴿اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ لَّهُ مَا فِي السَّمَوَاتِ وَمَا فِي الأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَوَاتِ وَالأَرْضَ وَلاَ يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾" },
    { n: 72, text: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ" },
    { n: 73, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نافِعاً، وَرِزْقاً طَيِّباً، وَعَمَلاً مُتَقَبَّلاً" },
  ] },
  { id: "sleep", title: "قبل النوم", items: [
    { n: 99, text: "بسم الله الرحمن الرحيم ﴿قُلْ هُوَ اللَّهُ أَحَدٌ * اللَّهُ الصَّمَدُ* لَمْ يَلِدْ وَلَمْ يُولَدْ* وَلَمْ يَكُن لَّهُ كُفُواً أَحَدٌ﴾. بسم الله الرحمن الرحيم ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ* مِن شَرِّ مَا خَلَقَ* وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ* وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ* وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾. بسم الله الرحمن الرحيم ﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ* مَلِكِ النَّاسِ* إِلَهِ النَّاسِ* مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ* الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ* مِنَ الْجِنَّةِ وَ النَّاسِ﴾" },
    { n: 100, text: "﴿اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ لَّهُ مَا فِي السَّمَوَاتِ وَمَا فِي الأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاء وَسِعَ كُرْسِيُّهُ السَّمَوَاتِ وَالأَرْضَ وَلاَ يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾" },
    { n: 101, text: "﴿آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ كُلٌّ آمَنَ بِاللَّهِ وَمَلآئِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لاَ نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ وَقَالُواْ سَمِعْنَا وَأَطَعْنَا غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ* لاَ يُكَلِّفُ اللَّهُ نَفْساً إِلاَّ وُسْعَهَا لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ رَبَّنَا لاَ تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا رَبَّنَا وَلاَ تَحْمِلْ عَلَيْنَا إِصْراً كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا رَبَّنَا وَلاَ تُحَمِّلْنَا مَا لاَ طَاقَةَ لَنَا بِهِ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَآ أَنتَ مَوْلاَنَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ﴾" },
    { n: 102, text: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِن أَمْسَكْتَ نَفْسِي فارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا، بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ" },
    { n: 103, text: "اللَّهُمَّ إِنَّكَ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا، لَكَ مَمَاتُهَا وَمَحْياهَا، إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا، وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا. اللَّهُمَّ إِنِّي أَسْأَلُكَ العَافِيَةَ" },
    { n: 104, text: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ" },
    { n: 105, text: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا" },
    { n: 106, text: "سُبْحَانَ اللَّهِ\nالْحَمْدُ لِلَّهِ\nاللَّهُ أَكْبَرُ" },
    { n: 107, text: "اللَّهُمَّ رَبَّ السَّمَوَاتِ السَّبْعِ وَرَبَّ الأَرْضِ، وَرَبَّ الْعَرْشِ الْعَظِيمِ، رَبَّنَا وَرَبَّ كُلِّ شَيْءٍ، فَالِقَ الْحَبِّ وَالنَّوَى، وَمُنْزِلَ التَّوْرَاةِ وَالْإِنْجِيلِ، وَالْفُرْقَانِ، أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ شَيْءٍ أَنْتَ آخِذٌ بِنَاصِيَتِهِ. اللَّهُمَّ أَنْتَ الأَوَّلُ فَلَيْسَ قَبْلَكَ شَيْءٌ، وَأَنْتَ الآخِرُ فَلَيسَ بَعْدَكَ شَيْءٌ، وَأَنْتَ الظَّاهِرُ فَلَيْسَ فَوْقَكَ شَيْءٌ، وَأَنْتَ الْبَاطِنُ فَلَيْسَ دُونَكَ شَيْءٌ، اقْضِ عَنَّا الدَّيْنَ وَأَغْنِنَا مِنَ الْفَقْرِ" },
    { n: 108, text: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا، وَآوَانَا، فَكَمْ مِمَّنْ لاَ كَافِيَ لَهُ وَلاَ مُؤْوِيَ" },
    { n: 109, text: "اللَّهُمَّ عَالِمَ الغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءاً، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ" },
    { n: 110, text: "يَقْرَأُ ﴿الم﴾ تَنْزِيلَ السَّجْدَةِ، وَتَبَارَكَ الَّذي بِيَدِهِ الْمُلْكُ" },
    { n: 111, text: "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لاَ مَلْجَأَ وَلاَ مَنْجَا مِنْكَ إِلاَّ إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ" },
  ] },
];

/* ---- الواجهة: كارت في «المزيد» وورقة فيها الأذكار كلها ----
   1.8: كل ذكر ليه زرار تشغيل وصوته، والترتيب هو ترتيب أرقام حصن المسلم. */
(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const digits = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  let playing = -1;      // فهرس الذكر اللي بيتسمع دلوقتي، أو -1
  const buttons = [];    // أزرار التشغيل بترتيب الأذكار

  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>';
  /* 1.92 — أيقونة المشاركة (سهم طالع من مربع) */
  const ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M12 4l-4 4M12 4l4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5v13M14.5 5.5v13"/></svg>';

  function markPlaying(index) {
    playing = index;
    buttons.forEach((btn, i) => {
      const on = i === index;
      btn.classList.toggle("is-playing", on);
      btn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
      btn.setAttribute("aria-label", on ? "وقف الذكر" : "اسمع الذكر");
      const card = btn.closest(".dhikr");
      if (card) card.classList.toggle("is-playing", on);
    });
  }

  /* 1.11 — اللوحات بقت صور: كل ذكر بيتصوّر مرة واحدة لكل ثيم (assets/adhkar-img)
     وقت البناء من نفس HTML/CSS، والتطبيق بيعرض الصورة ويحط فوقها زرار تشغيل
     حقيقي. النص نفسه لسه في alt للقارئ الشاشي، والملفات مولّدة بالسكربت
     render-adhkar.mjs من نفس نص حصن المسلم بالحرف. */
  let builtTheme = null;
  let currentSetId = "morning";   // 1.81 — المجموعة المعروضة دلوقتي

  function currentTheme() {
    const cl = document.body.classList;
    if (cl.contains("zaman")) return "zaman";
    if (cl.contains("light")) return "light";
    if (cl.contains("green")) return "green";
    if (cl.contains("navy")) return "navy";
    return "default";
  }

  function shotFor(n, theme) {
    return "adhkar-img/" + n + "-" + theme + ".webp";
  }

  function activeSet() {
    if (typeof ADHKAR_SETS === "undefined") return null;
    for (let k = 0; k < ADHKAR_SETS.length; k++) {
      if (ADHKAR_SETS[k].id === currentSetId) return ADHKAR_SETS[k];
    }
    return ADHKAR_SETS[0];
  }

  function setItems() {
    const set = activeSet();
    return (set && set.items) ? set.items : ADHKAR_ITEMS;
  }

  function audioFiles(item) {
    if (item.files && item.files.length) return item.files;
    if (typeof ADHKAR_AUDIO !== "undefined") {
      const a = ADHKAR_AUDIO[item.n];
      if (a && a.length) return a;      // [] يعني الذكر ملوش تسجيل في OpenDua
    }
    return null;
  }

  function buildSetChips() {
    const box = document.getElementById("adhkarSets");
    if (!box || typeof ADHKAR_SETS === "undefined") return;
    box.textContent = "";
    ADHKAR_SETS.forEach((set) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn";
      b.textContent = set.title.replace(/^أذكار /, "");
      b.dataset.set = set.id;
      b.setAttribute("aria-pressed", set.id === currentSetId ? "true" : "false");
      b.addEventListener("click", () => {
        if (currentSetId === set.id) return;
        currentSetId = set.id;
        if (bridge && typeof bridge.stopAdhkarClip === "function") {
          try { bridge.stopAdhkarClip(); } catch (err) { /* تجاهل */ }
        }
        markPlaying(-1);
        Array.prototype.forEach.call(box.children, (c) => {
          c.setAttribute("aria-pressed", c.dataset.set === currentSetId ? "true" : "false");
        });
        buildList();
        const t = document.getElementById("adhkarTitle");
        const now = activeSet();
        if (t && now) t.textContent = now.title;
        const sheet = document.getElementById("adhkarModal");
        if (sheet) sheet.scrollTop = 0;
        const run = () => requestAnimationFrame(() => justifyAll());
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
      });
      box.appendChild(b);
    });
  }

  function buildList() {
    const list = document.getElementById("adhkarList");
    if (!list) return;
    if (typeof ADHKAR_ITEMS === "undefined") return;
    const theme = currentTheme();
    if (list.dataset.built === "1" && builtTheme === theme && list.dataset.set === currentSetId) return;

    list.textContent = "";
    buttons.length = 0;
    playing = -1;
    const meta = (typeof ADHKAR_SHOTS !== "undefined" && ADHKAR_SHOTS) ? ADHKAR_SHOTS : { base: 260, foot: 31, heights: {} };

    list.dataset.set = currentSetId;
    setItems().forEach((item, i) => {
      const card = document.createElement("article");
      card.className = "dhikr";
      card.dataset.n = String(item.n);

      const shot = document.createElement("div");
      shot.className = "dhikr-shot";
      const h = (meta.heights && meta.heights[item.n]) ? meta.heights[item.n] : 0;
      if (h) shot.style.aspectRatio = meta.base + " / " + h;

      const img = document.createElement("img");
      img.className = "dhikr-img";
      img.src = shotFor(item.n, theme);
      img.alt = item.text;              // نفس النص بالحرف للقارئ الشاشي
      img.loading = "lazy";
      img.decoding = "async";
      if (h) { img.width = meta.base; img.height = h; }

      const play = document.createElement("button");
      play.type = "button";
      play.className = "dhikr-play";
      play.setAttribute("aria-label", "اسمع الذكر");
      play.innerHTML = ICON_PLAY;
      const place = (hh) => {
        if (!hh) return;
        play.style.setProperty("--btnb", ((meta.foot || 31) / hh * 100).toFixed(2) + "%");
      };
      place(h);
      img.addEventListener("load", () => place(img.clientHeight || Math.round(img.naturalHeight * (img.clientWidth || 1) / (img.naturalWidth || 1))));
      /* 1.81 — التشغيل بقى بقائمة ملفات (ذكر واحد ممكن يكون على مقطعين)،
         والذكر اللي ملوش تسجيل في OpenDua بيتشال منه الزرار بدل ما يفضل ميت. */
      const files = audioFiles(item);
      if (!files) play.hidden = true;
      play.addEventListener("click", () => {
        if (!files) return;
        if (!bridge || typeof bridge.playAdhkarFiles !== "function") return;
        try {
          if (playing === i) { bridge.stopAdhkarClip(); markPlaying(-1); return; }
          bridge.playAdhkarFiles(files.join(","));
          markPlaying(i);
        } catch (err) { /* الصوت مش متاح */ }
      });
      buttons[i] = play;

      const countText = dhikrCount(item.text);
      let chip = null;
      if (countText) {
        chip = document.createElement("span");
        chip.className = "dhikr-count";
        chip.textContent = isoParens(countText);
      }

      shot.append(img, play);
      card.appendChild(shot);

      /* 1.92 — مشاركة الذكر كصورة بنفس تصميم كارت الآية */
      const actions = document.createElement("div");
      actions.className = "dhikr-actions";
      const share = document.createElement("button");
      share.type = "button";
      share.className = "dhikr-share";
      share.setAttribute("aria-label", "مشاركة الذكر كصورة");
      share.innerHTML = ICON_SHARE + "<span>مشاركة كصورة</span>";
      share.addEventListener("click", () => {
        if (typeof window.IqraShareDhikr !== "function") return;
        const set = (typeof ADHKAR_SETS !== "undefined" ? ADHKAR_SETS : [])
          .filter((x) => x.id === currentSetId)[0];
        window.IqraShareDhikr(item.text, set ? set.title : "ذكر");
      });
      actions.appendChild(share);
      card.appendChild(actions);
      /* 1.42 — سطر التكرار بقى سطر لوحده تحت اللوحة، مش فوق الزرار:
         قبل كده كان مطلق (absolute) في نفس الشريط اللي فيه زرار التشغيل،
         فالشروح الطويلة كانت بتدخل تحت الزرار. */
      if (chip) card.appendChild(chip);
      list.appendChild(card);
    });

    list.dataset.built = "1";
    builtTheme = theme;

    /* 2.81 — تجهيز كارت أول ذكر في المجموعة وقت السكون (٥ ثواني من غير
       لمس)، عشان أول مشاركة تبقى فورية زي كارت الآية والحديث. */
    try {
      if (window.IqraShareDhikrPrewarm) {
        const prewarmSet = (typeof ADHKAR_SETS !== "undefined" ? ADHKAR_SETS : [])
          .filter((x) => x.id === currentSetId)[0];
        const prewarmItem = prewarmSet && prewarmSet.items && prewarmSet.items[0];
        if (prewarmItem && window.__dhikrPrewarmKey !== currentSetId) {
          window.__dhikrPrewarmKey = currentSetId;
          setTimeout(() => {
            try {
              if (document.hidden) return;
              if (window.__iqraShareIdle && window.__iqraShareIdle() < 4000) return;
              window.IqraShareDhikrPrewarm(prewarmItem.text, prewarmSet.title || "ذكر");
            } catch (err) { }
          }, 5000);
        }
      }
    } catch (err) { }

    const count = document.getElementById("adhkarCount");
    if (count) {
      const items = setItems();
      const voiced = items.filter((it) => !!audioFiles(it)).length;
      count.textContent = digits(items.length) + " ذكر · "
        + (voiced === items.length ? "بصوت لكل ذكر" : digits(voiced) + " بصوت");
    }
  }

  // ============================================================
  // 1.10 — تسوية السطور زي صفحة المصحف
  // بنقيس بعرض البطاقة الحقيقي، بنقسم النص سطور، وبنمدّ المسافات بين
  // الكلمات عشان كل سطر ياخد العرض بالظبط. الكلمات نفسها ما بتتغيرش ولا
  // بتتقسم: اللي بيتغير هو المسافة بينها وبين اللي جنبها وبس.
  // ============================================================
  const MAX_STRETCH_EM = 0.42;   // أقصى مدّ للمسافة بين كلمتين
  const MAX_SHRINK_EM = 0.09;    // أقل تقريب مسموح (عشان مفيش سطر بكلمة واحدة)
  const stats = { lines: 0, stretched: 0, capped: 0, short: 0, overflow: 0, maxGap: 0 };

  function splitWords(text) {
    return String(text || "").split(/\s+/).filter((w) => w.length > 0);
  }

  /** عرض النص نفسه جوه السطر، مش عرض البلوك (البلوك دايمًا بعرض اللوحة). */
  function textWidth(el) {
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    } catch (e) {
      return el.scrollWidth;
    }
  }

  // الأقواس ﴿ ﴾ و{ } بتتلف في span عشان تطلع بنفس الحجم واللون في كل الذكر
  const QBR_RE = /([\uFD3E\uFD3F{}])/g;
  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  // 1.13 — الأقواس في نص عربي بتتقلب في العرض («)(» بدل «()»). بنحط القوسين
  // جوه عزل اتجاهي (U+2066 … U+2069) فيطلعوا زي ما اتكتبوا بالحرف، من غير ما
  // نغيّر النص نفسه ولا نبدّل مكان الأقواس.
  const PAREN_RE = /\(([\s\S]*?)\)/g;
  function isoParens(x) {
    return String(x == null ? "" : x).replace(PAREN_RE, "\u2066($1)\u2069");
  }

  function lineHTML(words) {
    return isoParens(words.map(function (w) {
      // 1.16 — رقم الآية جوه لوحات الأذكار: توكن [[٢٥٥]] بيتحول لعلامة
      // بنفس شكل رقم الآية في المصحف. التوكن بيتحط وقت توليد الصور بس،
      // فنص الذكر نفسه ما بيتغيرش.
      return escHtml(w)
        .replace(/\[\[([\u0660-\u0669]+)\]\]/g, '<span class="ayah-num">$1</span>')
        .replace(QBR_RE, '<span class="qbr">$1</span>');
    }).join(" "));
  }

  function makeLine(words) {
    const el = document.createElement("span");
    el.className = "ln";
    el.innerHTML = lineHTML(words);
    return el;
  }

  /** عرض كل كلمة لوحدها + عرض المسافة، عشان نختار أماكن القطع قبل بناء السطور. */
  function measureWords(body, words) {
    const probe = document.createElement("span");
    probe.className = "ln";
    probe.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;";
    body.appendChild(probe);
    const widths = [];
    for (let i = 0; i < words.length; i++) {
      probe.innerHTML = lineHTML([words[i]]);
      widths.push(textWidth(probe));
    }
    let space = 0;
    if (words.length > 1) {
      probe.innerHTML = lineHTML([words[0], words[1]]);
      space = Math.max(0, textWidth(probe) - widths[0] - widths[1]);
    }
    probe.remove();
    return { widths: widths, space: space };
  }

  /** تخطيط السطور: بنختار القطوع اللي تحتاج أقل مدّ بدل ما نملأ كل سطر لآخره،
      فالمسافات تطلع متساوية على قد ما نقدر ومفيش سطر بينفجر. */
  function planLines(widths, space, target, cap, shrink, glue) {
    const n = widths.length;
    if (!n) return null;
    const P = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) P[i + 1] = P[i] + widths[i];
    const lineW = (i, j) => P[j + 1] - P[i] + (j - i) * space;   // من i لـ j شامل

    const best = new Float64Array(n + 1).fill(Infinity);
    const from = new Int32Array(n + 1).fill(-1);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (!isFinite(best[i])) continue;
      for (let j = i; j < n; j++) {
        const w = lineW(i, j);
        const gaps0 = j - i;
        if (w > target + gaps0 * shrink && gaps0 > 0) break;
        if (w > target + 0.5 && gaps0 === 0) break;
        if (glue && glue[j] && j < n - 1) continue;   // ممنوع القطع بعد قوس فاتح أو قبل قوس قافل
        const gaps = j - i;
        let cost;
        if (j === n - 1) {
          // آخر سطر مبيتمدّش: بنكره إنه يخلص بكلمة أو كلمتين
          cost = best[i] + (j - i + 1 < 3 ? 800 : 0) + Math.max(0, target - w) * 0.02;
        } else if (gaps < 1) {
          cost = best[i] + 900;                      // سطر بكلمة واحدة: آخر حل
        } else {
          const stretch = (target - w) / gaps;
          const over = -stretch;
          cost = best[i] + (stretch > cap || over > shrink
            ? 800 + (stretch > cap ? (stretch - cap) * (stretch - cap) : (over - shrink) * (over - shrink))
            : stretch * stretch * (over > 0 ? 3 : 1));
        }
        if (cost < best[j + 1]) { best[j + 1] = cost; from[j + 1] = i; }
      }
    }
    if (!isFinite(best[n]) || from[n] < 0) return null;
    const out = [];
    let j = n;
    while (j > 0) {
      const i = from[j];
      if (i < 0) return null;
      out.push({ i: i, j: j - 1 });
      j = i;
    }
    out.reverse();
    return out;
  }

  /** خطة احتياطية بالقياس الحقيقي للسطر نفسه لو القياس المسبق فشل. */
  function greedyLines(body, words, width) {
    const lines = [];
    let current = [];
    let el = makeLine(current);
    body.appendChild(el);
    for (let i = 0; i < words.length; i++) {
      current.push(words[i]);
      el.innerHTML = lineHTML(current);
      if (textWidth(el) > width + 0.5 && current.length > 1) {
        current.pop();
        el.innerHTML = lineHTML(current);
        lines.push({ el: el, count: current.length });
        current = [words[i]];
        el = makeLine(current);
        body.appendChild(el);
      }
    }
    if (current.length) lines.push({ el: el, count: current.length });
    return lines;
  }

  // تقسيم النص لبلوكات: العناوين (البسملة، سطر بين قوسين، سطر بينتهي بنقطتين)
  // بتاخد سطر لوحدها، والباقي بيتحول لفقرة بتتسوّى عادي.
  const BISM_RE = /^بسم\s+الله\s+الرحمن\s+الرحيم$/;

  // 1.12 — سطر العدد «(ثلاث مرات)» مش سطر نص: بيطلع شيب صغير في الركن تحت الشمال.
  // بنشيل التشكيل قبل المطابقة عشان «مَرَّةٍ» و«مرات» يتقروا زي «مرة».
  function stripTashkeel(x) {
    return String(x || "").replace(/[\u0610-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, "");
  }
  const COUNT_RE = /^\(.*(?:مرة|مرات).*\)$/;
  function dhikrCount(raw) {
    const segs = String(raw || "").split(/\n+/).map(function (x) { return x.trim(); });
    for (let i = 0; i < segs.length; i++) {
      if (COUNT_RE.test(stripTashkeel(segs[i]))) return segs[i];
    }
    return "";
  }
  function splitBlocks(raw) {
    const segs = String(raw || "").split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    const blocks = [];
    let para = [];
    const flush = function () {
      if (para.length) { blocks.push({ type: "body", words: para.slice() }); para = []; }
    };
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const isBism = BISM_RE.test(seg);
      const isCount = COUNT_RE.test(stripTashkeel(seg));
      const isNote = /^\(.*\)$/.test(seg) || /:$/.test(seg);
      if (isBism || isCount || isNote) {
        flush();
        blocks.push({ type: isBism ? "bism" : (isCount ? "count" : "head"), text: seg });
      } else {
        splitWords(seg).forEach(function (w) { para.push(w); });
      }
    }
    flush();
    return blocks;
  }

  function justifyBody(body) {
    const raw = body.dataset.text || "";
    const width = Math.floor(body.clientWidth);
    if (!width || !raw) return;
    const blocks = splitBlocks(raw);
    if (!blocks.length) return;

    body.textContent = "";
    const size = parseFloat(getComputedStyle(body).fontSize) || 18;
    const cap = size * MAX_STRETCH_EM;
    const shrink = size * MAX_SHRINK_EM;

    const allLines = [];
    let maxGap = 0;

    blocks.forEach(function (block) {
      if (block.type === "count") return;   // العدد بقى شيب HTML بره اللوحة
      if (block.type !== "body") {
        const el = document.createElement("span");
        el.className = "ln " + (block.type === "bism" ? "bism" : "head");
        el.innerHTML = lineHTML([block.text]);
        body.appendChild(el);
        return;
      }
      const words = block.words;
      if (!words.length) return;
      const glue = words.map(function (w, i) { return w === "{" || words[i + 1] === "}"; });
      let lines = null;
      try {
        const m = measureWords(body, words);
        const total = m.widths.reduce(function (a, b) { return a + b; }, 0);
        const plan = total > 0 ? planLines(m.widths, m.space, width, cap, shrink, glue) : null;
        if (plan) {
          lines = plan.map(function (b) {
            const el = makeLine(words.slice(b.i, b.j + 1));
            body.appendChild(el);
            return { el: el, count: b.j - b.i + 1 };
          });
        }
      } catch (e) { lines = null; }
      if (!lines) lines = greedyLines(body, words, width);
      if (lines.length) lines[lines.length - 1].el.classList.add("end");
      lines.forEach(function (l) { allLines.push(l); });
    });

    // المدّ: كل السطور ما عدا آخر سطر في كل فقرة (آخر سطر بيتوسّط)
    allLines.forEach(function (line) {
      stats.lines++;
      line.el.style.wordSpacing = "0px";
      if (line.el.classList.contains("end")) return;
      const gaps = line.count - 1;
      if (gaps < 1) { stats.short++; return; }
      const extra = width - textWidth(line.el);
      if (extra === 0) return;
      let spacing = extra / gaps;
      if (spacing > cap) { spacing = cap; stats.capped++; }
      if (spacing < -shrink) { spacing = -shrink; stats.capped++; }
      line.el.style.wordSpacing = spacing.toFixed(2) + "px";
      if (Math.abs(spacing) > maxGap) maxGap = Math.abs(spacing);
      stats.stretched++;
    });
    if (maxGap > stats.maxGap) stats.maxGap = Math.round(maxGap * 10) / 10;

    allLines.forEach(function (line) {
      if (textWidth(line.el) > width + 1) stats.overflow++;
    });
  }

  function justifyAll() {
    stats.lines = 0; stats.stretched = 0; stats.capped = 0;
    stats.short = 0; stats.overflow = 0; stats.maxGap = 0;
    document.querySelectorAll(".dhikr-body").forEach(justifyBody);
  }

  let reflowTimer = null;
  function scheduleReflow() {
    if (reflowTimer) clearTimeout(reflowTimer);
    reflowTimer = setTimeout(() => {
      const m = document.getElementById("adhkarModal");
      if (m && m.classList.contains("is-open")) justifyAll();
    }, 120);
  }
  window.addEventListener("resize", scheduleReflow);

  function openSheet() {
    buildList();
    const m = document.getElementById("adhkarModal");
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    const c = document.getElementById("adhkarCloseBtn");
    if (c) c.focus({ preventScroll: true });
    const run = () => requestAnimationFrame(() => justifyAll());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
  }

  function closeSheet() {
    const m = document.getElementById("adhkarModal");
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    if (bridge && typeof bridge.stopAdhkarClip === "function") {
      try { bridge.stopAdhkarClip(); } catch (err) { /* تجاهل */ }
    }
    markPlaying(-1);
  }

  function wire() {
    const card = document.getElementById("adhkarCard");
    const openBtn = document.getElementById("adhkarOpenBtn");
    const closeBtn = document.getElementById("adhkarCloseBtn");
    const modal = document.getElementById("adhkarModal");
    if (card) card.hidden = false;
    if (openBtn) openBtn.addEventListener("click", openSheet);
    if (closeBtn) closeBtn.addEventListener("click", closeSheet);
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeSheet(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("is-open")) closeSheet();
    });
    // التطبيق بيقول إن المقطع خلص، فالزرار يرجع لحالته
    const prevApp = window.islamicApp || {};
    window.islamicApp = Object.assign({}, prevApp, {
      onAdhkarAudio: function (index) { markPlaying(Number(index) < 0 ? -1 : Number(index)); }
    });
    /* 1.89 — مفتاح «تنبيه قبل الصلاة بربع ساعة» في كارت التذكيرات */
    const prayerToggle = document.getElementById("prayerToggle");
    if (prayerToggle && bridge && typeof bridge.getPrayerNotify === "function") {
      try {
        const st = JSON.parse(bridge.getPrayerNotify());
        prayerToggle.checked = !!(st && st.on);
      } catch (err) { /* نسيبه زي ما هو */ }
      prayerToggle.addEventListener("change", () => {
        try { bridge.setPrayerNotify(!!prayerToggle.checked); } catch (err) { /* تجاهل */ }
      });
    }

    buildSetChips();
    buildList();
    window.__adhkarLayout = { stats: stats, justifyAll: justifyAll };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(wire, 0));
  else setTimeout(wire, 0);
})();
