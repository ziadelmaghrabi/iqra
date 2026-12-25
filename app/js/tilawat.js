/* ============================================================
   2.27 — تاب التلاوات بنفس نظام الابتهالات:
   كروت للشيوخ بتتفتح في مكانها (accordion) وكل شيخ بالسور المتاحة
   عنده بس، وشاشة مشغل كاملة للتلاوة الشغالة.
   ============================================================ */
const TILAWAT_NAME = (typeof window !== "undefined" && typeof window.surahNameOf === "function")
  ? window.surahNameOf
  : function (n) { return "سورة " + n; };

const TILAWAT_SHEIKHS = [
  { id: "omran", name: "محمد عمران", badge: "34 تلاوة", tracks: [
    { s: 1, t: TILAWAT_NAME(1), note: "الفاتحة و البقرة المصحف", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/1/ffab0645-3c59-4e43-9cd6-08f1ae62ed83.mp3" },
    { s: 2, t: TILAWAT_NAME(2), note: "الآيات 106–130", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/2/8ffcacb8-2ed5-464e-856e-4cfdc9554ba0.mp3" },
    { s: 3, t: TILAWAT_NAME(3), note: "الآيات 145–160", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/3/97114e20-322e-4561-b588-b35a12a0c94d.mp3" },
    { s: 5, t: TILAWAT_NAME(5), note: "الآيات 101–120", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/5/12504932-c00a-41e4-ae89-acc62c3b1bdd.mp3" },
    { s: 6, t: TILAWAT_NAME(6), note: "الآيات 125–129", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/6/3d9805fc-f1d6-4915-83c2-812111e5fe87.mp3" },
    { s: 7, t: TILAWAT_NAME(7), note: "الآيات 171–173", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/7/5d0d187b-dc29-4d06-a60b-4ef1c1913be4.mp3" },
    { s: 10, t: TILAWAT_NAME(10), note: "الآيات 62–93", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/10/b9bec0e6-ab01-4a67-93c5-5f64c6badb99.mp3" },
    { s: 12, t: TILAWAT_NAME(12), note: "الآيات 1–29", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/12/9663eda4-ea1a-4302-82cf-31d2da4fcfe7.mp3" },
    { s: 14, t: TILAWAT_NAME(14), note: "بتاريخ", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/14/320c8d65-3332-4145-9d86-973fe409f924.mp3" },
    { s: 15, t: TILAWAT_NAME(15), note: "الآيات 1–48", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/15/e2f784f1-e98b-4fd8-bc3a-536d2641c994.mp3" },
    { s: 16, t: TILAWAT_NAME(16), note: "منزل الشيخ محمد يسري", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/16/942f2e65-f26f-44e3-bba5-9c2764be5fe5.mp3" },
    { s: 17, t: TILAWAT_NAME(17), note: "نسخة أخرى", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/17/0fe8637a-7c6c-49c5-9b78-4bdb30a9e653.mp3" },
    { s: 20, t: TILAWAT_NAME(20), note: "الآيات 1–15", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/20/ee09ad87-3ce5-4a3f-9f48-e5996ff11784.mp3" },
    { s: 21, t: TILAWAT_NAME(21), note: "الآيات 83–105", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/21/aaed6833-8c13-4aeb-9aef-518bb96cc417.mp3" },
    { s: 24, t: TILAWAT_NAME(24), note: "الآيات 1–31", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/24/6b9d5fcb-e01b-45e6-8c34-7a8d9e2cdd7a.mp3" },
    { s: 25, t: TILAWAT_NAME(25), note: "الآيات 45–52", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/25/eea79395-ad06-4e3e-87a2-d81c796d0afb.mp3" },
    { s: 27, t: TILAWAT_NAME(27), note: "الآيات 15–44", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/27/635858bd-9adc-42b3-b138-d2f07e7598e2.mp3" },
    { s: 29, t: TILAWAT_NAME(29), note: "الآيات 1–9", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/29/3fd0fcd9-4857-4552-ba51-35dcf294898c.mp3" },
    { s: 31, t: TILAWAT_NAME(31), note: "الآيات 12–26", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/31/f2f2fed6-2b22-4c65-b27e-b68060f8bf22.mp3" },
    { s: 33, t: TILAWAT_NAME(33), note: "الآيات 1–27", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/33/792a8619-5706-44a4-adb8-c2a9c1a6bb98.mp3" },
    { s: 35, t: TILAWAT_NAME(35), note: "الآيات 1–10", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/35/b1f5f07f-ea45-4928-aa21-32a483655757.mp3" },
    { s: 36, t: TILAWAT_NAME(36), note: "الآيات 33–58", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/36/ff8c1c58-5b27-483e-9ae0-95f83c5f991b.mp3" },
    { s: 40, t: TILAWAT_NAME(40), note: "الآيات 1–9", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/40/eca9f898-13d9-4077-8b27-c8d0811f304f.mp3" },
    { s: 41, t: TILAWAT_NAME(41), note: "الآيات 1–35", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/41/ec2aa72a-0dd8-44b0-b49a-b94c10046e53.mp3" },
    { s: 47, t: TILAWAT_NAME(47), note: "تسجيل عام 1983", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/47/155f1c87-4b06-4854-8612-d8cc9f749c0a.mp3" },
    { s: 49, t: TILAWAT_NAME(49), note: "جلسة خاصة بمنزل حسين فرج", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/49/05c2ebd9-0bbc-4dc9-ad70-69a62836e4cb.mp3" },
    { s: 54, t: TILAWAT_NAME(54), note: "القمر والرحمن نسخة أصلية", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/54/23fd205a-cd5b-4766-89d0-8784d49fe95c.mp3" },
    { s: 55, t: TILAWAT_NAME(55), note: "الرحمن والواقعة النسخة الأصلية", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/55/caa42bea-1734-424a-a74f-3d06853fb24f.mp3" },
    { s: 56, t: TILAWAT_NAME(56), note: "الآيات 1–40", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/56/6df4f8a3-cfbf-4f43-8c8c-c3f4927161b9.mp3" },
    { s: 66, t: TILAWAT_NAME(66), note: "الآيات 1–12", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/66/1ae3ad7b-38a5-4bb9-8430-7081e0f7f79f.mp3" },
    { s: 75, t: TILAWAT_NAME(75), note: "الآيات 1–31", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/75/54b56033-b40d-4492-bc03-a62858efbb36.mp3" },
    { s: 78, t: TILAWAT_NAME(78), note: "المشهورة مبتورة النهاية", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/78/fda47b4e-058f-4f2b-9ce7-5e2e72566ca3.mp3" },
    { s: 93, t: TILAWAT_NAME(93), note: "الضحي", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/93/6121133f-9be9-479b-97e5-e737374e9a47.mp3" },
    { s: 96, t: TILAWAT_NAME(96), note: "تسجيل رقم 1", u: "https://media.islamicmix.com/e4ee4dc0-9571-46b1-b658-025ae8b403de/mujawwad/96/05fc71f8-f2ae-460d-898e-e1b0441cd556.mp3" }
  ] },
  { id: "refaat", name: "محمد رفعت", badge: "31 سورة", tracks: [
    { s: 1, t: TILAWAT_NAME(1), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/001.mp3" },
    { s: 10, t: TILAWAT_NAME(10), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/010.mp3" },
    { s: 11, t: TILAWAT_NAME(11), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/011.mp3" },
    { s: 12, t: TILAWAT_NAME(12), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/012.mp3" },
    { s: 17, t: TILAWAT_NAME(17), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/017.mp3" },
    { s: 18, t: TILAWAT_NAME(18), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/018.mp3" },
    { s: 19, t: TILAWAT_NAME(19), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/019.mp3" },
    { s: 20, t: TILAWAT_NAME(20), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/020.mp3" },
    { s: 48, t: TILAWAT_NAME(48), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/048.mp3" },
    { s: 54, t: TILAWAT_NAME(54), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/054.mp3" },
    { s: 55, t: TILAWAT_NAME(55), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/055.mp3" },
    { s: 56, t: TILAWAT_NAME(56), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/056.mp3" },
    { s: 69, t: TILAWAT_NAME(69), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/069.mp3" },
    { s: 72, t: TILAWAT_NAME(72), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/072.mp3" },
    { s: 73, t: TILAWAT_NAME(73), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/073.mp3" },
    { s: 75, t: TILAWAT_NAME(75), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/075.mp3" },
    { s: 76, t: TILAWAT_NAME(76), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/076.mp3" },
    { s: 77, t: TILAWAT_NAME(77), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/077.mp3" },
    { s: 78, t: TILAWAT_NAME(78), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/078.mp3" },
    { s: 79, t: TILAWAT_NAME(79), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/079.mp3" },
    { s: 81, t: TILAWAT_NAME(81), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/081.mp3" },
    { s: 82, t: TILAWAT_NAME(82), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/082.mp3" },
    { s: 83, t: TILAWAT_NAME(83), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/083.mp3" },
    { s: 85, t: TILAWAT_NAME(85), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/085.mp3" },
    { s: 86, t: TILAWAT_NAME(86), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/086.mp3" },
    { s: 87, t: TILAWAT_NAME(87), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/087.mp3" },
    { s: 88, t: TILAWAT_NAME(88), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/088.mp3" },
    { s: 89, t: TILAWAT_NAME(89), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/089.mp3" },
    { s: 96, t: TILAWAT_NAME(96), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/096.mp3" },
    { s: 98, t: TILAWAT_NAME(98), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/098.mp3" },
    { s: 100, t: TILAWAT_NAME(100), u: "https://cdn.mp3quran.net/audio/muhammad-refaat/r1/100.mp3" }
  ] },
  { id: "ghalwash", name: "راغب مصطفى غلوش", badge: "١٣ سورة", tracks: [
    7, 17, 21, 25, 36, 37, 42, 49, 50, 54, 83, 90, 96
  ].map((n) => ({ s: n, t: TILAWAT_NAME(n), u: "https://media.way2quran.com/raghib-mostafa-ghalwash/hafs-an-asim/" + String(n).padStart(3, "0") + ".mp3" })) },
  { id: "shisha", name: "أبو العينين شعيشع", badge: "٣٨ سورة", tracks: [
    { s: 4, t: TILAWAT_NAME(4), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/004-001.mp3" },
    { s: 5, t: TILAWAT_NAME(5), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/005-001.mp3" },
    { s: 6, t: TILAWAT_NAME(6), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/006-001.mp3" },
    { s: 7, t: TILAWAT_NAME(7), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/007-001.mp3" },
    { s: 8, t: TILAWAT_NAME(8), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/008-001.mp3" },
    { s: 9, t: TILAWAT_NAME(9), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/009-001.mp3" },
    { s: 10, t: TILAWAT_NAME(10), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/010-001.mp3" },
    { s: 11, t: TILAWAT_NAME(11), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/011-001.mp3" },
    { s: 12, t: TILAWAT_NAME(12), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/012-001.mp3" },
    { s: 13, t: TILAWAT_NAME(13), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/013-001.mp3" },
    { s: 14, t: TILAWAT_NAME(14), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/014-001.mp3" },
    { s: 15, t: TILAWAT_NAME(15), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/015-001.mp3" },
    { s: 18, t: TILAWAT_NAME(18), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/018-001.mp3" },
    { s: 19, t: TILAWAT_NAME(19), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/019-001.mp3" },
    { s: 20, t: TILAWAT_NAME(20), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/020-001.mp3" },
    { s: 21, t: TILAWAT_NAME(21), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/021-001.mp3" },
    { s: 22, t: TILAWAT_NAME(22), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/022-001.mp3" },
    { s: 23, t: TILAWAT_NAME(23), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/023-001.mp3" },
    { s: 24, t: TILAWAT_NAME(24), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/024-001.mp3" },
    { s: 26, t: TILAWAT_NAME(26), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/026-001.mp3" },
    { s: 29, t: TILAWAT_NAME(29), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/029-001.mp3" },
    { s: 30, t: TILAWAT_NAME(30), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/030-001.mp3" },
    { s: 33, t: TILAWAT_NAME(33), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/033-001.mp3" },
    { s: 42, t: TILAWAT_NAME(42), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/042-001.mp3" },
    { s: 43, t: TILAWAT_NAME(43), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/043-001.mp3" },
    { s: 47, t: TILAWAT_NAME(47), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/047-001.mp3" },
    { s: 48, t: TILAWAT_NAME(48), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/048-001.mp3" },
    { s: 51, t: TILAWAT_NAME(51), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/051-001.mp3" },
    { s: 52, t: TILAWAT_NAME(52), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/052-001.mp3" },
    { s: 53, t: TILAWAT_NAME(53), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/053-001.mp3" },
    { s: 54, t: TILAWAT_NAME(54), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/054-001.mp3" },
    { s: 57, t: TILAWAT_NAME(57), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/057-001.mp3" },
    { s: 69, t: TILAWAT_NAME(69), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/069-001.mp3" },
    { s: 94, t: TILAWAT_NAME(94), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/094.mp3" },
    { s: 95, t: TILAWAT_NAME(95), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/095.mp3" },
    { s: 96, t: TILAWAT_NAME(96), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/096.mp3" },
    { s: 97, t: TILAWAT_NAME(97), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/097.mp3" },
    { s: 106, t: TILAWAT_NAME(106), u: "https://media.way2quran.com/abu-al-ainin-shisha/hafs-an-asim/106.mp3" }
  ] },
  { id: "toukhy", name: "عبد المنعم الطوخي", badge: "14 سورة", tracks: [
    { s: 2, t: TILAWAT_NAME(2), u: "https://archive.org/download/way2sona_20160405_2200/008-_2.mp3" },
    { s: 3, t: TILAWAT_NAME(3), u: "https://archive.org/download/way2sona_20160405_2200/004-.mp3" },
    { s: 7, t: TILAWAT_NAME(7), u: "https://archive.org/download/way2sona_20160405_2200/005-_2.mp3" },
    { s: 8, t: TILAWAT_NAME(8), u: "https://archive.org/download/way2sona_20160405_2200/007-_2.mp3" },
    { s: 11, t: TILAWAT_NAME(11), u: "https://archive.org/download/way2sona_20160405_2200/014-_2.mp3" },
    { s: 19, t: TILAWAT_NAME(19), u: "https://archive.org/download/way2sona_20160405_2200/013-_2.mp3" },
    { s: 21, t: TILAWAT_NAME(21), u: "https://archive.org/download/way2sona_20160405_2200/006-_2.mp3" },
    { s: 22, t: TILAWAT_NAME(22), u: "https://archive.org/download/way2sona_20160405_2200/009-_2.mp3" },
    { s: 36, t: TILAWAT_NAME(36), u: "https://archive.org/download/way2sona_20160405_2200/015-_2.mp3" },
    { s: 59, t: TILAWAT_NAME(59), u: "https://archive.org/download/way2sona_20160405_2200/011-.mp3" },
    { s: 66, t: TILAWAT_NAME(66), u: "https://archive.org/download/way2sona_20160405_2200/002-_2.mp3" },
    { s: 90, t: TILAWAT_NAME(90), u: "https://archive.org/download/way2sona_20160405_2200/001-_2.mp3" },
    { s: 91, t: TILAWAT_NAME(91), u: "https://archive.org/download/way2sona_20160405_2200/012-_2.mp3" },
    { s: 106, t: TILAWAT_NAME(106), u: "https://archive.org/download/way2sona_20160405_2200/003-_2.mp3" }
  ] }
];

/* 2.28 — القراء الـ١١٤ سورة: كروت بنفس الشكل، والسور بتتولّد من نفس
   قاعدة الروابط اللي في التطبيق (server + رقم السورة). */
(function buildFullSheikhs() {
  /* 2.31 — القراء الكاملين رجعوا تاب «القرآن كامل»، فمش بيتولّدوا هنا. */
  return;
  if (typeof RECITERS === "undefined") return;
  const nameOf = (typeof surahNameOf === "function") ? surahNameOf : function (n) { return "سورة " + n; };
  RECITERS.forEach((r) => {
    if (!r.surah || r.files || r.hideFromPicker) return;
    if (TILAWAT_SHEIKHS.some((x) => x.id === r.id)) return;
    const pad = r.surahPad !== false;
    const tracks = [];
    for (let n = 1; n <= 114; n++) {
      let u = r.surah + (pad ? String(n).padStart(3, "0") : String(n)) + ".mp3";
      /* 2.28 — مصدر بديل لنفس السورة لو الأول ما وصلش من الشبكة */
      /* vc178 — المصدر البديل بقى عام لأي قارئ عنده surahMirror. */
      if (r.surahMirror) {
        const mp = r.surahMirrorPad !== false;
        u += "|" + r.surahMirror + (mp ? String(n).padStart(3, "0") : String(n)) + ".mp3";
      }
      tracks.push({ s: n, t: nameOf(n), u: u });
    }
    TILAWAT_SHEIKHS.push({ id: r.id, name: r.name, badge: "١١٤ سورة", tracks: tracks });
  });
})();

(function () {
  const bridge = (typeof window.AndroidBridge !== "undefined" && window.AndroidBridge) ? window.AndroidBridge : null;
  const $ = (id) => document.getElementById(id);
  const AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  const ar = (n) => String(n).split("").map((d) => AR[+d] || d).join("");
  const arNum = (str) => String(str).replace(/[0-9]/g, (d) => AR[+d]);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const fmt = (ms) => {
    const total = Math.max(0, Math.round((ms || 0) / 1000));
    const m = Math.floor(total / 60), r = total % 60;
    return ar(m) + ":" + (r < 10 ? "٠" + ar(r) : ar(r));
  };

  let openId = "";
  let view = "cards";           // cards | now
  let nowIndex = -1;
  let pickOpen = false;
  let nowCard = null;
  let nowSheikh = null;
  const nowState = { pos: 0, dur: 0, playing: false };
  let mine = false;

  function icon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 8.5a4.5 4.5 0 0 1 0 7"/></svg>';
  }

  function paintNow() {
    const fill = $("twFill"), pos = $("twPos"), dur = $("twDur"), play = $("twPlay");
    if (fill) fill.style.width = (nowState.dur > 0 ? Math.min(100, (nowState.pos / nowState.dur) * 100) : 0) + "%";
    if (pos) pos.textContent = fmt(nowState.pos);
    if (dur) dur.textContent = nowState.dur > 0 ? fmt(nowState.dur) : "٠:٠٠";
    if (play) {
      play.innerHTML = nowState.playing
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 5h2.6v14H9.2zM13.2 5h2.6v14h-2.6z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
      play.classList.toggle("is-playing", nowState.playing);
    }
  }

  /* 2.34 — التلاوات بنفس مكوّنات «القرآن كامل» بالحرف: صف اختيار القارئ
     (.sp-reciter-btn) اللي بيفتح قايمة اختيار، وتحته نفس صفوف السور
     (.om-row + .om-n + .om-text + .sp-dl) بنفس الترقيم والمكان والتحميل. */
  function reciterButton(name, onPick) {
    const btn = el("button", "sp-reciter-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.append(el("span", "sp-reciter-cap", "القارئ"));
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

  function render() {
    const host = $("twList");
    if (!host) return;
    host.innerHTML = "";
    if (!openId && TILAWAT_SHEIKHS.length) openId = TILAWAT_SHEIKHS[0].id;
    let sh = TILAWAT_SHEIKHS.filter((x) => x.id === openId)[0];
    /* vc184 — لو الشيخ المفتوح اتشال من القايمة، نرجع لأول واحد بدل شاشة فاضية */
    if (!sh && TILAWAT_SHEIKHS.length) { openId = TILAWAT_SHEIKHS[0].id; sh = TILAWAT_SHEIKHS[0]; }
    if (!sh) return;

    host.appendChild(reciterButton(sh.name, () => {
      if (typeof window.IqraReciterPicker !== "function") return;
      window.IqraReciterPicker("القارئ", TILAWAT_SHEIKHS.map((x) => ({ id: x.id, name: x.name, sub: arNum(x.badge) })), openId, (id) => {
        openId = id;
        render();
      });
    }));
    /* vc186 — سطر صغير تحت زرار القارئ بنفس شكل تاب «القرآن كامل» */
    const meta = el("div", "sp-reciter-meta", arNum(sh.badge));
    host.appendChild(meta);


    const list = el("div", "sp-list");
    const dlReciter = "tw-" + sh.id;
    sh.tracks.forEach((tr, i) => {
      const row = el("button", "om-row");
      row.type = "button";
      row.dataset.n = String(tr.s);
      if (nowSheikh && nowSheikh.id === sh.id && nowIndex === i) row.classList.add("is-active");
      const num = el("span", "om-n", arNum(tr.s));
      const box = el("span", "om-text");
      box.append(el("b", null, arNum(tr.t)));
      const place = el("span", null, tr.note || (window.surahPlace ? window.surahPlace(tr.s) : ""));
      box.appendChild(place);
      const dl = el("span", "sp-dl");
      dl.setAttribute("role", "button");
      dl.setAttribute("aria-label", "تحميل التلاوة");
      row.append(num, box, dl);
      /* 1.0/vc168 — المفتاح والمحمّل بنفس صيغة المشغل: reciterId نصّي ورقم
         المقطع int. قبل كده كنا بنبعت «id:i» في خانة int، والنداء كان
         بيفشل فالتحميل مبيبدأش أصلًا. */
      const key = dlReciter + ":" + i;
      if (window.IqraDl) window.IqraDl.paint(key, dl);
      row.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".sp-dl") : null;
        if (btn) {
          e.stopPropagation();
          if (window.IqraDl) window.IqraDl.toggle(key, dlReciter, i, String(tr.u).split("|")[0], btn, tr.t);
          return;
        }
        play(sh, i);
      });
      list.appendChild(row);
    });
    host.appendChild(list);
    if (window.IqraDl) window.IqraDl.refresh();
  }

  function renderNow(host) {
    const sh = nowSheikh;
    const tr = sh.tracks[nowIndex];
    if (!tr) { view = "cards"; render(); return; }
    const back = el("div", "ab-backrow");
    const b = el("button", "ab-back", "رجوع");
    b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
    b.addEventListener("click", () => { view = "cards"; render(); });
    back.append(b, el("span", "ab-back-title", sh.name));
    host.appendChild(back);

    const card = el("div", "ab-now-card");
    const ic = el("span", "ab-now-icon");
    ic.innerHTML = icon();
    const name = el("div", "ab-now-name", arNum(tr.t));
    const sheikh = el("div", "ab-now-sheikh", sh.name);
    const prog = el("div", "ab-prog");
    const times = el("div", "ab-times");
    const pos = el("span", null, "٠:٠٠"); pos.id = "twPos";
    const dur = el("span", null, "٠:٠٠"); dur.id = "twDur";
    times.append(pos, dur);
    const rail = el("div", "ab-rail");
    const fill = el("i"); fill.id = "twFill";
    rail.appendChild(fill);
    prog.append(times, rail);

    const ctl = el("div", "ab-ctl");
    const prev = el("button", "ab-btn ab-step");
    prev.type = "button";
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l9 7-9 7z"/><rect x="16.4" y="5" width="2.2" height="14" rx="1"/></svg>';
    prev.addEventListener("click", () => { try { bridge.surahPrev(); } catch (e) {} });
    const playBtn = el("button", "ab-btn ab-play");
    playBtn.type = "button"; playBtn.id = "twPlay";
    playBtn.addEventListener("click", () => { try { bridge.surahPlayPause(); } catch (e) {} });
    const next = el("button", "ab-btn ab-step");
    next.type = "button";
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5l-9 7 9 7z"/><rect x="5.4" y="5" width="2.2" height="14" rx="1"/></svg>';
    next.addEventListener("click", () => { try { bridge.surahNext(); } catch (e) {} });
    ctl.append(prev, playBtn, next);

    const dl = el("button", "ab-now-dl");
    dl.type = "button";
    dl.append(document.createTextNode("تحميل التلاوة"));
    const icDl = el("span", "sp-dl ab-now-dl-ic");
    icDl.setAttribute("role", "button");
    dl.appendChild(icDl);
    const key = "tw-" + sh.id + ":" + nowIndex;
    dl.addEventListener("click", () => {
      if (window.IqraDl) window.IqraDl.toggle(key, "tw-" + sh.id, nowIndex, String(tr.u).split("|")[0], icDl, tr.t);
    });

    card.append(ic, name, sheikh, prog, ctl, dl);
    host.appendChild(card);
    if (window.IqraDl) window.IqraDl.paint(key, icDl);
    paintNow();
  }

  function play(sh, i) {
    if (!bridge || typeof bridge.surahPlay !== "function") return;
    if (typeof window.IqraClaimPlayback === "function") window.IqraClaimPlayback("tilawat");
    const urls = sh.tracks.map((x, k) => (window.IqraDl && window.IqraDl.local("tw-" + sh.id, k)) || x.u);
    const names = sh.tracks.map((x) => x.t);
    /* 2.31 — التشغيل في نفس الصفحة: مفيش شاشة تانية، الشريط السفلي هو المشغل */
    nowSheikh = sh; nowIndex = i; mine = true;
    window.__iqraMiniSubOverride = sh.name;
    if (typeof window.iqraSectionSet === "function") {
      window.iqraSectionSet("tilawat", { title: sh.tracks[i].t, sub: sh.name });
    }
    render();
    try { bridge.surahPlay(JSON.stringify(urls), i, sh.tracks[i].t, JSON.stringify(names), sh.name); }
    catch (e) { try { bridge.surahPlay(JSON.stringify(urls), i, sh.tracks[i].t, JSON.stringify(names)); } catch (e2) {} }
  }

  function hookState() {
    const prevApp = window.islamicApp || {};
    const prev = prevApp.onListenState;
    window.islamicApp = Object.assign({}, prevApp, {
      onListenState: function (json) {
        if (typeof prev === "function") { try { prev(json); } catch (e) {} }
        if (!mine) return;
        try {
          const st = typeof json === "string" ? JSON.parse(json) : json;
          if (!st) return;
          nowState.pos = Number(st.position) || 0;
          nowState.dur = Number(st.duration) || 0;
          nowState.playing = st.state === "playing";
          if (nowCard && nowSheikh && nowSheikh.tracks[nowIndex]) {
            const tr = nowSheikh.tracks[nowIndex];
            nowCard.show(true);
            nowCard.set(arNum(tr.t), nowSheikh.name, nowState.pos, nowState.dur, nowState.playing);
          }
          /* 2.28 — لو المشغل اتغيّر لمقطع تاني (سابق/تالي) الشاشة تتحدّث فورًا */
          const idx = Number(st.index);
          if (Number.isFinite(idx) && idx >= 0 && idx !== nowIndex && nowSheikh && nowSheikh.tracks[idx]) {
            nowIndex = idx;
            render();
            return;
          }
          paintNow();
        } catch (e) {}
      }
    });
  }

  window.__iqraTilawatShown = function () { render(); };
  /* 2.41 — لما التشغيل يقف، الكارت والقايمة يرجعوا لحالتهم العادية. */
  window.__iqraTilawatClearActive = function () { nowIndex = -1; render(); };
  window.__iqraTilawatLeave = function () {
    if (!mine) return;
    /* 2.35 — التنقل بين التابات مبيوقفش الصوت: الشغل بقى زي الراديو. */
    window.__iqraMiniSubOverride = null;
    mine = false; view = "cards"; nowIndex = -1; nowSheikh = null;
    render();
  };
  hookState();
  document.addEventListener("DOMContentLoaded", function () { setTimeout(render, 0); });
  if (document.readyState !== "loading") setTimeout(render, 0);
})();
