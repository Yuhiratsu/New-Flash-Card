import { GrammarPoint } from '../types/flashcard';

export const JAPANESE_GRAMMAR_LIST: GrammarPoint[] = [
  // ==================== JLPT N5 ====================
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

  // ==================== JLPT N4 ====================
  {
    id: 'g-shika-nai',
    title: '〜しか〜ない — Hanya / Tidak Ada Selain',
    category: 'Partikel',
    level: 'N4',
    pattern: '[Kata Benda / Jumlah] + しか + [Kata Kerja Negatif]',
    summary: 'Menekankan makna "hanya" dengan nuansa jumlahnya sedikit atau terbatas.',
    explanation:
      'Partikel しか selalu harus berpasangan dengan bentuk negatif (〜ない / 〜ません). Nuansanya berbeda dengan だけ yang netral, karena しか menekankan rasa "cuma segitu".',
    comparisonTip:
      'だけ memakai kalimat positif (千円だけあります), sedangkan しか wajib memakai bentuk negatif (千円しかありません).',
    examples: [
      {
        japanese: '時間があまりないので、少ししか寝られません。',
        reading: 'じかんがあまりないので、すこししかねられません。',
        romaji: 'Jikan ga amari nai node, sukoshi shika neraremasen.',
        indonesian: 'Karena waktunya tidak banyak, saya hanya bisa tidur sebentar.',
      },
      {
        japanese: '財布に五百円しかありません。',
        reading: 'さいふにごひゃくえんしかありません。',
        romaji: 'Saifu ni gohyaku-en shika arimasen.',
        indonesian: 'Di dompet hanya ada 500 yen.',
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
  {
    id: 'g-nakereba-naranai',
    title: '〜なければなりません — Harus Melakukan',
    category: 'Pola Kalimat',
    level: 'N4',
    pattern: '[Kata Kerja Bentuk -nai tanpa い] + ければなりません',
    summary: 'Menyatakan kewajiban atau keharusan yang tidak bisa dihindari.',
    explanation:
      'Ubah kata kerja ke bentuk negatif -nai, hilangkan い di akhir, lalu tambahkan ければなりません (atau bentuk kasualnya 〜なきゃ / 〜ないと).',
    examples: [
      {
        japanese: '毎日薬を飲まなければなりません。',
        reading: 'まいにちくすりをのまなければなりません。',
        romaji: 'Mainichi kusuri o nomanakereba narimasen.',
        indonesian: 'Setiap hari harus minum obat.',
      },
      {
        japanese: '明日早く起きなければなりません。',
        reading: 'あしたはやくおきなければなりません。',
        romaji: 'Ashita hayaku okinakereba narimasen.',
        indonesian: 'Besok saya harus bangun pagi.',
      },
    ],
  },
  {
    id: 'g-temo-ii',
    title: '〜てもいいです — Boleh Melakukan',
    category: 'Pola Kalimat',
    level: 'N4',
    pattern: '[Kata Kerja Bentuk -te] + もいいですか',
    summary: 'Meminta izin atau menyatakan bahwa suatu tindakan diperbolehkan.',
    explanation:
      'Gabungkan kata kerja bentuk -te dengan もいいです. Dalam bentuk tanya (〜てもいいですか), artinya "bolehkah saya ...?".',
    comparisonTip:
      'Lawan katanya adalah 〜てはいけません (dilarang / tidak boleh melakukan).',
    examples: [
      {
        japanese: 'ここに座ってもいいですか。',
        reading: 'ここにすわってもいいですか。',
        romaji: 'Koko ni suwatte mo ii desu ka.',
        indonesian: 'Bolehkah saya duduk di sini?',
      },
      {
        japanese: '辞書を使ってもいいです。',
        reading: 'じしょをつかってもいいです。',
        romaji: 'Jisho o tsukatte mo ii desu.',
        indonesian: 'Anda boleh menggunakan kamus.',
      },
    ],
  },
  {
    id: 'g-nagara',
    title: '〜ながら — Sambil Melakukan',
    category: 'Pola Kalimat',
    level: 'N4',
    pattern: '[Akar Kata Kerja -masu] + ながら [Aksi Utama]',
    summary: 'Menunjukkan dua aktivitas yang dilakukan bersamaan oleh orang yang sama.',
    explanation:
      'Aksi utama selalu diletakkan di bagian belakang kalimat, sedangkan aksi pendampingnya menggunakan ながら di bagian depan.',
    examples: [
      {
        japanese: '音楽を聞きながら勉強します。',
        reading: 'おんがくをききながらべんきょうします。',
        romaji: 'Ongaku o kiki nagara benkyō shimasu.',
        indonesian: 'Saya belajar sambil mendengarkan musik.',
      },
      {
        japanese: 'コーヒーを飲みながら新聞を読みます。',
        reading: 'こーひーをのみながらしんぶんをよみます。',
        romaji: 'Kōhī o nomi nagara shinbun o yomimasu.',
        indonesian: 'Saya membaca koran sambil minum kopi.',
      },
    ],
  },
  {
    id: 'g-to-omoimasu',
    title: '〜と思います — Menurut Saya / Saya Pikir',
    category: 'Pola Kalimat',
    level: 'N4',
    pattern: '[Kalimat Bentuk Biasa] + と思います',
    summary: 'Menyampaikan pendapat, dugaan, atau perkiraan pribadi dengan lembut.',
    explanation:
      'Sebelum と, gunakan bentuk biasa (普通形 / futsuukei) seperti だ, ない, た, atau kata kerja bentuk kamus.',
    examples: [
      {
        japanese: '明日は雨が降ると思います。',
        reading: 'あしたはあめがふるとおもいます。',
        romaji: 'Ashita wa ame ga furu to omoimasu.',
        indonesian: 'Saya rasa besok akan turun hujan.',
      },
      {
        japanese: '日本語は面白いと思います。',
        reading: 'にほんごはおもしろいとおもいます。',
        romaji: 'Nihongo wa omoshiroi to omoimasu.',
        indonesian: 'Menurut saya bahasa Jepang itu menarik.',
      },
    ],
  },

  // ==================== JLPT N3 ====================
  {
    id: 'g-ni-yotte',
    title: 'によって / による — Tergantung pada / Oleh',
    category: 'Partikel',
    level: 'N3',
    pattern: '[Kata Benda] + によって / による + [Kata Benda]',
    summary: 'Menyatakan keragaman ("tergantung"), pelaku karya/aksi pasif ("oleh"), atau penyebab.',
    explanation:
      'Memiliki tiga fungsi utama: (1) berbeda-beda tergantung kondisi/orangnya, (2) pencipta karya dalam kalimat pasif, dan (3) cara atau sebab terjadinya sesuatu.',
    examples: [
      {
        japanese: '国によって文化が違います。',
        reading: 'くにによってぶんかがちがいます。',
        romaji: 'Kuni ni yotte bunka ga chigaimasu.',
        indonesian: 'Budaya berbeda-beda tergantung negaranya.',
      },
      {
        japanese: '台風によって電車が止まりました。',
        reading: 'たいふうによってでんしゃがとまりました。',
        romaji: 'Taifū ni yotte densha ga tomarimashita.',
        indonesian: 'Kereta berhenti akibat topan.',
      },
    ],
  },
  {
    id: 'g-bakari',
    title: '〜ばかり — Melulu / Baru Saja',
    category: 'Partikel',
    level: 'N3',
    pattern: '[Kata Benda / Bentuk -te] + ばかり ｜ [Bentuk -ta] + ばかり',
    summary: 'Menyatakan melakukan sesuatu terus-menerus, atau baru saja selesai dilakukan.',
    explanation:
      'Jika didahului kata benda atau bentuk -te, artinya "melulu / terus-menerus". Jika didahului bentuk lampau -ta, artinya "baru saja" (secara perasaan masih terasa baru).',
    examples: [
      {
        japanese: '弟はゲームばかりしています。',
        reading: 'おとうとはげーむばかりしています。',
        romaji: 'Otōto wa gēmu bakari shite imasu.',
        indonesian: 'Adik laki-laki saya main gim melulu.',
      },
      {
        japanese: '日本に来たばかりです。',
        reading: 'にほんにきたばかりです。',
        romaji: 'Nihon ni kita bakari desu.',
        indonesian: 'Saya baru saja datang ke Jepang.',
      },
    ],
  },
  {
    id: 'g-you-ni-suru',
    title: '〜ようにする — Berusaha / Membiasakan Diri',
    category: 'Pola Kalimat',
    level: 'N3',
    pattern: '[Kata Kerja Bentuk Kamus / -nai] + ようにする',
    summary: 'Menunjukkan usaha sadar untuk membiasakan atau menghindari sesuatu.',
    explanation:
      'Dipakai untuk target kebiasaan sehari-hari, misalnya berusaha tidur lebih awal atau berusaha tidak makan terlalu banyak gula.',
    comparisonTip:
      '〜ようになる berarti kemampuan/keadaan berubah secara alami ("akhirnya bisa"), sedangkan 〜ようにする berarti usaha sadar diri sendiri.',
    examples: [
      {
        japanese: '毎日野菜を食べるようにしています。',
        reading: 'まいにちやさいをたべるようにしています。',
        romaji: 'Mainichi yasai o taberu yō ni shite imasu.',
        indonesian: 'Saya berusaha makan sayur setiap hari.',
      },
      {
        japanese: '遅刻しないようにします。',
        reading: 'ちこくしないようにします。',
        romaji: 'Chikoku shinai yō ni shimasu.',
        indonesian: 'Saya akan berusaha agar tidak terlambat.',
      },
    ],
  },
  {
    id: 'g-koto-ni-naru',
    title: '〜ことになる / 〜ことにする — Diputuskan / Memutuskan',
    category: 'Pola Kalimat',
    level: 'N3',
    pattern: '[Bentuk Kamus / -nai] + ことになる・ことにする',
    summary: 'Membedakan keputusan dari pihak luar/aturan dengan keputusan diri sendiri.',
    explanation:
      '〜ことにする digunakan ketika Anda sendiri yang mengambil keputusan. 〜ことになる digunakan ketika keputusan datang dari perusahaan, sekolah, atau situasi luar.',
    examples: [
      {
        japanese: '来月、東京へ出張することになりました。',
        reading: 'らいげつ、とうきょうへしゅっちょうすることになりました。',
        romaji: 'Raigetsu, Tōkyō e shucchō suru koto ni narimashita.',
        indonesian: 'Sudah diputuskan bahwa bulan depan saya dinas ke Tokyo.',
      },
      {
        japanese: '毎朝ジョギングをすることにしました。',
        reading: 'まいあさじょぎんぐをすることにしました。',
        romaji: 'Maiasa jogingu o suru koto ni shimashita.',
        indonesian: 'Saya memutuskan untuk lari pagi setiap hari.',
      },
    ],
  },
  {
    id: 'g-te-miru',
    title: '〜てみる — Mencoba Melakukan',
    category: 'Pola Kalimat',
    level: 'N3',
    pattern: '[Kata Kerja Bentuk -te] + みる',
    summary: 'Mencoba melakukan sesuatu untuk melihat hasilnya atau merasakannya.',
    explanation:
      'Menggabungkan bentuk -te dengan kata kerja みる (melihat). Sangat alami dipakai saat mencoba makanan baru, mencoba pakaian, atau mencoba berbicara bahasa Jepang.',
    examples: [
      {
        japanese: 'この抹茶ケーキを食べてみてください。',
        reading: 'このまっちゃけーきをたべてみてください。',
        romaji: 'Kono matcha kēki o tabete mite kudasai.',
        indonesian: 'Cobalah makan kue matcha ini.',
      },
      {
        japanese: 'わからないので、先生に聞いてみます。',
        reading: 'わからないので、せんせいにきいてみます。',
        romaji: 'Wakaranai node, sensei ni kiite mimasu.',
        indonesian: 'Karena tidak mengerti, saya akan coba bertanya ke guru.',
      },
    ],
  },
  {
    id: 'g-tame-ni',
    title: '〜ために — Demi / Karena Tujuan',
    category: 'Pola Kalimat',
    level: 'N3',
    pattern: '[Bentuk Kamus] + ために ｜ [Kata Benda] + のために',
    summary: 'Menyatakan tujuan yang ingin dicapai ("demi") atau sebab ("karena").',
    explanation:
      'Jika diikuti kata kerja yang penuh kehendak, artinya "demi/untuk". Jika didahului kejadian di luar kendali atau kata benda, bisa bermakna "karena/akibat".',
    examples: [
      {
        japanese: '日本語が上手になるために、毎日練習します。',
        reading: 'にほんごがじょうずになるために、まいにちれんしゅうします。',
        romaji: 'Nihongo ga jōzu ni naru tame ni, mainichi renshū shimasu.',
        indonesian: 'Demi mahir berbahasa Jepang, saya berlatih setiap hari.',
      },
      {
        japanese: '家族のために一生懸命働きます。',
        reading: 'かぞくのためにいっしょうけんめいはたらきます。',
        romaji: 'Kazoku no tame ni isshōkenmei hatarakimasu.',
        indonesian: 'Saya bekerja keras demi keluarga.',
      },
    ],
  },

  // ==================== JLPT N2 ====================
  {
    id: 'g-ni-kanshite',
    title: '〜に関して（は） — Mengenai / Terkait',
    category: 'Partikel',
    level: 'N2',
    pattern: '[Kata Benda] + に関して / に関する + [Kata Benda]',
    summary: 'Ungkapan formal untuk memperkenalkan topik yang berkaitan dengan suatu hal.',
    explanation:
      'Lebih formal daripada について dan sering dipakai dalam berita, rapat bisnis, pengumuman resmi, atau esai.',
    examples: [
      {
        japanese: 'この件に関して、質問がありますか。',
        reading: 'このけんにかんして、しつもんがありますか。',
        romaji: 'Kono ken ni kanshite, shitsumon ga arimasu ka.',
        indonesian: 'Apakah ada pertanyaan mengenai hal ini?',
      },
      {
        japanese: '日本の歴史に関する本を読んでいます。',
        reading: 'にほんのれきしにかんするほんをよんでいます。',
        romaji: 'Nihon no rekishi ni kansuru hon o yonde imasu.',
        indonesian: 'Saya sedang membaca buku mengenai sejarah Jepang.',
      },
    ],
  },
  {
    id: 'g-o-hajime',
    title: '〜をはじめ（として） — Dimulai Dari / Antara Lain',
    category: 'Partikel',
    level: 'N2',
    pattern: '[Contoh Utama] + をはじめ + [Kelompok Lebih Luas]',
    summary: 'Menyebutkan satu contoh paling menonjol lalu mencakup hal-hal sejenis lainnya.',
    explanation:
      'Dipakai saat menyebutkan contoh perwakilan utama ("dimulai dari A, serta B dan lainnya..."). Umum dalam tulisan formal dan presentasi.',
    examples: [
      {
        japanese: '富士山をはじめ、日本には美しい山が多い。',
        reading: 'ふじさんをはじめ、にほんにはうつくしいやまがおおい。',
        romaji: 'Fuji-san o hajime, Nihon ni wa utsukushii yama ga ōi.',
        indonesian: 'Dimulai dari Gunung Fuji, Jepang memiliki banyak gunung yang indah.',
      },
    ],
  },
  {
    id: 'g-wake-ni-wa-ikanai',
    title: '〜わけにはいかない — Tidak Bisa Begitu Saja',
    category: 'Pola Kalimat',
    level: 'N2',
    pattern: '[Kata Kerja Bentuk Kamus / -nai] + わけにはいかない',
    summary: 'Tidak bisa melakukan (atau tidak bisa tidak melakukan) sesuatu karena norma sosial atau kondisi.',
    explanation:
      'Secara fisik mungkin bisa dilakukan, tetapi karena tanggung jawab, janji, atau akal sehat, hal itu tidak boleh atau tidak mungkin dilakukan.',
    examples: [
      {
        japanese: '明日は大切な試験があるので、休むわけにはいかない。',
        reading: 'あしたはたいせつなしけんがあるので、やすむわけにはいかない。',
        romaji: 'Ashita wa taisetsu na shiken ga aru node, yasumu wake ni wa ikanai.',
        indonesian: 'Karena besok ada ujian penting, saya tidak bisa begitu saja absen.',
      },
      {
        japanese: '約束したからには、行かないわけにはいかない。',
        reading: 'やくそくしたからには、いかないわけにはいかない。',
        romaji: 'Yakusoku shita kara ni wa, ikanai wake ni wa ikanai.',
        indonesian: 'Karena sudah berjanji, mau tidak mau saya harus pergi.',
      },
    ],
  },
  {
    id: 'g-ni-mo-kakawarazu',
    title: '〜にもかかわらず — Meskipun / Walaupun',
    category: 'Pola Kalimat',
    level: 'N2',
    pattern: '[Bentuk Biasa / Kata Benda] + にもかかわらず',
    summary: 'Menunjukkan hasil yang bertolak belakang dengan kondisi sebelumnya secara formal.',
    explanation:
      'Versi lebih formal dan tegas dari 〜のに. Cocok untuk laporan, berita, atau pernyataan yang menekankan kontras kuat.',
    examples: [
      {
        japanese: '大雨にもかかわらず、多くの人が集まった。',
        reading: 'おおあめにもかかわらず、おおくのひとがあつまった。',
        romaji: 'Ōame ni mo kakawarazu, ōku no hito ga atsumatta.',
        indonesian: 'Meskipun hujan deras, banyak orang tetap berkumpul.',
      },
    ],
  },
  {
    id: 'g-ni-tsurete',
    title: '〜につれて — Seiring Dengan',
    category: 'Pola Kalimat',
    level: 'N2',
    pattern: '[Kata Kerja Kamus / Kata Benda] + につれて',
    summary: 'Menyatakan perubahan kedua yang terjadi secara bertahap seiring perubahan pertama.',
    explanation:
      'Selalu menggambarkan perubahan berarah (bertambah, berkurang, menua, berkembang) yang berjalan seiring secara alami.',
    examples: [
      {
        japanese: '日本語が上達するにつれて、会話が楽しくなった。',
        reading: 'にほんごがじょうたつするにつれて、かいわがたのしくなった。',
        romaji: 'Nihongo ga jōtatsu suru ni tsurete, kaiwa ga tanoshiku natta.',
        indonesian: 'Seiring meningkatnya bahasa Jepang saya, percakapan menjadi makin menyenangkan.',
      },
    ],
  },
  {
    id: 'g-ni-chigainai',
    title: '〜に違いない — Pasti / Tidak Salah Lagi',
    category: 'Pola Kalimat',
    level: 'N2',
    pattern: '[Bentuk Biasa (tanpa だ)] + に違いない',
    summary: 'Menyatakan keyakinan kuat pembicara berdasarkan bukti atau alasan logis.',
    explanation:
      'Artinya "pasti..." atau "tidak diragukan lagi...". Lebih bersifat keyakinan pribadi berdasarkan situasi dibandingkan fakta mutlak.',
    examples: [
      {
        japanese: '毎日練習しているから、彼は合格するに違いない。',
        reading: 'まいにちれんしゅうしているから、かれはごうかくするにちがいない。',
        romaji: 'Mainichi renshū shite iru kara, kare wa gōkaku suru ni chigainai.',
        indonesian: 'Karena berlatih setiap hari, dia pasti akan lulus.',
      },
    ],
  },

  // ==================== JLPT N1 ====================
  {
    id: 'g-o-kawakiri-ni',
    title: '〜を皮切りに（して） — Diawali Dari / Sebagai Titik Awal',
    category: 'Partikel',
    level: 'N1',
    pattern: '[Peristiwa / Tempat Awal] + を皮切りに（して）',
    summary: 'Menandai peristiwa pertama yang memicu rangkaian kejadian serupa berikutnya.',
    explanation:
      'Banyak digunakan dalam berita, artikel bisnis, atau pengumuman tur/ekspansi ketika satu kegiatan menjadi pembuka bagi rangkaian kegiatan lain.',
    examples: [
      {
        japanese: '東京公演を皮切りに、全国ツアーが始まる。',
        reading: 'とうきょうこうえんをかわきりに、ぜんこくつあーがはじまる。',
        romaji: 'Tōkyō kōen o kawakiri ni, zenkoku tsuā ga hajimaru.',
        indonesian: 'Diawali dengan pertunjukan di Tokyo, tur nasional pun dimulai.',
      },
    ],
  },
  {
    id: 'g-ni-taru',
    title: '〜に足る / 〜に足りない — Layak / Tidak Layak Untuk',
    category: 'Partikel',
    level: 'N1',
    pattern: '[Kata Kerja Kamus / Kata Benda] + に足る・に足りない',
    summary: 'Menilai apakah sesuatu cukup bernilai atau pantas untuk dipercaya, dipuji, atau diperhatikan.',
    explanation:
      'Sering muncul bersama kata seperti 信頼 (kepercayaan), 尊敬 (rasa hormat), atau 注目 (perhatian). Bentuk negatifnya に足りない berarti "tidak layak / sepele".',
    examples: [
      {
        japanese: '彼は信頼に足る人物だ。',
        reading: 'かれはしんらいにたるじんぶつだ。',
        romaji: 'Kare wa shinrai ni taru jinbutsu da.',
        indonesian: 'Dia adalah sosok yang layak dipercaya.',
      },
    ],
  },
  {
    id: 'g-zaru-o-enai',
    title: '〜ざるを得ない — Mau Tidak Mau Harus',
    category: 'Pola Kalimat',
    level: 'N1',
    pattern: '[Kata Kerja Bentuk -nai tanpa ない] + ざるを得ない',
    summary: 'Terpaksa melakukan sesuatu walaupun sebenarnya tidak menginginkannya.',
    explanation:
      'Ungkapan sastra/formal dari 〜ないわけにはいかない. Catatan khusus: kata kerja する berubah menjadi せざるを得ない.',
    examples: [
      {
        japanese: '計画を見直さざるを得ない状況だ。',
        reading: 'けいかくをみなおさざるをえないじょうきょうだ。',
        romaji: 'Keikaku o minaosazaru o enai jōkyō da.',
        indonesian: 'Situasinya membuat kita mau tidak mau harus meninjau ulang rencana.',
      },
    ],
  },
  {
    id: 'g-o-yoginaku-sareru',
    title: '〜を余儀なくされる — Terpaksa Harus',
    category: 'Pola Kalimat',
    level: 'N1',
    pattern: '[Kata Benda] + を余儀なくされる',
    summary: 'Keadaan memaksa seseorang atau pihak tertentu mengubah rencana tanpa pilihan lain.',
    explanation:
      'Sangat sering dipakai dalam berita ekonomi, bencana, atau kebijakan perusahaan saat penundaan, pembatalan, atau penutupan tidak terhindarkan.',
    examples: [
      {
        japanese: '悪天候のため、イベントの中止を余儀なくされた。',
        reading: 'あくてんこうのため、いべんとのちゅうしをよぎなくされた。',
        romaji: 'Akutenkō no tame, ibento no chūshi o yoginaku sareta.',
        indonesian: 'Akibat cuaca buruk, acara tersebut terpaksa dibatalkan.',
      },
    ],
  },
  {
    id: 'g-tomo-naruto',
    title: '〜ともなると / 〜ともなれば — Kalau Sudah Mencapai Tahap',
    category: 'Pola Kalimat',
    level: 'N1',
    pattern: '[Kata Benda] + ともなると / ともなれば',
    summary: 'Menjelaskan konsekuensi alami ketika seseorang atau situasi mencapai level tertentu.',
    explanation:
      'Menekankan bahwa pada posisi, usia, musim, atau skala tersebut, hal tertentu wajar atau pasti terjadi.',
    examples: [
      {
        japanese: 'プロの選手ともなると、毎日の管理が厳しい。',
        reading: 'ぷろのせんしゅともなると、まいにちのかんりがきびしい。',
        romaji: 'Puro no senshu tomo naru to, mainichi no kanri ga kibishii.',
        indonesian: 'Kalau sudah menjadi atlet profesional, kedisiplinan sehari-harinya sangat ketat.',
      },
    ],
  },
  {
    id: 'g-kiwamarinai',
    title: '〜極まりない — Sangat Amat / Keterlaluan',
    category: 'Pola Kalimat',
    level: 'N1',
    pattern: '[Kata Sifat-na (tanpa な)] + 極まりない',
    summary: 'Menekankan sifat atau keadaan yang berada pada tingkat paling ekstrem.',
    explanation:
      'Sering digunakan dalam kritik, pernyataan tegas, atau ungkapan emosional yang sangat kuat seperti 失礼極まりない (sangat tidak sopan) atau 危険極まりない (amat sangat berbahaya).',
    examples: [
      {
        japanese: '確認せずに公開するのは無責任極まりない。',
        reading: 'かくにんせずにこうかいするのはむせきにんきわまりない。',
        romaji: 'Kakunin sezu ni kōkai suru no wa musekinin kiwamarinai.',
        indonesian: 'Memublikasikan tanpa memeriksa terlebih dahulu adalah tindakan yang amat sangat tidak bertanggung jawab.',
      },
    ],
  },
];
