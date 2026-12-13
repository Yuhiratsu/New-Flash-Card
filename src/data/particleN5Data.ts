import { GrammarPoint } from '../types/flashcard';

export interface ParticleQuickRow {
  nomor: number;
  partikel: string;
  fungsiUtama: string;
}

export interface ParticlePracticeQuestion {
  nomor: number;
  soal: string;
  pilihan: string[];
  jawabanBenar: string;
  kalimatLengkap: string;
  romaji: string;
  terjemahan: string;
  pembahasanIndonesia: string;
}

export const N5_PARTICLE_OVERVIEW = {
  "intro": "Partikel (助詞 / joshi) dalam bahasa Jepang adalah kata bantu pendek yang diletakkan di belakang kata benda, kata kerja, atau di akhir kalimat untuk menunjukkan peran kata tersebut dalam kalimat—misalnya siapa subjeknya, apa objeknya, di mana kejadian berlangsung, alat apa yang dipakai, hingga nuansa perasaan pembicara. Pada catatan ini dibahas 14 kelompok partikel dasar hingga menengah awal yang sangat penting untuk membentuk kalimat bahasa Jepang yang alami dan tepat.",
  "quickTable": [
    {
      "nomor": 1,
      "partikel": "が (ga)",
      "fungsiUtama": "Penanda subjek kata kerja & kata sifat, objek kata suka/ingin/bisa/paham, dan subjek dalam anak kalimat penjelas kata benda."
    },
    {
      "nomor": 2,
      "partikel": "は (wa)",
      "fungsiUtama": "Penanda topik pembicaraan, mengedepankan objek sebagai topik, penekanan kalimat negatif, dan perbandingan/kontras dua hal."
    },
    {
      "nomor": 3,
      "partikel": "を (o)",
      "fungsiUtama": "Penanda objek langsung kata kerja, tempat yang dilewati/dilalui, kendaraan yang dituruni, dan tempat asal keberangkatan (keluar dari)."
    },
    {
      "nomor": 4,
      "partikel": "に (ni)",
      "fungsiUtama": "Tempat keberadaan (います/あります), titik waktu spesifik, lawan arah tindakan, kata kerja khusus, arah tujuan, masuk tempat, frekuensi, dan tujuan pergi."
    },
    {
      "nomor": 5,
      "partikel": "で (de)",
      "fungsiUtama": "Tempat terjadinya aktivitas, alat/cara, bahan pembuat, alat transportasi, batas jumlah/harga paket/total, dan sebab/alasan."
    },
    {
      "nomor": 6,
      "partikel": "も & か・も (mo / ka-mo)",
      "fungsiUtama": "Menyatakan 'juga' atau 'keduanya' (menggantikan は/が/を), serta pola kata tanya + か (sesuatu/seseorang) dan kata tanya + も + negatif (tidak ada sama sekali)."
    },
    {
      "nomor": 7,
      "partikel": "に・で・へ・と・から + も",
      "fungsiUtama": "Menambahkan makna 'juga' pada partikel に, で, へ, と, から tanpa menghapus partikel aslinya."
    },
    {
      "nomor": 8,
      "partikel": "に・で・へ・と・から + は",
      "fungsiUtama": "Menambahkan は pada partikel に, で, へ, と, から untuk menandai topik, kontras, atau menegaskan kalimat negatif."
    },
    {
      "nomor": 9,
      "partikel": "から・まで (kara / made)",
      "fungsiUtama": "Menyatakan titik awal tempat/waktu ('dari/sejak') dan titik akhir tempat/waktu ('sampai/hingga')."
    },
    {
      "nomor": 10,
      "partikel": "と (to)",
      "fungsiUtama": "Menghubungkan kata benda secara lengkap ('dan'), teman melakukan aktivitas ('bersama'), dan lawan interaksi (bertemu, berbicara, menikah)."
    },
    {
      "nomor": 11,
      "partikel": "や・など (ya / nado)",
      "fungsiUtama": "Menyebutkan beberapa contoh benda saja dari banyak hal yang ada ('...dan... dan lain-lain')."
    },
    {
      "nomor": 12,
      "partikel": "か (ka)",
      "fungsiUtama": "Menyatakan pilihan ('atau'), kata tidak tentu (sesuatu/suatu tempat/seseorang), dan ketidakpastian ('tidak tahu apakah... / kapan / siapa...')."
    },
    {
      "nomor": 13,
      "partikel": "ね・よ (ne / yo)",
      "fungsiUtama": "Partikel akhir kalimat: ね untuk meminta persetujuan/konfirmasi ('...ya/kan?'), よ untuk memberi tahu informasi baru/menegaskan ('...lho!')."
    },
    {
      "nomor": 14,
      "partikel": "わ (wa)",
      "fungsiUtama": "Partikel akhir kalimat bernuansa lembut/feminin yang biasa dipakai perempuan saat berbicara santai dengan teman atau keluarga."
    }
  ],
  "comparisonTips": [
    "に vs で untuk tempat: Gunakan に untuk keberadaan statis (います/あります) atau menetap (すんでいます). Gunakan で untuk tempat terjadinya aktivitas/aksi (食べます, べんきょうします, はたらきます).",
    "も menggantikan は/が/を, tetapi menempel di belakang に/で/へ/と/から (menjadi にも, でも, へも, とも, からも).",
    "と vs や〜など: Gunakan と jika menyebutkan semua benda secara lengkap; gunakan や (dan など) jika hanya menyebutkan sebagian contoh dari banyak hal.",
    "で pada jumlah: Dipakai untuk paket/gabungan jumlah (3さつで500円, みんなで130人), tetapi TIDAK dipakai untuk hitungan satuan tunggal '1' (1こ100円, bukan 1こで100円).",
    "いっしょに tidak boleh dipakai bersama kata kerja あいます (bertemu): Cukup '[Orang] と あいます' atau '[Orang] に あいます'."
  ]
};

export const N5_PARTICLE_PRACTICE: ParticlePracticeQuestion[] = [
  {
    "nomor": 1,
    "soal": "山川さんは ぎんこう （　　） つとめています。",
    "pilihan": [
      "1. を",
      "2. に",
      "3. で",
      "4. が"
    ],
    "jawabanBenar": "2. に",
    "kalimatLengkap": "山川さんはぎんこうにつとめています。",
    "romaji": "Yamakawa-san wa ginkou ni tsutomete imasu.",
    "terjemahan": "Yamakawa bekerja di sebuah bank.",
    "pembahasanIndonesia": "Kata kerja つとめています (bekerja untuk/menjadi karyawan suatu instansi) selalu berpasangan dengan partikel に (lihat materi 4-1-D)."
  },
  {
    "nomor": 2,
    "soal": "このりょうりは とりにく （　　） つくりました。",
    "pilihan": [
      "1. で",
      "2. を",
      "3. が",
      "4. に"
    ],
    "jawabanBenar": "1. で",
    "kalimatLengkap": "このりょうりはとりにくでつくりました。",
    "romaji": "Kono ryouri wa toriniku de tsukurimashita.",
    "terjemahan": "Masakan ini dibuat dari daging ayam.",
    "pembahasanIndonesia": "Partikel で digunakan untuk menandai bahan baku atau bahan masakan sebelum つくりました (lihat materi 5-1-C)."
  },
  {
    "nomor": 3,
    "soal": "おとうとは 友だち （　　） あそんでいます。",
    "pilihan": [
      "1. が",
      "2. を",
      "3. と",
      "4. で"
    ],
    "jawabanBenar": "3. と",
    "kalimatLengkap": "おとうとは友だちとあそんでいます。",
    "romaji": "Otouto wa tomodachi to asonde imasu.",
    "terjemahan": "Adik laki-laki saya sedang bermain bersama teman.",
    "pembahasanIndonesia": "Partikel と digunakan setelah orang untuk menyatakan melakukan kegiatan 'bersama' seseorang (lihat materi 10-B)."
  },
  {
    "nomor": 4,
    "soal": "1週間 （　　） 2かい テストがあります。",
    "pilihan": [
      "1. に",
      "2. で",
      "3. は",
      "4. から"
    ],
    "jawabanBenar": "1. に",
    "kalimatLengkap": "1週間に2かいテストがあります。",
    "romaji": "Isshuukan ni nikai tesuto ga arimasu.",
    "terjemahan": "Dalam seminggu ada ujian 2 kali.",
    "pembahasanIndonesia": "Pola frekuensi per periode waktu adalah '[Rentang waktu] に [Jumlah] かい/ど' (lihat materi 4-2-G)."
  },
  {
    "nomor": 5,
    "soal": "駅まで じてんしゃ （　　） 行きました。",
    "pilihan": [
      "1. が",
      "2. から",
      "3. で",
      "4. (opsi keempat tidak terbaca pada dokumen sumber)"
    ],
    "jawabanBenar": "3. で",
    "kalimatLengkap": "駅までじてんしゃで行きました。",
    "romaji": "Eki made jitensha de ikimashita.",
    "terjemahan": "Saya pergi sampai ke stasiun naik sepeda.",
    "pembahasanIndonesia": "Partikel で digunakan setelah sarana transportasi ('じてんしゃ') bersama kata kerja pergi/datang/pulang (lihat materi 5-2-D)."
  },
  {
    "nomor": 6,
    "soal": "つよい かぜ （　　） ふいています。",
    "pilihan": [
      "1. は",
      "2. を",
      "3. に",
      "4. が"
    ],
    "jawabanBenar": "4. が",
    "kalimatLengkap": "つよいかぜがふいています。",
    "romaji": "Tsuyoi kaze ga fuite imasu.",
    "terjemahan": "Angin kencang sedang bertiup.",
    "pembahasanIndonesia": "Partikel が menandai subjek fenomena alam ('つよいかぜ') pada kata kerja intransitif ふいています (bertiup) (lihat materi 1-A)."
  },
  {
    "nomor": 7,
    "soal": "日ようびに こうえん （　　） さんぽします。",
    "pilihan": [
      "1. は",
      "2. に",
      "3. を",
      "4. が"
    ],
    "jawabanBenar": "3. を",
    "kalimatLengkap": "日ようびにこうえんをさんぽします。",
    "romaji": "Nichiyoubi ni kouen o sanpo shimasu.",
    "terjemahan": "Pada hari Minggu saya jalan-jalan santai di taman.",
    "pembahasanIndonesia": "Kata kerja gerak menyusuri tempat seperti さんぽします (jalan-jalan santai) menggunakan partikel を setelah tempatnya (lihat materi 3-B)."
  }
];

export const N5_PARTICLE_POINTS: GrammarPoint[] = [
  {
    "id": "g-partikel-1",
    "chapterNumber": 1,
    "bookPages": "54–55",
    "title": "1. が (ga)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Orang / Benda pelaku] + が + [Kata Kerja]",
    "summary": "Penanda subjek kata kerja & kata sifat, objek kata suka/ingin/bisa/paham, dan subjek dalam anak kalimat penjelas kata benda.",
    "explanation": "Partikel が menandai subjek utama dari kata kerja atau kata sifat, menandai objek perasaan/kemampuan (suka, benci, ingin, bisa, paham), serta menggantikan は di dalam anak kalimat yang menjelaskan kata benda.",
    "examples": [
      {
        "japanese": "さっき新しいメールが届きました。",
        "reading": "さっき あたらしい メール が とどきました。",
        "romaji": "Sakki atarashii meeru ga todokimashita.",
        "indonesian": "Barusan ada email baru yang masuk.",
        "note": "が menandai '新しいメール' (email baru) sebagai subjek yang mengalami kejadian '届きました' (tiba/masuk)."
      },
      {
        "japanese": "この店のラーメンはスープがとてもおいしいです。",
        "reading": "この みせ の ラーメン は スープ が とても おいしい です。",
        "romaji": "Kono mise no raamen wa suupu ga totemo oishii desu.",
        "indonesian": "Ramen di kedai ini kuahnya sangat enak.",
        "note": "が menandai 'スープ' (kuah) sebagai bagian spesifik yang dijelaskan oleh kata sifat 'おいしい' (enak)."
      }
    ],
    "subPoints": [
      {
        "code": "1-A",
        "title": "Penanda Subjek pada Kalimat Kata Kerja",
        "pattern": "[Orang / Benda pelaku] + が + [Kata Kerja]",
        "explanation": "Partikel が sering dipakai setelah pelaku (subjek) yang melakukan suatu aksi atau mengalami suatu peristiwa, seperti hujan turun, teman datang, atau keberadaan makhluk hidup/benda (います/あります). Ini sangat umum saat menyebutkan informasi baru atau kejadian yang baru saja/sedang terjadi.",
        "pdfExamples": [
          {
            "japanese": "あした友だちがうちに来ます。",
            "reading": "あした友だちがうちに来ます。",
            "romaji": "Ashita tomodachi ga uchi ni kimasu.",
            "indonesian": "Besok teman akan datang ke rumah saya."
          },
          {
            "japanese": "けさ雨がふりました。",
            "reading": "けさ雨がふりました。",
            "romaji": "Kesa ame ga furimashita.",
            "indonesian": "Tadi pagi hujan turun."
          },
          {
            "japanese": "あそこにいぬがいます。",
            "reading": "あそこにいぬがいます。",
            "romaji": "Asoko ni inu ga imasu.",
            "indonesian": "Di sana ada seekor anjing."
          }
        ],
        "newExamples": [
          {
            "japanese": "さっき新しいメールが届きました。",
            "reading": "さっき あたらしい メール が とどきました。",
            "romaji": "Sakki atarashii meeru ga todokimashita.",
            "indonesian": "Barusan ada email baru yang masuk.",
            "note": "が menandai '新しいメール' (email baru) sebagai subjek yang mengalami kejadian '届きました' (tiba/masuk)."
          },
          {
            "japanese": "今、外で鳥が鳴いています。",
            "reading": "いま、そと で とり が ないています。",
            "romaji": "Ima, soto de tori ga naite imasu.",
            "indonesian": "Sekarang, burung sedang berkicau di luar.",
            "note": "が menandai '鳥' (burung) sebagai pelaku kata kerja '鳴いています' (sedang berkicau)."
          }
        ]
      },
      {
        "code": "1-B",
        "title": "Penanda Subjek pada Kalimat Kata Sifat",
        "pattern": "([Topik] は) + [Kata Benda] + が + [Kata Sifat]",
        "explanation": "Pada kalimat yang menggambarkan sifat atau keadaan suatu benda/aspek (menggunakan kata sifat-i maupun kata sifat-na), kata benda tepat sebelum kata sifat biasanya diberi partikel が. Pola '[Topik] は [Aspek] が [Sifat]' juga sangat sering dipakai untuk menjelaskan ciri khas seseorang atau suatu tempat (misalnya: badannya tinggi, keretanya praktis).",
        "pdfExamples": [
          {
            "japanese": "空がくらいです。",
            "reading": "空がくらいです。",
            "romaji": "Sora ga kurai desu.",
            "indonesian": "Langitnya gelap."
          },
          {
            "japanese": "公園の花がきれいです。",
            "reading": "公園の花がきれいです。",
            "romaji": "Kouen no hana ga kirei desu.",
            "indonesian": "Bunga-bunga di taman indah."
          },
          {
            "japanese": "山下さんはせが高いです。",
            "reading": "山下さんはせが高いです。",
            "romaji": "Yamashita-san wa se ga takai desu.",
            "indonesian": "Saudara Yamashita badannya tinggi."
          },
          {
            "japanese": "東京はちかてつがべんりです。",
            "reading": "東京はちかてつがべんりです。",
            "romaji": "Toukyou wa chikatetsu ga benri desu.",
            "indonesian": "Di Tokyo, kereta bawah tanahnya praktis."
          }
        ],
        "newExamples": [
          {
            "japanese": "この店のラーメンはスープがとてもおいしいです。",
            "reading": "この みせ の ラーメン は スープ が とても おいしい です。",
            "romaji": "Kono mise no raamen wa suupu ga totemo oishii desu.",
            "indonesian": "Ramen di kedai ini kuahnya sangat enak.",
            "note": "が menandai 'スープ' (kuah) sebagai bagian spesifik yang dijelaskan oleh kata sifat 'おいしい' (enak)."
          },
          {
            "japanese": "ジャカルタは交通が多いです。",
            "reading": "ジャカルタ は こうつう が おおい です。",
            "romaji": "Jakaruta wa koutsuu ga ooi desu.",
            "indonesian": "Di Jakarta, lalu lintasnya padat/banyak.",
            "note": "が menandai '交通' (lalu lintas) sebelum kata sifat '多い' (banyak)."
          }
        ]
      },
      {
        "code": "1-C",
        "title": "Sebelum Kata Suka, Tidak Suka, dan Ingin (すき・きらい・ほしい)",
        "pattern": "[Orang] は + [Benda/Hal] + が + すきです / きらいです / ほしいです",
        "explanation": "Dalam bahasa Indonesia kita biasa menganggap 'kopi' pada 'saya suka kopi' sebagai objek. Namun dalam bahasa Jepang, kata すき (suka), きらい (tidak suka/benci), dan ほしい (ingin memiliki benda) berstatus kata sifat sehingga hal yang disukai/dibenci/diinginkan HARUS ditandai dengan が, bukan を.",
        "pdfExamples": [
          {
            "japanese": "兄はゴルフがすきです。",
            "reading": "兄はゴルフがすきです。",
            "romaji": "Ani wa gorufu ga suki desu.",
            "indonesian": "Kakak laki-laki saya suka golf."
          },
          {
            "japanese": "わたしはやさいがきらいです。",
            "reading": "わたしはやさいがきらいです。",
            "romaji": "Watashi wa yasai ga kirai desu.",
            "indonesian": "Saya tidak suka sayuran."
          },
          {
            "japanese": "わたしは大きいいえがほしいです。",
            "reading": "わたしは大きいいえがほしいです。",
            "romaji": "Watashi wa ookii ie ga hoshii desu.",
            "indonesian": "Saya ingin rumah yang besar."
          }
        ],
        "newExamples": [
          {
            "japanese": "妹は甘いケーキが大好きです。",
            "reading": "いもうと は あまい ケーキ が だいすき です。",
            "romaji": "Imouto wa amai keeki ga daisuki desu.",
            "indonesian": "Adik perempuan saya sangat suka kue yang manis.",
            "note": "が wajib dipakai sebelum '大好き' (sangat suka) untuk menandai hal yang disukai."
          },
          {
            "japanese": "わたしは新しいパソコンがほしいです。",
            "reading": "わたし は あたらしい パソコン が ほしい です。",
            "romaji": "Watashi wa atarashii pasokon ga hoshii desu.",
            "indonesian": "Saya ingin komputer/laptop baru.",
            "note": "が wajib dipakai sebelum 'ほしい' (ingin) untuk menandai benda yang diinginkan."
          }
        ]
      },
      {
        "code": "1-D",
        "title": "Sebelum Kata Bisa dan Paham (できる・わかる)",
        "pattern": "[Orang] は + [Kemampuan / Hal] + が + できます / わかります",
        "explanation": "Kata kerja できます (bisa/mampu) dan わかります (mengerti/paham) juga menggunakan partikel が di depannya, bukan を. Hal ini berlaku untuk bahasa, keterampilan, maupun makna suatu kata atau kalimat.",
        "pdfExamples": [
          {
            "japanese": "中山さんは中国語ができます。",
            "reading": "中山さんは中国語ができます。",
            "romaji": "Nakayama-san wa chuugokugo ga dekimasu.",
            "indonesian": "Saudara Nakayama bisa bahasa Mandarin."
          },
          {
            "japanese": "わたしはりょうりができません。",
            "reading": "わたしはりょうりができません。",
            "romaji": "Watashi wa ryouri ga dekimasen.",
            "indonesian": "Saya tidak bisa memasak."
          },
          {
            "japanese": "このかんじのいみがわかりますか。",
            "reading": "このかんじのいみがわかりますか。",
            "romaji": "Kono kanji no imi ga wakarimasu ka.",
            "indonesian": "Apakah kamu mengerti arti kanji ini?"
          },
          {
            "japanese": "日本人の言うことがよくわかりません。",
            "reading": "日本人の言うことがよくわかりません。",
            "romaji": "Nihonjin no iu koto ga yoku wakarimasen.",
            "indonesian": "Saya kurang paham apa yang dikatakan orang Jepang."
          }
        ],
        "newExamples": [
          {
            "japanese": "リナさんはピアノができます。",
            "reading": "リナさん は ピアノ が できます。",
            "romaji": "Rina-san wa piano ga dekimasu.",
            "indonesian": "Rina bisa bermain piano.",
            "note": "が dipakai di depan 'できます' untuk menunjukkan keahlian yang dikuasai."
          },
          {
            "japanese": "先生の説明がよくわかりました。",
            "reading": "せんせい の せつめい が よく わかりました。",
            "romaji": "Sensei no setsumei ga yoku wakarimashita.",
            "indonesian": "Saya mengerti dengan baik penjelasan guru.",
            "note": "が dipakai di depan 'わかりました' untuk menandai hal yang dipahami."
          }
        ]
      },
      {
        "code": "1-E",
        "title": "Menggantikan は di Dalam Anak Kalimat Penjelas Kata Benda (Kalimat Modifikasi)",
        "pattern": "[Subjek anak kalimat] + が + [Kata Kerja bentuk biasa] + [Kata Benda]",
        "explanation": "Ketika sebuah kalimat utuh dipakai untuk menjelaskan kata benda (seperti 'foto yang diambil oleh saya' atau 'masakan yang dibuat ibu'), subjek di dalam anak kalimat tersebut TIDAK boleh memakai は, melainkan harus diganti menjadi が. Contoh perubahan: わたしはしゃしんをとりました → わたしがとったしゃしん.",
        "pdfExamples": [
          {
            "japanese": "これはわたしがとったしゃしんです。",
            "reading": "これはわたしがとったしゃしんです。",
            "romaji": "Kore wa watashi ga totta shashin desu.",
            "indonesian": "Ini adalah foto yang saya ambil."
          },
          {
            "japanese": "母がつくるりょうりはおいしいです。",
            "reading": "母がつくるりょうりはおいしいです。",
            "romaji": "Haha ga tsukuru ryouri wa oishii desu.",
            "indonesian": "Masakan yang dibuat ibu enak."
          },
          {
            "japanese": "ゆみさんがすんでいるアパートは新しくてきれいです。",
            "reading": "ゆみさんがすんでいるアパートは新しくてきれいです。",
            "romaji": "Yumi-san ga sunde iru apaato wa atarashikute kirei desu.",
            "indonesian": "Apartemen tempat tinggal Yumi baru dan bersih/bagus."
          }
        ],
        "newExamples": [
          {
            "japanese": "これは兄が買った本です。",
            "reading": "これ は あに が かった ほん です。",
            "romaji": "Kore wa ani ga katta hon desu.",
            "indonesian": "Ini adalah buku yang dibeli kakak laki-laki saya.",
            "note": "Karena '兄が買った' menjelaskan kata benda '本', subjek '兄' menggunakan が, bukan は."
          },
          {
            "japanese": "友達が教えてくれたレストランへ行きました。",
            "reading": "ともだち が おしえて くれた レストラン へ いきました。",
            "romaji": "Tomodachi ga oshiete kureta resutoran e ikimashita.",
            "indonesian": "Saya pergi ke restoran yang direkomendasikan/diberi tahu teman.",
            "note": "が menandai '友達' sebagai subjek di dalam anak kalimat penjelas kata benda 'レストラン'."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-2",
    "chapterNumber": 2,
    "bookPages": "56–57",
    "title": "2. は (wa (ditulis dengan huruf hiragana は))",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Topik] + は + [Penjelasan mengenai topik]",
    "summary": "Penanda topik pembicaraan, mengedepankan objek sebagai topik, penekanan kalimat negatif, dan perbandingan/kontras dua hal.",
    "explanation": "Partikel は digunakan untuk menandai topik utama yang sedang dibicarakan, mengangkat objek menjadi topik, menegaskan bagian yang disangkal dalam kalimat negatif, serta membandingkan/mengontraskan dua hal.",
    "examples": [
      {
        "japanese": "わたしはインドネシア人です。",
        "reading": "わたし は インドネシアじん です。",
        "romaji": "Watashi wa Indoneshia-jin desu.",
        "indonesian": "Saya adalah orang Indonesia.",
        "note": "は menetapkan 'わたし' (saya) sebagai topik yang dijelaskan identitasnya."
      },
      {
        "japanese": "朝ごはんはいつも家で食べます。",
        "reading": "あさごはん は いつも いえ で たべます。",
        "romaji": "Asagohan wa itsumo ie de tabemasu.",
        "indonesian": "Kalau sarapan, saya selalu makan di rumah.",
        "note": "Aslinya '朝ごはんを食べます', lalu '朝ごはん' dijadikan topik sehingga を diganti は."
      }
    ],
    "subPoints": [
      {
        "code": "2-A",
        "title": "Penanda Topik Kalimat",
        "pattern": "[Topik] + は + [Penjelasan mengenai topik]",
        "explanation": "は diletakkan setelah kata yang menjadi topik (pokok pembicaraan), lalu bagian setelah は berfungsi menjelaskan topik tersebut. Dalam bahasa Indonesia, nuansanya mirip 'Adapun mengenai..., ...' atau 'Kalau soal..., ...'.",
        "pdfExamples": [
          {
            "japanese": "わたしは学生です。わたしは大学でべんきょうしています。",
            "reading": "わたしは学生です。わたしは大学でべんきょうしています。",
            "romaji": "Watashi wa gakusei desu. Watashi wa daigaku de benkyou shite imasu.",
            "indonesian": "Saya mahasiswa. Saya belajar di universitas."
          },
          {
            "japanese": "あの人は大山さんです。",
            "reading": "あの人は大山さんです。",
            "romaji": "Ano hito wa Ooyama-san desu.",
            "indonesian": "Orang itu adalah Pak/Bu Ooyama."
          },
          {
            "japanese": "大山さんは大学の先生です。",
            "reading": "大山さんは大学の先生です。",
            "romaji": "Ooyama-san wa daigaku no sensei desu.",
            "indonesian": "Pak/Bu Ooyama adalah dosen universitas."
          },
          {
            "japanese": "大山さんはえい語をおしえています。",
            "reading": "大山さんはえい語をおしえています。",
            "romaji": "Ooyama-san wa eigo o oshiete imasu.",
            "indonesian": "Pak/Bu Ooyama mengajar bahasa Inggris."
          }
        ],
        "newExamples": [
          {
            "japanese": "わたしはインドネシア人です。",
            "reading": "わたし は インドネシアじん です。",
            "romaji": "Watashi wa Indoneshia-jin desu.",
            "indonesian": "Saya adalah orang Indonesia.",
            "note": "は menetapkan 'わたし' (saya) sebagai topik yang dijelaskan identitasnya."
          },
          {
            "japanese": "この図書館は毎朝9時に開きます。",
            "reading": "この としょかん は まいあさ 9じ に あきます。",
            "romaji": "Kono toshokan wa maiasa kuji ni akimasu.",
            "indonesian": "Perpustakaan ini buka setiap pagi jam 9.",
            "note": "は menjadikan 'この図書館' sebagai pokok pembicaraan yang diterangkan jadwal bukanya."
          }
        ]
      },
      {
        "code": "2-B",
        "title": "Mengubah Objek (を) Menjadi Topik Kalimat (は)",
        "pattern": "<〜を〜(し)ます> ⇒ <〜は〜(し)ます>",
        "explanation": "Suatu kata benda yang aslinya merupakan objek kata kerja (ditandai を) bisa dipindahkan ke depan dan partikel を diganti menjadi は agar kata tersebut menjadi fokus/topik pembicaraan. Contoh: '学校でべんきょうをします' (Saya belajar di sekolah) → 'べんきょうは学校でします' (Kalau belajar, saya melakukannya di sekolah).",
        "pdfExamples": [
          {
            "japanese": "べんきょうは学校でします。",
            "reading": "べんきょうは学校でします。",
            "romaji": "Benkyou wa gakkou de shimasu.",
            "indonesian": "Kalau belajar, saya melakukannya di sekolah."
          },
          {
            "japanese": "A「今日そうじをします。」 B「じゃあ、せんたくは?」 A「せんたくはあしたします。」",
            "reading": "A「今日そうじをします。」 B「じゃあ、せんたくは?」 A「せんたくはあしたします。」",
            "romaji": "A: Kyou souji o shimasu. B: Jaa, sentaku wa? A: Sentaku wa ashita shimasu.",
            "indonesian": "A: Hari ini saya bersih-bersih. B: Kalau mencuci baju? A: Mencuci baju akan saya lakukan besok."
          },
          {
            "japanese": "ひらがなはぜんぶおぼえました。かんじはこれからべんきょうします。",
            "reading": "ひらがなはぜんぶおぼえました。かんじはこれからべんきょうします。",
            "romaji": "Hiragana wa zenbu oboemashita. Kanji wa kore kara benkyou shimasu.",
            "indonesian": "Hiragana sudah saya hafal semua. Kanji akan saya pelajari mulai sekarang."
          }
        ],
        "newExamples": [
          {
            "japanese": "朝ごはんはいつも家で食べます。",
            "reading": "あさごはん は いつも いえ で たべます。",
            "romaji": "Asagohan wa itsumo ie de tabemasu.",
            "indonesian": "Kalau sarapan, saya selalu makan di rumah.",
            "note": "Aslinya '朝ごはんを食べます', lalu '朝ごはん' dijadikan topik sehingga を diganti は."
          },
          {
            "japanese": "宿題はもう終わりました。レポートは夜書きます。",
            "reading": "しゅくだい は もう おわりました。レポート は よる かきます。",
            "romaji": "Shukudai wa mou owarimashita. Repooto wa yoru kakimasu.",
            "indonesian": "PR sudah selesai. Kalau laporan, akan saya tulis nanti malam.",
            "note": "レポート (yang aslinya objek 'レポートを書きます') diangkat menjadi topik dengan は."
          }
        ]
      },
      {
        "code": "2-C",
        "title": "Menandai Unsur yang Disangkal pada Kalimat Negatif",
        "pattern": "<〜が〜ない> / <〜を〜ない> ⇒ <〜は〜ない>",
        "explanation": "Dalam kalimat negatif (〜ません / 〜ではない), partikel が atau を sering diganti menjadi は. Penggantian ini memberi penegasan pada hal yang disangkal (sering menyiratkan 'kalau yang ini tidak, meski hal lain mungkin iya'). Contoh: 'にくを食べますか' → 'いいえ、にくは食べません'.",
        "pdfExamples": [
          {
            "japanese": "「にくを食べますか。」「いいえ、にくは食べません。」",
            "reading": "「にくを食べますか。」「いいえ、にくは食べません。」",
            "romaji": "'Niku o tabemasu ka.' 'Iie, niku wa tabemasen.'",
            "indonesian": "'Apakah kamu makan daging?' 'Tidak, saya tidak makan daging.'"
          },
          {
            "japanese": "わたしは車はもっていません。",
            "reading": "わたしは車はもっていません。",
            "romaji": "Watashi wa kuruma wa motte imasen.",
            "indonesian": "Saya tidak punya mobil."
          },
          {
            "japanese": "母はおんがくがすきです。でも、クラシックはすきではありません。",
            "reading": "母はおんがくがすきです。でも、クラシックはすきではありません。",
            "romaji": "Haha wa ongaku ga suki desu. Demo, kurashikku wa suki dewa arimasen.",
            "indonesian": "Ibu suka musik. Tetapi, beliau tidak suka musik klasik."
          }
        ],
        "newExamples": [
          {
            "japanese": "お酒は飲みませんが、お茶はよく飲みます。",
            "reading": "おさけ は のみません が、おちゃ は よく のみます。",
            "romaji": "Osake wa nomimasen ga, ocha wa yoku nomimasu.",
            "indonesian": "Saya tidak minum alkohol, tetapi sering minum teh.",
            "note": "を pada 'お酒を飲みます' diganti は karena kalimatnya negatif ('飲みません')."
          },
          {
            "japanese": "辛い料理はあまり好きではありません。",
            "reading": "からい りょうり は あまり すき では ありません。",
            "romaji": "Karai ryouri wa amari suki dewa arimasen.",
            "indonesian": "Saya kurang begitu suka masakan pedas.",
            "note": "が sebelum '好き' berubah menjadi は karena bentuknya negatif ('好きではありません')."
          }
        ]
      },
      {
        "code": "2-D",
        "title": "Membandingkan atau Mengontraskan Dua Hal (Kalimat Kontras)",
        "pattern": "X は 〜 が、Y は 〜",
        "explanation": "Ketika menggabungkan dua hal yang berlawanan atau berbeda dengan kata hubung が ('tetapi'), kedua hal yang dibandingkan (X dan Y) ditandai dengan partikel は. Contoh: 'バナナがすきです' + 'メロンがきらいです' → 'バナナはすきですが、メロンはきらいです'.",
        "pdfExamples": [
          {
            "japanese": "兄はスキーは上手ですが、テニスは下手です。",
            "reading": "兄はスキーは上手ですが、テニスは下手です。",
            "romaji": "Ani wa sukii wa jouzu desu ga, tenisu wa heta desu.",
            "indonesian": "Kakak saya jago bermain ski, tetapi payah bermain tenis."
          },
          {
            "japanese": "バナナはすきですが、メロンはきらいです。",
            "reading": "バナナはすきですが、メロンはきらいです。",
            "romaji": "Banana wa suki desu ga, meron wa kirai desu.",
            "indonesian": "Saya suka pisang, tetapi tidak suka melon."
          },
          {
            "japanese": "英語はわかりますが、中国語はわかりません。",
            "reading": "英語はわかりますが、中国語はわかりません。",
            "romaji": "Eigo wa wakarimasu ga, chuugokugo wa wakarimasen.",
            "indonesian": "Saya mengerti bahasa Inggris, tetapi tidak mengerti bahasa Mandarin."
          },
          {
            "japanese": "テニスはできますが、ゴルフはできません。",
            "reading": "テニスはできますが、ゴルフはできません。",
            "romaji": "Tenisu wa dekimasu ga, gorufu wa dekimasen.",
            "indonesian": "Saya bisa bermain tenis, tetapi tidak bisa bermain golf."
          }
        ],
        "newExamples": [
          {
            "japanese": "コーヒーは好きですが、紅茶はあまり好きではありません。",
            "reading": "コーヒー は すき です が、こうちゃ は あまり すき では ありません。",
            "romaji": "Koohii wa suki desu ga, koucha wa amari suki dewa arimasen.",
            "indonesian": "Saya suka kopi, tetapi kurang suka teh hitam.",
            "note": "は dipakai pada 'コーヒー' dan '紅茶' untuk mengontraskan dua minuman tersebut."
          },
          {
            "japanese": "ひらがなは書けますが、漢字はまだ難しいです。",
            "reading": "ひらがな は かけます が、かんじ は まだ むずかしい です。",
            "romaji": "Hiragana wa kakemasu ga, kanji wa mada muzukashii desu.",
            "indonesian": "Hiragana bisa saya tulis, tetapi kanji masih sulit.",
            "note": "は membandingkan kemampuan pada 'ひらがな' dengan kesulitan pada '漢字'."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-3",
    "chapterNumber": 3,
    "bookPages": "58–59",
    "title": "3. を (o (ditulis dengan huruf hiragana を / wo))",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Objek] + を + 読みます / 食べます / 休みます / しっています / dll.",
    "summary": "Penanda objek langsung kata kerja, tempat yang dilewati/dilalui, kendaraan yang dituruni, dan tempat asal keberangkatan (keluar dari).",
    "explanation": "Partikel を tidak hanya menandai objek langsung kata kerja, tetapi juga tempat yang dilalui saat bergerak, kendaraan yang dituruni (おります), serta tempat yang ditinggalkan/dikeluari (出ます).",
    "examples": [
      {
        "japanese": "毎晩寝る前に音楽を聴きます。",
        "reading": "まいばん ねる まえ に おんがく を ききます。",
        "romaji": "Maiban neru mae ni ongaku o kikimasu.",
        "indonesian": "Setiap malam sebelum tidur saya mendengarkan musik.",
        "note": "を menandai '音楽' (musik) sebagai objek langsung dari kata kerja '聴きます' (mendengarkan)."
      },
      {
        "japanese": "毎朝川のそばの道を走ります。",
        "reading": "まいあさ かわ の そば の みち を はしります。",
        "romaji": "Maiasa kawa no soba no michi o hashirimasu.",
        "indonesian": "Setiap pagi saya berlari menyusuri jalan di dekat sungai.",
        "note": "を dipakai setelah '道' karena merupakan rute yang dilalui saat berlari ('走ります')."
      }
    ],
    "subPoints": [
      {
        "code": "3-A",
        "title": "Penanda Objek Langsung Kata Kerja Transitif",
        "pattern": "[Objek] + を + 読みます / 食べます / 休みます / しっています / dll.",
        "explanation": "Fungsi paling dasar dari を adalah menandai benda, orang, atau hal yang dikenai langsung oleh tindakan kata kerja. Perhatikan bahwa dalam bahasa Jepang, 'libur/absen dari kantor/sekolah' juga memakai を (会社を休みます).",
        "pdfExamples": [
          {
            "japanese": "毎あさパンとたまごを食べます。",
            "reading": "毎あさパンとたまごを食べます。",
            "romaji": "Maiasa pan to tamago o tabemasu.",
            "indonesian": "Setiap pagi saya makan roti dan telur."
          },
          {
            "japanese": "キムさんは日本語の本をたくさん読みます。",
            "reading": "キムさんは日本語の本をたくさん読みます。",
            "romaji": "Kimu-san wa nihongo no hon o takusan yomimasu.",
            "indonesian": "Kim membaca banyak buku bahasa Jepang."
          },
          {
            "japanese": "かぜをひいて会社を休みました。",
            "reading": "かぜをひいて会社を休みました。",
            "romaji": "Kaze o hiite kaisha o yasumimashita.",
            "indonesian": "Saya masuk angin lalu libur (tidak masuk) kerja."
          },
          {
            "japanese": "あの人をしっていますか。",
            "reading": "あの人をしっていますか。",
            "romaji": "Ano hito o shitte imasu ka.",
            "indonesian": "Apakah kamu mengenal orang itu?"
          }
        ],
        "newExamples": [
          {
            "japanese": "毎晩寝る前に音楽を聴きます。",
            "reading": "まいばん ねる まえ に おんがく を ききます。",
            "romaji": "Maiban neru mae ni ongaku o kikimasu.",
            "indonesian": "Setiap malam sebelum tidur saya mendengarkan musik.",
            "note": "を menandai '音楽' (musik) sebagai objek langsung dari kata kerja '聴きます' (mendengarkan)."
          },
          {
            "japanese": "熱があったので、今日学校を休みました。",
            "reading": "ねつ が あった ので、きょう がっこう を やすみました。",
            "romaji": "Netsu ga atta node, kyou gakkou o yasumimashita.",
            "indonesian": "Karena demam, hari ini saya tidak masuk sekolah.",
            "note": "を menandai '学校' sebagai objek dari kata kerja '休みます' (libur/absen dari)."
          }
        ]
      },
      {
        "code": "3-B",
        "title": "Penanda Tempat yang Dilalui / Dilewati Saat Bergerak",
        "pattern": "[Jalan / Tempat] + を + あるきます / わたります / さんぽします / はしります / とびます",
        "explanation": "Jika kata kerjanya berupa gerakan melintasi atau menyusuri suatu ruang—seperti berjalan (あるきます), menyeberang (わたります), berjalan-jalan santai (さんぽします), berlari (はしります), atau terbang (とびます)—tempat yang dilalui tersebut ditandai dengan を, BUKAN で.",
        "pdfExamples": [
          {
            "japanese": "この道をあるいて学校へ行きます。",
            "reading": "この道をあるいて学校へ行きます。",
            "romaji": "Kono michi o aruite gakkou e ikimasu.",
            "indonesian": "Saya berjalan melewati jalan ini menuju sekolah."
          },
          {
            "japanese": "あのはしをわたります。びょういんは左がわにあります。",
            "reading": "あのはしをわたります。びょういんは左がわにあります。",
            "romaji": "Ano hashi o watarimasu. Byouin wa hidarigawa ni arimasu.",
            "indonesian": "Seberangi jembatan itu. Rumah sakitnya ada di sebelah kiri."
          },
          {
            "japanese": "いぬといっしょにこうえんをさんぽしました。",
            "reading": "いぬといっしょにこうえんをさんぽしました。",
            "romaji": "Inu to issho ni kouen o sanpo shimashita.",
            "indonesian": "Saya jalan-jalan di taman bersama anjing."
          },
          {
            "japanese": "とりになって空をとびたいです。",
            "reading": "とりになって空をとびたいです。",
            "romaji": "Tori ni natte sora o tobitai desu.",
            "indonesian": "Saya ingin menjadi burung dan terbang di langit."
          }
        ],
        "newExamples": [
          {
            "japanese": "毎朝川のそばの道を走ります。",
            "reading": "まいあさ かわ の そば の みち を はしります。",
            "romaji": "Maiasa kawa no soba no michi o hashirimasu.",
            "indonesian": "Setiap pagi saya berlari menyusuri jalan di dekat sungai.",
            "note": "を dipakai setelah '道' karena merupakan rute yang dilalui saat berlari ('走ります')."
          },
          {
            "japanese": "そこの交差点を渡ってください。",
            "reading": "そこ の こうさてん を わたって ください。",
            "romaji": "Soko no kousaten o watatte kudasai.",
            "indonesian": "Tolong seberangi persimpangan di situ.",
            "note": "を menandai '交差点' (persimpangan) sebagai tempat yang diseberangi ('渡ります')."
          }
        ]
      },
      {
        "code": "3-C",
        "title": "Menandai Kendaraan yang Dituruni (おります)",
        "pattern": "[電車 / バス / 車 / dll.] + を + おります",
        "explanation": "Saat naik kendaraan digunakan partikel に (電車にのります), tetapi saat TURUN dari kendaraan digunakan partikel を (電車をおります). Bayangkan を sebagai gerak 'meninggalkan' kendaraan tersebut.",
        "pdfExamples": [
          {
            "japanese": "新宿で電車をおります。",
            "reading": "新宿で電車をおります。",
            "romaji": "Shinjuku de densha o orimasu.",
            "indonesian": "Turun dari kereta di Shinjuku."
          },
          {
            "japanese": "ちかてつをおりて、バスにのります。",
            "reading": "ちかてつをおりて、バスにのります。",
            "romaji": "Chikatetsu o orite, basu ni norimasu.",
            "indonesian": "Turun dari kereta bawah tanah, lalu naik bus."
          },
          {
            "japanese": "バスをおりて、5分くらいあるきます。",
            "reading": "バスをおりて、5分くらいあるきます。",
            "romaji": "Basu o orite, gofun kurai arukimasu.",
            "indonesian": "Turun dari bus, lalu berjalan kaki sekitar 5 menit."
          }
        ],
        "newExamples": [
          {
            "japanese": "次の駅で新幹線をおります。",
            "reading": "つぎ の えき で しんかんせん を おります。",
            "romaji": "Tsugi no eki de shinkansen o orimasu.",
            "indonesian": "Saya akan turun dari Shinkansen di stasiun berikutnya.",
            "note": "を dipakai sebelum kata kerja 'おります' untuk menandai kendaraan yang dituruni."
          },
          {
            "japanese": "ホテルの前でタクシーをおりました。",
            "reading": "ホテル の まえ で タクシー を おりました。",
            "romaji": "Hoteru no mae de takushii o orimashita.",
            "indonesian": "Saya turun dari taksi di depan hotel.",
            "note": "を menandai 'タクシー' sebagai kendaraan tempat kita turun."
          }
        ]
      },
      {
        "code": "3-D",
        "title": "Menandai Tempat Asal yang Ditinggalkan / Keluar Dari (出ます)",
        "pattern": "[Tempat] + を + 出ます (でます)",
        "explanation": "Sebelum kata kerja 出ます (keluar dari / berangkat meninggalkan suatu tempat), gunakan partikel を. Lawan katanya adalah 入ります (masuk ke) yang memakai partikel に.",
        "pdfExamples": [
          {
            "japanese": "毎あさ8時にいえを出ます。",
            "reading": "毎あさ8時にいえを出ます。",
            "romaji": "Maiasa hachiji ni ie o demasu.",
            "indonesian": "Setiap pagi jam 8 saya berangkat keluar dari rumah."
          },
          {
            "japanese": "しごとがおわって、会社を出ました。",
            "reading": "しごとがおわって、会社を出ました。",
            "romaji": "Shigoto ga owatte, kaisha o demashita.",
            "indonesian": "Setelah pekerjaan selesai, saya keluar meninggalkan kantor."
          },
          {
            "japanese": "トイレはこのへやを出て、左がわにあります。",
            "reading": "トイレはこのへやを出て、左がわにあります。",
            "romaji": "Toire wa kono heya o dete, hidarigawa ni arimasu.",
            "indonesian": "Toilet ada di sebelah kiri setelah keluar dari ruangan ini."
          }
        ],
        "newExamples": [
          {
            "japanese": "会議が終わったら、すぐ会議室を出ました。",
            "reading": "かいぎ が おわったら、すぐ かいぎしつ を でました。",
            "romaji": "Kaigi ga owattara, sugu kaigishitsu o demashita.",
            "indonesian": "Setelah rapat selesai, saya langsung keluar dari ruang rapat.",
            "note": "を dipakai sebelum '出ました' untuk menandai tempat yang ditinggalkan ('会議室')."
          },
          {
            "japanese": "あしたは早いので、6時にホテルを出ます。",
            "reading": "あした は はやい ので、6じ に ホテル を でます。",
            "romaji": "Ashita wa hayai node, rokuji ni hoteru o demasu.",
            "indonesian": "Karena besok pagi sekali, saya berangkat keluar dari hotel jam 6.",
            "note": "を menandai 'ホテル' sebagai tempat titik berangkat ('出ます')."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-4",
    "chapterNumber": 4,
    "bookPages": "60–63 (Bagian 4-1 & 4-2)",
    "title": "4. に (ni)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Tempat] + に + います / あります",
    "summary": "Tempat keberadaan (います/あります), titik waktu spesifik, lawan arah tindakan, kata kerja khusus, arah tujuan, masuk tempat, frekuensi, dan tujuan pergi.",
    "explanation": "Partikel に adalah salah satu partikel paling serbaguna: menandai tempat keberadaan, titik waktu spesifik, lawan arah tindakan, pasangan kata kerja khusus (bertemu/tinggal/naik/bekerja di/menulis di/duduk), arah tujuan, masuk ke tempat, frekuensi per periode waktu, serta tujuan saat pergi/datang/pulang.",
    "examples": [
      {
        "japanese": "机の上に辞書があります。",
        "reading": "つくえ の うえ に じしょ が あります。",
        "romaji": "Tsukue no ue ni jisho ga arimasu.",
        "indonesian": "Di atas meja ada kamus.",
        "note": "に menandai lokasi keberadaan benda ('机の上') bersama kata kerja 'あります'."
      },
      {
        "japanese": "土曜日に友達と買い物に行きます。",
        "reading": "どようび に ともだち と かいもの に いきます。",
        "romaji": "Doyoubi ni tomodachi to kaimono ni ikimasu.",
        "indonesian": "Pada hari Sabtu saya pergi berbelanja bersama teman.",
        "note": "に menandai hari spesifik ('土曜日') kapan kegiatan dilakukan."
      }
    ],
    "subPoints": [
      {
        "code": "4-1-A",
        "title": "Penanda Tempat Keberadaan (います / あります)",
        "pattern": "[Tempat] + に + います / あります",
        "explanation": "Untuk menyatakan di mana orang, hewan, atau benda BERADA (tidak melakukan aksi, hanya eksis), gunakan partikel に setelah nama tempat. Ingat: います untuk makhluk hidup, あります untuk benda mati/tumbuhan/bangunan.",
        "pdfExamples": [
          {
            "japanese": "駅の前にデパートがあります。",
            "reading": "駅の前にデパートがあります。",
            "romaji": "Eki no mae ni depaato ga arimasu.",
            "indonesian": "Di depan stasiun ada department store."
          },
          {
            "japanese": "わたしのかぞくは香港にいます。",
            "reading": "わたしのかぞくは香港にいます。",
            "romaji": "Watashi no kazoku wa Honkon ni imasu.",
            "indonesian": "Keluarga saya berada di Hong Kong."
          },
          {
            "japanese": "会社は横浜にあります。",
            "reading": "会社は横浜にあります。",
            "romaji": "Kaisha wa Yokohama ni arimasu.",
            "indonesian": "Perusahaan saya ada di Yokohama."
          }
        ],
        "newExamples": [
          {
            "japanese": "机の上に辞書があります。",
            "reading": "つくえ の うえ に じしょ が あります。",
            "romaji": "Tsukue no ue ni jisho ga arimasu.",
            "indonesian": "Di atas meja ada kamus.",
            "note": "に menandai lokasi keberadaan benda ('机の上') bersama kata kerja 'あります'."
          },
          {
            "japanese": "先生は今、職員室にいます。",
            "reading": "せんせい は いま、しょくいんしつ に います。",
            "romaji": "Sensei wa ima, shokuinshitsu ni imasu.",
            "indonesian": "Guru sekarang berada di ruang guru.",
            "note": "に menandai lokasi keberadaan orang ('職員室') bersama kata kerja 'います'."
          }
        ]
      },
      {
        "code": "4-1-B",
        "title": "Penanda Titik Waktu Spesifik",
        "pattern": "[〜時 / 〜日 / 〜月 / 〜年 / Hari] + に + 〜(し)ます",
        "explanation": "Partikel に diletakkan setelah keterangan waktu yang spesifik atau berangka/bernama hari (jam, tanggal, hari Senin–Minggu, bulan, tahun). Catatan: kata waktu relatif seperti 今日 (hari ini), あした (besok), 毎日 (setiap hari), きのう (kemarin) TIDAK memakai に.",
        "pdfExamples": [
          {
            "japanese": "毎日6時にいえにかえります。",
            "reading": "毎日6時にいえにかえります。",
            "romaji": "Mainichi rokuji ni ie ni kaerimasu.",
            "indonesian": "Setiap hari saya pulang ke rumah jam 6."
          },
          {
            "japanese": "ゆうべ12時にねました。",
            "reading": "ゆうべ12時にねました。",
            "romaji": "Yuube juuniji ni nemashita.",
            "indonesian": "Tadi malam saya tidur jam 12."
          },
          {
            "japanese": "日ようびにえいがを見に行きます。",
            "reading": "日ようびにえいがを見に行きます。",
            "romaji": "Nichiyoubi ni eiga o mi ni ikimasu.",
            "indonesian": "Hari Minggu saya akan pergi menonton film."
          },
          {
            "japanese": "毎週金ようびにテストがあります。",
            "reading": "毎週金ようびにテストがあります。",
            "romaji": "Maishuu kinyoubi ni tesuto ga arimasu.",
            "indonesian": "Setiap hari Jumat ada ujian."
          },
          {
            "japanese": "来月の3日にあねが中国に行きます。",
            "reading": "来月の3日にあねが中国に行きます。",
            "romaji": "Raigetsu no mikka ni ane ga Chuugoku ni ikimasu.",
            "indonesian": "Tanggal 3 bulan depan kakak perempuan saya pergi ke Tiongkok."
          },
          {
            "japanese": "今年4月に日本へ来ました。",
            "reading": "今年4月に日本へ来ました。",
            "romaji": "Kotoshi shigatsu ni Nihon e kimashita.",
            "indonesian": "Bulan April tahun ini saya datang ke Jepang."
          },
          {
            "japanese": "わたしは1975年に生まれました。",
            "reading": "わたしは1975年に生まれました。",
            "romaji": "Watashi wa sen-kyuuhyaku-nanajuugonen ni umaremashita.",
            "indonesian": "Saya lahir pada tahun 1975."
          }
        ],
        "newExamples": [
          {
            "japanese": "土曜日に友達と買い物に行きます。",
            "reading": "どようび に ともだち と かいもの に いきます。",
            "romaji": "Doyoubi ni tomodachi to kaimono ni ikimasu.",
            "indonesian": "Pada hari Sabtu saya pergi berbelanja bersama teman.",
            "note": "に menandai hari spesifik ('土曜日') kapan kegiatan dilakukan."
          },
          {
            "japanese": "会議は午後2時半に始まります。",
            "reading": "かいぎ は ごご 2じはん に はじまります。",
            "romaji": "Kaigi wa gogo nijihan ni hajimarimasu.",
            "indonesian": "Rapat dimulai pada pukul 2.30 siang.",
            "note": "に menandai titik jam spesifik ('午後2時半') dimulainya rapat."
          }
        ]
      },
      {
        "code": "4-1-C",
        "title": "Penanda Orang yang Menjadi Sasaran/Penerima Tindakan",
        "pattern": "[Orang] + に + 書きます / 聞きます / かけます / おしえます / dll.",
        "explanation": "Ketika sebuah tindakan ditujukan KEPADA seseorang—seperti menulis surat kepada ibu, bertanya kepada guru, menelepon teman, atau mengajar kepada orang asing—orang yang menjadi tujuan/sasaran tersebut ditandai dengan に.",
        "pdfExamples": [
          {
            "japanese": "いもうとは母にてがみを書きました。",
            "reading": "いもうとは母にてがみを書きました。",
            "romaji": "Imouto wa haha ni tegami o kakimashita.",
            "indonesian": "Adik perempuan saya menulis surat kepada ibu."
          },
          {
            "japanese": "わからないことばのいみを先生に聞きました。",
            "reading": "わからないことばのいみを先生に聞きました。",
            "romaji": "Wakaranai kotoba no imi o sensei ni kikimashita.",
            "indonesian": "Saya menanyakan arti kata yang tidak saya pahami kepada guru."
          },
          {
            "japanese": "ともだちに電話をかけました。",
            "reading": "ともだちに電話をかけました。",
            "romaji": "Tomodachi ni denwa o kakemashita.",
            "indonesian": "Saya menelepon teman."
          },
          {
            "japanese": "南先生は外国人に日本語をおしえています。",
            "reading": "南先生は外国人に日本語をおしえています。",
            "romaji": "Minami-sensei wa gaikokujin ni nihongo o oshiete imasu.",
            "indonesian": "Guru Minami mengajar bahasa Jepang kepada orang asing."
          }
        ],
        "newExamples": [
          {
            "japanese": "母の日に母に花をあげました。",
            "reading": "はは の ひ に はは に はな を あげました。",
            "romaji": "Haha no hi ni haha ni hana o agemashita.",
            "indonesian": "Pada Hari Ibu saya memberikan bunga kepada ibu.",
            "note": "に kedua setelah '母' menandai penerima bunga."
          },
          {
            "japanese": "駅員さんに道を聞きました。",
            "reading": "えきいんさん に みち を ききました。",
            "romaji": "Ekiin-san ni michi o kikimashita.",
            "indonesian": "Saya bertanya jalan kepada petugas stasiun.",
            "note": "に menandai '駅員さん' sebagai orang yang ditanyai ('聞きました')."
          }
        ]
      },
      {
        "code": "4-1-D",
        "title": "Pasangan Tetap dengan Kata Kerja Tertentu",
        "pattern": "[Orang] に あいます / [Tempat] に すんでいます / [Kendaraan] に のります / [Perusahaan] に つとめています / [Kertas] に 書きます / [Kursi] に すわります",
        "explanation": "Ada enam kata kerja penting pada materi ini yang secara khusus selalu berpasangan dengan に, meskipun dalam bahasa Indonesia kadang terasa seperti objek atau tempat aktivitas: (1) あいます = bertemu, (2) すんでいます = tinggal menetap, (3) のります = naik kendaraan, (4) つとめています = bekerja di/menjadi karyawan perusahaan, (5) 書きます = menulis di permukaan kertas/buku, (6) すわります = duduk di kursi. Hafalkan pasangan kata kerja ini agar tidak tertukar dengan を atau で!",
        "pdfExamples": [
          {
            "japanese": "きのうわたしは西川さんにあいました。",
            "reading": "きのうわたしは西川さんにあいました。",
            "romaji": "Kinou watashi wa Nishikawa-san ni aimashita.",
            "indonesian": "Kemarin saya bertemu dengan Nishikawa-san."
          },
          {
            "japanese": "わたしは今東京にすんでいます。",
            "reading": "わたしは今東京にすんでいます。",
            "romaji": "Watashi wa ima Toukyou ni sunde imasu.",
            "indonesian": "Saya sekarang tinggal di Tokyo."
          },
          {
            "japanese": "あにはUNICOMにつとめています。",
            "reading": "あにはUNICOMにつとめています。",
            "romaji": "Ani wa UNICOM ni tsutomete imasu.",
            "indonesian": "Kakak laki-laki saya bekerja di perusahaan UNICOM."
          },
          {
            "japanese": "ここに名前を書いてください。",
            "reading": "ここに名前を書いてください。",
            "romaji": "Koko ni namae o kaite kudasai.",
            "indonesian": "Tolong tulis nama Anda di sini."
          }
        ],
        "newExamples": [
          {
            "japanese": "毎朝7時のバスにのります。",
            "reading": "まいあさ 7じ の バス に のります。",
            "romaji": "Maiasa shichiji no basu ni norimasu.",
            "indonesian": "Setiap pagi saya naik bus jam 7.",
            "note": "Kata kerja 'のります' (naik kendaraan) selalu berpasangan dengan に."
          },
          {
            "japanese": "どうぞ、そのいすにすわってください。",
            "reading": "どうぞ、その いす に すわって ください。",
            "romaji": "Douzo, sono isu ni suwatte kudasai.",
            "indonesian": "Silakan duduk di kursi itu.",
            "note": "Kata kerja 'すわります' (duduk) menggunakan に untuk menandai tempat yang diduduki ('いす')."
          }
        ]
      },
      {
        "code": "4-2-E",
        "title": "Penanda Arah atau Tujuan Perpindahan (に / へ)",
        "pattern": "[Tempat] + に / へ + 行きます / 来ます / かえります",
        "explanation": "Untuk menyatakan arah tujuan bersama kata kerja perpindahan 行きます (pergi), 来ます (datang), dan かえります (pulang), kita bisa memakai に maupun へ (dibaca 'e'). に sedikit lebih menekankan titik tujuan akhir, sedangkan へ menekankan arah gerak, namun dalam percakapan sehari-hari keduanya sering dapat saling menggantikan.",
        "pdfExamples": [
          {
            "japanese": "来月父はアメリカに行きます。",
            "reading": "来月父はアメリカに行きます。",
            "romaji": "Raigetsu chichi wa Amerika ni ikimasu.",
            "indonesian": "Bulan depan ayah akan pergi ke Amerika."
          },
          {
            "japanese": "毎日会社に行って、はたらいています。",
            "reading": "毎日会社に行って、はたらいています。",
            "romaji": "Mainichi kaisha ni itte, hataraite imasu.",
            "indonesian": "Setiap hari saya pergi ke kantor dan bekerja."
          },
          {
            "japanese": "こんばん友だちがわたしのうちに来ます。",
            "reading": "こんばん友だちがわたしのうちに来ます。",
            "romaji": "Konban tomodachi ga watashi no uchi ni kimasu.",
            "indonesian": "Malam ini teman akan datang ke rumah saya."
          },
          {
            "japanese": "よるいえにかえって、シャワーをあびます。",
            "reading": "よるいえにかえって、シャワーをあびます。",
            "romaji": "Yoru ie ni kaette, shawaa o abimasu.",
            "indonesian": "Malam hari saya pulang ke rumah lalu mandi shower."
          }
        ],
        "newExamples": [
          {
            "japanese": "来年の夏、京都に行きたいです。",
            "reading": "らいねん の なつ、きょうと に いきたい です。",
            "romaji": "Rainen no natsu, Kyouto ni ikitai desu.",
            "indonesian": "Musim panas tahun depan saya ingin pergi ke Kyoto.",
            "note": "に menandai '京都' sebagai tempat tujuan kata kerja '行きたい' (ingin pergi)."
          },
          {
            "japanese": "お正月に実家にかえります。",
            "reading": "おしょうがつ に じっか に かえります。",
            "romaji": "Oshougatsu ni jikka ni kaerimasu.",
            "indonesian": "Pada Tahun Baru saya pulang ke rumah orang tua.",
            "note": "に kedua menandai '実家' sebagai tempat tujuan pulang ('かえります')."
          }
        ]
      },
      {
        "code": "4-2-F",
        "title": "Menandai Tempat yang Dimasuki (入ります)",
        "pattern": "[Tempat] + に + 入ります (はいります)",
        "explanation": "Saat masuk ke dalam ruangan, gedung, sekolah, universitas, atau bak mandi, gunakan partikel に sebelum kata kerja 入ります. (Ingat perbedaannya dengan 出ます/keluar yang memakai を).",
        "pdfExamples": [
          {
            "japanese": "ぼうしをぬいでへやに入りました。",
            "reading": "ぼうしをぬいでへやに入りました。",
            "romaji": "Boushi o nuide heya ni hairimashita.",
            "indonesian": "Saya melepas topi lalu masuk ke ruangan."
          },
          {
            "japanese": "はやくきょうしつに入ってください。",
            "reading": "はやくきょうしつに入ってください。",
            "romaji": "Hayaku kyoushitsu ni haitte kudasai.",
            "indonesian": "Tolong cepat masuk ke kelas."
          },
          {
            "japanese": "いもうとは去年大学に入りました。",
            "reading": "いもうとは去年大学に入りました。",
            "romaji": "Imouto wa kyonen daigaku ni hairimashita.",
            "indonesian": "Adik perempuan saya masuk universitas tahun lalu."
          }
        ],
        "newExamples": [
          {
            "japanese": "ノックをしてから社長室に入りました。",
            "reading": "ノック を してから しゃちょうしつ に はいりました。",
            "romaji": "Nokku o shite kara shachoushitsu ni hairimashita.",
            "indonesian": "Setelah mengetuk pintu, saya masuk ke ruang direktur.",
            "note": "に menandai ruangan yang dimasuki sebelum kata kerja '入りました'."
          },
          {
            "japanese": "疲れたので、すぐお風呂に入りたいです。",
            "reading": "つかれた ので、すぐ おふろ に はいりたい です。",
            "romaji": "Tsukareta node, sugu ofuro ni hairitai desu.",
            "indonesian": "Karena lelah, saya ingin segera berendam/mandi di bak mandi.",
            "note": "に berpasangan dengan '入ります' pada ungkapan 'お風呂に入る' (mandi/berendam)."
          }
        ]
      },
      {
        "code": "4-2-G",
        "title": "Menyatakan Frekuensi dalam Periode Waktu Tertentu",
        "pattern": "[Rentang Waktu] + に + [Jumlah] かい / ど",
        "explanation": "Untuk menyatakan seberapa sering suatu hal dilakukan dalam jangka waktu tertentu (misalnya '3 kali sehari', '1 kali seminggu'), letakkan に setelah rentang waktunya, lalu diikuti jumlah kekerapan menggunakan かい (kai) atau ど (do).",
        "pdfExamples": [
          {
            "japanese": "母は1週間に1かいびょういんへ行きます。",
            "reading": "母は1週間に1かいびょういんへ行きます。",
            "romaji": "Haha wa isshuukan ni ikkai byouin e ikimasu.",
            "indonesian": "Ibu pergi ke rumah sakit seminggu sekali."
          },
          {
            "japanese": "この店は10日に1ど休みます。",
            "reading": "この店は10日に1ど休みます。",
            "romaji": "Kono mise wa tooka ni ichido yasumimasu.",
            "indonesian": "Toko ini libur sekali setiap 10 hari."
          },
          {
            "japanese": "1日に3かいこのくすりを飲んでください。",
            "reading": "1日に3かいこのくすりを飲んでください。",
            "romaji": "Ichinichi ni sankai kono kusuri o nonde kudasai.",
            "indonesian": "Tolong minum obat ini 3 kali sehari."
          }
        ],
        "newExamples": [
          {
            "japanese": "1か月に2かい美容院へ行きます。",
            "reading": "1かげつ に 2かい びよういん へ いきます。",
            "romaji": "Ikkagetsu ni nikai biyouin e ikimasu.",
            "indonesian": "Saya pergi ke salon 2 kali dalam sebulan.",
            "note": "に memisahkan periode waktu ('1か月') dengan jumlah frekuensinya ('2かい')."
          },
          {
            "japanese": "1年に1ど家族で旅行をします。",
            "reading": "1ねん に 1ど かぞく で りょこう を します。",
            "romaji": "Ichinen ni ichido kazoku de ryokou o shimasu.",
            "indonesian": "Setahun sekali saya berwisata bersama keluarga.",
            "note": "に menandai rasio/frekuensi 'sekali dalam setahun' (1年に1ど)."
          }
        ]
      },
      {
        "code": "4-2-H",
        "title": "Menyatakan Tujuan Pergi / Datang / Pulang",
        "pattern": "[Tempat] へ/に + [Kata Benda Aktivitas / Kata Kerja bentuk ます tanpa ます] + に + 行きます / 来ます / かえります",
        "explanation": "Jika kita pergi, datang, atau pulang DENGAN TUJUAN melakukan sesuatu (misalnya pergi untuk berbelanja, datang untuk mengajar, pulang untuk mengambil buku), letakkan に setelah kata benda aktivitas (べんきょう, しごと, 買いもの, れんしゅう) atau akar kata kerja bentuk ます (食べます → 食べ, 見ます → 見, 買います → 買い). Artinya setara dengan 'untuk ...' dalam bahasa Indonesia.",
        "pdfExamples": [
          {
            "japanese": "デパートへ買いものに行きました。",
            "reading": "デパートへ買いものに行きました。",
            "romaji": "Depaato e kaimono ni ikimashita.",
            "indonesian": "Saya pergi ke department store untuk berbelanja."
          },
          {
            "japanese": "アメリカへべんきょうに行きます。",
            "reading": "アメリカへべんきょうに行きます。",
            "romaji": "Amerika e benkyou ni ikimasu.",
            "indonesian": "Saya akan pergi ke Amerika untuk belajar."
          },
          {
            "japanese": "ビルさんは日本へえい語をおしえに来ました。",
            "reading": "ビルさんは日本へえい語をおしえに来ました。",
            "romaji": "Biru-san wa Nihon e eigo o oshie ni kimashita.",
            "indonesian": "Bill datang ke Jepang untuk mengajar bahasa Inggris."
          },
          {
            "japanese": "12時ですね。ごはんを食べに行きましょう。",
            "reading": "12時ですね。ごはんを食べに行きましょう。",
            "romaji": "Juuniji desu ne. Gohan o tabe ni ikimashou.",
            "indonesian": "Sudah jam 12 ya. Ayo kita pergi makan siang."
          },
          {
            "japanese": "ノートをわすれたから、いえにとりにかえりました。",
            "reading": "ノートをわすれたから、いえにとりにかえりました。",
            "romaji": "Nooto o wasureta kara, ie ni tori ni kaerimashita.",
            "indonesian": "Karena lupa buku catatan, saya pulang ke rumah untuk mengambilnya."
          }
        ],
        "newExamples": [
          {
            "japanese": "週末に映画館へ新しい映画を見に行きます。",
            "reading": "しゅうまつ に えいがかん へ あたらしい えいが を み に いきます。",
            "romaji": "Shuumatsu ni eigakan e atarashii eiga o mi ni ikimasu.",
            "indonesian": "Akhir pekan saya akan pergi ke bioskop untuk menonton film baru.",
            "note": "見 (akar dari 見ます) + に + 行きます berarti 'pergi untuk menonton'."
          },
          {
            "japanese": "空港へ友達を迎えに行きました。",
            "reading": "くうこう へ ともだち を むかえ に いきました。",
            "romaji": "Kuukou e tomodachi o mukae ni ikimashita.",
            "indonesian": "Saya pergi ke bandara untuk menjemput teman.",
            "note": "迎え (akar dari 迎えます) + に + 行きました menunjukkan tujuan keberangkatan ke bandara."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-5",
    "chapterNumber": 5,
    "bookPages": "64–68 (Bagian 5-1, 5-2, 5-3)",
    "title": "5. で (de)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Tempat] + で + [Kata Kerja Aktivitas]",
    "summary": "Tempat terjadinya aktivitas, alat/cara, bahan pembuat, alat transportasi, batas jumlah/harga paket/total, dan sebab/alasan.",
    "explanation": "Partikel で menandai tempat terjadinya suatu aksi/kegiatan, alat/cara/bahasa yang dipakai, bahan pembuat sesuatu, sarana transportasi, batas jumlah/harga paket/total keseluruhan, serta penyebab atau alasan suatu kejadian.",
    "examples": [
      {
        "japanese": "スーパーで新鮮な野菜を買いました。",
        "reading": "スーパー で しんせんな やさい を かいました。",
        "romaji": "Suupaa de shinsenna yasai o kaimashita.",
        "indonesian": "Saya membeli sayuran segar di supermarket.",
        "note": "で menandai 'スーパー' sebagai lokasi dilakukannya aktivitas membeli ('買いました')."
      },
      {
        "japanese": "はしでそばを食べます。",
        "reading": "はし で そば を たべます。",
        "romaji": "Hashi de soba o tabemasu.",
        "indonesian": "Saya makan soba menggunakan sumpit.",
        "note": "で menandai 'はし' (sumpit) sebagai alat makan yang dipakai."
      }
    ],
    "subPoints": [
      {
        "code": "5-1-A",
        "title": "Tempat Terjadinya Suatu Aktivitas / Aksi",
        "pattern": "[Tempat] + で + [Kata Kerja Aktivitas]",
        "explanation": "Jika seseorang MELAKUKAN suatu kegiatan di suatu tempat (minum kopi, meminjam buku, bekerja, bermain, mengajar, bertemu teman), gunakan で setelah nama tempat. Beda dengan に yang hanya menyatakan keberadaan statis (あります/います).",
        "pdfExamples": [
          {
            "japanese": "きっさてんでコーヒーを飲みました。",
            "reading": "きっさてんでコーヒーを飲みました。",
            "romaji": "Kissaten de koohii o nomimashita.",
            "indonesian": "Saya minum kopi di kedai kopi."
          },
          {
            "japanese": "としょかんで本を2さつかりました。",
            "reading": "としょかんで本を2さつかりました。",
            "romaji": "Toshokan de hon o nisatsu karimashita.",
            "indonesian": "Saya meminjam 2 buku di perpustakaan."
          },
          {
            "japanese": "駅の前で友だちに会いました。",
            "reading": "駅の前で友だちに会いました。",
            "romaji": "Eki no mae de tomodachi ni aimashita.",
            "indonesian": "Saya bertemu teman di depan stasiun."
          },
          {
            "japanese": "毎日会社ではたらいています。",
            "reading": "毎日会社ではたらいています。",
            "romaji": "Mainichi kaisha de hataraite imasu.",
            "indonesian": "Setiap hari saya bekerja di perusahaan."
          },
          {
            "japanese": "子どもがにわであそんでいます。",
            "reading": "子どもがにわであそんでいます。",
            "romaji": "Kodomo ga niwa de asonde imasu.",
            "indonesian": "Anak-anak sedang bermain di halaman."
          },
          {
            "japanese": "ブラウンさんは日本の大学でえい語をおしえています。",
            "reading": "ブラウンさんは日本の大学でえい語をおしえています。",
            "romaji": "Buraun-san wa Nihon no daigaku de eigo o oshiete imasu.",
            "indonesian": "Mr. Brown mengajar bahasa Inggris di universitas Jepang."
          }
        ],
        "newExamples": [
          {
            "japanese": "スーパーで新鮮な野菜を買いました。",
            "reading": "スーパー で しんせんな やさい を かいました。",
            "romaji": "Suupaa de shinsenna yasai o kaimashita.",
            "indonesian": "Saya membeli sayuran segar di supermarket.",
            "note": "で menandai 'スーパー' sebagai lokasi dilakukannya aktivitas membeli ('買いました')."
          },
          {
            "japanese": "静かなカフェで日本語を勉強しています。",
            "reading": "しずかな カフェ で にほんご を べんきょう しています。",
            "romaji": "Shizukana kafe de nihongo o benkyou shite imasu.",
            "indonesian": "Saya sedang belajar bahasa Jepang di kafe yang tenang.",
            "note": "で menandai 'カフェ' sebagai tempat terjadinya kegiatan belajar."
          }
        ]
      },
      {
        "code": "5-1-B",
        "title": "Penanda Alat, Cara, Sarana, atau Bahasa yang Digunakan",
        "pattern": "[Alat / Cara / Bahasa] + で + 〜(し)ます",
        "explanation": "で berarti 'dengan menggunakan ...'. Bisa dipakai untuk alat fisik (pensil, pisau, sumpit), sarana komunikasi (telepon, email), maupun bahasa/aksara (menulis dengan kanji, berbicara dalam bahasa Jepang).",
        "pdfExamples": [
          {
            "japanese": "名前をえんぴつで書いてください。",
            "reading": "名前をえんぴつで書いてください。",
            "romaji": "Namae o enpitsu de kaite kudasai.",
            "indonesian": "Tolong tulis nama dengan pensil."
          },
          {
            "japanese": "ナイフでにくをきります。",
            "reading": "ナイフでにくをきります。",
            "romaji": "Naifu de niku o kirimasu.",
            "indonesian": "Memotong daging dengan pisau."
          },
          {
            "japanese": "かんじで名前を書きます。",
            "reading": "かんじで名前を書きます。",
            "romaji": "Kanji de namae o kakimasu.",
            "indonesian": "Menulis nama dengan kanji."
          },
          {
            "japanese": "友だちと電話で話しました。",
            "reading": "友だちと電話で話しました。",
            "romaji": "Tomodachi to denwa de hanashimashita.",
            "indonesian": "Saya berbicara dengan teman lewat telepon."
          }
        ],
        "newExamples": [
          {
            "japanese": "はしでそばを食べます。",
            "reading": "はし で そば を たべます。",
            "romaji": "Hashi de soba o tabemasu.",
            "indonesian": "Saya makan soba menggunakan sumpit.",
            "note": "で menandai 'はし' (sumpit) sebagai alat makan yang dipakai."
          },
          {
            "japanese": "日本語でメールを送りました。",
            "reading": "にほんご で メール を おくりました。",
            "romaji": "Nihongo de meeru o okurimashita.",
            "indonesian": "Saya mengirim email dalam bahasa Jepang.",
            "note": "で menandai '日本語' sebagai sarana bahasa yang dipakai menulis email."
          }
        ]
      },
      {
        "code": "5-1-C",
        "title": "Penanda Bahan Baku / Material Pembuat Sesuatu",
        "pattern": "[Bahan / Material] + で + 〜をつくります",
        "explanation": "Ketika membuat makanan atau barang dari bahan tertentu (bahan dasarnya masih bisa dikenali atau dipakai langsung untuk merakit/memasak seperti telur & gula, daging & sayur, kayu), gunakan で sebelum つくります (membuat).",
        "pdfExamples": [
          {
            "japanese": "たまごとさとうでおかしをつくりました。",
            "reading": "たまごとさとうでおかしをつくりました。",
            "romaji": "Tamago to satou de okashi o tsukurimashita.",
            "indonesian": "Saya membuat kue/jajanan dari telur dan gula."
          },
          {
            "japanese": "にくとやさいでりょうりをつくりました。",
            "reading": "にくとやさいでりょうりをつくりました。",
            "romaji": "Niku to yasai de ryouri o tsukurimashita.",
            "indonesian": "Saya memasak hidangan dari daging dan sayuran."
          },
          {
            "japanese": "木でつくえやいすをつくります。",
            "reading": "木でつくえやいすをつくります。",
            "romaji": "Ki de tsukue ya isu o tsukurimasu.",
            "indonesian": "Membuat meja dan kursi dari kayu."
          }
        ],
        "newExamples": [
          {
            "japanese": "紙で鶴を作りました。",
            "reading": "かみ で つる を つくりました。",
            "romaji": "Kami de tsuru o tsukurimashita.",
            "indonesian": "Saya membuat burung bangau (origami) dari kertas.",
            "note": "で menandai '紙' (kertas) sebagai bahan pembuat bangau kertas."
          },
          {
            "japanese": "バナナと牛乳でジュースを作ります。",
            "reading": "バナナ と ぎゅうにゅう で ジュース を つくります。",
            "romaji": "Banana to gyuunyuu de juusu o tsukurimasu.",
            "indonesian": "Saya membuat jus dari pisang dan susu.",
            "note": "で menandai bahan-bahan ('バナナと牛乳') yang digunakan untuk membuat jus."
          }
        ]
      },
      {
        "code": "5-2-D",
        "title": "Penanda Alat Transportasi",
        "pattern": "[Kendaraan: 電車 / バス / 車 / ひこうき / ちかてつ / じてんしゃ / タクシー] + で + 行きます / 来ます / かえります",
        "explanation": "Untuk menyatakan 'naik/dengan (kendaraan) pergi/datang/pulang', letakkan で setelah nama kendaraan. Pengecualian penting di luar daftar kendaraan: kalau jalan kaki, cukup pakai '歩いて' (aruite) TANPA で.",
        "pdfExamples": [
          {
            "japanese": "ちかてつで銀座まで行きます。",
            "reading": "ちかてつで銀座まで行きます。",
            "romaji": "Chikatetsu de Ginza made ikimasu.",
            "indonesian": "Saya pergi ke Ginza naik kereta bawah tanah."
          },
          {
            "japanese": "電車でここへ来ました。",
            "reading": "電車でここへ来ました。",
            "romaji": "Densha de koko e kimashita.",
            "indonesian": "Saya datang ke sini naik kereta."
          },
          {
            "japanese": "車で来ましたから、はやかったです。",
            "reading": "車で来ましたから、はやかったです。",
            "romaji": "Kuruma de kimashita kara, hayakatta desu.",
            "indonesian": "Karena datang naik mobil, jadi cepat."
          },
          {
            "japanese": "駅からバスで大学へ行きます。",
            "reading": "駅からバスで大学へ行きます。",
            "romaji": "Eki kara basu de daigaku e ikimasu.",
            "indonesian": "Saya pergi dari stasiun ke universitas naik bus."
          },
          {
            "japanese": "にもつがおもいから、タクシーでかえりましょう。",
            "reading": "にもつがおもいから、タクシーでかえりましょう。",
            "romaji": "Nimotsu ga omoi kara, takushii de kaerimashou.",
            "indonesian": "Karena barang bawaannya berat, ayo pulang naik taksi."
          }
        ],
        "newExamples": [
          {
            "japanese": "毎日自転車で会社へ通っています。",
            "reading": "まいにち じてんしゃ で かいしゃ へ かよっています。",
            "romaji": "Mainichi jitensha de kaisha e kayotte imasu.",
            "indonesian": "Setiap hari saya berangkat pulang-pergi ke kantor naik sepeda.",
            "note": "で menandai '自転車' (sepeda) sebagai alat transportasi yang dipakai."
          },
          {
            "japanese": "ジャカルタから東京まで飛行機で行きました。",
            "reading": "ジャカルタ から とうきょう まで ひこうき で いきました。",
            "romaji": "Jakaruta kara Toukyou made hikouki de ikimashita.",
            "indonesian": "Saya pergi dari Jakarta ke Tokyo dengan pesawat terbang.",
            "note": "で menandai '飛行機' (pesawat) sebagai moda transportasi."
          }
        ]
      },
      {
        "code": "5-2-E",
        "title": "Menyatakan Batas Jumlah, Harga Paket, atau Total Keseluruhan",
        "pattern": "[Jumlah > 1 / みんなで / ぜんぶ] + で + [Harga / Total]",
        "explanation": "で dipakai untuk menyatukan beberapa barang menjadi satu paket harga (misal '3 buku seharga 500 yen', '5 apel 400 yen') atau menyatakan total keseluruhan seperti 'みんなで' (semuanya bersama-sama) dan 'ぜんぶで' (total semuanya). PENTING: Jangan pakai で kalau jumlahnya hanya SATU (1つ, 1こ, 1ぽん, 1さつ, 1まい)!",
        "pdfExamples": [
          {
            "japanese": "このノートは3さつで500円です。",
            "reading": "このノートは3さつで500円です。",
            "romaji": "Kono nooto wa sansatsu de gohyakuen desu.",
            "indonesian": "Buku catatan ini 3 buah seharga 500 yen."
          },
          {
            "japanese": "りんごは1こ100円ですが、5こで400円ですから、5こ買います。",
            "reading": "りんごは1こ100円ですが、5こで400円ですから、5こ買います。",
            "romaji": "Ringo wa ikko hyakuen desu ga, goko de yonhyakuen desu kara, goko kaimasu.",
            "indonesian": "Apel 1 buah 100 yen, tetapi 5 buah 400 yen, jadi saya beli 5 buah."
          },
          {
            "japanese": "学生はみんなで130人です。",
            "reading": "学生はみんなで130人です。",
            "romaji": "Gakusei wa minna de hyakusanjuunin desu.",
            "indonesian": "Siswanya secara keseluruhan berjumlah 130 orang."
          },
          {
            "japanese": "にくとやさいを買いました。ぜんぶで1500円でした。",
            "reading": "にくとやさいを買いました。ぜんぶで1500円でした。",
            "romaji": "Niku to yasai o kaimashita. Zenbu de sengohyakuyen deshita.",
            "indonesian": "Saya membeli daging dan sayuran. Total semuanya 1.500 yen."
          },
          {
            "japanese": "そのシャツは1まい3000円です。",
            "reading": "そのシャツは1まい3000円です。",
            "romaji": "Sono shatsu wa ichimai sanzenen desu.",
            "indonesian": "Kemeja itu 1 potongnya 3.000 yen. (Contoh tanpa で untuk jumlah 1)"
          }
        ],
        "newExamples": [
          {
            "japanese": "このみかんは4つで300円です。",
            "reading": "この みかん は よっつ で 300えん です。",
            "romaji": "Kono mikan wa yottsu de sanbyakuen desu.",
            "indonesian": "Jeruk ini 4 buah harganya 300 yen.",
            "note": "で menyatukan 4 buah jeruk sebagai satu paket harga 300 yen."
          },
          {
            "japanese": "家族はみんなで5人です。",
            "reading": "かぞく は みんな で 5にん です。",
            "romaji": "Kazoku wa minna de gonin desu.",
            "indonesian": "Keluarga saya total semuanya berjumlah 5 orang.",
            "note": "みんなで berarti 'secara keseluruhan / total semua anggota'."
          }
        ]
      },
      {
        "code": "5-3-F",
        "title": "Penanda Sebab, Penyebab, atau Alasan (Kata Benda)",
        "pattern": "[Kata Benda Penyebab/Alasan] + で + 〜(し)ます",
        "explanation": "Letakkan で setelah kata benda yang menjadi penyebab atau alasan terjadinya suatu peristiwa—misalnya sakit/masuk angin, salju, angin kencang, atau urusan pekerjaan. Artinya mirip 'karena ...' atau 'untuk urusan ...'.",
        "pdfExamples": [
          {
            "japanese": "かぜで会社を休みました。",
            "reading": "かぜで会社を休みました。",
            "romaji": "Kaze de kaisha o yasumimashita.",
            "indonesian": "Saya tidak masuk kerja karena masuk angin."
          },
          {
            "japanese": "びょうきで学校を休みました。",
            "reading": "びょうきで学校を休みました。",
            "romaji": "Byouki de gakkou o yasumimashita.",
            "indonesian": "Saya tidak masuk sekolah karena sakit."
          },
          {
            "japanese": "ゆきで電車がとまりました。",
            "reading": "ゆきで電車がとまりました。",
            "romaji": "Yuki de densha ga tomarimashita.",
            "indonesian": "Kereta berhenti karena salju."
          },
          {
            "japanese": "つよいかぜでドアがあきました。",
            "reading": "つよいかぜでドアがあきました。",
            "romaji": "Tsuyoi kaze de doa ga akimashita.",
            "indonesian": "Pintu terbuka karena angin kencang."
          },
          {
            "japanese": "来週しごとで神戸に行きます。",
            "reading": "来週しごとで神戸に行きます。",
            "romaji": "Raishuu shigoto de Koube ni ikimasu.",
            "indonesian": "Minggu depan saya pergi ke Kobe untuk urusan pekerjaan."
          }
        ],
        "newExamples": [
          {
            "japanese": "大雨で試合が中止になりました。",
            "reading": "おおあめ で しあい が ちゅうし に なりました。",
            "romaji": "Ooame de shiai ga chuushi ni narimashita.",
            "indonesian": "Pertandingan dibatalkan karena hujan deras.",
            "note": "で menandai '大雨' (hujan deras) sebagai penyebab dibatalkannya pertandingan."
          },
          {
            "japanese": "事故で道路がとても混んでいます。",
            "reading": "じこ で どうろ が とても こんでいます。",
            "romaji": "Jiko de douro ga totemo konde imasu.",
            "indonesian": "Jalanan sangat macet karena kecelakaan.",
            "note": "で menandai '事故' (kecelakaan) sebagai penyebab kemacetan."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-6",
    "chapterNumber": 6,
    "bookPages": "69–70 (Bagian 6-1 & 6-2)",
    "title": "6. も & か・も (mo & ka / mo)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "《は》《が》《を》 → 《も》 | X も Y も 〜",
    "summary": "Menyatakan 'juga' atau 'keduanya' (menggantikan は/が/を), serta pola kata tanya + か (sesuatu/seseorang) dan kata tanya + も + negatif (tidak ada sama sekali).",
    "explanation": "Partikel も menggantikan は, が, dan を untuk menyatakan 'juga' atau 'baik X maupun Y'. Selain itu, gabungan kata tanya + か (sesuatu/seseorang/suatu tempat) berpasangan dengan kata tanya + も + bentuk negatif (tidak ada apa-apa/siapa-siapa/ke mana-mana).",
    "examples": [
      {
        "japanese": "田中さんは学生です。わたしも学生です。",
        "reading": "たなかさん は がくせい です。わたし も がくせい です。",
        "romaji": "Tanaka-san wa gakusei desu. Watashi mo gakusei desu.",
        "indonesian": "Tanaka adalah mahasiswa. Saya juga mahasiswa.",
        "note": "も menggantikan は setelah 'わたし' karena memiliki status yang sama."
      },
      {
        "japanese": "冷蔵庫の中に何かありますか。— いいえ、何もありません。",
        "reading": "れいぞうこ の なか に なにか ありますか。— いいえ、なにも ありません。",
        "romaji": "Reizouko no naka ni nanika arimasu ka. — Iie, nanimo arimasen.",
        "indonesian": "Apakah ada sesuatu di dalam kulkas? — Tidak, tidak ada apa-apa.",
        "note": "何か menanyakan 'sesuatu', dijawab dengan 何も + ありません (penyangkalan total)."
      }
    ],
    "subPoints": [
      {
        "code": "6-1",
        "title": "Partikel も ('Juga' / 'Baik X Maupun Y')",
        "pattern": "《は》《が》《を》 → 《も》 | X も Y も 〜",
        "explanation": "Saat suatu keadaan atau pernyataan berlaku sama untuk hal lain, ganti partikel は, が, atau を menjadi も ('juga'). Jangan pernah menggabungkan はも, がも, atau をも! Jika digunakan dua kali (X も Y も), artinya 'baik X maupun Y' (kalimat positif) atau 'baik X maupun Y sama-sama tidak' (kalimat negatif).",
        "pdfExamples": [
          {
            "japanese": "いぬはかわいいです。ねこもかわいいです。どちらもかわいいです。",
            "reading": "いぬはかわいいです。ねこもかわいいです。どちらもかわいいです。",
            "romaji": "Inu wa kawaii desu. Neko mo kawaii desu. Dochira mo kawaii desu.",
            "indonesian": "Anjing lucu. Kucing juga lucu. Keduanya lucu."
          },
          {
            "japanese": "1月はさむいです。2月もさむいです。1月も2月もさむいですよ。",
            "reading": "1月はさむいです。2月もさむいです。1月も2月もさむいですよ。",
            "romaji": "Ichigatsu wa samui desu. Nigatsu mo samui desu. Ichigatsu mo nigatsu mo samui desu yo.",
            "indonesian": "Januari dingin. Februari juga dingin. Baik Januari maupun Februari sama-sama dingin lho."
          },
          {
            "japanese": "にくも魚もすきです。どちらもすきです。",
            "reading": "にくも魚もすきです。どちらもすきです。",
            "romaji": "Niku mo sakana mo suki desu. Dochira mo suki desu.",
            "indonesian": "Saya suka baik daging maupun ikan. Saya suka keduanya."
          },
          {
            "japanese": "わたしは中国語もかんこく語もわかりません。",
            "reading": "わたしは中国語もかんこく語もわかりません。",
            "romaji": "Watashi wa chuugokugo mo kankokugo mo wakarimasen.",
            "indonesian": "Saya tidak mengerti baik bahasa Mandarin maupun bahasa Korea."
          }
        ],
        "newExamples": [
          {
            "japanese": "田中さんは学生です。わたしも学生です。",
            "reading": "たなかさん は がくせい です。わたし も がくせい です。",
            "romaji": "Tanaka-san wa gakusei desu. Watashi mo gakusei desu.",
            "indonesian": "Tanaka adalah mahasiswa. Saya juga mahasiswa.",
            "note": "も menggantikan は setelah 'わたし' karena memiliki status yang sama."
          },
          {
            "japanese": "朝はパンも食べました。りんごも食べました。",
            "reading": "あさ は パン も たべました。りんご も たべました。",
            "romaji": "Asa wa pan mo tabemashita. Ringo mo tabemashita.",
            "indonesian": "Pagi hari saya makan roti, dan juga makan apel.",
            "note": "も menggantikan を pada objek yang dimakan secara berurutan."
          }
        ]
      },
      {
        "code": "6-2",
        "title": "Pasangan Kata Tanya + か (Tanya/Positif) vs Kata Tanya + も + Negatif (Penyangkalan Total)",
        "pattern": "Q: 何/だれ/どこ + か 〜(し)ますか。 | A: (いいえ) 何/だれ/どこ(へ) + も 〜(し)ません。",
        "explanation": "Pola ini sangat sering dipakai dalam tanya jawab:\n- 何か (nanika = sesuatu), だれか (dareka = seseorang), どこか (dokoka = suatu tempat) dipakai di kalimat tanya atau positif.\n- 何も (nanimo = tidak ada apa-apa), だれも (daremo = tidak ada siapa-siapa), どこへも / どこにも (doko e mo = tidak ke mana-mana) WAJIB diikuti kata kerja bentuk NEGATIF (〜ません / 〜ませんでした).",
        "pdfExamples": [
          {
            "japanese": "「つくえの下に何かありますか。」「いいえ、何もありません。」",
            "reading": "「つくえの下に何かありますか。」「いいえ、何もありません。」",
            "romaji": "'Tsukue no shita ni nanika arimasu ka.' 'Iie, nanimo arimasen.'",
            "indonesian": "'Apakah ada sesuatu di bawah meja?' 'Tidak, tidak ada apa-apa.'"
          },
          {
            "japanese": "A「きのうどこかへ行きましたか。」 B「ええ、デパートへ買いものに行きました。」",
            "reading": "A「きのうどこかへ行きましたか。」 B「ええ、デパートへ買いものに行きました。」",
            "romaji": "A: Kinou dokoka e ikimashita ka. B: Ee, depaato e kaimono ni ikimashita.",
            "indonesian": "A: Kemarin pergi ke suatu tempat? B: Ya, saya pergi berbelanja ke department store."
          },
          {
            "japanese": "A「きのうどこかへ行きましたか。」 B「いいえ、どこへも行きませんでした。あたまがいたかったから、うちでねていました。」",
            "reading": "A「きのうどこかへ行きましたか。」 B「いいえ、どこへも行きませんでした。あたまがいたかったから、うちでねていました。」",
            "romaji": "A: Kinou dokoka e ikimashita ka. B: Iie, doko e mo ikimasen deshita. Atama ga itakatta kara, uchi de nete imashita.",
            "indonesian": "A: Kemarin pergi ke mana-mana? B: Tidak, saya tidak pergi ke mana-mana. Karena sakit kepala, saya tidur di rumah."
          },
          {
            "japanese": "A「となりのへやにだれかいますか。」 B「いいえ、だれもいません。」",
            "reading": "A「となりのへやにだれかいますか。」 B「いいえ、だれもいません。」",
            "romaji": "A: Tonari no heya ni dareka imasu ka. B: Iie, daremo imasen.",
            "indonesian": "A: Apakah ada seseorang di kamar sebelah? B: Tidak, tidak ada siapa-siapa."
          }
        ],
        "newExamples": [
          {
            "japanese": "冷蔵庫の中に何かありますか。— いいえ、何もありません。",
            "reading": "れいぞうこ の なか に なにか ありますか。— いいえ、なにも ありません。",
            "romaji": "Reizouko no naka ni nanika arimasu ka. — Iie, nanimo arimasen.",
            "indonesian": "Apakah ada sesuatu di dalam kulkas? — Tidak, tidak ada apa-apa.",
            "note": "何か menanyakan 'sesuatu', dijawab dengan 何も + ありません (penyangkalan total)."
          },
          {
            "japanese": "休みの日にだれかに会いましたか。— いいえ、だれにも会いませんでした。",
            "reading": "やすみ の ひ に だれか に あいましたか。— いいえ、だれにも あいませんでした。",
            "romaji": "Yasumi no hi ni dareka ni aimashita ka. — Iie, darenimo aimasen deshita.",
            "indonesian": "Apakah kamu bertemu seseorang saat hari libur? — Tidak, saya tidak bertemu siapa pun.",
            "note": "だれか (seseorang) dijawab dengan だれにも + 会いませんでした (tidak bertemu siapa pun)."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-7",
    "chapterNumber": 7,
    "bookPages": "71",
    "title": "7. に・で・へ・と・から + も (nimo / demo / hemo / tomo / karamo)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "に/で/へ/と/から + も → にも / でも / へも / とも / からも",
    "summary": "Menambahkan makna 'juga' pada partikel に, で, へ, と, から tanpa menghapus partikel aslinya.",
    "explanation": "Berbeda dengan は, が, dan を yang langsung diganti oleh も, partikel に, で, へ, と, dan から TIDAK boleh dihapus—partikel も langsung ditempelkan di belakangnya menjadi にも, でも, へも, とも, dan からも.",
    "examples": [
      {
        "japanese": "この町には駅の前にも公園の近くにもコンビニがあります。",
        "reading": "この まち には えき の まえ にも こうえん の ちかく にも コンビニ が あります。",
        "romaji": "Kono machi niwa eki no mae nimo kouen no chikaku nimo konbini ga arimasu.",
        "indonesian": "Di kota ini, baik di depan stasiun maupun di dekat taman ada minimarket.",
        "note": "にも mempertahankan に (lokasi keberadaan) sambil menambahkan arti 'baik ... maupun ...'."
      }
    ],
    "subPoints": [
      {
        "code": "7-A",
        "title": "Menambahkan Makna 'Juga' pada Partikel に, で, へ, と, から",
        "pattern": "に/で/へ/と/から + も → にも / でも / へも / とも / からも",
        "explanation": "Karena partikel に, で, へ, と, dan から membawa makna penting (ke/kepada, di, menuju, bersama/dengan, dari), jika kita menghapusnya maka arti kalimat akan rusak. Oleh sebab itu, untuk menambahkan arti 'juga' atau 'baik ... maupun ...', tempelkan も tepat di belakang partikel tersebut:\n- にも = di/ke/kepada ... juga\n- でも = di (tempat aktivitas) / dengan ... juga\n- へも = ke arah ... juga\n- とも = dengan/bersama ... juga\n- からも = dari ... juga",
        "pdfExamples": [
          {
            "japanese": "毎日学校で4時間べんきょうします。うちでも4時間ぐらいべんきょうします。",
            "reading": "毎日学校で4時間べんきょうします。うちでも4時間ぐらいべんきょうします。",
            "romaji": "Mainichi gakkou de yojikan benkyou shimasu. Uchi demo yojikan gurai benkyou shimasu.",
            "indonesian": "Setiap hari saya belajar 4 jam di sekolah. Di rumah juga saya belajar sekitar 4 jam."
          },
          {
            "japanese": "京都にも日光にも行きます。",
            "reading": "京都にも日光にも行きます。",
            "romaji": "Kyouto nimo Nikkou nimo ikimasu.",
            "indonesian": "Saya akan pergi baik ke Kyoto maupun ke Nikko."
          },
          {
            "japanese": "友だちにも先生にも聞きましたが、わかりませんでした。",
            "reading": "友だちにも先生にも聞きましたが、わかりませんでした。",
            "romaji": "Tomodachi nimo sensei nimo kikimashita ga, wakarimasen deshita.",
            "indonesian": "Saya sudah bertanya kepada teman maupun guru, tetapi tetap tidak tahu."
          },
          {
            "japanese": "あねはりょこうがすきです。アメリカへもヨーロッパへも行きました。",
            "reading": "あねはりょこうがすきです。アメリカへもヨーロッパへも行きました。",
            "romaji": "Ane wa ryokou ga suki desu. Amerika e mo Yooroppa e mo ikimashita.",
            "indonesian": "Kakak perempuan saya suka jalan-jalan. Ia sudah pergi baik ke Amerika maupun ke Eropa."
          },
          {
            "japanese": "ビルさんと話しました。それから、キムさんとも話しました。",
            "reading": "ビルさんと話しました。それから、キムさんとも話しました。",
            "romaji": "Biru-san to hanashimashita. Sore kara, Kimu-san tomo hanashimashita.",
            "indonesian": "Saya berbicara dengan Bill. Setelah itu, saya juga berbicara dengan Kim."
          },
          {
            "japanese": "アメリカからも中国からもりゅう学生が来ます。",
            "reading": "アメリカからも中国からもりゅう学生が来ます。",
            "romaji": "Amerika karamo Chuugoku karamo ryuugakusei ga kimasu.",
            "indonesian": "Mahasiswa asing datang baik dari Amerika maupun dari Tiongkok."
          }
        ],
        "newExamples": [
          {
            "japanese": "この町には駅の前にも公園の近くにもコンビニがあります。",
            "reading": "この まち には えき の まえ にも こうえん の ちかく にも コンビニ が あります。",
            "romaji": "Kono machi niwa eki no mae nimo kouen no chikaku nimo konbini ga arimasu.",
            "indonesian": "Di kota ini, baik di depan stasiun maupun di dekat taman ada minimarket.",
            "note": "にも mempertahankan に (lokasi keberadaan) sambil menambahkan arti 'baik ... maupun ...'."
          },
          {
            "japanese": "土曜日だけでなく、日曜日でもこのお店は開いています。",
            "reading": "どようび だけ でなく、にちようび でも この おみせ は あいています。",
            "romaji": "Doyoubi dake de naku, nichiyoubi demo kono omise wa aite imasu.",
            "indonesian": "Bukan hanya Sabtu, di hari Minggu pun toko ini buka.",
            "note": "でも memberikan makna 'bahkan pada / di ... juga'."
          },
          {
            "japanese": "先輩とも後輩とも仲がいいです。",
            "reading": "せんぱい とも こうはい とも なか が いい です。",
            "romaji": "Senpai tomo kouhai tomo naka ga ii desu.",
            "indonesian": "Saya akrab baik dengan senior maupun dengan junior.",
            "note": "とも menggabungkan と (dengan) + も (baik ... maupun ...)."
          },
          {
            "japanese": "父からも母からもお祝いのメッセージをもらいました。",
            "reading": "ちち からも はは からも おいわい の メッセージ を もらいました。",
            "romaji": "Chichi karamo haha karamo oiwai no messeeji o moraimashita.",
            "indonesian": "Saya mendapat pesan ucapan selamat baik dari ayah maupun dari ibu.",
            "note": "からも mempertahankan から (dari) lalu menambahkan も (keduanya/juga)."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-8",
    "chapterNumber": 8,
    "bookPages": "72",
    "title": "8. に・で・へ・と・から + は (niwa / dewa / hewa / towa / karawa)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "に/で/へ/と/から + は → には / では / へは / とは / からは",
    "summary": "Menambahkan は pada partikel に, で, へ, と, から untuk menandai topik, kontras, atau menegaskan kalimat negatif.",
    "explanation": "Menempelkan は di belakang に, で, へ, と, atau から berfungsi menjadikan keterangan tempat/lawan/asal tersebut sebagai topik pembanding (kontras) atau menegaskan bagian yang disangkal dalam kalimat negatif.",
    "examples": [
      {
        "japanese": "この部屋にはエアコンがありますが、隣の部屋にはありません。",
        "reading": "この へや には エアコン が あります が、となり の へや には ありません。",
        "romaji": "Kono heya niwa eakon ga arimasu ga, tonari no heya niwa arimasen.",
        "indonesian": "Di kamar ini ada AC, tetapi di kamar sebelah tidak ada.",
        "note": "には mengontraskan keberadaan AC di kamar ini dengan kamar sebelah."
      }
    ],
    "subPoints": [
      {
        "code": "8-A",
        "title": "Menambahkan は untuk Kontras atau Penegasan Negatif pada に, で, へ, と, から",
        "pattern": "に/で/へ/と/から + は → には / では / へは / とは / からは",
        "explanation": "Sama seperti aturan pada も, partikel に, で, へ, と, dan から tetap dipertahankan saat bertemu は. Gabungan ini sangat sering dipakai dalam dua situasi:\n1. Membandingkan dua hal (misal: di sekolah belajar 4 jam, kalau di rumah [うちでは] sekitar 2 jam; dengan ibu [母とは] sering pergi, tapi dengan ayah [父とは] jarang).\n2. Menjawab negatif dengan membedakan tempat/kondisi (misal: di kantor ada komputer, tapi di rumah [いえには] tidak ada).",
        "pdfExamples": [
          {
            "japanese": "毎日学校で4時間べんきょうします。うちでは2時間ぐらいべんきょうします。",
            "reading": "毎日学校で4時間べんきょうします。うちでは2時間ぐらいべんきょうします。",
            "romaji": "Mainichi gakkou de yojikan benkyou shimasu. Uchi dewa nijikan gurai benkyou shimasu.",
            "indonesian": "Setiap hari saya belajar 4 jam di sekolah. Kalau di rumah, saya belajar sekitar 2 jam."
          },
          {
            "japanese": "A「いえにもありますか。」 B「いいえ、いえにはありません。」",
            "reading": "A「いえにもありますか。」 B「いいえ、いえにはありません。」",
            "romaji": "A: Ie nimo arimasu ka. B: Iie, ie niwa arimasen.",
            "indonesian": "A: Apakah di rumah juga ada? B: Tidak, kalau di rumah tidak ada."
          },
          {
            "japanese": "A「ひるごはんはレストランで食べますか。」 B「いいえ、レストランでは食べません。会社のしょくどうで食べます。」",
            "reading": "A「ひるごはんはレストランで食べますか。」 B「いいえ、レストランでは食べません。会社のしょくどうで食べます。」",
            "romaji": "A: Hirugohan wa resutoran de tabemasu ka. B: Iie, resutoran dewa tabemasen. Kaisha no shokudou de tabemasu.",
            "indonesian": "A: Apakah kamu makan siang di restoran? B: Tidak, saya tidak makan di restoran. Saya makan di kantin perusahaan."
          },
          {
            "japanese": "母とはよくデパートへ行きますが、父とはあまり行きません。",
            "reading": "母とはよくデパートへ行きますが、父とはあまり行きません。",
            "romaji": "Haha towa yoku depaato e ikimasu ga, chichi towa amari ikimasen.",
            "indonesian": "Dengan ibu saya sering pergi ke department store, tetapi dengan ayah jarang pergi."
          }
        ],
        "newExamples": [
          {
            "japanese": "この部屋にはエアコンがありますが、隣の部屋にはありません。",
            "reading": "この へや には エアコン が あります が、となり の へや には ありません。",
            "romaji": "Kono heya niwa eakon ga arimasu ga, tonari no heya niwa arimasen.",
            "indonesian": "Di kamar ini ada AC, tetapi di kamar sebelah tidak ada.",
            "note": "には mengontraskan keberadaan AC di kamar ini dengan kamar sebelah."
          },
          {
            "japanese": "図書館では静かにしてください。",
            "reading": "としょかん では しずか に して ください。",
            "romaji": "Toshokan dewa shizuka ni shite kudasai.",
            "indonesian": "Di dalam perpustakaan, harap tenang.",
            "note": "では menyoroti 'di perpustakaan' sebagai konteks/aturan khusus."
          },
          {
            "japanese": "東京へは行ったことがありますが、北海道へはまだ行ったことがありません。",
            "reading": "とうきょう へは いった こと が あります が、ほっかいどう へは まだ いった こと が ありません。",
            "romaji": "Toukyou e wa itta koto ga arimasu ga, Hokkaidou e wa mada itta koto ga arimasen.",
            "indonesian": "Ke Tokyo saya sudah pernah pergi, tetapi ke Hokkaido saya belum pernah pergi.",
            "note": "へは dipakai untuk membandingkan dua tempat tujuan (sudah pernah vs belum pernah)."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-9",
    "chapterNumber": 9,
    "bookPages": "73",
    "title": "9. から・まで (kara / made)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Tempat] から | [Waktu] から",
    "summary": "Menyatakan titik awal tempat/waktu ('dari/sejak') dan titik akhir tempat/waktu ('sampai/hingga').",
    "explanation": "から menandai titik awal tempat maupun waktu ('dari / sejak / mulai'), sedangkan まで menandai titik akhir tempat maupun waktu ('sampai / hingga'). Keduanya bisa dipakai terpisah maupun berpasangan dalam pola 〜から〜まで.",
    "examples": [
      {
        "japanese": "わたしはインドネシアのバンドンから来ました。",
        "reading": "わたし は インドネシア の バンドン から きました。",
        "romaji": "Watashi wa Indoneshia no Bandon kara kimashita.",
        "indonesian": "Saya berasal/datang dari Bandung, Indonesia.",
        "note": "から menunjukkan tempat asal ('バンドン')."
      },
      {
        "japanese": "空港までバスで行きました。",
        "reading": "くうこう まで バス で いきました。",
        "romaji": "Kuukou made basu de ikimashita.",
        "indonesian": "Saya pergi sampai ke bandara naik bus.",
        "note": "まで menandai titik akhir tujuan perjalanan ('空港')."
      }
    ],
    "subPoints": [
      {
        "code": "9-A",
        "title": "から — Titik Awal Tempat dan Titik Awal Waktu ('Dari / Mulai')",
        "pattern": "[Tempat] から | [Waktu] から",
        "explanation": "から menyatakan asal atau permulaan:\n- Setelah tempat: artinya 'dari [tempat]' (asal negara, tempat bus berangkat, dsb.).\n- Setelah waktu: artinya 'mulai / dari jam/hari/tanggal [waktu]' (jam buka bank, jam mulai menonton TV).",
        "pdfExamples": [
          {
            "japanese": "わたしはキムです。韓国から来ました。",
            "reading": "わたしはキムです。韓国から来ました。",
            "romaji": "Watashi wa Kimu desu. Kankoku kara kimashita.",
            "indonesian": "Saya Kim. Saya datang dari Korea."
          },
          {
            "japanese": "来週国から父が来ます。",
            "reading": "来週国から父が来ます。",
            "romaji": "Raishuu kuni kara chichi ga kimasu.",
            "indonesian": "Minggu depan ayah datang dari negara asal saya."
          },
          {
            "japanese": "バスは駅の前から出ます。",
            "reading": "バスは駅の前から出ます。",
            "romaji": "Basu wa eki no mae kara demasu.",
            "indonesian": "Bus berangkat dari depan stasiun."
          },
          {
            "japanese": "今ばん8時からテレビを見ます。",
            "reading": "今ばん8時からテレビを見ます。",
            "romaji": "Konban hachiji kara terebi o mimasu.",
            "indonesian": "Malam ini saya akan menonton TV mulai jam 8."
          },
          {
            "japanese": "ぎんこうはあさ9時からです。",
            "reading": "ぎんこうはあさ9時からです。",
            "romaji": "Ginkou wa asa kuji kara desu.",
            "indonesian": "Bank buka mulai jam 9 pagi."
          }
        ],
        "newExamples": [
          {
            "japanese": "わたしはインドネシアのバンドンから来ました。",
            "reading": "わたし は インドネシア の バンドン から きました。",
            "romaji": "Watashi wa Indoneshia no Bandon kara kimashita.",
            "indonesian": "Saya berasal/datang dari Bandung, Indonesia.",
            "note": "から menunjukkan tempat asal ('バンドン')."
          },
          {
            "japanese": "授業は午前8時半から始まります。",
            "reading": "じゅぎょう は ごぜん 8じはん から はじまります。",
            "romaji": "Jugyou wa gozen hachijihan kara hajimarimasu.",
            "indonesian": "Pelajaran dimulai dari pukul 8.30 pagi.",
            "note": "から menandai waktu permulaan pelajaran."
          }
        ]
      },
      {
        "code": "9-B",
        "title": "まで — Titik Akhir Tempat dan Batas Waktu ('Sampai / Hingga')",
        "pattern": "[Tempat] まで | [Waktu] まで",
        "explanation": "まで menyatakan batas akhir suatu jarak perjalanan atau rentang waktu berlangsungnya aktivitas:\n- Setelah tempat: artinya 'sampai ke [tempat]' (menekankan jarak/tujuan akhir).\n- Setelah waktu: artinya 'sampai/hingga [waktu]' (aktivitas terus berlangsung sampai jam/bulan tersebut).",
        "pdfExamples": [
          {
            "japanese": "あの電車は大阪まで3時間で行きます。",
            "reading": "あの電車は大阪まで3時間で行きます。",
            "romaji": "Ano densha wa Oosaka made sanjikan de ikimasu.",
            "indonesian": "Kereta itu pergi sampai Osaka dalam 3 jam."
          },
          {
            "japanese": "このひこうきはロンドンまで行きます。",
            "reading": "このひこうきはロンドンまで行きます。",
            "romaji": "Kono hikouki wa Rondon made ikimasu.",
            "indonesian": "Pesawat ini terbang sampai London."
          },
          {
            "japanese": "駅までじてんしゃで行きます。",
            "reading": "駅までじてんしゃで行きます。",
            "romaji": "Eki made jitensha de ikimasu.",
            "indonesian": "Saya pergi sampai ke stasiun naik sepeda."
          },
          {
            "japanese": "5時半まで会社ではたらきます。",
            "reading": "5時半まで会社ではたらきます。",
            "romaji": "Gojihan made kaisha de hatarakimasu.",
            "indonesian": "Saya bekerja di kantor sampai jam 5.30."
          },
          {
            "japanese": "9月まで日本にいます。10月に国へかえります。",
            "reading": "9月まで日本にいます。10月に国へかえります。",
            "romaji": "Kugatsu made Nihon ni imasu. Juugatsu ni kuni e kaerimasu.",
            "indonesian": "Saya berada di Jepang sampai bulan September. Bulan Oktober saya pulang ke negara asal."
          }
        ],
        "newExamples": [
          {
            "japanese": "空港までバスで行きました。",
            "reading": "くうこう まで バス で いきました。",
            "romaji": "Kuukou made basu de ikimashita.",
            "indonesian": "Saya pergi sampai ke bandara naik bus.",
            "note": "まで menandai titik akhir tujuan perjalanan ('空港')."
          },
          {
            "japanese": "きのうの夜11時までレポートを書きました。",
            "reading": "きのう の よる 11じ まで レポート を かきました。",
            "romaji": "Kinou no yoru juuichiji made repooto o kakimashita.",
            "indonesian": "Kemarin malam saya menulis laporan terus sampai jam 11.",
            "note": "まで menunjukkan batas akhir berlangsungnya kegiatan menulis."
          }
        ]
      },
      {
        "code": "9-C",
        "title": "Pola Berpasangan 〜から〜まで ('Dari ... Sampai ...')",
        "pattern": "[Tempat/Waktu A] から [Tempat/Waktu B] まで",
        "explanation": "Menggabungkan から dan まで untuk menyatakan rentang penuh jarak/waktu tempuh maupun jadwal (misalnya dari rumah ke sekolah, atau masa liburan dari tanggal A sampai tanggal B).",
        "pdfExamples": [
          {
            "japanese": "うちから学校まで40分くらいかかります。",
            "reading": "うちから学校まで40分くらいかかります。",
            "romaji": "Uchi kara gakkou made yonjuppun kurai kakarimasu.",
            "indonesian": "Dari rumah sampai sekolah memakan waktu sekitar 40 menit."
          },
          {
            "japanese": "なつ休みは7月20日から8月31日までです。",
            "reading": "なつ休みは7月20日から8月31日までです。",
            "romaji": "Natsuyasumi wa shichigatsu hatsuka kara hachigatsu sanjuuichinichi made desu.",
            "indonesian": "Libur musim panas adalah dari 20 Juli sampai 31 Agustus."
          }
        ],
        "newExamples": [
          {
            "japanese": "このスーパーは朝9時から夜10時まで開いています。",
            "reading": "この スーパー は あさ 9じ から よる 10じ まで あいています。",
            "romaji": "Kono suupaa wa asa kuji kara yoru juuji made aite imasu.",
            "indonesian": "Supermarket ini buka dari jam 9 pagi sampai jam 10 malam.",
            "note": "から〜まで menyatakan rentang jam operasional secara utuh."
          },
          {
            "japanese": "家から駅まで歩いて15分くらいかかります。",
            "reading": "いえ から えき まで あるいて 15ふん くらい かかります。",
            "romaji": "Ie kara eki made aruite juugofun kurai kakarimasu.",
            "indonesian": "Dari rumah sampai stasiun memakan waktu sekitar 15 menit jalan kaki.",
            "note": "から〜まで menunjukkan jarak titik berangkat ('家') hingga tujuan ('駅')."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-10",
    "chapterNumber": 10,
    "bookPages": "74",
    "title": "10. と (to)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Kata Benda A] と [Kata Benda B]",
    "summary": "Menghubungkan kata benda secara lengkap ('dan'), teman melakukan aktivitas ('bersama'), dan lawan interaksi (bertemu, berbicara, menikah).",
    "explanation": "Partikel と digunakan untuk menghubungkan kata benda secara lengkap ('dan'), menyatakan teman melakukan aktivitas bersama ('bersama ...'), dan menandai lawan interaksi timbal balik (bertemu, berbicara, menikah).",
    "examples": [
      {
        "japanese": "かばんの中に財布と鍵が入っています。",
        "reading": "かばん の なか に さいふ と かぎ が はいっています。",
        "romaji": "Kaban no naka ni saifu to kagi ga haitte imasu.",
        "indonesian": "Di dalam tas ada dompet dan kunci.",
        "note": "と menghubungkan kata benda '財布' dan '鍵' secara lengkap."
      },
      {
        "japanese": "週末、友達といっしょに山へ登りました。",
        "reading": "しゅうまつ、ともだち と いっしょに やま へ のぼりました。",
        "romaji": "Shuumatsu, tomodachi to issho ni yama e noborimashita.",
        "indonesian": "Akhir pekan lalu saya mendaki gunung bersama teman.",
        "note": "と (いっしょに) menunjukkan rekan yang ikut melakukan kegiatan mendaki."
      }
    ],
    "subPoints": [
      {
        "code": "10-A",
        "title": "Menghubungkan Kata Benda Secara Lengkap ('Dan')",
        "pattern": "[Kata Benda A] と [Kata Benda B]",
        "explanation": "と menghubungkan dua atau lebih kata benda dan menyiratkan bahwa daftar yang disebut itu LENGKAP (tidak ada yang disembunyikan). PENTING: と hanya boleh menghubungkan KATA BENDA, tidak boleh menghubungkan dua kalimat!",
        "pdfExamples": [
          {
            "japanese": "本とノートを買いました。",
            "reading": "本とノートを買いました。",
            "romaji": "Hon to nooto o kaimashita.",
            "indonesian": "Saya membeli buku dan buku catatan."
          },
          {
            "japanese": "けさパンとやさいを食べました。",
            "reading": "けさパンとやさいを食べました。",
            "romaji": "Kesa pan to yasai o tabemashita.",
            "indonesian": "Tadi pagi saya makan roti dan sayuran."
          },
          {
            "japanese": "れいぞうことテレビを買いに行きます。",
            "reading": "れいぞうことテレビを買いに行きます。",
            "romaji": "Reizouko to terebi o kai ni ikimasu.",
            "indonesian": "Saya pergi untuk membeli kulkas dan TV."
          }
        ],
        "newExamples": [
          {
            "japanese": "かばんの中に財布と鍵が入っています。",
            "reading": "かばん の なか に さいふ と かぎ が はいっています。",
            "romaji": "Kaban no naka ni saifu to kagi ga haitte imasu.",
            "indonesian": "Di dalam tas ada dompet dan kunci.",
            "note": "と menghubungkan kata benda '財布' dan '鍵' secara lengkap."
          },
          {
            "japanese": "休みの日は土曜日と日曜日です。",
            "reading": "やすみ の ひ は どようび と にちようび です。",
            "romaji": "Yasumi no hi wa doyoubi to nichiyoubi desu.",
            "indonesian": "Hari liburnya adalah hari Sabtu dan Minggu.",
            "note": "と menyebutkan secara persis seluruh hari libur yang ada."
          }
        ]
      },
      {
        "code": "10-B",
        "title": "Menyatakan Teman Melakukan Aktivitas Bersama ('Bersama ...')",
        "pattern": "[Orang] + と + (いっしょに) + 〜(し)ます",
        "explanation": "Untuk menyatakan melakukan suatu kegiatan bersama seseorang (pergi ke Tiongkok bersama ibu, bermain bersama anak), gunakan と setelah orang tersebut. Kata いっしょに ('bersama-sama') boleh ditambahkan untuk memperjelas, atau boleh dihilangkan.",
        "pdfExamples": [
          {
            "japanese": "あねは来月母と中国に行きます。",
            "reading": "あねは来月母と中国に行きます。",
            "romaji": "Ane wa raigetsu haha to Chuugoku ni ikimasu.",
            "indonesian": "Bulan depan kakak perempuan saya pergi ke Tiongkok bersama ibu."
          },
          {
            "japanese": "きのう山下さんがおくさんとここへ来ました。",
            "reading": "きのう山下さんがおくさんとここへ来ました。",
            "romaji": "Kinou Yamashita-san ga okusan to koko e kimashita.",
            "indonesian": "Kemarin Pak Yamashita datang ke sini bersama istrinya."
          },
          {
            "japanese": "休みの日は子どもといっしょにあそびます。",
            "reading": "休みの日は子どもといっしょにあそびます。",
            "romaji": "Yasumi no hi wa kodomo to issho ni asobimasu.",
            "indonesian": "Di hari libur saya bermain bersama anak."
          }
        ],
        "newExamples": [
          {
            "japanese": "週末、友達といっしょに山へ登りました。",
            "reading": "しゅうまつ、ともだち と いっしょに やま へ のぼりました。",
            "romaji": "Shuumatsu, tomodachi to issho ni yama e noborimashita.",
            "indonesian": "Akhir pekan lalu saya mendaki gunung bersama teman.",
            "note": "と (いっしょに) menunjukkan rekan yang ikut melakukan kegiatan mendaki."
          },
          {
            "japanese": "同僚と昼ごはんを食べました。",
            "reading": "どうりょう と ひるごはん を たべました。",
            "romaji": "Douryou to hirugohan o tabemashita.",
            "indonesian": "Saya makan siang bersama rekan kerja.",
            "note": "と menandai '同僚' sebagai teman makan siang."
          }
        ]
      },
      {
        "code": "10-C",
        "title": "Menyatakan Lawan Interaksi Timbal Balik (あいます・話します・けっこんします)",
        "pattern": "[Orang] + と + あいます / 話します / けっこんします",
        "explanation": "Untuk kata kerja yang secara alami membutuhkan lawan bicara/interaksi dua arah—seperti bertemu (あいます), berbicara/mengobrol (話します), dan menikah (けっこんします)—orang yang menjadi lawan interaksi ditandai dengan と. PENTING: Jangan tambahkan いっしょに sebelum あいます karena 'bertemu' tidak bermakna 'bertemu bersama-sama'.",
        "pdfExamples": [
          {
            "japanese": "わたしは電話でパクさんと話しました。",
            "reading": "わたしは電話でパクさんと話しました。",
            "romaji": "Watashi wa denwa de Paku-san to hanashimashita.",
            "indonesian": "Saya berbicara dengan Park lewat telepon."
          },
          {
            "japanese": "北山さんといろいろ話しました。",
            "reading": "北山さんといろいろ話しました。",
            "romaji": "Kitayama-san to iroiro hanashimashita.",
            "indonesian": "Saya mengobrol macam-macam dengan Kitayama."
          },
          {
            "japanese": "いもうとは会社の人とけっこんします。",
            "reading": "いもうとは会社の人とけっこんします。",
            "romaji": "Imouto wa kaisha no hito to kekkon shimasu.",
            "indonesian": "Adik perempuan saya akan menikah dengan orang sekantornya."
          }
        ],
        "newExamples": [
          {
            "japanese": "あした喫茶店で高校の友達と会います。",
            "reading": "あした きっさてん で こうこう の ともだち と あいます。",
            "romaji": "Ashita kissaten de koukou no tomodachi to aimasu.",
            "indonesian": "Besok saya akan bertemu dengan teman SMA di kafe.",
            "note": "と menandai lawan temu ('高校の友達') tanpa memakai いっしょに."
          },
          {
            "japanese": "将来のことについて両親と話しました。",
            "reading": "しょうらい の こと について りょうしん と はなしました。",
            "romaji": "Shourai no koto ni tsuite ryoushin to hanashimashita.",
            "indonesian": "Saya berbincang dengan orang tua tentang masa depan.",
            "note": "と menandai '両親' sebagai lawan bicara ('話しました')."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-11",
    "chapterNumber": 11,
    "bookPages": "75",
    "title": "11. や・など (ya / nado)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Kata Benda A] や [Kata Benda B] (や [Kata Benda C])",
    "summary": "Menyebutkan beberapa contoh benda saja dari banyak hal yang ada ('...dan... dan lain-lain').",
    "explanation": "Partikel や (sering dipadukan dengan など di akhir daftar) dipakai saat menyebutkan hanya 2 atau 3 contoh benda/orang saja dari sekian banyak yang sebenarnya ada ('...dan..., dan lain-lain').",
    "examples": [
      {
        "japanese": "休みの日は読書や映画鑑賞をします。",
        "reading": "やすみ の ひ は どくしょ や えいがかんしょう を します。",
        "romaji": "Yasumi no hi wa dokusho ya eiga kanshou o shimasu.",
        "indonesian": "Pada hari libur saya membaca buku, menonton film, dan kegiatan lainnya.",
        "note": "や menyiratkan bahwa selain membaca dan menonton film, masih ada hobi/kegiatan lain."
      },
      {
        "japanese": "スーパーでりんごやバナナやぶどうなどを買いました。",
        "reading": "スーパー で りんご や バナナ や ぶどう など を かいました。",
        "romaji": "Suupaa de ringo ya banana ya budou nado o kaimashita.",
        "indonesian": "Saya membeli apel, pisang, anggur, dan lain-lain di supermarket.",
        "note": "や〜など memberi contoh sebagian buah yang dibeli, lalu diikuti を."
      }
    ],
    "subPoints": [
      {
        "code": "11-A",
        "title": "Menyebutkan Contoh Tidak Lengkap dengan 〜や〜",
        "pattern": "[Kata Benda A] や [Kata Benda B] (や [Kata Benda C])",
        "explanation": "Berbeda dengan と yang menyebutkan daftar secara tuntas, や digunakan untuk memberi contoh sebagian saja dari banyak hal lain yang masih ada. Misalnya 'デパートやぎんこう' artinya 'department store, bank, dan tempat-tempat lain juga ada'.",
        "pdfExamples": [
          {
            "japanese": "駅のそばにデパートやぎんこうがあります。",
            "reading": "駅のそばにデパートやぎんこうがあります。",
            "romaji": "Eki no soba ni depaato ya ginkou ga arimasu.",
            "indonesian": "Di dekat stasiun ada department store, bank, dan lain-lain."
          },
          {
            "japanese": "きのうのパーティーで山下さんやブラウンさんにあいました。",
            "reading": "きのうのパーティーで山下さんやブラウンさんにあいました。",
            "romaji": "Kinou no paatii de Yamashita-san ya Buraun-san ni aimashita.",
            "indonesian": "Di pesta kemarin saya bertemu Yamashita, Brown, dan beberapa orang lainnya."
          },
          {
            "japanese": "にわにあかい花やきいろい花がさいています。",
            "reading": "にわにあかい花やきいろい花がさいています。",
            "romaji": "Niwa ni akai hana ya kiiroi hana ga saite imasu.",
            "indonesian": "Di taman bermekaran bunga merah, bunga kuning, dan warna lainnya."
          }
        ],
        "newExamples": [
          {
            "japanese": "休みの日は読書や映画鑑賞をします。",
            "reading": "やすみ の ひ は どくしょ や えいがかんしょう を します。",
            "romaji": "Yasumi no hi wa dokusho ya eiga kanshou o shimasu.",
            "indonesian": "Pada hari libur saya membaca buku, menonton film, dan kegiatan lainnya.",
            "note": "や menyiratkan bahwa selain membaca dan menonton film, masih ada hobi/kegiatan lain."
          },
          {
            "japanese": "この店ではすしやてんぷらが食べられます。",
            "reading": "この みせ では すし や てんぷら が たべられます。",
            "romaji": "Kono mise dewa sushi ya tenpura ga taberaremasu.",
            "indonesian": "Di restoran ini kita bisa makan sushi, tempura, dan menu lainnya.",
            "note": "や menyebutkan dua contoh menu dari sekian banyak hidangan yang tersedia."
          }
        ]
      },
      {
        "code": "11-B",
        "title": "Menegaskan 'Dan Lain-Lain' dengan 〜や〜など",
        "pattern": "[Kata Benda A] や [Kata Benda B] (や [Kata Benda C]) など",
        "explanation": "Menambahkan など di belakang daftar 〜や〜 semakin mempertegas makna 'dan lain sebagainya / dll.'. Catatan posisi partikel: partikel utama seperti が atau を diletakkan SETELAH など (misalnya: くつなどを買いました).",
        "pdfExamples": [
          {
            "japanese": "デパートでワイシャツやくつなどを買いました。",
            "reading": "デパートでワイシャツやくつなどを買いました。",
            "romaji": "Depaato de waishatsu ya kutsu nado o kaimashita.",
            "indonesian": "Saya membeli kemeja, sepatu, dan lain-lain di department store."
          },
          {
            "japanese": "かばんの中にハンカチやめがねやかぎなどがあります。",
            "reading": "かばんの中にハンカチやめがねやかぎなどがあります。",
            "romaji": "Kaban no naka ni hankachi ya megane ya kagi nado ga arimasu.",
            "indonesian": "Di dalam tas ada saputangan, kacamata, kunci, dan lain-lain."
          },
          {
            "japanese": "道をバスやタクシーなどがはしっています。",
            "reading": "道をバスやタクシーなどがはしっています。",
            "romaji": "Michi o basu ya takushii nado ga hashitte imasu.",
            "indonesian": "Di jalan melaju bus, taksi, dan kendaraan lainnya."
          }
        ],
        "newExamples": [
          {
            "japanese": "スーパーでりんごやバナナやぶどうなどを買いました。",
            "reading": "スーパー で りんご や バナナ や ぶどう など を かいました。",
            "romaji": "Suupaa de ringo ya banana ya budou nado o kaimashita.",
            "indonesian": "Saya membeli apel, pisang, anggur, dan lain-lain di supermarket.",
            "note": "や〜など memberi contoh sebagian buah yang dibeli, lalu diikuti を."
          },
          {
            "japanese": "旅行のためにカメラや充電器などを準備しました。",
            "reading": "りょこう の ため に カメラ や じゅうでんき など を じゅんび しました。",
            "romaji": "Ryokou no tame ni kamera ya juudenki nado o junbi shimashita.",
            "indonesian": "Untuk wisata, saya menyiapkan kamera, charger, dan barang lainnya.",
            "note": "や〜など menegaskan masih ada perlengkapan lain selain kamera dan charger."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-12",
    "chapterNumber": 12,
    "bookPages": "76–77",
    "title": "12. か (ka)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "X か Y",
    "summary": "Menyatakan pilihan ('atau'), kata tidak tentu (sesuatu/suatu tempat/seseorang), dan ketidakpastian ('tidak tahu apakah... / kapan / siapa...').",
    "explanation": "Selain sebagai penanda kalimat tanya di akhir kalimat, partikel か berfungsi menyatakan pilihan ('atau'), membentuk kata ganti tak tentu (sesuatu/suatu tempat/seseorang), serta membentuk anak kalimat ketidakpastian ('tidak tahu apakah X atau Y' dan 'tidak tahu kapan/siapa/apa/di mana').",
    "examples": [
      {
        "japanese": "飲み物はコーヒーかお茶にします。",
        "reading": "のみもの は コーヒー か おちゃ に します。",
        "romaji": "Nomimono wa koohii ka ocha ni shimasu.",
        "indonesian": "Untuk minumannya, saya pilih kopi atau teh.",
        "note": "か menghubungkan dua pilihan minuman ('コーヒー' atau 'お茶')."
      },
      {
        "japanese": "おなかが空きました。何か食べましょう。",
        "reading": "おなか が すきました。なにか たべましょう。",
        "romaji": "Onaka ga sukimashita. Nanika tabemashou.",
        "indonesian": "Saya lapar. Ayo kita makan sesuatu.",
        "note": "何か berarti 'sesuatu (makanan apa saja yang belum ditentukan)'."
      }
    ],
    "subPoints": [
      {
        "code": "12-A",
        "title": "Menyatakan Pilihan ('Atau')",
        "pattern": "X か Y",
        "explanation": "Letakkan か di antara dua kata benda (X か Y) untuk menyatakan pilihan salah satu, setara dengan kata 'atau' dalam bahasa Indonesia.",
        "pdfExamples": [
          {
            "japanese": "あしたは雨かゆきがふるでしょう。",
            "reading": "あしたは雨かゆきがふるでしょう。",
            "romaji": "Ashita wa ame ka yuki ga furu deshou.",
            "indonesian": "Besok mungkin akan turun hujan atau salju."
          },
          {
            "japanese": "なつ休みにうみか山へ行きます。",
            "reading": "なつ休みにうみか山へ行きます。",
            "romaji": "Natsuyasumi ni umi ka yama e ikimasu.",
            "indonesian": "Saat libur musim panas saya akan pergi ke laut atau ke gunung."
          },
          {
            "japanese": "来月ソウルへ行きます。父か母といっしょに行きます。",
            "reading": "来月ソウルへ行きます。父か母といっしょに行きます。",
            "romaji": "Raigetsu Souru e ikimasu. Chichi ka haha to issho ni ikimasu.",
            "indonesian": "Bulan depan saya pergi ke Seoul. Saya pergi bersama ayah atau ibu."
          },
          {
            "japanese": "えんぴつかボールペンで書いてください。",
            "reading": "えんぴつかボールペンで書いてください。",
            "romaji": "Enpitsu ka boorupen de kaite kudasai.",
            "indonesian": "Tolong tulis dengan pensil atau pulpen."
          }
        ],
        "newExamples": [
          {
            "japanese": "飲み物はコーヒーかお茶にします。",
            "reading": "のみもの は コーヒー か おちゃ に します。",
            "romaji": "Nomimono wa koohii ka ocha ni shimasu.",
            "indonesian": "Untuk minumannya, saya pilih kopi atau teh.",
            "note": "か menghubungkan dua pilihan minuman ('コーヒー' atau 'お茶')."
          },
          {
            "japanese": "土曜日か日曜日に会いましょう。",
            "reading": "どようび か にちようび に あいましょう。",
            "romaji": "Doyoubi ka nichiyoubi ni aimashou.",
            "indonesian": "Ayo kita bertemu hari Sabtu atau Minggu.",
            "note": "か memberi dua opsi hari pertemuan."
          }
        ]
      },
      {
        "code": "12-B",
        "title": "Kata Ganti Tidak Tentu (何か・どこか・だれか)",
        "pattern": "何か (sesuatu) / どこか (suatu tempat) / だれか (seseorang)",
        "explanation": "Menempelkan か pada kata tanya mengubahnya menjadi kata tidak spesifik: 何 + か = 何か (sesuatu), どこ + か = どこか (di/ke suatu tempat), だれ + か = だれか (seseorang). Sangat berguna saat menawarkan sesuatu atau menanyakan rencana secara umum.",
        "pdfExamples": [
          {
            "japanese": "つかれましたね。どこかで、何か飲みませんか。",
            "reading": "つかれましたね。どこかで、何か飲みませんか。",
            "romaji": "Tsukaremashita ne. Dokoka de, nanika nomimasen ka.",
            "indonesian": "Capek ya. Mau minum sesuatu di suatu tempat?"
          },
          {
            "japanese": "A「何か飲みますか。」 B「ええ。」 A「何がいいですか。」 B「そうですね。じゃ、ジュースをおねがいします。」",
            "reading": "A「何か飲みますか。」 B「ええ。」 A「何がいいですか。」 B「そうですね。じゃ、ジュースをおねがいします。」",
            "romaji": "A: Nanika nomimasu ka. B: Ee. A: Nani ga ii desu ka. B: Sou desu ne. Ja, juusu o onegaishimasu.",
            "indonesian": "A: Mau minum sesuatu? B: Ya. A: Mau apa? B: Hmm, kalau begitu jus saja ya."
          },
          {
            "japanese": "A「なつ休みにどこかへ行きますか。」 B「はい。」 A「どこへ行きますか。」 B「北海道へ行きます。」",
            "reading": "A「なつ休みにどこかへ行きますか。」 B「はい。」 A「どこへ行きますか。」 B「北海道へ行きます。」",
            "romaji": "A: Natsuyasumi ni dokoka e ikimasu ka. B: Hai. A: Doko e ikimasu ka. B: Hokkaidou e ikimasu.",
            "indonesian": "A: Libur musim panas mau pergi ke suatu tempat? B: Ya. A: Pergi ke mana? B: Pergi ke Hokkaido."
          }
        ],
        "newExamples": [
          {
            "japanese": "おなかが空きました。何か食べましょう。",
            "reading": "おなか が すきました。なにか たべましょう。",
            "romaji": "Onaka ga sukimashita. Nanika tabemashou.",
            "indonesian": "Saya lapar. Ayo kita makan sesuatu.",
            "note": "何か berarti 'sesuatu (makanan apa saja yang belum ditentukan)'."
          },
          {
            "japanese": "外でだれかが呼んでいますよ。",
            "reading": "そと で だれか が よんでいます よ。",
            "romaji": "Soto de dareka ga yonde imasu yo.",
            "indonesian": "Di luar ada seseorang yang memanggil lho.",
            "note": "だれか berarti 'seseorang (yang belum diketahui siapa orangnya)'."
          }
        ]
      },
      {
        "code": "12-C",
        "title": "Menyatakan Ketidakpastian 'Apakah X atau Y' (X か Y か わかりません)",
        "pattern": "[Bentuk Biasa positif] か [Bentuk Biasa negatif] か、わかりません",
        "explanation": "Untuk mengatakan 'saya tidak tahu apakah (dia melakukan) atau tidak', ubah kata kerja ke bentuk biasa (kamus/nai), lalu masukkan ke pola '[Positif] か [Negatif] か わかりません'. Contoh: 飲むか飲まないかわかりません (tidak tahu apakah minum atau tidak).",
        "pdfExamples": [
          {
            "japanese": "「高山さんはおさけを飲みますか。」「さあ、飲むか飲まないか、わかりません。」",
            "reading": "「高山さんはおさけを飲みますか。」「さあ、飲むか飲まないか、わかりません。」",
            "romaji": "'Takayama-san wa osake o nomimasu ka.' 'Saa, nomu ka nomanai ka, wakarimasen.'",
            "indonesian": "'Apakah Takayama minum alkohol?' 'Entahlah, saya tidak tahu apakah dia minum atau tidak.'"
          },
          {
            "japanese": "A「サリさんは今日来ますか、来ませんか。」 B「さあ、来るか来ないかわかりません。」",
            "reading": "A「サリさんは今日来ますか、来ませんか。」 B「さあ、来るか来ないかわかりません。」",
            "romaji": "A: Sari-san wa kyou kimasu ka, kimasen ka. B: Saa, kuru ka konai ka wakarimasen.",
            "indonesian": "A: Apakah Sari datang hari ini atau tidak? B: Entahlah, saya tidak tahu apakah dia datang atau tidak."
          }
        ],
        "newExamples": [
          {
            "japanese": "あした雨が降るか降らないか、わかりません。",
            "reading": "あした あめ が ふる か ふらない か、わかりません。",
            "romaji": "Ashita ame ga furu ka furanai ka, wakarimasen.",
            "indonesian": "Saya tidak tahu apakah besok turun hujan atau tidak.",
            "note": "降るか降らないか menyisipkan pertanyaan ya/tidak ke dalam kalimat 'わかりません'."
          },
          {
            "japanese": "この店がおいしいかおいしくないか、まだわかりません。",
            "reading": "この みせ が おいしい か おいしくない か、まだ わかりません。",
            "romaji": "Kono mise ga oishii ka oishikunai ka, mada wakarimasen.",
            "indonesian": "Saya belum tahu apakah restoran ini enak atau tidak enak.",
            "note": "か memisahkan kemungkinan positif dan negatif sebelum 'わかりません'."
          }
        ]
      },
      {
        "code": "12-D",
        "title": "Menyatakan Ketidakpastian dengan Kata Tanya (何・だれ・いつ・どこ〜か わかりません)",
        "pattern": "[Kata Tanya: 何 / だれ / いつ / どこ / 何時] + [Bentuk Biasa] + か + わかりません",
        "explanation": "Jika ketidakpastiannya mengandung kata tanya (apa, siapa, kapan, di mana, jam berapa), jadikan anak kalimat tanya dalam bentuk biasa lalu tutup dengan か sebelum わかりません. Perhatikan: jika berakhiran kata benda/kata tanya langsung (seperti いつ), hilangkan だ sehingga cukup 'いつかわかりません'.",
        "pdfExamples": [
          {
            "japanese": "「南さんはいつ来ますか。」「いつ来るかわかりません。」",
            "reading": "「南さんはいつ来ますか。」「いつ来るかわかりません。」",
            "romaji": "'Minami-san wa itsu kimasu ka.' 'Itsu kuru ka wakarimasen.'",
            "indonesian": "'Kapan Minami akan datang?' 'Saya tidak tahu kapan dia akan datang.'"
          },
          {
            "japanese": "A「テストはいつですか。」 B「さあ、いつかわかりません。」",
            "reading": "A「テストはいつですか。」 B「さあ、いつかわかりません。」",
            "romaji": "A: Tesuto wa itsu desu ka. B: Saa, itsu ka wakarimasen.",
            "indonesian": "A: Ujiannya kapan? B: Entahlah, saya tidak tahu kapan."
          },
          {
            "japanese": "A「しごとは何時におわりますか。」 B「何時におわるかわかりません。」",
            "reading": "A「しごとは何時におわりますか。」 B「何時におわるかわかりません。」",
            "romaji": "A: Shigoto wa nanji ni owarimasu ka. B: Nanji ni owaru ka wakarimasen.",
            "indonesian": "A: Pekerjaan selesai jam berapa? B: Saya tidak tahu selesai jam berapa."
          }
        ],
        "newExamples": [
          {
            "japanese": "かぎをどこに置いたかわかりません。",
            "reading": "かぎ を どこ に おいた か わかりません。",
            "romaji": "Kagi o doko ni oita ka wakarimasen.",
            "indonesian": "Saya tidak tahu di mana saya menaruh kunci.",
            "note": "どこに置いたか adalah klausa tanya yang disisipkan sebelum 'わかりません'."
          },
          {
            "japanese": "だれがケーキを食べたかわかりません。",
            "reading": "だれ が ケーキ を たべた か わかりません。",
            "romaji": "Dare ga keeki o tabeta ka wakarimasen.",
            "indonesian": "Saya tidak tahu siapa yang memakan kuenya.",
            "note": "だれが〜食べたか menyatakan ketidakpastian mengenai pelaku."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-13",
    "chapterNumber": 13,
    "bookPages": "78–79",
    "title": "13. ね・よ (ne / yo)",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Kalimat] + ね。",
    "summary": "Partikel akhir kalimat: ね untuk meminta persetujuan/konfirmasi ('...ya/kan?'), よ untuk memberi tahu informasi baru/menegaskan ('...lho!').",
    "explanation": "ね dan よ adalah partikel akhir kalimat (終助詞) yang menyampaikan sikap pembicara: ね untuk meminta persetujuan/konfirmasi atas hal yang sama-sama dirasakan ('...ya / ...kan?'), sedangkan よ untuk memberi tahu informasi baru yang belum diketahui lawan bicara ('...lho!').",
    "examples": [
      {
        "japanese": "今日はいい天気ですね。",
        "reading": "きょう は いい てんき です ね。",
        "romaji": "Kyou wa ii tenki desu ne.",
        "indonesian": "Hari ini cuacanya cerah ya.",
        "note": "ね dipakai untuk mengajak lawan bicara menyetujui hal yang sama-sama dilihat."
      },
      {
        "japanese": "あ、財布を忘れましたよ。",
        "reading": "あ、さいふ を わすれました よ。",
        "romaji": "A, saifu o wasuremashita yo.",
        "indonesian": "Eh, dompetmu ketinggalan lho!",
        "note": "よ dipakai karena lawan bicara belum menyadari bahwa dompetnya tertinggal."
      }
    ],
    "subPoints": [
      {
        "code": "13-A",
        "title": "Partikel Akhir ね ('...ya / ...kan?' — Konfirmasi & Berbagi Perasaan)",
        "pattern": "[Kalimat] + ね。",
        "explanation": "ね dipakai di akhir kalimat saat pembicara merasa lawan bicaranya tahu atau merasakan hal yang sama, lalu ingin mencari persetujuan, simpati, atau konfirmasi. Sangat umum untuk basa-basi cuaca atau memuji makanan. Dalam bahasa Indonesia terasa seperti '...ya', '...kan?', atau '...banget ya'.",
        "pdfExamples": [
          {
            "japanese": "「このおかし、おいしいですね。」「ええ、とてもおいしいですね。」",
            "reading": "「このおかし、おいしいですね。」「ええ、とてもおいしいですね。」",
            "romaji": "'Kono okashi, oishii desu ne.' 'Ee, totemo oishii desu ne.'",
            "indonesian": "'Kue ini enak ya.' 'Ya, enak sekali ya.'"
          },
          {
            "japanese": "A「今日はさむいですね。」 B「ええ、さむいですね。」",
            "reading": "A「今日はさむいですね。」 B「ええ、さむいですね。」",
            "romaji": "A: Kyou wa samui desu ne. B: Ee, samui desu ne.",
            "indonesian": "A: Hari ini dingin ya. B: Ya, benar-benar dingin ya."
          }
        ],
        "newExamples": [
          {
            "japanese": "今日はいい天気ですね。",
            "reading": "きょう は いい てんき です ね。",
            "romaji": "Kyou wa ii tenki desu ne.",
            "indonesian": "Hari ini cuacanya cerah ya.",
            "note": "ね dipakai untuk mengajak lawan bicara menyetujui hal yang sama-sama dilihat."
          },
          {
            "japanese": "日本語の発音はきれいですね。",
            "reading": "にほんご の はつおん は きれい です ね。",
            "romaji": "Nihongo no hatsuon wa kirei desu ne.",
            "indonesian": "Pelafalan bahasa Jepangmu bagus ya.",
            "note": "ね memberi kesan ramah, hangat, dan mencari kesepakatan."
          }
        ]
      },
      {
        "code": "13-B",
        "title": "Partikel Akhir よ ('...lho!' — Memberi Tahu Informasi Baru / Menegaskan)",
        "pattern": "[Kalimat] + よ。",
        "explanation": "よ dipakai di akhir kalimat ketika pembicara menyampaikan informasi yang menurutnya BELUM diketahui oleh lawan bicara (misalnya memberi petunjuk lokasi kantor pos, mengabarkan cuaca di kota lain), atau ingin menegaskan suatu fakta. Dalam bahasa Indonesia nuansanya mirip '...lho!' atau '...kok'.",
        "pdfExamples": [
          {
            "japanese": "「このちかくにゆうびんきょくがありますか。」「ありますよ。あのぎんこうのとなりです。」",
            "reading": "「このちかくにゆうびんきょくがありますか。」「ありますよ。あのぎんこうのとなりです。」",
            "romaji": "'Kono chikaku ni yuubinkyoku ga arimasu ka.' 'Arimasu yo. Ano ginkou no tonari desu.'",
            "indonesian": "'Apakah ada kantor pos di dekat sini?' 'Ada kok/lho! Di sebelah bank itu.'"
          },
          {
            "japanese": "めぐみ「あたたかいですよ。東京は?」 ひろし「東京はとてもさむいですよ。」",
            "reading": "めぐみ「あたたかいですよ。東京は?」 ひろし「東京はとてもさむいですよ。」",
            "romaji": "Megumi: Atatakai desu yo. Toukyou wa? Hiroshi: Toukyou wa totemo samui desu yo.",
            "indonesian": "Megumi: Hangat lho. Kalau Tokyo? Hiroshi: Di Tokyo sangat dingin lho."
          }
        ],
        "newExamples": [
          {
            "japanese": "あ、財布を忘れましたよ。",
            "reading": "あ、さいふ を わすれました よ。",
            "romaji": "A, saifu o wasuremashita yo.",
            "indonesian": "Eh, dompetmu ketinggalan lho!",
            "note": "よ dipakai karena lawan bicara belum menyadari bahwa dompetnya tertinggal."
          },
          {
            "japanese": "この映画、とても面白いですよ。",
            "reading": "この えいが、とても おもしろい です よ。",
            "romaji": "Kono eiga, totemo omoshiroi desu yo.",
            "indonesian": "Film ini seru banget lho!",
            "note": "よ dipakai untuk merekomendasikan informasi baru kepada lawan bicara."
          }
        ]
      }
    ]
  },
  {
    "id": "g-partikel-14",
    "chapterNumber": 14,
    "bookPages": "80",
    "title": "14. わ (wa (partikel akhir kalimat))",
    "category": "Partikel",
    "level": "N5",
    "pattern": "[Kata Kerja / Kata Sifat-i / Kata Sifat-na + だ / Kata Benda + だ (bentuk biasa)] + わ (ね / よ)",
    "summary": "Partikel akhir kalimat bernuansa lembut/feminin yang biasa dipakai perempuan saat berbicara santai dengan teman atau keluarga.",
    "explanation": "Partikel akhir kalimat わ bernuansa lembut/feminin yang digunakan perempuan ketika berbicara santai dengan teman akrab atau keluarga. Partikel ini ditempelkan pada kalimat bentuk biasa (普通形), dan sering juga dikombinasikan dengan ね/よ menjadi わね atau わよ.",
    "examples": [
      {
        "japanese": "もう遅いから、そろそろ帰るわね。",
        "reading": "もう おそい から、そろそろ かえる わね。",
        "romaji": "Mou osoi kara, sorosoro kaeru wa ne.",
        "indonesian": "Karena sudah malam, aku pulang duluan ya.",
        "note": "帰る (bentuk biasa) + わね memberi kesan pamit yang lembut dan akrab."
      }
    ],
    "subPoints": [
      {
        "code": "14-A",
        "title": "Partikel Akhir Kalimat わ (Bahasa Santai Perempuan) & Aturan Konjugasinya",
        "pattern": "[Kata Kerja / Kata Sifat-i / Kata Sifat-na + だ / Kata Benda + だ (bentuk biasa)] + わ (ね / よ)",
        "explanation": "Berbeda dengan partikel topik は (yang juga dibaca 'wa'), partikel わ ditulis dengan huruf わ dan diletakkan di AKHIR kalimat. Fungsinya melunakkan pernyataan atau menyampaikan kesan perasaan dengan lembut—lazim digunakan perempuan saat berbicara akrab dengan teman atau keluarga.\nAturan penyambungan (menggunakan bentuk biasa / kasual):\n- Kata Kerja: 行きます → 行くわ | 行きました → 行ったわ\n- Kata Sifat-i: おいしいです → おいしいわ | おいしかったです → おいしかったわ\n- Kata Sifat-na: きれいです → きれいだわ | きれいでした → きれいだったわ\n- Kata Benda: 日本人です → 日本人だわ | 日本人でした → 日本人だったわ | 日本人ではない → 日本人じゃないわ\nCatatan budaya: Di bahasa Jepang modern sehari-hari, penggunaannya lebih banyak terdengar pada generasi lebih dewasa atau dalam drama/anime/novel untuk menonjolkan gaya tutur feminin yang halus.",
        "pdfExamples": [
          {
            "japanese": "男「けさテレビで富士山を見たよ。」 女「あ、わたしも見たわ。きれいだったわね。」",
            "reading": "男「けさテレビで富士山を見たよ。」 女「あ、わたしも見たわ。きれいだったわね。」",
            "romaji": "Otoko: 'Kesa terebi de Fujisan o mita yo.' Onna: 'A, watashi mo mita wa. Kirei datta wa ne.'",
            "indonesian": "Pria: 'Tadi pagi aku melihat Gunung Fuji di TV lho.' Wanita: 'Oh, aku juga melihatnya. Indah sekali ya.'"
          }
        ],
        "newExamples": [
          {
            "japanese": "もう遅いから、そろそろ帰るわね。",
            "reading": "もう おそい から、そろそろ かえる わね。",
            "romaji": "Mou osoi kara, sorosoro kaeru wa ne.",
            "indonesian": "Karena sudah malam, aku pulang duluan ya.",
            "note": "帰る (bentuk biasa) + わね memberi kesan pamit yang lembut dan akrab."
          },
          {
            "japanese": "このケーキ、すごくおいしいわ！",
            "reading": "この ケーキ、すごく おいしい わ！",
            "romaji": "Kono keeki, sugoku oishii wa!",
            "indonesian": "Kue ini enak banget deh!",
            "note": "Kata sifat-i 'おいしい' langsung ditempeli わ untuk mengungkapkan rasa kagum dengan halus."
          },
          {
            "japanese": "あの花、本当にきれいだわ。",
            "reading": "あの はな、ほんとうに きれい だわ。",
            "romaji": "Ano hana, hontou ni kirei da wa.",
            "indonesian": "Bunga itu sungguh indah ya.",
            "note": "Kata sifat-na 'きれい' wajib memakai だ sebelum わ menjadi 'きれいだわ'."
          }
        ]
      }
    ],
    "conjugationTable": [
      {
        "kategori": "Kata Kerja (Non-lampau)",
        "bentukSopan": "行きます",
        "bentukDenganWa": "行くわ",
        "romaji": "iku wa"
      },
      {
        "kategori": "Kata Kerja (Lampau)",
        "bentukSopan": "行きました",
        "bentukDenganWa": "行ったわ",
        "romaji": "itta wa"
      },
      {
        "kategori": "Kata Sifat-i (Non-lampau)",
        "bentukSopan": "おいしいです",
        "bentukDenganWa": "おいしいわ",
        "romaji": "oishii wa"
      },
      {
        "kategori": "Kata Sifat-i (Lampau)",
        "bentukSopan": "おいしかったです",
        "bentukDenganWa": "おいしかったわ",
        "romaji": "oishikatta wa"
      },
      {
        "kategori": "Kata Sifat-na (Non-lampau)",
        "bentukSopan": "きれいです",
        "bentukDenganWa": "きれいだわ",
        "romaji": "kirei da wa"
      },
      {
        "kategori": "Kata Sifat-na (Lampau)",
        "bentukSopan": "きれいでした",
        "bentukDenganWa": "きれいだったわ",
        "romaji": "kirei datta wa"
      },
      {
        "kategori": "Kata Benda (Non-lampau)",
        "bentukSopan": "日本人です",
        "bentukDenganWa": "日本人だわ",
        "romaji": "Nihonjin da wa"
      },
      {
        "kategori": "Kata Benda (Lampau)",
        "bentukSopan": "日本人でした",
        "bentukDenganWa": "日本人だったわ",
        "romaji": "Nihonjin datta wa"
      },
      {
        "kategori": "Kata Benda (Negatif)",
        "bentukSopan": "日本人ではない",
        "bentukDenganWa": "日本人じゃないわ",
        "romaji": "Nihonjin ja nai wa"
      }
    ]
  }
];
