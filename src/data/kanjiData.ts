import { KanjiItem } from '../types/flashcard';
import { N5_KANJI_DATA } from './kanjiN5Data';
import { N3_KANJI_DATA } from './kanjiN3Data';

export const JLPT_KANJI_LIST: KanjiItem[] = [
  // ================= JLPT N5 (103 Kanji) =================
  ...N5_KANJI_DATA,

  // ================= JLPT N4 =================
  { kanji: '思', level: 'N4', onyomi: 'シ', kunyomi: 'おも(う)', meaning: 'Berpikir', strokes: 9, mnemonic: 'Otak/ladang (田) bekerja di atas hati (心).', exampleWord: '思う', exampleReading: 'おもう', exampleMeaning: 'Berpikir / Mengira' },
  { kanji: '心', level: 'N4', onyomi: 'シン', kunyomi: 'こころ', meaning: 'Hati / Pikiran', strokes: 4, mnemonic: 'Bilik hati dengan tiga detak jantung.', exampleWord: '安心', exampleReading: 'あんしん', exampleMeaning: 'Lega / Tenang' },
  { kanji: '知', level: 'N4', onyomi: 'チ', kunyomi: 'し(る)', meaning: 'Tahu / Kenal', strokes: 8, mnemonic: 'Ucapan (口) cepat seperti anak panah (矢).', exampleWord: '知る', exampleReading: 'しる', exampleMeaning: 'Mengetahui' },
  { kanji: '意', level: 'N4', onyomi: 'イ', kunyomi: '-', meaning: 'Makna / Niat', strokes: 13, mnemonic: 'Suara (音) yang datang dari hati (心).', exampleWord: '意味', exampleReading: 'いみ', exampleMeaning: 'Arti / Makna' },
  { kanji: '味', level: 'N4', onyomi: 'ミ', kunyomi: 'あじ', meaning: 'Rasa', strokes: 8, mnemonic: 'Mulut (口) merasakan sesuatu yang belum dikenal (未).', exampleWord: '美味しい', exampleReading: 'おいしい', exampleMeaning: 'Enak / Lezat' },
  { kanji: '使', level: 'N4', onyomi: 'シ', kunyomi: 'つか(う)', meaning: 'Menggunakan', strokes: 8, mnemonic: 'Orang (亻) menjalankan tugas utusan.', exampleWord: '使う', exampleReading: 'つかう', exampleMeaning: 'Menggunakan' },
  { kanji: '作', level: 'N4', onyomi: 'サク・サ', kunyomi: 'つく(る)', meaning: 'Membuat', strokes: 7, mnemonic: 'Orang (亻) bekerja memahat sesuatu.', exampleWord: '作る', exampleReading: 'つくる', exampleMeaning: 'Membuat' },
  { kanji: '始', level: 'N4', onyomi: 'シ', kunyomi: 'はじ(める)', meaning: 'Mulai', strokes: 8, mnemonic: 'Awal kehidupan baru dari panggung (台).', exampleWord: '始まる', exampleReading: 'はじまる', exampleMeaning: 'Dimulai' },
  { kanji: '終', level: 'N4', onyomi: 'シュウ', kunyomi: 'お(わる)', meaning: 'Selesai / Akhir', strokes: 11, mnemonic: 'Benang (糸) terikat di akhir musim dingin (冬).', exampleWord: '終わる', exampleReading: 'おわる', exampleMeaning: 'Berakhir' },
  { kanji: '待', level: 'N4', onyomi: 'タイ', kunyomi: 'ま(つ)', meaning: 'Menunggu', strokes: 9, mnemonic: 'Berjalan (彳) menuju kuil (寺) untuk menunggu.', exampleWord: '待つ', exampleReading: 'まつ', exampleMeaning: 'Menunggu' },
  { kanji: '持', level: 'N4', onyomi: 'ジ', kunyomi: 'も(つ)', meaning: 'Membawa / Punya', strokes: 9, mnemonic: 'Tangan (扌) memegang persembahan di kuil (寺).', exampleWord: '持つ', exampleReading: 'もつ', exampleMeaning: 'Membawa / Memegang' },
  { kanji: '教', level: 'N4', onyomi: 'キョウ', kunyomi: 'おし(える)', meaning: 'Mengajar', strokes: 11, mnemonic: 'Membimbing anak (子) dengan tongkat pengajar (攵).', exampleWord: '教室', exampleReading: 'きょうしつ', exampleMeaning: 'Ruang kelas' },
  { kanji: '旅', level: 'N4', onyomi: 'リョ', kunyomi: 'たび', meaning: 'Perjalanan', strokes: 10, mnemonic: 'Bendera rombongan orang yang bepergian.', exampleWord: '旅行', exampleReading: 'りょこう', exampleMeaning: 'Wisata / Traveling' },
  { kanji: '病', level: 'N4', onyomi: 'ビョウ', kunyomi: 'やまい', meaning: 'Sakit / Penyakit', strokes: 10, mnemonic: 'Radikal penyakit (疒) menaungi orang yang terbaring.', exampleWord: '病院', exampleReading: 'びょういん', exampleMeaning: 'Rumah sakit' },
  { kanji: '薬', level: 'N4', onyomi: 'ヤク', kunyomi: 'くすり', meaning: 'Obat', strokes: 16, mnemonic: 'Tanaman herbal (艹) yang membawa kesenangan/kesembuhan (楽).', exampleWord: '薬局', exampleReading: 'やっきょく', exampleMeaning: 'Apotek' },
  { kanji: '漢', level: 'N4', onyomi: 'カン', kunyomi: '-', meaning: 'Tiongkok / Han', strokes: 13, mnemonic: 'Air (氵) sungai Han tempat asal aksara Kanji.', exampleWord: '漢字', exampleReading: 'かんじ', exampleMeaning: 'Huruf Kanji' },
  { kanji: '字', level: 'N4', onyomi: 'ジ', kunyomi: 'あざ', meaning: 'Huruf / Karakter', strokes: 6, mnemonic: 'Anak (子) belajar menulis di bawah atap (宀).', exampleWord: '文字', exampleReading: 'もじ', exampleMeaning: 'Huruf / Aksara' },
  { kanji: '春', level: 'N4', onyomi: 'シュン', kunyomi: 'はる', meaning: 'Musim semi', strokes: 9, mnemonic: 'Matahari (日) menghangatkan tunas di musim semi.', exampleWord: '春休み', exampleReading: 'はるやすみ', exampleMeaning: 'Libur musim semi' },
  { kanji: '夏', level: 'N4', onyomi: 'カ・ゲ', kunyomi: 'なつ', meaning: 'Musim panas', strokes: 10, mnemonic: 'Orang berjalan santai di bawah terik matahari.', exampleWord: '夏祭り', exampleReading: 'なつまつり', exampleMeaning: 'Festival musim panas' },
  { kanji: '秋', level: 'N4', onyomi: 'シュウ', kunyomi: 'あき', meaning: 'Musim gugur', strokes: 9, mnemonic: 'Padi (禾) menguning seperti api (火).', exampleWord: '秋風', exampleReading: 'あきかぜ', exampleMeaning: 'Angin musim gugur' },
  { kanji: '冬', level: 'N4', onyomi: 'トウ', kunyomi: 'ふゆ', meaning: 'Musim dingin', strokes: 5, mnemonic: 'Dua kristal es (冫) di bagian bawah.', exampleWord: '冬休み', exampleReading: 'ふゆやすみ', exampleMeaning: 'Libur musim dingin' },
  { kanji: '風', level: 'N4', onyomi: 'フウ', kunyomi: 'かぜ', meaning: 'Angin / Gaya', strokes: 9, mnemonic: 'Layar besar tertiup angin.', exampleWord: '台風', exampleReading: 'たいふう', exampleMeaning: 'Angin topan' },
  { kanji: '音', level: 'N4', onyomi: 'オン・イン', kunyomi: 'おと・ね', meaning: 'Suara / Bunyi', strokes: 9, mnemonic: 'Suara berdiri (立) di atas matahari (日).', exampleWord: '音楽', exampleReading: 'おんがく', exampleMeaning: 'Musik' },
  { kanji: '楽', level: 'N4', onyomi: 'ガク・ラク', kunyomi: 'たの(しい)', meaning: 'Menyenangkan / Musik', strokes: 13, mnemonic: 'Alat musik kayu dengan lonceng putih di atasnya.', exampleWord: '楽しい', exampleReading: 'たのしい', exampleMeaning: 'Menyenangkan' },

  // ================= JLPT N3 (42 Kanji unik) =================
  ...N3_KANJI_DATA,

  // ================= JLPT N2 =================
  { kanji: '効', level: 'N2', onyomi: 'コウ', kunyomi: 'き(く)', meaning: 'Efektif / Khasiat', strokes: 8, mnemonic: 'Kekuatan (力) yang bekerja saling bersilangan (交).', exampleWord: '効果', exampleReading: 'こうか', exampleMeaning: 'Efek / Khasiat' },
  { kanji: '率', level: 'N2', onyomi: 'リツ・ソツ', kunyomi: 'ひき(いる)', meaning: 'Rasio / Memimpin', strokes: 11, mnemonic: 'Menghitung rasio dan memimpin barisan.', exampleWord: '確率', exampleReading: 'かくりつ', exampleMeaning: 'Probabilitas' },
  { kanji: '構', level: 'N2', onyomi: 'コウ', kunyomi: 'かま(う)', meaning: 'Struktur / Membangun', strokes: 14, mnemonic: 'Rangka kayu (木) yang tersusun rapi.', exampleWord: '結構', exampleReading: 'けっこう', exampleMeaning: 'Cukup / Baiklah' },
  { kanji: '造', level: 'N2', onyomi: 'ゾウ', kunyomi: 'つく(る)', meaning: 'Menciptakan / Membangun', strokes: 10, mnemonic: 'Mengirimkan karya di sepanjang jalan (辶).', exampleWord: '創造', exampleReading: 'そうぞう', exampleMeaning: 'Penciptaan / Kreasi' },
  { kanji: '象', level: 'N2', onyomi: 'ショウ・ゾウ', kunyomi: '-', meaning: 'Fenomena / Gajah', strokes: 12, mnemonic: 'Piktogram gajah besar dengan belalai.', exampleWord: '印象', exampleReading: 'いんしょう', exampleMeaning: 'Kesan' },
  { kanji: '徴', level: 'N2', onyomi: 'チョウ', kunyomi: '-', meaning: 'Ciri khas / Gejala', strokes: 14, mnemonic: 'Tanda khusus yang terlihat jelas saat berjalan.', exampleWord: '特徴', exampleReading: 'とくちょう', exampleMeaning: 'Ciri khas' },
  { kanji: '態', level: 'N2', onyomi: 'タイ', kunyomi: '-', meaning: 'Sikap / Kondisi', strokes: 14, mnemonic: 'Kemampuan (能) yang tercermin dari hati (心).', exampleWord: '状態', exampleReading: 'じょうたい', exampleMeaning: 'Kondisi / Keadaan' },
  { kanji: '度', level: 'N2', onyomi: 'ド・タク', kunyomi: 'たび', meaning: 'Derajat / Kali', strokes: 9, mnemonic: 'Mengukur panjang di bawah atap.', exampleWord: '態度', exampleReading: 'たいど', exampleMeaning: 'Sikap' },
  { kanji: '際', level: 'N2', onyomi: 'サイ', kunyomi: 'きわ', meaning: 'Kesempatan / Batas', strokes: 14, mnemonic: 'Pertemuan di perbatasan dua wilayah.', exampleWord: '国際', exampleReading: 'こくさい', exampleMeaning: 'Internasional' },
  { kanji: '環', level: 'N2', onyomi: 'カン', kunyomi: '-', meaning: 'Lingkaran / Lingkungan', strokes: 17, mnemonic: 'Cincin batu giok (王) yang melingkar penuh.', exampleWord: '環境', exampleReading: 'かんきょう', exampleMeaning: 'Lingkungan' },
  { kanji: '境', level: 'N2', onyomi: 'キョウ', kunyomi: 'さかい', meaning: 'Batas / Situasi', strokes: 14, mnemonic: 'Batas tanah (土) tempat suara gema berakhir.', exampleWord: '国境', exampleReading: 'こっきょう', exampleMeaning: 'Perbatasan negara' },
  { kanji: '認', level: 'N2', onyomi: 'ニン', kunyomi: 'みと(める)', meaning: 'Mengakui / Mengenali', strokes: 14, mnemonic: 'Kata-kata (言) yang sabar menembus hati (忍).', exampleWord: '確認', exampleReading: 'かくにん', exampleMeaning: 'Konfirmasi' },
  { kanji: '論', level: 'N2', onyomi: 'ロン', kunyomi: '-', meaning: 'Teori / Argumen', strokes: 15, mnemonic: 'Kata-kata (言) yang disusun logis seperti buku.', exampleWord: '議論', exampleReading: 'ぎろん', exampleMeaning: 'Diskusi / Debat' },
  { kanji: '評', level: 'N2', onyomi: 'ヒョウ', kunyomi: '-', meaning: 'Penilaian / Kritik', strokes: 12, mnemonic: 'Kata-kata (言) yang adil dan seimbang (平).', exampleWord: '評価', exampleReading: 'ひょうか', exampleMeaning: 'Penilaian / Evaluasi' },
  { kanji: '補', level: 'N2', onyomi: 'ホ', kunyomi: 'おぎな(う)', meaning: 'Melengkapi / Tambahan', strokes: 12, mnemonic: 'Menambal kain (衤) yang kurang agar utuh.', exampleWord: '補足', exampleReading: 'ほそく', exampleMeaning: 'Pelengkap' },

  // ================= JLPT N1 =================
  { kanji: '概', level: 'N1', onyomi: 'ガイ', kunyomi: 'おおむ(ね)', meaning: 'Garis besar / Umumnya', strokes: 14, mnemonic: 'Pohon (木) yang meratakan takaran secara umum.', exampleWord: '概念', exampleReading: 'がいねん', exampleMeaning: 'Konsep' },
  { kanji: '念', level: 'N1', onyomi: 'ネン', kunyomi: '-', meaning: 'Gagasan / Ingatan', strokes: 8, mnemonic: 'Sekarang (今) hadir kuat di dalam hati (心).', exampleWord: '記念', exampleReading: 'きねん', exampleMeaning: 'Peringatan / Kenang-kenangan' },
  { kanji: '哲', level: 'N1', onyomi: 'テツ', kunyomi: '-', meaning: 'Filsafat / Bijaksana', strokes: 10, mnemonic: 'Kata bijak (口) yang tajam dan jernih.', exampleWord: '哲学', exampleReading: 'てつがく', exampleMeaning: 'Filsafat' },
  { kanji: '抽', level: 'N1', onyomi: 'チュウ', kunyomi: '-', meaning: 'Menarik keluar / Abstrak', strokes: 8, mnemonic: 'Tangan (扌) menarik inti dari dalam.', exampleWord: '抽象的', exampleReading: 'ちゅうしょうてき', exampleMeaning: 'Abstrak' },
  { kanji: '範', level: 'N1', onyomi: 'ハン', kunyomi: '-', meaning: 'Teladan / Batas cakupan', strokes: 15, mnemonic: 'Cetakan bambu (竹) sebagai standar aturan.', exampleWord: '範囲', exampleReading: 'はんい', exampleMeaning: 'Cakupan / Jangkauan' },
  { kanji: '倫', level: 'N1', onyomi: 'リン', kunyomi: '-', meaning: 'Etika / Moral', strokes: 10, mnemonic: 'Tatanan hubungan antar manusia (亻).', exampleWord: '倫理', exampleReading: 'りんり', exampleMeaning: 'Etika' },
  { kanji: '推', level: 'N1', onyomi: 'スイ', kunyomi: 'お(す)', meaning: 'Mendorong / Menyimpulkan', strokes: 11, mnemonic: 'Tangan (扌) mendorong maju dengan yakin.', exampleWord: '推測', exampleReading: 'すいそく', exampleMeaning: 'Dugaan / Inferensi' },
  { kanji: '妥', level: 'N1', onyomi: 'ダ', kunyomi: '-', meaning: 'Kompromi / Tepat', strokes: 7, mnemonic: 'Menenangkan keadaan agar tercapai kesepakatan.', exampleWord: '妥協', exampleReading: 'だきょう', exampleMeaning: 'Kompromi' },
  { kanji: '矛', level: 'N1', onyomi: 'ム', kunyomi: 'ほこ', meaning: 'Tombak', strokes: 5, mnemonic: 'Bentuk ujung tombak tajam.', exampleWord: '矛盾', exampleReading: 'むじゅん', exampleMeaning: 'Kontradiksi (Tombak & Perisai)' },
  { kanji: '盾', level: 'N1', onyomi: 'ジュン', kunyomi: 'たて', meaning: 'Perisai', strokes: 9, mnemonic: 'Perisai pelindung yang menutupi mata (目).', exampleWord: '矛盾', exampleReading: 'むじゅん', exampleMeaning: 'Kontradiksi' },
  { kanji: '曖', level: 'N1', onyomi: 'アイ', kunyomi: '-', meaning: 'Samar / Ambigu', strokes: 17, mnemonic: 'Matahari (日) tertutup kabut cinta sehingga redup.', exampleWord: '曖昧', exampleReading: 'あいまい', exampleMeaning: 'Ambigu / Tidak jelas' },
  { kanji: '譲', level: 'N1', onyomi: 'ジョウ', kunyomi: 'ゆず(る)', meaning: 'Mengalah / Menyerahkan', strokes: 20, mnemonic: 'Berkata (言) sopan untuk memberikan jalan.', exampleWord: '譲歩', exampleReading: 'じょうほ', exampleMeaning: 'Konsesi / Mengalah' },
  { kanji: '顕', level: 'N1', onyomi: 'ケン', kunyomi: '-', meaning: 'Jelas / Tampak nyata', strokes: 18, mnemonic: 'Terlihat nyata di bawah sinar matahari (日).', exampleWord: '顕著', exampleReading: 'けんちょ', exampleMeaning: 'Mencolok / Signifikan' },
  { kanji: '培', level: 'N1', onyomi: 'バイ', kunyomi: 'つちか(う)', meaning: 'Membudidayakan / Memupuk', strokes: 11, mnemonic: 'Menimbun tanah (土) untuk menyuburkan tanaman.', exampleWord: '栽培', exampleReading: 'さいばい', exampleMeaning: 'Budidaya / Kultivasi' },
  { kanji: '粋', level: 'N1', onyomi: 'スイ', kunyomi: 'いき', meaning: 'Intisari / Elegan', strokes: 10, mnemonic: 'Beras (米) pilihan paling murni dan berkualitas.', exampleWord: '純粋', exampleReading: 'じゅんすい', exampleMeaning: 'Murni / Tulus' },
];
