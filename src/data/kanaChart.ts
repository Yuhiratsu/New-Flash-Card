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
  { kana: 'ヲ', romaji: 'wo', row: 'W / N', strokes: 3, mnemonic: 'Katakana partikel objek yang jarang dipakai.', exampleWord: 'ヲタク', exampleReading: 'otaku', exampleMeaning: 'penggemar berat' },
  { kana: 'ン', romaji: 'n', row: 'W / N', strokes: 2, mnemonic: 'Satu mata berkedip ke atas (bedakan dengan ソ).', exampleWord: 'パン', exampleReading: 'pan', exampleMeaning: 'roti' },
];
