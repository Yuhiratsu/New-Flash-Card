import { GrammarPoint } from '../types/flashcard';

export const JAPANESE_GRAMMAR_LIST: GrammarPoint[] = [
  {
    id: 'g-wa',
    title: 'は (wa) — Penanda Topik',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Topik] は [Keterangan]',
    summary: 'Menandai topik utama yang sedang dibicarakan dalam kalimat.',
    explanation:
      'Ditulis dengan huruf hiragana は (ha), tetapi saat berfungsi sebagai partikel topik selalu dibaca "wa". Artinya kira-kira "mengenai..." atau "kalau membicarakan...".',
    comparisonTip:
      'Bedakan dengan が (ga): は memperkenalkan topik umum atau hal yang sudah diketahui, sedangkan が menyoroti subjek spesifik atau informasi baru.',
    examples: [
      {
        japanese: '私はインドネシア人です。',
        reading: 'わたしはいんどねしあじんです。',
        romaji: 'Watashi wa Indoneshia-jin desu.',
        indonesian: 'Saya adalah orang Indonesia.',
      },
      {
        japanese: '今日はいい天気ですね。',
        reading: 'きょうはいいてんきですね。',
        romaji: 'Kyō wa ii tenki desu ne.',
        indonesian: 'Hari ini cuacanya cerah ya.',
      },
    ],
  },
  {
    id: 'g-ga',
    title: 'が (ga) — Penanda Subjek & Suka/Bisa',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Subjek] が [Kata Kerja / Kata Sifat]',
    summary: 'Menunjukkan pelaku aksi spesifik, keberadaan, atau objek dari kata suka/bisa.',
    explanation:
      'Digunakan saat menjawab pertanyaan "siapa/apa?" (informasi baru), menyatakan keberadaan (あります・います), atau bersama kata seperti 好き (suka), 上手 (mahir), dan わかる (mengerti).',
    examples: [
      {
        japanese: '猫がいます。',
        reading: 'ねこがいます。',
        romaji: 'Neko ga imasu.',
        indonesian: 'Ada kucing.',
      },
      {
        japanese: '私はラーメンが好きです。',
        reading: 'わたしはらーめんがすきです。',
        romaji: 'Watashi wa rāmen ga suki desu.',
        indonesian: 'Saya suka ramen.',
      },
    ],
  },
  {
    id: 'g-o',
    title: 'を (o) — Penanda Objek Langsung',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Objek] を [Kata Kerja Transitif]',
    summary: 'Menandai benda atau hal yang langsung dikenai tindakan.',
    explanation:
      'Ditulis dengan hiragana を (wo), namun dalam percakapan modern umumnya diucapkan "o". Selalu berdiri tepat di belakang objek yang dimakan, diminum, dibaca, atau dilihat.',
    examples: [
      {
        japanese: '水を飲みます。',
        reading: 'みずをのみます。',
        romaji: 'Mizu o nomimasu.',
        indonesian: 'Saya minum air.',
      },
      {
        japanese: '日本語を勉強します。',
        reading: 'にほんごをべんきょうします。',
        romaji: 'Nihongo o benkyō shimasu.',
        indonesian: 'Saya belajar bahasa Jepang.',
      },
    ],
  },
  {
    id: 'g-ni',
    title: 'に (ni) — Waktu, Tujuan, & Keberadaan',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Waktu / Tempat / Penerima] に',
    summary: 'Menunjukkan titik waktu spesifik, tempat keberadaan, atau arah tujuan akhir.',
    explanation:
      'Gunakan に untuk angka waktu spesifik (jam 7, hari Senin), penerima tindakan (memberi kepada teman), dan lokasi tempat sesuatu berada (bersama います・あります).',
    comparisonTip:
      'に untuk titik waktu/keberadaan diam, sedangkan で dipakai untuk tempat terjadinya suatu aktivitas.',
    examples: [
      {
        japanese: '七時に起きます。',
        reading: 'しちじにおきます。',
        romaji: 'Shichi-ji ni okimasu.',
        indonesian: 'Saya bangun pada jam tujuh.',
      },
      {
        japanese: '日本に行きます。',
        reading: 'にほんにいきます。',
        romaji: 'Nihon ni ikimasu.',
        indonesian: 'Saya pergi ke Jepang.',
      },
    ],
  },
  {
    id: 'g-de',
    title: 'で (de) — Tempat Aktivitas & Alat/Cara',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Tempat / Alat / Bahasa] で',
    summary: 'Menunjukkan lokasi tempat melakukan kegiatan, serta alat atau transportasi yang digunakan.',
    explanation:
      'Bisa diartikan "di" (ketika ada aksi seperti makan, belajar, bekerja) atau "dengan/menggunakan" (naik kereta, memakai sumpit, berbicara dalam bahasa Jepang).',
    examples: [
      {
        japanese: 'カフェでコーヒーを飲みます。',
        reading: 'かふぇでこーひーをのみます。',
        romaji: 'Kafe de kōhī o nomimasu.',
        indonesian: 'Saya minum kopi di kafe.',
      },
      {
        japanese: '新幹線で行きます。',
        reading: 'しんかんせんでいきます。',
        romaji: 'Shinkansen de ikimasu.',
        indonesian: 'Saya pergi naik Shinkansen.',
      },
    ],
  },
  {
    id: 'g-no',
    title: 'の (no) — Kepemilikan & Keterangan Benda',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Kata Benda A] の [Kata Benda B]',
    summary: 'Menghubungkan dua kata benda untuk menyatakan milik, asal, atau jenis.',
    explanation:
      'Bekerja seperti kata "milik/dari" dalam urutan terbalik dari bahasa Indonesia: 私の本 berarti "buku milik saya" (saya の buku).',
    examples: [
      {
        japanese: 'これは私の本です。',
        reading: 'これはわたしのほんです。',
        romaji: 'Kore wa watashi no hon desu.',
        indonesian: 'Ini adalah buku saya.',
      },
      {
        japanese: '日本語の先生です。',
        reading: 'にほんごのせんせいです。',
        romaji: 'Nihongo no sensei desu.',
        indonesian: 'Guru bahasa Jepang.',
      },
    ],
  },
  {
    id: 'g-e-to-mo',
    title: 'へ (e), と (to), & も (mo)',
    category: 'Partikel',
    level: 'N5',
    pattern: 'A へ (ke arah) · A と B (dan/bersama) · A も (juga)',
    summary: 'Tiga partikel praktis untuk arah perjalanan, kebersamaan, dan "juga".',
    explanation:
      'へ (dibaca "e") menekankan arah menuju suatu tempat. と berarti "dan" (menghubungkan benda secara lengkap) atau "bersama" seseorang. も menggantikan は/が/を untuk menyatakan "juga".',
    examples: [
      {
        japanese: '友達と東京へ行きます。',
        reading: 'ともだちととうきょうへいきます。',
        romaji: 'Tomodachi to Tōkyō e ikimasu.',
        indonesian: 'Saya pergi ke Tokyo bersama teman.',
      },
      {
        japanese: '私も行きたいです。',
        reading: 'わたしもいきたいです。',
        romaji: 'Watashi mo ikitai desu.',
        indonesian: 'Saya juga ingin pergi.',
      },
    ],
  },
  {
    id: 'g-kara-made',
    title: 'から (kara) & まで (made) — Dari & Sampai',
    category: 'Partikel',
    level: 'N5',
    pattern: '[Titik Awal] から [Titik Akhir] まで',
    summary: 'Menentukan rentang waktu atau jarak tempat dari awal hingga akhir.',
    explanation:
      'から berarti "dari" (waktu/tempat) dan juga "karena" bila diletakkan di akhir klausa alasan. まで berarti "sampai/hingga".',
    examples: [
      {
        japanese: '九時から五時まで働きます。',
        reading: 'くじからごじまではたらきます。',
        romaji: 'Ku-ji kara go-ji made hatarakimasu.',
        indonesian: 'Saya bekerja dari jam 9 sampai jam 5.',
      },
      {
        japanese: '家から駅まで歩きます。',
        reading: 'いえからえきまであるきます。',
        romaji: 'Ie kara eki made arukimasu.',
        indonesian: 'Saya berjalan kaki dari rumah ke stasiun.',
      },
    ],
  },
  {
    id: 'g-tai',
    title: '〜たいです (tai desu) — Ingin Melakukan',
    category: 'Pola Kalimat',
    level: 'N5',
    pattern: '[Akar Kata Kerja -masu] + たいです',
    summary: 'Mengungkapkan keinginan pribadi untuk melakukan sesuatu.',
    explanation:
      'Ganti akhiran ます pada kata kerja menjadi たいです. Contoh: 食べます (tabemasu) → 食べたいです (ingin makan).',
    examples: [
      {
        japanese: 'お寿司を食べたいです。',
        reading: 'おすしをたべたいです。',
        romaji: 'O-sushi o tabetai desu.',
        indonesian: 'Saya ingin makan sushi.',
      },
      {
        japanese: '富士山を見たいです。',
        reading: 'ふじさんをみたいです。',
        romaji: 'Fuji-san o mitai desu.',
        indonesian: 'Saya ingin melihat Gunung Fuji.',
      },
    ],
  },
  {
    id: 'g-te-iru',
    title: '〜ています (te imasu) — Sedang Berlangsung',
    category: 'Pola Kalimat',
    level: 'N5',
    pattern: '[Bentuk -te Kata Kerja] + います',
    summary: 'Menyatakan aktivitas yang sedang berlangsung atau kondisi yang menetap.',
    explanation:
      'Ubah kata kerja ke bentuk -te lalu tambahkan います. Dipakai baik untuk aksi saat ini ("sedang membaca") maupun status tempat tinggal/pekerjaan ("tinggal di Jakarta").',
    examples: [
      {
        japanese: '今、日本語を勉強しています。',
        reading: 'いま、にほんごをべんきょうしています。',
        romaji: 'Ima, nihongo o benkyō shite imasu.',
        indonesian: 'Sekarang saya sedang belajar bahasa Jepang.',
      },
      {
        japanese: 'ジャカルタに住んでいます。',
        reading: 'じゃかるたにすんでいます。',
        romaji: 'Jakaruta ni sunde imasu.',
        indonesian: 'Saya tinggal di Jakarta.',
      },
    ],
  },
  {
    id: 'g-te-kudasai',
    title: '〜てください (te kudasai) — Tolong Lakukan',
    category: 'Pola Kalimat',
    level: 'N5',
    pattern: '[Bentuk -te Kata Kerja] + ください',
    summary: 'Meminta atau mempersilakan seseorang melakukan sesuatu dengan sopan.',
    explanation:
      'Gabungkan kata kerja bentuk -te dengan ください (tolong/silakan). Sangat sering dipakai di kelas, restoran, atau saat bertanya arah.',
    examples: [
      {
        japanese: 'もう一度言ってください。',
        reading: 'もういちどいってください。',
        romaji: 'Mō ichido itte kudasai.',
        indonesian: 'Tolong katakan sekali lagi.',
      },
      {
        japanese: 'ここに名前を書いてください。',
        reading: 'ここになまえをかいてください。',
        romaji: 'Koko ni namae o kaite kudasai.',
        indonesian: 'Silakan tulis nama Anda di sini.',
      },
    ],
  },
  {
    id: 'g-koto-ga-dekiru',
    title: '〜ことができます — Bisa / Mampu',
    category: 'Pola Kalimat',
    level: 'N4',
    pattern: '[Kata Kerja Bentuk Kamus] + ことができます',
    summary: 'Menyatakan kemampuan atau izin untuk melakukan suatu hal.',
    explanation:
      'Ambil kata kerja bentuk kamus (dasar), lalu tambahkan ことができます. Artinya "bisa melakukan ...".',
    examples: [
      {
        japanese: 'ひらがなを読むことができます。',
        reading: 'ひらがなをよむことができます。',
        romaji: 'Hiragana o yomu koto ga dekimasu.',
        indonesian: 'Saya bisa membaca Hiragana.',
      },
      {
        japanese: 'ここで写真を撮ることができますか？',
        reading: 'ここでしゃしんをとることができますか？',
        romaji: 'Koko de shashin o toru koto ga dekimasu ka?',
        indonesian: 'Apakah boleh mengambil foto di sini?',
      },
    ],
  },
];
