import { KanjiStrokeGuide } from './kanjiStrokeOrder';

export const KANA_STROKE_ORDER: Record<string, KanjiStrokeGuide> = {
  // ==================== HIRAGANA (46 HURUF) ====================
  あ: {
    guideline: 'Tulis garis mendatar atas dari kiri ke kanan, lalu garis tegak melengkung dari atas ke bawah. Terakhir, mulai dari kanan tengah, tarik melengkung ke kiri bawah melewati garis tegak, lalu memutar searah jarum jam naik ke kiri, melintasi atas, dan melengkung lebar ke kanan bawah.',
    strokes: [
      {
        d: 'M 26 31 C 42 30 58 28 72 24',
        label: 'Garis mendatar di bagian atas dari kiri ke kanan (sedikit menanjak)',
      },
      {
        d: 'M 49 13 C 45 34 44 58 50 83',
        label: 'Garis tegak sedikit melengkung dari atas ke bawah melewati garis pertama',
      },
      {
        d: 'M 68 42 C 61 59 48 76 33 83 C 22 86 17 75 23 63 C 31 50 51 44 70 49 C 88 54 91 71 79 83 C 72 90 62 93 53 94',
        label: 'Mulai di kanan tengah, tarik melengkung ke kiri bawah, lalu memutar searah jarum jam naik ke kiri, melintasi atas, dan melengkung lebar ke kanan bawah',
      },
    ],
  },
  い: {
    guideline: 'Tulis sisi kiri lebih panjang dengan kait kecil naik di ujung bawah, lalu sisi kanan lebih pendek.',
    strokes: [
      { d: 'M 27 25 Q 24 58 32 81 L 41 69', label: 'Garis lengkung sisi kiri ke bawah lalu mengait sedikit ke atas' },
      { d: 'M 68 32 Q 82 52 80 76', label: 'Garis lengkung pendek di sisi kanan dari atas ke bawah' },
    ],
  },
  う: {
    guideline: 'Buat goresan miring pendek di atas, lalu lengkungan besar menyerupai telinga yang menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 42 17 Q 54 22 65 28', label: 'Goresan pendek miring ke kanan bawah di bagian puncak' },
      { d: 'M 29 44 Q 54 31 71 42 Q 81 55 69 75 Q 57 88 43 93', label: 'Lengkungan lebar ke kanan lalu turun menyapu ke kiri bawah' },
    ],
  },
  え: {
    guideline: 'Awali dengan titik miring di atas, lalu tarik satu goresan menyambung mirip angka 2 yang mengayun ke kanan.',
    strokes: [
      { d: 'M 41 18 Q 54 22 66 27', label: 'Goresan miring pendek di puncak atas' },
      { d: 'M 26 42 L 73 36 Q 50 61 24 87 Q 45 64 56 67 Q 62 72 60 85 Q 67 89 84 85', label: 'Mendatar ke kanan, turun miring ke kiri, lalu naik sedikit dan turun datar ke kanan' },
    ],
  },
  お: {
    guideline: 'Tulis garis datar dulu, lalu garis tegak yang langsung memutar lebar ke kanan bawah, dan akhiri titik di kanan atas.',
    strokes: [
      { d: 'M 22 34 Q 44 33 65 29', label: 'Garis mendatar di kiri atas' },
      { d: 'M 42 17 L 42 78 Q 42 89 29 85 Q 19 79 27 67 Q 45 50 72 52 Q 86 57 83 74 Q 78 88 61 90', label: 'Turun tegak, memutar kecil di kiri bawah, lalu melengkung besar ke kanan' },
      { d: 'M 73 25 Q 83 31 89 39', label: 'Titik pendek di kanan atas sebagai penutup' },
    ],
  },
  か: {
    guideline: 'Buat lengkungan kanan dengan kait dulu, potong miring dari atas ke kiri bawah, lalu tutup titik di kanan.',
    strokes: [
      { d: 'M 19 42 Q 44 33 54 41 Q 59 54 51 81 L 41 72', label: 'Mendatar melengkung lalu turun dan mengait ke dalam' },
      { d: 'M 43 18 Q 35 55 18 85', label: 'Garis miring dari atas menembus ke kiri bawah' },
      { d: 'M 71 33 Q 84 48 90 66', label: 'Goresan pendek di sisi kanan' },
    ],
  },
  き: {
    guideline: 'Tulis dua garis datar sejajar, potong dengan garis miring ke kanan bawah dengan kait kecil, lalu lengkungan alas.',
    strokes: [
      { d: 'M 25 32 Q 53 30 78 24', label: 'Garis mendatar pertama sedikit menanjak' },
      { d: 'M 22 51 Q 54 48 82 41', label: 'Garis mendatar kedua sedikit lebih lebar' },
      { d: 'M 45 16 Q 55 44 67 66 L 54 64', label: 'Garis miring ke kanan bawah melewati kedua garis datar lalu mengait kecil' },
      { d: 'M 29 73 Q 33 88 57 88 Q 70 88 77 84', label: 'Lengkungan dasar di bagian bawah menuju ke kanan' },
    ],
  },
  く: {
    guideline: 'Tulis dalam satu tarikan mantap: turun miring ke kiri lalu membelok miring ke kanan bawah.',
    strokes: [
      { d: 'M 67 16 Q 48 36 31 53 Q 50 72 72 92', label: 'Satu tarikan menyudut dari kanan atas ke kiri tengah lalu ke kanan bawah' },
    ],
  },
  け: {
    guideline: 'Tulis garis kiri lebih dulu, lalu garis datar pendek di kanan, dan akhiri garis tegak kanan yang menyapu ke kiri.',
    strokes: [
      { d: 'M 29 22 Q 25 56 32 85 L 40 73', label: 'Garis tegak melengkung di kiri lalu mengait kecil ke atas' },
      { d: 'M 52 38 Q 68 37 83 34', label: 'Garis mendatar pendek di sisi kanan' },
      { d: 'M 70 18 Q 73 62 56 90', label: 'Garis tegak di kanan menyapu ke kiri bawah' },
    ],
  },
  こ: {
    guideline: 'Dua garis mendatar melengkung; garis atas punya kait kecil di kanan, garis bawah melengkung landai seperti mangkuk.',
    strokes: [
      { d: 'M 31 28 Q 56 26 75 33 L 64 41', label: 'Garis mendatar atas dengan kait pendek ke dalam' },
      { d: 'M 27 71 Q 44 86 81 80', label: 'Garis mendatar bawah melengkung ke kanan' },
    ],
  },
  さ: {
    guideline: 'Garis datar dulu, garis miring memotong ke kanan bawah, lalu lengkungan dasar di bagian bawah.',
    strokes: [
      { d: 'M 24 34 Q 54 32 82 26', label: 'Garis mendatar dari kiri ke kanan' },
      { d: 'M 47 16 Q 57 42 70 63 L 55 61', label: 'Garis miring memotong ke kanan bawah dengan kait kecil' },
      { d: 'M 28 71 Q 33 88 59 88 Q 71 88 78 84', label: 'Lengkungan penutup di bagian bawah' },
    ],
  },
  し: {
    guideline: 'Satu tarikan halus: turun lurus di sisi kiri lalu melengkung naik ke kanan seperti kail pancing.',
    strokes: [
      { d: 'M 35 18 Q 33 58 37 78 Q 44 90 64 85 Q 78 80 86 64', label: 'Turun tegak lalu melengkung lebar ke kanan atas' },
    ],
  },
  す: {
    guideline: 'Tulis garis datar dulu, lalu garis tegak yang membuat simpul kecil di tengah sebelum menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 20 33 Q 54 31 87 28', label: 'Garis mendatar dari kiri ke kanan' },
      { d: 'M 59 15 L 59 56 Q 58 68 47 68 Q 37 66 39 54 Q 44 45 55 48 Q 64 56 59 75 Q 54 87 40 94', label: 'Turun tegak, memutar simpul bulat kecil di tengah, lalu turun ke kiri bawah' },
    ],
  },
  せ: {
    guideline: 'Tulis garis datar panjang, kait kanan lebih dulu, baru garis kiri yang membelok rata ke kanan di bawah.',
    strokes: [
      { d: 'M 17 44 Q 54 41 90 36', label: 'Garis mendatar panjang melintasi tengah' },
      { d: 'M 69 17 Q 71 45 67 64 L 56 58', label: 'Garis tegak sisi kanan dengan kait pendek ke kiri' },
      { d: 'M 37 23 Q 34 62 39 78 Q 48 87 79 84', label: 'Garis tegak sisi kiri membelok ke kanan di bagian bawah' },
    ],
  },
  そ: {
    guideline: 'Tulis dalam satu tarikan zigzag dari atas lalu langsung melengkung besar ke kanan bawah seperti huruf C.',
    strokes: [
      { d: 'M 33 22 L 69 20 L 24 51 L 83 45 Q 48 53 45 71 Q 45 87 72 88', label: 'Mendatar, turun serong kiri, mendatar ke kanan, lalu melengkung ke bawah kanan' },
    ],
  },
  た: {
    guideline: 'Tulis bagian kiri (datar + serong) lebih dulu, baru dua lengkungan pendek bertumpuk di sisi kanan.',
    strokes: [
      { d: 'M 19 32 Q 37 31 53 27', label: 'Garis mendatar pendek di kiri atas' },
      { d: 'M 38 15 Q 31 53 22 86', label: 'Garis miring panjang memotong ke kiri bawah' },
      { d: 'M 54 48 Q 70 43 82 47', label: 'Lengkungan pendek atas di sebelah kanan' },
      { d: 'M 54 75 Q 64 87 86 84', label: 'Lengkungan pendek bawah di sebelah kanan' },
    ],
  },
  ち: {
    guideline: 'Tulis garis datar atas, lalu garis miring ke kiri yang langsung memutar besar ke kanan bawah.',
    strokes: [
      { d: 'M 25 32 Q 52 31 76 26', label: 'Garis mendatar di bagian atas' },
      { d: 'M 47 16 Q 41 44 35 61 Q 54 47 73 54 Q 84 64 76 79 Q 64 90 42 91', label: 'Turun serong kiri lalu membelok melengkung besar ke kanan dan kiri bawah' },
    ],
  },
  つ: {
    guideline: 'Satu tarikan lengkung lebar: naik tipis ke kanan lalu melengkung bulat menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 19 44 Q 58 24 82 42 Q 91 58 76 74 Q 60 85 39 87', label: 'Satu tarikan melengkung penuh dari kiri ke kanan lalu turun ke kiri' },
    ],
  },
  て: {
    guideline: 'Satu tarikan: mendatar ke kanan, berbalik ke kiri tengah, lalu melengkung turun ke kanan bawah.',
    strokes: [
      { d: 'M 19 31 Q 54 25 84 22 Q 52 37 44 58 Q 41 79 74 87', label: 'Mendatar ke kanan lalu membelok melengkung ke kiri bawah dan kanan' },
    ],
  },
  と: {
    guideline: 'Tulis goresan serong kecil dulu, lalu lengkungan dari kanan atas yang meluncur turun lalu mendatar.',
    strokes: [
      { d: 'M 39 18 Q 45 36 53 50', label: 'Goresan pendek serong ke kanan bawah' },
      { d: 'M 75 33 Q 46 47 32 64 Q 25 79 42 84 Q 62 87 81 82', label: 'Meluncur dari kanan tengah ke kiri bawah lalu mendatar ke kanan' },
    ],
  },
  な: {
    guideline: 'Tulis salib miring di kiri atas, titik kanan, lalu garis tegak yang bersimpul kecil di bagian bawah.',
    strokes: [
      { d: 'M 20 34 Q 36 33 51 28', label: 'Garis mendatar pendek di kiri atas' },
      { d: 'M 38 15 Q 30 48 21 71', label: 'Garis miring ke kiri bawah memotong garis pertama' },
      { d: 'M 63 32 Q 74 37 83 43', label: 'Titik pendek di sisi kanan atas' },
      { d: 'M 63 50 L 63 78 Q 62 90 48 89 Q 38 87 40 76 Q 48 69 65 76 L 83 84', label: 'Turun tegak lalu membuat simpul kecil di bawah dan ekor ke kanan' },
    ],
  },
  に: {
    guideline: 'Tulis garis tegak kiri dengan kait dulu, baru dua garis datar melengkung di sebelah kanan.',
    strokes: [
      { d: 'M 29 22 Q 24 56 29 85 L 38 72', label: 'Garis tegak melengkung di kiri dengan kait ke atas' },
      { d: 'M 51 35 Q 67 30 82 33', label: 'Garis datar pendek atas di sisi kanan' },
      { d: 'M 49 71 Q 63 83 86 79', label: 'Garis datar melengkung bawah di sisi kanan' },
    ],
  },
  ぬ: {
    guideline: 'Tulis garis lengkung miring pertama, lalu garis kedua yang menyilang, melingkar besar, dan berakhir simpul kecil.',
    strokes: [
      { d: 'M 28 28 Q 33 56 46 77', label: 'Garis lengkung miring dari kiri atas ke tengah bawah' },
      { d: 'M 55 21 Q 44 55 24 79 Q 18 82 22 72 Q 39 40 70 40 Q 88 46 86 68 Q 81 85 66 84 Q 56 82 59 71 Q 67 64 87 79', label: 'Meluncur ke kiri bawah, melingkar lebar ke kanan atas, lalu membuat simpul kecil di kanan bawah' },
    ],
  },
  ね: {
    guideline: 'Garis tegak kiri paling awal; goresan kedua zigzag menyeberang, melambung ke kanan, dan tutup dengan simpul bawah.',
    strokes: [
      { d: 'M 32 15 L 32 91', label: 'Garis tegak lurus di sisi kiri dari atas ke bawah' },
      { d: 'M 17 37 L 42 32 L 18 67 Q 45 36 69 36 Q 83 41 80 68 Q 76 86 62 85 Q 53 82 56 71 Q 65 65 86 79', label: 'Zigzag menyilang garis tegak, melengkung ke kanan atas, turun dan akhiri simpul kecil' },
    ],
  },
  の: {
    guideline: 'Satu tarikan penuh: mulai dari tengah atas, melengkung ke kiri bawah, naik mengitari kanan atas, lalu menyapu ke kiri.',
    strokes: [
      { d: 'M 54 27 Q 47 59 32 76 Q 21 82 19 67 Q 20 35 55 26 Q 87 28 89 58 Q 87 82 58 90', label: 'Turun ke kiri bawah lalu memutar lebar searah jarum jam hingga bawah' },
    ],
  },
  は: {
    guideline: 'Garis tegak kiri dulu, kemudian garis datar di kanan, dan terakhir garis tegak kanan yang bersimpul di bawah.',
    strokes: [
      { d: 'M 28 21 Q 23 56 29 85 L 38 72', label: 'Garis tegak melengkung kiri dengan kait kecil ke atas' },
      { d: 'M 48 39 Q 66 37 83 32', label: 'Garis mendatar di sisi kanan' },
      { d: 'M 69 17 L 69 77 Q 68 89 54 88 Q 43 85 46 74 Q 54 67 72 76 L 86 84', label: 'Turun tegak di kanan lalu membuat simpul kecil di bawah' },
    ],
  },
  ひ: {
    guideline: 'Tulis dalam satu tarikan mengalir: mendatar pendek, lengkungan U lebar ke bawah dan naik, lalu turun miring di kanan.',
    strokes: [
      { d: 'M 20 32 Q 33 30 43 26 Q 25 58 32 78 Q 44 91 63 80 Q 77 65 73 28 Q 77 56 91 74', label: 'Mendatar pendek, turun melingkar huruf U besar, naik lalu turun ke kanan bawah' },
    ],
  },
  ふ: {
    guideline: 'Tulis titik puncak atas, lengkungan tengah dengan kait, lalu titik kiri dan titik kanan paling akhir.',
    strokes: [
      { d: 'M 43 16 Q 53 21 60 27', label: 'Titik miring pendek di puncak atas' },
      { d: 'M 47 40 Q 59 54 62 74 Q 60 85 45 78', label: 'Lengkungan tegak di tengah mengait ke kiri' },
      { d: 'M 26 60 Q 21 71 17 81', label: 'Titik luar di sisi kiri' },
      { d: 'M 75 56 Q 84 65 91 76', label: 'Titik luar di sisi kanan' },
    ],
  },
  へ: {
    guideline: 'Satu tarikan sederhana menyerupai lereng gunung: naik ke puncak agak kiri lalu turun landai lebih panjang ke kanan.',
    strokes: [
      { d: 'M 14 66 Q 31 46 41 37 Q 63 54 94 74', label: 'Naik ke kanan atas lalu turun panjang ke kanan bawah' },
    ],
  },
  ほ: {
    guideline: 'Sama seperti は tetapi dengan dua garis datar di sisi kanan sebelum garis tegak kanan bersimpul di bawah.',
    strokes: [
      { d: 'M 27 21 Q 22 56 28 85 L 37 72', label: 'Garis tegak melengkung kiri dengan kait kecil' },
      { d: 'M 47 28 Q 65 26 82 22', label: 'Garis mendatar pertama di sisi kanan' },
      { d: 'M 47 50 Q 65 48 82 44', label: 'Garis mendatar kedua di sisi kanan' },
      { d: 'M 68 26 L 68 78 Q 67 89 53 88 Q 43 85 45 74 Q 54 67 72 76 L 87 84', label: 'Turun tegak di kanan dan membuat simpul penutup di bawah' },
    ],
  },
  ま: {
    guideline: 'Tulis dua garis datar sejajar lebih dulu, lalu satu garis tegak lurus di tengah yang bersimpul di bawah.',
    strokes: [
      { d: 'M 26 30 Q 54 29 82 25', label: 'Garis mendatar atas dari kiri ke kanan' },
      { d: 'M 28 50 Q 54 48 79 45', label: 'Garis mendatar kedua sejajar di bawahnya' },
      { d: 'M 55 14 L 55 77 Q 54 89 39 88 Q 29 85 32 74 Q 42 67 62 76 L 83 84', label: 'Turun tegak dari atas dan membuat simpul penutup di bawah' },
    ],
  },
  み: {
    guideline: 'Mulai dengan tarikan melingkar dari atas kiri seperti angka 21, lalu potong sisi kanan dengan lengkungan terakhir.',
    strokes: [
      { d: 'M 31 24 L 61 21 Q 50 51 39 76 Q 27 83 22 73 Q 22 61 42 58 Q 65 57 88 68', label: 'Mendatar, turun serong, simpul di kiri bawah, lalu menyapu ke kanan' },
      { d: 'M 77 45 Q 74 71 61 91', label: 'Garis lengkung penutup memotong sisi kanan ke kiri bawah' },
    ],
  },
  む: {
    guideline: 'Garis datar dulu, garis tegak bersimpul yang melambung ke kanan dan mengait ke atas, lalu titik kanan atas.',
    strokes: [
      { d: 'M 20 34 Q 39 32 58 28', label: 'Garis mendatar di kiri atas' },
      { d: 'M 42 16 L 42 63 Q 41 72 31 70 Q 24 65 29 54 Q 36 47 43 55 L 43 82 Q 48 90 73 88 Q 84 85 83 71', label: 'Turun tegak, simpul kecil, lalu datar ke kanan dan kait naik ke atas' },
      { d: 'M 73 30 Q 82 37 89 45', label: 'Titik pendek di kanan atas' },
    ],
  },
  め: {
    guideline: 'Garis miring pertama ke kanan bawah, lalu garis kedua yang menyilang dan memutar penuh searah jarum jam.',
    strokes: [
      { d: 'M 29 29 Q 34 55 46 77', label: 'Garis lengkung miring di sisi kiri' },
      { d: 'M 57 20 Q 45 55 24 80 Q 17 82 22 70 Q 40 39 71 41 Q 89 48 86 70 Q 80 86 58 90', label: 'Menyilang ke kiri bawah lalu memutar lebar ke kanan atas dan bawah' },
    ],
  },
  も: {
    guideline: 'Tulis lengkungan utama seperti huruf J terlebih dahulu, baru tambahkan dua garis datar di bagian atas.',
    strokes: [
      { d: 'M 52 15 Q 40 52 40 73 Q 42 90 61 89 Q 79 86 81 66', label: 'Turun melengkung membentuk huruf J lebar dan terbuka di kanan' },
      { d: 'M 27 36 Q 48 39 70 35', label: 'Garis mendatar atas memotong lengkungan' },
      { d: 'M 26 57 Q 48 60 69 56', label: 'Garis mendatar kedua sejajar di bawahnya' },
    ],
  },
  や: {
    guideline: 'Tulis busur melengkung utama dulu, tambahkan titik kanan atas, lalu potong miring dari atas ke kanan bawah.',
    strokes: [
      { d: 'M 19 52 Q 52 33 77 39 Q 88 47 82 61 Q 73 71 57 70', label: 'Naik melengkung membentuk lengkungan lebar ke kanan lalu masuk' },
      { d: 'M 57 18 Q 66 25 71 32', label: 'Titik pendek di bagian atas kanan' },
      { d: 'M 33 23 Q 44 55 56 91', label: 'Garis miring panjang memotong dari kiri atas ke bawah' },
    ],
  },
  ゆ: {
    guideline: 'Turun di kiri lalu naik membentuk lingkaran oval besar ke kanan, kemudian potong sisi kanan dengan garis akhir.',
    strokes: [
      { d: 'M 25 26 Q 19 59 27 81 Q 34 45 64 38 Q 87 40 87 63 Q 84 82 54 83 Q 38 82 32 76', label: 'Turun di kiri lalu memutar ke atas dan kanan membentuk lengkungan bulat besar' },
      { d: 'M 57 18 Q 61 59 47 93', label: 'Garis tegak melengkung memotong ke kiri bawah' },
    ],
  },
  よ: {
    guideline: 'Tulis garis datar pendek di sisi kanan terlebih dulu, baru tarik garis tegak dari atas yang bersimpul di bawah.',
    strokes: [
      { d: 'M 55 37 Q 69 36 81 33', label: 'Garis mendatar pendek di sisi kanan atas' },
      { d: 'M 53 16 L 54 77 Q 53 89 37 88 Q 27 85 30 74 Q 39 67 62 76 L 82 85', label: 'Turun tegak dari atas dan membuat simpul penutup di bawah' },
    ],
  },
  ら: {
    guideline: 'Tulis titik miring di atas, lalu turun di sisi kiri sebelum melengkung besar ke kanan bawah seperti angka 5.',
    strokes: [
      { d: 'M 41 17 Q 54 22 65 29', label: 'Titik miring di bagian puncak atas' },
      { d: 'M 37 36 L 34 65 Q 53 47 73 54 Q 84 65 76 80 Q 63 90 41 91', label: 'Turun di kiri lalu melengkung lebar ke kanan dan ke kiri bawah' },
    ],
  },
  り: {
    guideline: 'Garis kiri turun dan mengait tipis ke atas; garis kanan sedikit lebih tinggi lalu menyapu panjang ke kiri bawah.',
    strokes: [
      { d: 'M 34 22 Q 28 54 34 77 L 43 65', label: 'Garis tegak kiri melengkung dengan kait naik di bawah' },
      { d: 'M 69 17 Q 76 62 51 91', label: 'Garis kanan melengkung turun panjang ke kiri bawah' },
    ],
  },
  る: {
    guideline: 'Satu tarikan penuh menyerupai angka 3 yang diakhiri simpul bulat kecil di bagian bawah.',
    strokes: [
      { d: 'M 32 23 L 69 19 L 25 57 Q 50 42 74 49 Q 86 60 80 77 Q 70 90 50 89 Q 39 87 42 76 Q 50 69 62 79', label: 'Mendatar, turun serong kiri, melengkung kanan besar, dan akhiri simpul di bawah' },
    ],
  },
  れ: {
    guideline: 'Garis tegak kiri lebih dulu; goresan kedua zigzag memotong lalu melambung ke kanan dan turun mengait ringan.',
    strokes: [
      { d: 'M 33 15 L 33 91', label: 'Garis tegak lurus di sisi kiri' },
      { d: 'M 17 37 L 42 32 L 19 67 Q 45 36 69 36 Q 79 40 77 62 Q 74 82 81 86 L 91 77', label: 'Zigzag menyilang garis tegak, melambung ke kanan, turun lalu kait kecil' },
    ],
  },
  ろ: {
    guideline: 'Persis seperti る tetapi tanpa simpul kecil di ujung bawah—berakhir terbuka melengkung ke kiri.',
    strokes: [
      { d: 'M 32 23 L 71 19 L 25 58 Q 52 43 75 51 Q 87 63 78 79 Q 65 90 42 90', label: 'Mendatar, turun serong kiri, lalu melengkung besar terbuka tanpa simpul' },
    ],
  },
  わ: {
    guideline: 'Garis tegak kiri dulu; goresan kedua zigzag memotong lalu memutar lengkungan besar yang terbuka di bawah.',
    strokes: [
      { d: 'M 33 15 L 33 91', label: 'Garis tegak lurus di sisi kiri' },
      { d: 'M 17 37 L 42 32 L 19 67 Q 48 34 73 36 Q 89 44 86 68 Q 79 86 55 89', label: 'Zigzag menyilang garis tegak lalu melengkung besar terbuka ke kiri bawah' },
    ],
  },
  を: {
    guideline: 'Tulis garis datar dulu, garis lengkung huruf h di tengah, lalu akhiri dengan lengkungan huruf C di bagian bawah.',
    strokes: [
      { d: 'M 25 29 Q 51 28 75 24', label: 'Garis mendatar di bagian atas' },
      { d: 'M 50 15 Q 43 38 30 57 Q 49 44 63 50 Q 67 60 65 73', label: 'Turun dari atas ke kiri lalu naik membulat seperti huruf h' },
      { d: 'M 79 44 Q 44 59 37 74 Q 36 88 58 89 Q 73 89 82 85', label: 'Melengkung dari kanan ke kiri bawah lalu mendatar ke kanan' },
    ],
  },
  ん: {
    guideline: 'Satu tarikan seperti huruf sambung "n": turun ke kiri bawah, naik sedikit di jalur yang sama, lalu melengkung ke kanan.',
    strokes: [
      { d: 'M 57 17 Q 38 56 20 88 Q 37 59 53 56 Q 63 56 61 74 Q 60 88 73 86 Q 85 83 92 67', label: 'Turun serong kiri lalu naik lagi membentuk punuk "n" dengan ekor naik di kanan' },
    ],
  },

  // ==================== KATAKANA (46 HURUF) ====================
  ア: {
    guideline: 'Tulis garis datar yang langsung membelok pendek ke kiri bawah, lalu garis lengkung turun dari tengah.',
    strokes: [
      { d: 'M 21 25 L 86 24 Q 74 41 58 53', label: 'Mendatar ke kanan lalu membelok tajam ke kiri bawah' },
      { d: 'M 51 39 Q 51 70 29 90', label: 'Turun dari tengah sedikit melengkung ke kiri bawah' },
    ],
  },
  イ: {
    guideline: 'Sapuan miring dari kanan atas ke kiri bawah, lalu garis tegak lurus dari pertengahannya.',
    strokes: [
      { d: 'M 74 17 Q 50 45 20 65', label: 'Sapuan miring panjang dari kanan atas ke kiri tengah' },
      { d: 'M 57 42 L 57 93', label: 'Garis tegak lurus dari tengah sapuan hingga ke bawah' },
    ],
  },
  ウ: {
    guideline: 'Tulis garis pendek atas di tengah, garis tegak pendek di kiri, lalu tutup atap kanan yang menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 54 14 L 54 31', label: 'Garis tegak pendek di tengah atas' },
      { d: 'M 26 30 L 26 55', label: 'Garis tegak pendek di sisi kiri' },
      { d: 'M 26 33 L 82 32 Q 77 70 43 93', label: 'Atap mendatar ke kanan lalu menyapu melengkung ke kiri bawah' },
    ],
  },
  エ: {
    guideline: 'Sama persis seperti huruf I besar: garis datar atas lebih pendek, batang tegak tengah, lalu alas datar lebih lebar.',
    strokes: [
      { d: 'M 28 28 L 80 28', label: 'Garis mendatar di bagian atas' },
      { d: 'M 54 28 L 54 81', label: 'Garis tegak lurus di sumbu tengah' },
      { d: 'M 19 81 L 90 81', label: 'Garis mendatar panjang di bagian alas' },
    ],
  },
  オ: {
    guideline: 'Tulis garis datar dulu, lalu garis tegak lurus dengan kait kiri, dan akhiri sapuan miring ke kiri bawah.',
    strokes: [
      { d: 'M 20 36 L 88 36', label: 'Garis mendatar dari kiri ke kanan' },
      { d: 'M 63 14 L 63 88 L 49 78', label: 'Garis tegak dari puncak hingga bawah dengan kait ke kiri' },
      { d: 'M 63 37 Q 45 63 18 81', label: 'Sapuan miring dari persimpangan menuju kiri bawah' },
    ],
  },
  カ: {
    guideline: 'Buat rangka kanan bersudut siku dengan kait dulu, baru potong dengan sapuan miring dari puncak atas.',
    strokes: [
      { d: 'M 21 38 L 79 36 Q 77 71 71 88 L 57 78', label: 'Mendatar ke kanan lalu turun membentuk sudut dengan kait ke dalam' },
      { d: 'M 50 15 Q 46 57 22 89', label: 'Sapuan miring memotong ke kiri bawah' },
    ],
  },
  キ: {
    guideline: 'Dua garis datar miring sedikit menanjak, lalu potong keduanya dengan satu garis miring panjang ke kanan bawah.',
    strokes: [
      { d: 'M 25 35 L 81 29', label: 'Garis datar pertama sedikit miring ke kanan atas' },
      { d: 'M 19 60 L 89 53', label: 'Garis datar kedua lebih lebar di bawahnya' },
      { d: 'M 47 16 L 62 93', label: 'Garis miring panjang memotong kedua garis datar' },
    ],
  },
  ク: {
    guideline: 'Sapuan miring pendek kiri atas, lalu garis datar kanan yang langsung menyapu panjang ke kiri bawah.',
    strokes: [
      { d: 'M 49 16 Q 37 37 22 52', label: 'Sapuan miring pendek dari atas ke kiri tengah' },
      { d: 'M 43 31 L 80 30 Q 68 68 31 92', label: 'Mendatar pendek ke kanan lalu menyapu lengkung panjang ke kiri bawah' },
    ],
  },
  ケ: {
    guideline: 'Sapuan miring kiri dulu, sambung garis datar agak panjang ke kanan, lalu garis melengkung turun dari tengah garis kedua.',
    strokes: [
      { d: 'M 45 16 Q 35 39 20 55', label: 'Sapuan miring pendek dari atas ke kiri tengah' },
      { d: 'M 36 37 L 89 35', label: 'Garis mendatar dari tepi sapuan pertama ke kanan' },
      { d: 'M 64 36 Q 63 69 40 93', label: 'Garis melengkung turun dari tengah garis mendatar ke kiri bawah' },
    ],
  },
  コ: {
    guideline: 'Buat sudut kanan atas dalam satu tarikan, lalu tutup sisi bawah dengan garis datar dari kiri ke kanan.',
    strokes: [
      { d: 'M 26 27 L 82 27 L 82 81', label: 'Mendatar di atas lalu langsung belok tegak ke bawah' },
      { d: 'M 25 81 L 82 81', label: 'Garis mendatar penutup di bagian bawah' },
    ],
  },
  サ: {
    guideline: 'Garis datar dulu, garis tegak pendek di kiri, lalu garis tegak lebih panjang di kanan yang menyapu ke kiri.',
    strokes: [
      { d: 'M 17 39 L 92 39', label: 'Garis mendatar lebar dari kiri ke kanan' },
      { d: 'M 37 20 L 37 64', label: 'Garis tegak pendek memotong di sisi kiri' },
      { d: 'M 71 17 L 71 53 Q 71 78 44 92', label: 'Garis tegak di kanan turun lalu menyapu ke kiri bawah' },
    ],
  },
  シ: {
    guideline: 'Tulis dua titik atas mengarah ke kanan bawah, lalu sapuan panjang dari BAWAH kiri menyapu NAIK ke kanan atas.',
    strokes: [
      { d: 'M 28 22 Q 38 28 45 35', label: 'Titik pertama di kiri atas serong ke kanan bawah' },
      { d: 'M 21 44 Q 31 50 39 57', label: 'Titik kedua di bawahnya sejajar serong ke kanan bawah' },
      { d: 'M 29 85 Q 60 72 88 38', label: 'Sapuan panjang dari kiri bawah menyapu NAIK ke kanan atas' },
    ],
  },
  ス: {
    guideline: 'Tulis garis datar yang langsung menyapu ke kiri bawah, lalu tambahkan titik kaki miring di kanan bawah.',
    strokes: [
      { d: 'M 25 27 L 78 27 Q 63 61 20 87', label: 'Mendatar ke kanan lalu menyapu lengkung panjang ke kiri bawah' },
      { d: 'M 59 58 Q 74 71 87 86', label: 'Goresan kaki pendek ke kanan bawah' },
    ],
  },
  セ: {
    guideline: 'Garis datar dengan kait miring dulu, baru garis tegak kiri yang membelok rata panjang ke kanan.',
    strokes: [
      { d: 'M 17 47 L 87 37 Q 76 53 62 63', label: 'Mendatar agak naik ke kanan lalu membelok tajam ke kiri bawah' },
      { d: 'M 40 19 L 40 74 Q 40 86 56 86 L 86 85', label: 'Turun tegak di kiri lalu berbelok datar panjang ke kanan' },
    ],
  },
  ソ: {
    guideline: 'Tulis titik kiri lebih tegak ke bawah, lalu sapuan kanan turun dari ATAS kanan ke kiri bawah (bedakan dengan ン).',
    strokes: [
      { d: 'M 30 24 Q 36 37 41 51', label: 'Goresan pendek di kiri agak tegak mengarah ke bawah' },
      { d: 'M 79 21 Q 68 62 34 89', label: 'Sapuan panjang dari kanan ATAS turun menyapu ke kiri bawah' },
    ],
  },
  タ: {
    guideline: 'Sapuan miring kiri, garis atap yang menyapu panjang ke kiri bawah, lalu titik miring pendek di tengah.',
    strokes: [
      { d: 'M 51 16 Q 38 39 22 55', label: 'Sapuan miring pendek dari puncak ke kiri tengah' },
      { d: 'M 44 29 L 78 29 Q 68 68 29 93', label: 'Mendatar ke kanan lalu menyapu panjang ke kiri bawah' },
      { d: 'M 38 48 Q 50 56 60 64', label: 'Goresan miring pendek menyilang di bagian tengah' },
    ],
  },
  チ: {
    guideline: 'Goresan atas miring pendek dari kanan ke kiri, garis datar panjang di tengah, lalu garis tegak menyapu ke kiri.',
    strokes: [
      { d: 'M 71 17 Q 50 26 27 30', label: 'Goresan miring landai di atas dari kanan ke kiri' },
      { d: 'M 17 51 L 91 51', label: 'Garis mendatar lebar di bagian tengah' },
      { d: 'M 55 25 L 55 55 Q 54 78 32 93', label: 'Turun tegak memotong tengah lalu melengkung ke kiri bawah' },
    ],
  },
  ツ: {
    guideline: 'Tulis dua titik atas mengarah agak tegak ke bawah, lalu sapuan kanan turun dari ATAS kanan menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 25 25 Q 31 37 35 49', label: 'Titik pertama di kiri atas agak tegak ke bawah' },
      { d: 'M 48 21 Q 53 33 56 46', label: 'Titik kedua di tengah agak tegak ke bawah' },
      { d: 'M 83 22 Q 70 64 34 90', label: 'Sapuan panjang dari kanan ATAS turun menyapu ke kiri bawah' },
    ],
  },
  テ: {
    guideline: 'Garis datar atas lebih pendek, garis datar tengah lebih panjang, lalu garis tegak melengkung ke kiri bawah.',
    strokes: [
      { d: 'M 27 25 L 81 25', label: 'Garis mendatar pendek di bagian atas' },
      { d: 'M 17 48 L 91 48', label: 'Garis mendatar lebih panjang di bawahnya' },
      { d: 'M 55 48 Q 55 74 34 92', label: 'Turun dari tengah dan menyapu ke kiri bawah' },
    ],
  },
  ト: {
    guideline: 'Garis tegak lurus penuh di sumbu tengah, lalu satu cabang miring pendek ke kanan bawah dari pertengahannya.',
    strokes: [
      { d: 'M 41 15 L 41 93', label: 'Garis tegak lurus dari atas hingga ke bawah' },
      { d: 'M 41 46 Q 62 54 81 67', label: 'Cabang miring pendek ke kanan bawah dari bagian tengah' },
    ],
  },
  ナ: {
    guideline: 'Garis datar lebih dulu, baru garis tegak yang melengkung ke kiri bawah dari pertengahan garis pertama.',
    strokes: [
      { d: 'M 18 41 L 90 41', label: 'Garis mendatar dari kiri ke kanan' },
      { d: 'M 56 15 L 56 49 Q 55 75 28 92', label: 'Turun dari atas menembus tengah lalu menyapu ke kiri bawah' },
    ],
  },
  ニ: {
    guideline: 'Dua garis mendatar sejajar; garis atas dibuat lebih pendek daripada garis bawah.',
    strokes: [
      { d: 'M 29 33 L 79 33', label: 'Garis mendatar atas yang lebih pendek' },
      { d: 'M 17 76 L 91 76', label: 'Garis mendatar bawah yang lebih panjang' },
    ],
  },
  ヌ: {
    guideline: 'Tulis garis datar yang menyapu panjang ke kiri bawah, lalu potong menyilang dengan goresan miring pendek.',
    strokes: [
      { d: 'M 27 26 L 78 26 Q 63 63 23 89', label: 'Mendatar ke kanan lalu menyapu lengkung panjang ke kiri bawah' },
      { d: 'M 38 45 Q 60 63 82 85', label: 'Garis miring menyilang turun ke kanan bawah' },
    ],
  },
  ネ: {
    guideline: 'Titik atas, atap yang menyapu ke kiri bawah, batang tegak lurus ke bawah, lalu titik kanan.',
    strokes: [
      { d: 'M 49 14 Q 56 21 61 27', label: 'Titik pendek di bagian puncak atas' },
      { d: 'M 22 36 L 77 35 Q 54 57 18 76', label: 'Mendatar ke kanan lalu menyapu diagonal ke kiri bawah' },
      { d: 'M 54 52 L 54 94', label: 'Garis tegak lurus ke bawah dari tengah' },
      { d: 'M 63 59 Q 76 68 88 78', label: 'Goresan pendek miring ke kanan bawah' },
    ],
  },
  ノ: {
    guideline: 'Satu garis sapuan miring tunggal meluncur mulus dari kanan atas menuju kiri bawah.',
    strokes: [
      { d: 'M 75 18 Q 62 61 27 89', label: 'Satu tarikan melengkung halus dari kanan atas ke kiri bawah' },
    ],
  },
  ハ: {
    guideline: 'Tulis kaki kiri melengkung ke kiri bawah lebih dulu, baru kaki kanan miring ke kanan bawah.',
    strokes: [
      { d: 'M 40 27 Q 31 59 17 83', label: 'Garis miring melengkung ke kiri bawah' },
      { d: 'M 68 27 Q 79 58 92 83', label: 'Garis miring ke kanan bawah' },
    ],
  },
  ヒ: {
    guideline: 'Tulis garis miring pendek di bagian tengah dulu, lalu garis tegak yang membelok datar ke kanan.',
    strokes: [
      { d: 'M 33 49 Q 57 42 79 34', label: 'Garis pendek agak menanjak dari tengah ke kanan' },
      { d: 'M 32 19 L 32 76 Q 32 87 48 87 L 83 87', label: 'Turun tegak dari atas lalu berbelok datar ke kanan' },
    ],
  },
  フ: {
    guideline: 'Satu tarikan tegas: garis datar atas yang langsung menyapu melengkung panjang ke kiri bawah.',
    strokes: [
      { d: 'M 22 26 L 85 26 Q 71 65 32 90', label: 'Mendatar ke kanan lalu meluncur lengkung ke kiri bawah' },
    ],
  },
  ヘ: {
    guideline: 'Sama persis dengan hiragana へ: naik ke puncak kiri lalu turun landai lebih panjang ke kanan.',
    strokes: [
      { d: 'M 14 66 Q 31 46 41 37 Q 63 54 94 74', label: 'Naik ke kanan atas lalu turun panjang ke kanan bawah' },
    ],
  },
  ホ: {
    guideline: 'Garis datar, batang tegak tengah dengan kait kecil, kemudian tambahkan titik kiri dan kanan.',
    strokes: [
      { d: 'M 20 35 L 89 35', label: 'Garis mendatar dari kiri ke kanan' },
      { d: 'M 54 14 L 54 90 L 42 80', label: 'Garis tegak lurus di tengah dengan kait kecil di bawah' },
      { d: 'M 33 52 Q 25 67 17 79', label: 'Titik miring pendek di kiri bawah' },
      { d: 'M 75 52 Q 83 66 91 79', label: 'Titik miring pendek di kanan bawah' },
    ],
  },
  マ: {
    guideline: 'Garis datar yang langsung membelok tajam ke kiri bawah, lalu tutup dengan titik pendek menyilang di bawahnya.',
    strokes: [
      { d: 'M 20 29 L 87 28 Q 71 49 52 67', label: 'Mendatar ke kanan lalu turun tajam menuju tengah bawah' },
      { d: 'M 38 59 Q 52 72 67 87', label: 'Goresan pendek menyilang ke kanan bawah' },
    ],
  },
  ミ: {
    guideline: 'Tiga garis miring pendek agak melengkung ke kanan bawah, disusun bertingkat dengan garis terbawah paling panjang.',
    strokes: [
      { d: 'M 33 21 Q 54 27 72 35', label: 'Garis miring pertama di paling atas' },
      { d: 'M 29 45 Q 53 52 74 60', label: 'Garis miring kedua di bagian tengah' },
      { d: 'M 26 70 Q 54 78 81 89', label: 'Garis miring ketiga paling lebar di bagian bawah' },
    ],
  },
  ム: {
    guideline: 'Tarik miring ke kiri bawah lalu mendatar ke kanan dalam satu tarikan, kemudian tutup titik kanan bawah.',
    strokes: [
      { d: 'M 53 20 Q 38 51 22 81 L 78 74', label: 'Turun miring ke kiri bawah lalu berbelok mendatar ke kanan' },
      { d: 'M 68 57 Q 79 71 89 87', label: 'Goresan penutup pendek di sisi kanan bawah' },
    ],
  },
  メ: {
    guideline: 'Sapuan panjang dari kanan atas ke kiri bawah lebih dulu, baru garis pendek menyilang ke kanan bawah.',
    strokes: [
      { d: 'M 73 19 Q 54 61 23 89', label: 'Sapuan panjang melengkung dari kanan atas ke kiri bawah' },
      { d: 'M 32 39 Q 56 54 78 73', label: 'Garis pendek menyilang ke kanan bawah' },
    ],
  },
  モ: {
    guideline: 'Tulis dua garis datar sejajar lebih dulu, baru garis tegak tengah yang membelok rata ke kanan di bawah.',
    strokes: [
      { d: 'M 26 27 L 82 27', label: 'Garis mendatar pertama di bagian atas' },
      { d: 'M 19 52 L 89 52', label: 'Garis mendatar kedua lebih lebar di tengah' },
      { d: 'M 52 27 L 52 75 Q 52 86 67 86 L 84 86', label: 'Turun dari garis atas menembus tengah lalu belok datar ke kanan' },
    ],
  },
  ヤ: {
    guideline: 'Tulis garis datar yang langsung membelok tajam ke kiri bawah, baru potong miring memanjang dari atas.',
    strokes: [
      { d: 'M 18 45 L 89 35 Q 76 52 61 63', label: 'Mendatar agak naik ke kanan lalu membelok tajam ke kiri bawah' },
      { d: 'M 38 16 L 57 93', label: 'Garis miring panjang memotong dari kiri atas ke bawah' },
    ],
  },
  ユ: {
    guideline: 'Buat sudut kanan atas dalam satu tarikan, lalu tutup dengan garis alas datar yang lebih panjang melewati kanan.',
    strokes: [
      { d: 'M 26 29 L 75 29 L 70 81', label: 'Mendatar di atas lalu turun agak miring ke bawah' },
      { d: 'M 17 81 L 91 81', label: 'Garis alas mendatar panjang melebihi sudut kanan' },
    ],
  },
  ヨ: {
    guideline: 'Seperti huruf E terbalik: sudut atas-kanan ditulis dulu, diikuti garis tengah, lalu ditutup garis bawah.',
    strokes: [
      { d: 'M 25 27 L 82 27 L 82 83', label: 'Garis atas mendatar lalu turun tegak di sisi kanan' },
      { d: 'M 26 54 L 82 54', label: 'Garis tengah mendatar dari kiri ke kanan' },
      { d: 'M 23 82 L 82 82', label: 'Garis alas mendatar penutup di paling bawah' },
    ],
  },
  ラ: {
    guideline: 'Garis datar pendek atas dulu, baru garis datar kedua lebih panjang yang menyapu turun ke kiri bawah.',
    strokes: [
      { d: 'M 30 23 L 78 23', label: 'Garis mendatar pendek di bagian paling atas' },
      { d: 'M 21 45 L 85 45 Q 72 75 37 92', label: 'Garis mendatar kedua lebih lebar lalu menyapu ke kiri bawah' },
    ],
  },
  リ: {
    guideline: 'Dua garis tegak sejajar; sisi kiri lebih pendek lurus, sisi kanan lebih panjang melengkung ke kiri bawah.',
    strokes: [
      { d: 'M 35 21 L 35 58', label: 'Garis tegak pendek di sisi kiri' },
      { d: 'M 73 17 L 73 51 Q 72 76 47 93', label: 'Garis tegak kanan lebih panjang menyapu ke kiri bawah' },
    ],
  },
  ル: {
    guideline: 'Sisi kiri menyapu lengkung ke kiri bawah; sisi kanan turun tegak lalu membelok naik runcing ke kanan atas.',
    strokes: [
      { d: 'M 34 23 Q 33 65 18 88', label: 'Garis lengkung di sisi kiri menyapu ke kiri bawah' },
      { d: 'M 61 17 L 61 84 Q 76 74 92 53', label: 'Turun tegak di kanan lalu berbelok naik ke kanan atas' },
    ],
  },
  レ: {
    guideline: 'Satu tarikan mantap: turun tegak lurus ke bawah lalu langsung berbelok naik ke kanan atas.',
    strokes: [
      { d: 'M 32 19 L 32 85 Q 58 75 88 47', label: 'Turun tegak lalu berbelok naik ke kanan atas' },
    ],
  },
  ロ: {
    guideline: 'Dinding kiri dulu, lalu atap dan dinding kanan dalam satu tarikan, dan tutup garis bawah paling akhir.',
    strokes: [
      { d: 'M 24 25 L 24 85', label: 'Garis tegak sisi kiri dari atas ke bawah' },
      { d: 'M 24 25 L 85 25 L 85 85', label: 'Atap mendatar ke kanan lalu turun di sisi kanan (1 tarikan)' },
      { d: 'M 24 81 L 85 81', label: 'Tutup garis bawah kotak dari kiri ke kanan' },
    ],
  },
  ワ: {
    guideline: 'Sama seperti ウ tanpa titik atas: tulis garis tegak pendek di kiri, lalu atap yang menyapu panjang ke kiri bawah.',
    strokes: [
      { d: 'M 26 24 L 26 54', label: 'Garis tegak pendek di sisi kiri' },
      { d: 'M 26 26 L 83 26 Q 76 68 41 92', label: 'Mendatar ke kanan lalu menyapu lengkung ke kiri bawah' },
    ],
  },
  ヲ: {
    guideline: 'Tulis garis datar atas, garis datar kedua di tengah, lalu garis lengkung kanan yang turun menyapu ke kiri bawah.',
    strokes: [
      { d: 'M 23 27 L 83 27', label: 'Garis mendatar panjang di bagian atas' },
      { d: 'M 25 51 L 76 51', label: 'Garis mendatar kedua di bagian tengah' },
      { d: 'M 83 27 Q 71 71 33 92', label: 'Turun dari ujung kanan garis atas lalu menyapu ke kiri bawah' },
    ],
  },
  ン: {
    guideline: 'Tulis titik kiri atas pendek ke bawah, lalu sapuan panjang dari BAWAH kiri menyapu NAIK ke kanan atas (bedakan dengan ソ).',
    strokes: [
      { d: 'M 25 25 Q 36 33 45 43', label: 'Titik pendek di kiri atas serong ke kanan bawah' },
      { d: 'M 28 85 Q 61 71 88 33', label: 'Sapuan panjang dari kiri bawah menyapu NAIK ke kanan atas' },
    ],
  },
};
