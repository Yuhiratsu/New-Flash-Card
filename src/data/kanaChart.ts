import { KanaItem } from '../types/flashcard';

export const HIRAGANA_CHART: KanaItem[] = [
  // Vokal
  { kana: 'あ', romaji: 'a', row: 'Vokal', strokes: 3, mnemonic: 'Bentuknya mirip huruf "a" dengan antena melengkung.', exampleWord: 'あさ', exampleReading: 'asa', exampleMeaning: 'pagi' },
  { kana: 'い', romaji: 'i', row: 'Vokal', strokes: 2, mnemonic: 'Dua belut berdiri berdampingan ("ii").', exampleWord: 'いぬ', exampleReading: 'inu', exampleMeaning: 'anjing' },
  { kana: 'う', romaji: 'u', row: 'Vokal', strokes: 2, mnemonic: 'Telinga miring yang sedang mendengarkan ("uuu").', exampleWord: 'うみ', exampleReading: 'umi', exampleMeaning: 'laut' },
  { kana: 'え', romaji: 'e', row: 'Vokal', strokes: 2, mnemonic: 'Penari energik yang melangkah ke depan ("eh").', exampleWord: 'えき', exampleReading: 'eki', exampleMeaning: 'stasiun' },
  { kana: 'お', romaji: 'o', row: 'Vokal', strokes: 3, mnemonic: 'Bola golf di atas tee ("oh!").', exampleWord: 'おちゃ', exampleReading: 'ocha', exampleMeaning: 'teh hijau' },

  // Baris K
  { kana: 'か', romaji: 'ka', row: 'K', strokes: 3, mnemonic: 'Pisau tajam yang memotong ("ka-t").', exampleWord: 'かさ', exampleReading: 'kasa', exampleMeaning: 'payung' },
  { kana: 'き', romaji: 'ki', row: 'K', strokes: 4, mnemonic: 'Berbentuk seperti kunci klasik ("ki").', exampleWord: 'き', exampleReading: 'ki', exampleMeaning: 'pohon' },
  { kana: 'く', romaji: 'ku', row: 'K', strokes: 1, mnemonic: 'Paruh burung menghadap ke kiri ("ku").', exampleWord: 'くち', exampleReading: 'kuchi', exampleMeaning: 'mulut' },
  { kana: 'け', romaji: 'ke', row: 'K', strokes: 3, mnemonic: 'Tong kayu berdiri tegak ("ke-g").', exampleWord: 'けさ', exampleReading: 'kesa', exampleMeaning: 'pagi ini' },
  { kana: 'こ', romaji: 'ko', row: 'K', strokes: 2, mnemonic: 'Dua ikan koi berenang sejajar.', exampleWord: 'こえ', exampleReading: 'koe', exampleMeaning: 'suara' },

  // Baris S
  { kana: 'さ', romaji: 'sa', row: 'S', strokes: 3, mnemonic: 'Wajah tersenyum sambil berkedip ("sa-nyum").', exampleWord: 'さくら', exampleReading: 'sakura', exampleMeaning: 'bunga sakura' },
  { kana: 'し', romaji: 'shi', row: 'S', strokes: 1, mnemonic: 'Kail pancing melengkung rapi ("shi").', exampleWord: 'しろ', exampleReading: 'shiro', exampleMeaning: 'putih / kastel' },
  { kana: 'す', romaji: 'su', row: 'S', strokes: 2, mnemonic: 'Mi melingkar yang diseruput ("su").', exampleWord: 'すし', exampleReading: 'sushi', exampleMeaning: 'sushi' },
  { kana: 'せ', romaji: 'se', row: 'S', strokes: 3, mnemonic: 'Mulut terbuka mengucapkan sesuatu ("se").', exampleWord: 'せかい', exampleReading: 'sekai', exampleMeaning: 'dunia' },
  { kana: 'そ', romaji: 'so', row: 'S', strokes: 1, mnemonic: 'Jahitan benang zigzag ("so-w").', exampleWord: 'そら', exampleReading: 'sora', exampleMeaning: 'langit' },

  // Baris T
  { kana: 'た', romaji: 'ta', row: 'T', strokes: 4, mnemonic: 'Tampak persis seperti gabungan "t" + "a".', exampleWord: 'たべる', exampleReading: 'taberu', exampleMeaning: 'makan' },
  { kana: 'ち', romaji: 'chi', row: 'T', strokes: 2, mnemonic: 'Mirip angka 5 yang ceria ("chi").', exampleWord: 'ちず', exampleReading: 'chizu', exampleMeaning: 'peta' },
  { kana: 'つ', romaji: 'tsu', row: 'T', strokes: 1, mnemonic: 'Ombak tsunami yang menggulung ("tsu").', exampleWord: 'つき', exampleReading: 'tsuki', exampleMeaning: 'bulan' },
  { kana: 'て', romaji: 'te', row: 'T', strokes: 1, mnemonic: 'Huruf "t" kecil yang melengkung.', exampleWord: 'て', exampleReading: 'te', exampleMeaning: 'tangan' },
  { kana: 'と', romaji: 'to', row: 'T', strokes: 2, mnemonic: 'Duri menancap di jari kaki ("to").', exampleWord: 'とり', exampleReading: 'tori', exampleMeaning: 'burung' },

  // Baris N
  { kana: 'な', romaji: 'na', row: 'N', strokes: 4, mnemonic: 'Simpul tali yang terikat ("na").', exampleWord: 'なつ', exampleReading: 'natsu', exampleMeaning: 'musim panas' },
  { kana: 'に', romaji: 'ni', row: 'N', strokes: 3, mnemonic: 'Jarum di sebelah dua utas benang ("ni").', exampleWord: 'にほん', exampleReading: 'nihon', exampleMeaning: 'Jepang' },
  { kana: 'ぬ', romaji: 'nu', row: 'N', strokes: 2, mnemonic: 'Gulungan mi dengan sumpit ("nu").', exampleWord: 'ぬの', exampleReading: 'nuno', exampleMeaning: 'kain' },
  { kana: 'ね', romaji: 'ne', row: 'N', strokes: 2, mnemonic: 'Kucing ("neko") menggulung ekornya.', exampleWord: 'ねこ', exampleReading: 'neko', exampleMeaning: 'kucing' },
  { kana: 'の', romaji: 'no', row: 'N', strokes: 1, mnemonic: 'Rambu lingkaran bertuliskan "No".', exampleWord: 'のみもの', exampleReading: 'nomimono', exampleMeaning: 'minuman' },

  // Baris H
  { kana: 'は', romaji: 'ha', row: 'H', strokes: 3, mnemonic: 'Terlihat seperti huruf H + a ("ha!").', exampleWord: 'はな', exampleReading: 'hana', exampleMeaning: 'bunga' },
  { kana: 'ひ', romaji: 'hi', row: 'H', strokes: 1, mnemonic: 'Senyum lebar tertawa ("hi-hi").', exampleWord: 'ひと', exampleReading: 'hito', exampleMeaning: 'orang' },
  { kana: 'ふ', romaji: 'fu', row: 'H', strokes: 4, mnemonic: 'Gunung Fuji diselimuti awan ("fu").', exampleWord: 'ふゆ', exampleReading: 'fuyu', exampleMeaning: 'musim dingin' },
  { kana: 'へ', romaji: 'he', row: 'H', strokes: 1, mnemonic: 'Puncak gunung menunjuk ke atas ("he").', exampleWord: 'へや', exampleReading: 'heya', exampleMeaning: 'kamar' },
  { kana: 'ほ', romaji: 'ho', row: 'H', strokes: 4, mnemonic: 'Rumah beratap dan berjeruji ("ho-me").', exampleWord: 'ほん', exampleReading: 'hon', exampleMeaning: 'buku' },

  // Baris M
  { kana: 'ま', romaji: 'ma', row: 'M', strokes: 3, mnemonic: 'Ibu merentangkan dua tangan ("ma-ma").', exampleWord: 'まち', exampleReading: 'machi', exampleMeaning: 'kota' },
  { kana: 'み', romaji: 'mi', row: 'M', strokes: 2, mnemonic: 'Mirip angka 21 dalam tulisan sambung ("mi").', exampleWord: 'みず', exampleReading: 'mizu', exampleMeaning: 'air' },
  { kana: 'む', romaji: 'mu', row: 'M', strokes: 3, mnemonic: 'Hidung sapi melenguh ("muu").', exampleWord: 'むら', exampleReading: 'mura', exampleMeaning: 'desa' },
  { kana: 'め', romaji: 'me', row: 'M', strokes: 2, mnemonic: 'Bentuk mata ("me" berarti mata!).', exampleWord: 'め', exampleReading: 'me', exampleMeaning: 'mata' },
  { kana: 'も', romaji: 'mo', row: 'M', strokes: 3, mnemonic: 'Kail dengan dua umpan tambahan ("mo").', exampleWord: 'もり', exampleReading: 'mori', exampleMeaning: 'hutan' },

  // Baris Y
  { kana: 'や', romaji: 'ya', row: 'Y', strokes: 3, mnemonic: 'Kepala yak bertanduk ("ya").', exampleWord: 'やま', exampleReading: 'yama', exampleMeaning: 'gunung' },
  { kana: 'ゆ', romaji: 'yu', row: 'Y', strokes: 2, mnemonic: 'Ikan kecil sedang berenang ("yu").', exampleWord: 'ゆき', exampleReading: 'yuki', exampleMeaning: 'salju' },
  { kana: 'よ', romaji: 'yo', row: 'Y', strokes: 2, mnemonic: 'Mainan yo-yo tergantung di jari ("yo").', exampleWord: 'よる', exampleReading: 'yoru', exampleMeaning: 'malam' },

  // Baris R
  { kana: 'ら', romaji: 'ra', row: 'R', strokes: 2, mnemonic: 'Kelinci duduk dengan telinga panjang ("ra").', exampleWord: 'らくだ', exampleReading: 'rakuda', exampleMeaning: 'unta' },
  { kana: 'り', romaji: 'ri', row: 'R', strokes: 2, mnemonic: 'Dua batang alang-alang di tepi sungai.', exampleWord: 'りんご', exampleReading: 'ringo', exampleMeaning: 'apel' },
  { kana: 'る', romaji: 'ru', row: 'R', strokes: 1, mnemonic: 'Jalan memutar membentuk simpul ("ru-te").', exampleWord: 'るす', exampleReading: 'rusu', exampleMeaning: 'tidak di rumah' },
  { kana: 'れ', romaji: 're', row: 'R', strokes: 2, mnemonic: 'Rusa menendang ke belakang ("re").', exampleWord: 'れい', exampleReading: 'rei', exampleMeaning: 'nol / membungkuk' },
  { kana: 'ろ', romaji: 'ro', row: 'R', strokes: 1, mnemonic: 'Mirip angka 3 tanpa simpul (bedakan dengan る).', exampleWord: 'ろく', exampleReading: 'roku', exampleMeaning: 'enam' },

  // Baris W / N
  { kana: 'わ', romaji: 'wa', row: 'W / N', strokes: 2, mnemonic: 'Leher angsa putih melengkung ("wa").', exampleWord: 'わたし', exampleReading: 'watashi', exampleMeaning: 'saya' },
  { kana: 'を', romaji: 'wo', row: 'W / N', strokes: 3, mnemonic: 'Partikel penanda objek langsung.', exampleWord: 'みずをのむ', exampleReading: 'mizu wo nomu', exampleMeaning: 'minum air' },
  { kana: 'ん', romaji: 'n', row: 'W / N', strokes: 1, mnemonic: 'Bentuknya persis huruf sambung "n".', exampleWord: 'しんぶん', exampleReading: 'shinbun', exampleMeaning: 'koran' },
];

export const KATAKANA_CHART: KanaItem[] = [
  // Vokal
  { kana: 'ア', romaji: 'a', row: 'Vokal', strokes: 2, mnemonic: 'Mata kapak yang tajam ("a").', exampleWord: 'アイス', exampleReading: 'aisu', exampleMeaning: 'es krim' },
  { kana: 'イ', romaji: 'i', row: 'Vokal', strokes: 2, mnemonic: 'Kaki penyangga papan lukis miring ("i").', exampleWord: 'インク', exampleReading: 'inku', exampleMeaning: 'tinta' },
  { kana: 'ウ', romaji: 'u', row: 'Vokal', strokes: 3, mnemonic: 'Versi bersudut tajam dari hiragana う.', exampleWord: 'ウール', exampleReading: 'ūru', exampleMeaning: 'wol' },
  { kana: 'エ', romaji: 'e', row: 'Vokal', strokes: 3, mnemonic: 'Besi balok berbentuk huruf I besar.', exampleWord: 'エレベーター', exampleReading: 'erebētā', exampleMeaning: 'lift' },
  { kana: 'オ', romaji: 'o', row: 'Vokal', strokes: 3, mnemonic: 'Penyanyi opera mengangkat tangan ("oh!").', exampleWord: 'オレンジ', exampleReading: 'orenji', exampleMeaning: 'jeruk' },

  // Baris K
  { kana: 'カ', romaji: 'ka', row: 'K', strokes: 2, mnemonic: 'Versi bersudut tajam dari か.', exampleWord: 'カメラ', exampleReading: 'kamera', exampleMeaning: 'kamera' },
  { kana: 'キ', romaji: 'ki', row: 'K', strokes: 3, mnemonic: 'Bagian atas kunci hiragana き.', exampleWord: 'キウイ', exampleReading: 'kiui', exampleMeaning: 'kiwi' },
  { kana: 'ク', romaji: 'ku', row: 'K', strokes: 2, mnemonic: 'Paruh elang tajam ("ku").', exampleWord: 'クラス', exampleReading: 'kurasu', exampleMeaning: 'kelas' },
  { kana: 'ケ', romaji: 'ke', row: 'K', strokes: 3, mnemonic: 'Huruf K menghadap miring ("ke").', exampleWord: 'ケーキ', exampleReading: 'kēki', exampleMeaning: 'kue' },
  { kana: 'コ', romaji: 'ko', row: 'K', strokes: 2, mnemonic: 'Sudut kotak 90 derajat ("ko-tak").', exampleWord: 'コーヒー', exampleReading: 'kōhī', exampleMeaning: 'kopi' },

  // Baris S
  { kana: 'サ', romaji: 'sa', row: 'S', strokes: 3, mnemonic: 'Pelana kuda di atas pagar ("sa").', exampleWord: 'サラダ', exampleReading: 'sarada', exampleMeaning: 'salad' },
  { kana: 'シ', romaji: 'shi', row: 'S', strokes: 3, mnemonic: 'Wajah tersenyum menatap ke atas ("shi").', exampleWord: 'シャツ', exampleReading: 'shatsu', exampleMeaning: 'kemeja' },
  { kana: 'ス', romaji: 'su', row: 'S', strokes: 2, mnemonic: 'Pemain ski meluncur turun lereng ("su").', exampleWord: 'スープ', exampleReading: 'sūpu', exampleMeaning: 'sup' },
  { kana: 'セ', romaji: 'se', row: 'S', strokes: 2, mnemonic: 'Versi tegas dari hiragana せ.', exampleWord: 'セーター', exampleReading: 'sētā', exampleMeaning: 'sweter' },
  { kana: 'ソ', romaji: 'so', row: 'S', strokes: 2, mnemonic: 'Satu mata berkedip ke bawah ("so").', exampleWord: 'ソファ', exampleReading: 'sofa', exampleMeaning: 'sofa' },

  // Baris T
  { kana: 'タ', romaji: 'ta', row: 'T', strokes: 3, mnemonic: 'Kulit taco terlipat ("ta").', exampleWord: 'タクシー', exampleReading: 'takushī', exampleMeaning: 'taksi' },
  { kana: 'チ', romaji: 'chi', row: 'T', strokes: 3, mnemonic: 'Pemandu sorak menendang ke atas ("chi").', exampleWord: 'チーズ', exampleReading: 'chīzu', exampleMeaning: 'keju' },
  { kana: 'ツ', romaji: 'tsu', row: 'T', strokes: 3, mnemonic: 'Dua tetes air memercik turun (bedakan dengan シ).', exampleWord: 'ツアー', exampleReading: 'tsuā', exampleMeaning: 'tur' },
  { kana: 'テ', romaji: 'te', row: 'T', strokes: 3, mnemonic: 'Tiang telepon ("te").', exampleWord: 'テスト', exampleReading: 'tesuto', exampleMeaning: 'ujian' },
  { kana: 'ト', romaji: 'to', row: 'T', strokes: 2, mnemonic: 'Tiang totem dengan satu cabang ("to").', exampleWord: 'トマト', exampleReading: 'tomato', exampleMeaning: 'tomat' },

  // Baris N
  { kana: 'ナ', romaji: 'na', row: 'N', strokes: 2, mnemonic: 'Bilah pisau menyilang gagang ("na").', exampleWord: 'ナイフ', exampleReading: 'naifu', exampleMeaning: 'pisau' },
  { kana: 'ニ', romaji: 'ni', row: 'N', strokes: 2, mnemonic: 'Dua jarum sejajar ("ni").', exampleWord: 'ニュース', exampleReading: 'nyūsu', exampleMeaning: 'berita' },
  { kana: 'ヌ', romaji: 'nu', row: 'N', strokes: 2, mnemonic: 'Sumpit menyilang mengambil mi ("nu").', exampleWord: 'ヌードル', exampleReading: 'nūdoru', exampleMeaning: 'mi' },
  { kana: 'ネ', romaji: 'ne', row: 'N', strokes: 4, mnemonic: 'Sarang burung bertengger di dahan ("ne").', exampleWord: 'ネクタイ', exampleReading: 'nekutai', exampleMeaning: 'dasi' },
  { kana: 'ノ', romaji: 'no', row: 'N', strokes: 1, mnemonic: 'Satu garis miring dari tanda "No".', exampleWord: 'ノート', exampleReading: 'nōto', exampleMeaning: 'buku catatan' },

  // Baris H
  { kana: 'ハ', romaji: 'ha', row: 'H', strokes: 2, mnemonic: 'Atap rumah lancip ("ha").', exampleWord: 'ハム', exampleReading: 'hamu', exampleMeaning: 'ham' },
  { kana: 'ヒ', romaji: 'hi', row: 'H', strokes: 2, mnemonic: 'Sepatu hak tinggi dilihat dari samping ("hi").', exampleWord: 'ヒント', exampleReading: 'hinto', exampleMeaning: 'petunjuk' },
  { kana: 'フ', romaji: 'fu', row: 'H', strokes: 1, mnemonic: 'Bendera berkibar tertiup angin ("fu").', exampleWord: 'フォーク', exampleReading: 'fōku', exampleMeaning: 'garpu' },
  { kana: 'ヘ', romaji: 'he', row: 'H', strokes: 1, mnemonic: 'Bentuknya sama persis dengan hiragana へ!', exampleWord: 'ヘリ', exampleReading: 'heri', exampleMeaning: 'helikopter' },
  { kana: 'ホ', romaji: 'ho', row: 'H', strokes: 4, mnemonic: 'Salib suci dengan percikan cahaya ("ho").', exampleWord: 'ホテル', exampleReading: 'hoteru', exampleMeaning: 'hotel' },

  // Baris M
  { kana: 'マ', romaji: 'ma', row: 'M', strokes: 2, mnemonic: 'Ikan pari manta meluncur di air ("ma").', exampleWord: 'マップ', exampleReading: 'mappu', exampleMeaning: 'peta' },
  { kana: 'ミ', romaji: 'mi', row: 'M', strokes: 3, mnemonic: 'Tiga misil meluncur miring ("mi").', exampleWord: 'ミルク', exampleReading: 'miruku', exampleMeaning: 'susu' },
  { kana: 'ム', romaji: 'mu', row: 'M', strokes: 2, mnemonic: 'Lengan berotot yang ditekuk ("mu").', exampleWord: 'ムード', exampleReading: 'mūdo', exampleMeaning: 'suasana hati' },
  { kana: 'メ', romaji: 'me', row: 'M', strokes: 2, mnemonic: 'Tanda silang di atas mata ("me").', exampleWord: 'メニュー', exampleReading: 'menyū', exampleMeaning: 'menu' },
  { kana: 'モ', romaji: 'mo', row: 'M', strokes: 3, mnemonic: 'Versi bersudut tajam dari hiragana も.', exampleWord: 'モデル', exampleReading: 'moderu', exampleMeaning: 'model' },

  // Baris Y
  { kana: 'ヤ', romaji: 'ya', row: 'Y', strokes: 2, mnemonic: 'Versi tegas dari hiragana や.', exampleWord: 'ヤード', exampleReading: 'yādo', exampleMeaning: 'halaman' },
  { kana: 'ユ', romaji: 'yu', row: 'Y', strokes: 2, mnemonic: 'Tanda putar balik miring ("yu").', exampleWord: 'ユニフォーム', exampleReading: 'yunifōmu', exampleMeaning: 'seragam' },
  { kana: 'ヨ', romaji: 'yo', row: 'Y', strokes: 3, mnemonic: 'Huruf E terbalik untuk "yo!".', exampleWord: 'ヨーグルト', exampleReading: 'yōguruto', exampleMeaning: 'yogurt' },

  // Baris R
  { kana: 'ラ', romaji: 'ra', row: 'R', strokes: 2, mnemonic: 'Kursi goyang dilihat dari samping ("ra").', exampleWord: 'ラーメン', exampleReading: 'rāmen', exampleMeaning: 'ramen' },
  { kana: 'リ', romaji: 'ri', row: 'R', strokes: 2, mnemonic: 'Dua batang alang-alang — hampir sama dengan り.', exampleWord: 'リスト', exampleReading: 'risuto', exampleMeaning: 'daftar' },
  { kana: 'ル', romaji: 'ru', row: 'R', strokes: 2, mnemonic: 'Dua akar pohon bercabang ("ru").', exampleWord: 'ルール', exampleReading: 'rūru', exampleMeaning: 'aturan' },
  { kana: 'レ', romaji: 're', row: 'R', strokes: 1, mnemonic: 'Mata pisau cukur yang tajam ("re").', exampleWord: 'レモン', exampleReading: 'remon', exampleMeaning: 'lemon' },
  { kana: 'ロ', romaji: 'ro', row: 'R', strokes: 3, mnemonic: 'Kepala robot berbentuk kotak ("ro-bot").', exampleWord: 'ロボット', exampleReading: 'robotto', exampleMeaning: 'robot' },

  // Baris W / N
  { kana: 'ワ', romaji: 'wa', row: 'W / N', strokes: 2, mnemonic: 'Bibir gelas anggur ("wa-in").', exampleWord: 'ワイン', exampleReading: 'wain', exampleMeaning: 'anggur' },
  { kana: 'ヲ', romaji: 'wo', row: 'W / N', strokes: 3, mnemonic: 'Partikel katakana untuk penanda objek.', exampleWord: 'ヲタク', exampleReading: 'otaku', exampleMeaning: 'penggemar berat' },
  { kana: 'ン', romaji: 'n', row: 'W / N', strokes: 2, mnemonic: 'Satu mata berkedip ke atas (bedakan dengan ソ).', exampleWord: 'パン', exampleReading: 'pan', exampleMeaning: 'roti' },
];

// ==================== PERUBAHAN TENTEN (濁音 / ゛) HIRAGANA ====================
export const HIRAGANA_TENTEN_CHART: KanaItem[] = [
  // Baris G (K + Tenten)
  { kana: 'が', romaji: 'ga', row: 'K → G', strokes: 5, baseKana: 'か', diacritic: 'tenten', soundRule: 'か + ゛ → が', mnemonic: 'Huruf か ditambah dua titik tenten (゛) mengubah bunyi K menjadi G ("ga").', exampleWord: 'がっこう', exampleReading: 'gakkō', exampleMeaning: 'sekolah' },
  { kana: 'ぎ', romaji: 'gi', row: 'K → G', strokes: 6, baseKana: 'き', diacritic: 'tenten', soundRule: 'き + ゛ → ぎ', mnemonic: 'Huruf き diberi tenten (゛) menghasilkan bunyi G keras seperti pada "gigi".', exampleWord: 'ぎんこう', exampleReading: 'ginkō', exampleMeaning: 'bank' },
  { kana: 'ぐ', romaji: 'gu', row: 'K → G', strokes: 3, baseKana: 'く', diacritic: 'tenten', soundRule: 'く + ゛ → ぐ', mnemonic: 'Huruf く dengan tenten (゛) di kanan atas dibaca "gu".', exampleWord: 'ぐあい', exampleReading: 'guai', exampleMeaning: 'kondisi / keadaan' },
  { kana: 'げ', romaji: 'ge', row: 'K → G', strokes: 5, baseKana: 'け', diacritic: 'tenten', soundRule: 'け + ゛ → げ', mnemonic: 'Huruf け diberi tenten (゛) menjadi "ge" (seperti pada "gelas").', exampleWord: 'げんき', exampleReading: 'genki', exampleMeaning: 'sehat / bersemangat' },
  { kana: 'ご', romaji: 'go', row: 'K → G', strokes: 4, baseKana: 'こ', diacritic: 'tenten', soundRule: 'こ + ゛ → ご', mnemonic: 'Huruf こ diberi tenten (゛) di kanan atas menjadi "go".', exampleWord: 'ごはん', exampleReading: 'gohan', exampleMeaning: 'nasi / makanan' },

  // Baris Z (S + Tenten)
  { kana: 'ざ', romaji: 'za', row: 'S → Z', strokes: 5, baseKana: 'さ', diacritic: 'tenten', soundRule: 'さ + ゛ → ざ', mnemonic: 'Huruf さ ditambah tenten (゛) mengubah bunyi S menjadi Z ("za").', exampleWord: 'ざっし', exampleReading: 'zasshi', exampleMeaning: 'majalah' },
  { kana: 'じ', romaji: 'ji', row: 'S → Z', strokes: 3, baseKana: 'し', diacritic: 'tenten', soundRule: 'し + ゛ → じ', mnemonic: 'Huruf し diberi tenten (゛) berubah dari "shi" menjadi "ji".', exampleWord: 'じかん', exampleReading: 'jikan', exampleMeaning: 'waktu' },
  { kana: 'ず', romaji: 'zu', row: 'S → Z', strokes: 4, baseKana: 'す', diacritic: 'tenten', soundRule: 'す + ゛ → ず', mnemonic: 'Huruf す diberi tenten (゛) berubah menjadi "zu".', exampleWord: 'ちず', exampleReading: 'chizu', exampleMeaning: 'peta' },
  { kana: 'ぜ', romaji: 'ze', row: 'S → Z', strokes: 5, baseKana: 'せ', diacritic: 'tenten', soundRule: 'せ + ゛ → ぜ', mnemonic: 'Huruf せ diberi tenten (゛) menjadi "ze".', exampleWord: 'ぜんぶ', exampleReading: 'zenbu', exampleMeaning: 'semuanya' },
  { kana: 'ぞ', romaji: 'zo', row: 'S → Z', strokes: 3, baseKana: 'そ', diacritic: 'tenten', soundRule: 'そ + ゛ → ぞ', mnemonic: 'Huruf そ ditambah tenten (゛) menjadi "zo".', exampleWord: 'かぞく', exampleReading: 'kazoku', exampleMeaning: 'keluarga' },

  // Baris D (T + Tenten)
  { kana: 'だ', romaji: 'da', row: 'T → D', strokes: 6, baseKana: 'た', diacritic: 'tenten', soundRule: 'た + ゛ → だ', mnemonic: 'Huruf た diberi tenten (゛) mengubah bunyi T menjadi D ("da").', exampleWord: 'だいがく', exampleReading: 'daigaku', exampleMeaning: 'universitas' },
  { kana: 'ぢ', romaji: 'ji (dji)', row: 'T → D', strokes: 4, baseKana: 'ち', diacritic: 'tenten', soundRule: 'ち + ゛ → ぢ', mnemonic: 'Huruf ち diberi tenten (゛) dibaca "ji" (dipakai pada kata majemuk seperti はなぢ).', exampleWord: 'はなぢ', exampleReading: 'hanaji', exampleMeaning: 'mimisan' },
  { kana: 'づ', romaji: 'zu (dzu)', row: 'T → D', strokes: 3, baseKana: 'つ', diacritic: 'tenten', soundRule: 'つ + ゛ → づ', mnemonic: 'Huruf つ diberi tenten (゛) dibaca "zu" (dipakai pada kata seperti つづく).', exampleWord: 'つづく', exampleReading: 'tsuzuku', exampleMeaning: 'berlanjut' },
  { kana: 'で', romaji: 'de', row: 'T → D', strokes: 3, baseKana: 'て', diacritic: 'tenten', soundRule: 'て + ゛ → で', mnemonic: 'Huruf て ditambah tenten (゛) menjadi "de".', exampleWord: 'でんわ', exampleReading: 'denwa', exampleMeaning: 'telepon' },
  { kana: 'ど', romaji: 'do', row: 'T → D', strokes: 4, baseKana: 'と', diacritic: 'tenten', soundRule: 'と + ゛ → ど', mnemonic: 'Huruf と diberi tenten (゛) menjadi "do".', exampleWord: 'まど', exampleReading: 'mado', exampleMeaning: 'jendela' },

  // Baris B (H + Tenten)
  { kana: 'ば', romaji: 'ba', row: 'H → B', strokes: 5, baseKana: 'は', diacritic: 'tenten', soundRule: 'は + ゛ → ば', mnemonic: 'Huruf は diberi tenten (゛) mengubah bunyi H menjadi B ("ba").', exampleWord: 'ばしょ', exampleReading: 'basho', exampleMeaning: 'tempat' },
  { kana: 'び', romaji: 'bi', row: 'H → B', strokes: 3, baseKana: 'ひ', diacritic: 'tenten', soundRule: 'ひ + ゛ → び', mnemonic: 'Huruf ひ diberi tenten (゛) menjadi "bi".', exampleWord: 'びょういん', exampleReading: 'byōin', exampleMeaning: 'rumah sakit' },
  { kana: 'ぶ', romaji: 'bu', row: 'H → B', strokes: 6, baseKana: 'ふ', diacritic: 'tenten', soundRule: 'ふ + ゛ → ぶ', mnemonic: 'Huruf ふ diberi tenten (゛) berubah dari "fu" menjadi "bu".', exampleWord: 'ぶんか', exampleReading: 'bunka', exampleMeaning: 'budaya' },
  { kana: 'べ', romaji: 'be', row: 'H → B', strokes: 3, baseKana: 'へ', diacritic: 'tenten', soundRule: 'へ + ゛ → べ', mnemonic: 'Huruf へ ditambah tenten (゛) menjadi "be".', exampleWord: 'べんきょう', exampleReading: 'benkyō', exampleMeaning: 'belajar' },
  { kana: 'ぼ', romaji: 'bo', row: 'H → B', strokes: 6, baseKana: 'ほ', diacritic: 'tenten', soundRule: 'ほ + ゛ → ぼ', mnemonic: 'Huruf ほ diberi tenten (゛) menjadi "bo".', exampleWord: 'ぼうし', exampleReading: 'bōshi', exampleMeaning: 'topi' },
];

// ==================== PERUBAHAN MARU (半濁音 / ゜) HIRAGANA ====================
export const HIRAGANA_MARU_CHART: KanaItem[] = [
  { kana: 'ぱ', romaji: 'pa', row: 'H → P', strokes: 4, baseKana: 'は', diacritic: 'maru', soundRule: 'は + ゜ → ぱ', mnemonic: 'Huruf は ditambah lingkaran kecil maru (゜) berubah menjadi "pa".', exampleWord: 'ぱんや', exampleReading: 'panya', exampleMeaning: 'toko roti' },
  { kana: 'ぴ', romaji: 'pi', row: 'H → P', strokes: 2, baseKana: 'ひ', diacritic: 'maru', soundRule: 'ひ + ゜ → ぴ', mnemonic: 'Huruf ひ diberi maru (゜) di kanan atas berubah menjadi "pi".', exampleWord: 'えんぴつ', exampleReading: 'enpitsu', exampleMeaning: 'pensil' },
  { kana: 'ぷ', romaji: 'pu', row: 'H → P', strokes: 5, baseKana: 'ふ', diacritic: 'maru', soundRule: 'ふ + ゜ → ぷ', mnemonic: 'Huruf ふ diberi maru (゜) berubah dari "fu" menjadi "pu".', exampleWord: 'てんぷら', exampleReading: 'tenpura', exampleMeaning: 'tempura' },
  { kana: 'ぺ', romaji: 'pe', row: 'H → P', strokes: 2, baseKana: 'へ', diacritic: 'maru', soundRule: 'へ + ゜ → ぺ', mnemonic: 'Huruf へ diberi maru (゜) menjadi "pe".', exampleWord: 'ぺこぺこ', exampleReading: 'pekopeko', exampleMeaning: 'sangat lapar' },
  { kana: 'ぽ', romaji: 'po', row: 'H → P', strokes: 5, baseKana: 'ほ', diacritic: 'maru', soundRule: 'ほ + ゜ → ぽ', mnemonic: 'Huruf ほ diberi maru (゜) menjadi "po".', exampleWord: 'さんぽ', exampleReading: 'sanpo', exampleMeaning: 'jalan-jalan santai' },
];

// ==================== PERUBAHAN TENTEN (濁音 / ゛) KATAKANA ====================
export const KATAKANA_TENTEN_CHART: KanaItem[] = [
  // Baris G (K + Tenten)
  { kana: 'ガ', romaji: 'ga', row: 'K → G', strokes: 4, baseKana: 'カ', diacritic: 'tenten', soundRule: 'カ + ゛ → ガ', mnemonic: 'Katakana カ ditambah tenten (゛) di kanan atas menjadi "ga".', exampleWord: 'ガラス', exampleReading: 'garasu', exampleMeaning: 'kaca' },
  { kana: 'ギ', romaji: 'gi', row: 'K → G', strokes: 5, baseKana: 'キ', diacritic: 'tenten', soundRule: 'キ + ゛ → ギ', mnemonic: 'Katakana キ diberi tenten (゛) menjadi "gi".', exampleWord: 'ギター', exampleReading: 'gitā', exampleMeaning: 'gitar' },
  { kana: 'グ', romaji: 'gu', row: 'K → G', strokes: 4, baseKana: 'ク', diacritic: 'tenten', soundRule: 'ク + ゛ → グ', mnemonic: 'Katakana ク diberi tenten (゛) menjadi "gu".', exampleWord: 'グラス', exampleReading: 'gurasu', exampleMeaning: 'gelas' },
  { kana: 'ゲ', romaji: 'ge', row: 'K → G', strokes: 5, baseKana: 'ケ', diacritic: 'tenten', soundRule: 'ケ + ゛ → ゲ', mnemonic: 'Katakana ケ diberi tenten (゛) menjadi "ge".', exampleWord: 'ゲーム', exampleReading: 'gēmu', exampleMeaning: 'permainan / gim' },
  { kana: 'ゴ', romaji: 'go', row: 'K → G', strokes: 4, baseKana: 'コ', diacritic: 'tenten', soundRule: 'コ + ゛ → ゴ', mnemonic: 'Katakana コ diberi tenten (゛) menjadi "go".', exampleWord: 'ゴルフ', exampleReading: 'gorufu', exampleMeaning: 'golf' },

  // Baris Z (S + Tenten)
  { kana: 'ザ', romaji: 'za', row: 'S → Z', strokes: 5, baseKana: 'サ', diacritic: 'tenten', soundRule: 'サ + ゛ → ザ', mnemonic: 'Katakana サ ditambah tenten (゛) menjadi "za".', exampleWord: 'デザイン', exampleReading: 'dezain', exampleMeaning: 'desain' },
  { kana: 'ジ', romaji: 'ji', row: 'S → Z', strokes: 5, baseKana: 'シ', diacritic: 'tenten', soundRule: 'シ + ゛ → ジ', mnemonic: 'Katakana シ diberi tenten (゛) menjadi "ji".', exampleWord: 'ジュース', exampleReading: 'jūsu', exampleMeaning: 'jus' },
  { kana: 'ズ', romaji: 'zu', row: 'S → Z', strokes: 4, baseKana: 'ス', diacritic: 'tenten', soundRule: 'ス + ゛ → ズ', mnemonic: 'Katakana ス diberi tenten (゛) menjadi "zu".', exampleWord: 'チーズ', exampleReading: 'chīzu', exampleMeaning: 'keju' },
  { kana: 'ゼ', romaji: 'ze', row: 'S → Z', strokes: 4, baseKana: 'セ', diacritic: 'tenten', soundRule: 'セ + ゛ → ゼ', mnemonic: 'Katakana セ diberi tenten (゛) menjadi "ze".', exampleWord: 'ゼロ', exampleReading: 'zero', exampleMeaning: 'nol' },
  { kana: 'ゾ', romaji: 'zo', row: 'S → Z', strokes: 4, baseKana: 'ソ', diacritic: 'tenten', soundRule: 'ソ + ゛ → ゾ', mnemonic: 'Katakana ソ diberi tenten (゛) menjadi "zo".', exampleWord: 'ゾンビ', exampleReading: 'zonbi', exampleMeaning: 'zombi' },

  // Baris D (T + Tenten)
  { kana: 'ダ', romaji: 'da', row: 'T → D', strokes: 5, baseKana: 'タ', diacritic: 'tenten', soundRule: 'タ + ゛ → ダ', mnemonic: 'Katakana タ diberi tenten (゛) menjadi "da".', exampleWord: 'ダンス', exampleReading: 'dansu', exampleMeaning: 'tari / dansa' },
  { kana: 'ヂ', romaji: 'ji (dji)', row: 'T → D', strokes: 5, baseKana: 'チ', diacritic: 'tenten', soundRule: 'チ + ゛ → ヂ', mnemonic: 'Katakana チ diberi tenten (゛) dibaca "ji" (jarang dipakai di kata serapan modern).', exampleWord: 'ハナヂ', exampleReading: 'hanaji', exampleMeaning: 'mimisan' },
  { kana: 'ヅ', romaji: 'zu (dzu)', row: 'T → D', strokes: 5, baseKana: 'ツ', diacritic: 'tenten', soundRule: 'ツ + ゛ → ヅ', mnemonic: 'Katakana ツ diberi tenten (゛) dibaca "zu".', exampleWord: 'カナヅチ', exampleReading: 'kanazuchi', exampleMeaning: 'palu' },
  { kana: 'デ', romaji: 'de', row: 'T → D', strokes: 5, baseKana: 'テ', diacritic: 'tenten', soundRule: 'テ + ゛ → デ', mnemonic: 'Katakana テ ditambah tenten (゛) menjadi "de".', exampleWord: 'デパート', exampleReading: 'depāto', exampleMeaning: 'toserba' },
  { kana: 'ド', romaji: 'do', row: 'T → D', strokes: 4, baseKana: 'ト', diacritic: 'tenten', soundRule: 'ト + ゛ → ド', mnemonic: 'Katakana ト diberi tenten (゛) menjadi "do".', exampleWord: 'ドア', exampleReading: 'doa', exampleMeaning: 'pintu' },

  // Baris B (H + Tenten)
  { kana: 'バ', romaji: 'ba', row: 'H → B', strokes: 4, baseKana: 'ハ', diacritic: 'tenten', soundRule: 'ハ + ゛ → バ', mnemonic: 'Katakana ハ ditambah tenten (゛) menjadi "ba".', exampleWord: 'バス', exampleReading: 'basu', exampleMeaning: 'bus' },
  { kana: 'ビ', romaji: 'bi', row: 'H → B', strokes: 4, baseKana: 'ヒ', diacritic: 'tenten', soundRule: 'ヒ + ゛ → ビ', mnemonic: 'Katakana ヒ diberi tenten (゛) menjadi "bi".', exampleWord: 'ビル', exampleReading: 'biru', exampleMeaning: 'gedung' },
  { kana: 'ブ', romaji: 'bu', row: 'H → B', strokes: 3, baseKana: 'フ', diacritic: 'tenten', soundRule: 'フ + ゛ → ブ', mnemonic: 'Katakana フ diberi tenten (゛) menjadi "bu".', exampleWord: 'テーブル', exampleReading: 'tēburu', exampleMeaning: 'meja' },
  { kana: 'ベ', romaji: 'be', row: 'H → B', strokes: 3, baseKana: 'ヘ', diacritic: 'tenten', soundRule: 'ヘ + ゛ → ベ', mnemonic: 'Katakana ヘ diberi tenten (゛) menjadi "be".', exampleWord: 'ベッド', exampleReading: 'beddo', exampleMeaning: 'tempat tidur' },
  { kana: 'ボ', romaji: 'bo', row: 'H → B', strokes: 6, baseKana: 'ホ', diacritic: 'tenten', soundRule: 'ホ + ゛ → ボ', mnemonic: 'Katakana ホ diberi tenten (゛) menjadi "bo".', exampleWord: 'ボール', exampleReading: 'bōru', exampleMeaning: 'bola' },

  // Khusus Katakana (U + Tenten)
  { kana: 'ヴ', romaji: 'vu', row: 'U → V', strokes: 5, baseKana: 'ウ', diacritic: 'tenten', soundRule: 'ウ + ゛ → ヴ', mnemonic: 'Katakana khusus: ウ ditambah tenten (゛) untuk menulis bunyi "vu" dari kata serapan asing.', exampleWord: 'ヴァイオリン', exampleReading: 'vaiorin', exampleMeaning: 'biola' },
];

// ==================== PERUBAHAN MARU (半濁音 / ゜) KATAKANA ====================
export const KATAKANA_MARU_CHART: KanaItem[] = [
  { kana: 'パ', romaji: 'pa', row: 'H → P', strokes: 3, baseKana: 'ハ', diacritic: 'maru', soundRule: 'ハ + ゜ → パ', mnemonic: 'Katakana ハ ditambah lingkaran kecil maru (゜) menjadi "pa".', exampleWord: 'パン', exampleReading: 'pan', exampleMeaning: 'roti' },
  { kana: 'ピ', romaji: 'pi', row: 'H → P', strokes: 3, baseKana: 'ヒ', diacritic: 'maru', soundRule: 'ヒ + ゜ → ピ', mnemonic: 'Katakana ヒ diberi maru (゜) menjadi "pi".', exampleWord: 'ピアノ', exampleReading: 'piano', exampleMeaning: 'piano' },
  { kana: 'プ', romaji: 'pu', row: 'H → P', strokes: 2, baseKana: 'フ', diacritic: 'maru', soundRule: 'フ + ゜ → プ', mnemonic: 'Katakana フ diberi maru (゜) menjadi "pu".', exampleWord: 'プレゼント', exampleReading: 'purezento', exampleMeaning: 'hadiah' },
  { kana: 'ペ', romaji: 'pe', row: 'H → P', strokes: 2, baseKana: 'ヘ', diacritic: 'maru', soundRule: 'ヘ + ゜ → ペ', mnemonic: 'Katakana ヘ diberi maru (゜) menjadi "pe".', exampleWord: 'ペン', exampleReading: 'pen', exampleMeaning: 'pulpen' },
  { kana: 'ポ', romaji: 'po', row: 'H → P', strokes: 5, baseKana: 'ホ', diacritic: 'maru', soundRule: 'ホ + ゜ → ポ', mnemonic: 'Katakana ホ diberi maru (゜) menjadi "po".', exampleWord: 'ポスト', exampleReading: 'posuto', exampleMeaning: 'kotak pos' },
];
