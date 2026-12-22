import { KanjiItem } from '../types/flashcard';
import { N5_KANJI_DATA } from './kanjiN5Data';
import { N3_KANJI_DATA } from './kanjiN3Data';
import { N2_KANJI_DATA } from './kanjiN2Data';
import { N1_KANJI_DATA } from './kanjiN1Data';
import { applyN3MasterEnrichment } from './kanjiN3MasterEnrichment';

export const JLPT_KANJI_LIST: KanjiItem[] = applyN3MasterEnrichment([
  // ================= JLPT N5 (103 Kanji) =================
  ...N5_KANJI_DATA,

  // ================= JLPT N4 =================
  { kanji: '思', level: 'N4', onyomi: 'シ', kunyomi: 'おも(う)', meaning: 'Berpikir', strokes: 9, mnemonic: 'Otak/ladang (田) bekerja di atas hati (心).', exampleWord: '思う', exampleReading: 'おもう', exampleMeaning: 'Berpikir / Mengira' },
  { kanji: '心', level: 'N4', onyomi: 'シン', kunyomi: 'こころ', meaning: 'Hati / Pikiran', strokes: 4, mnemonic: 'Bilik hati dengan tiga detak jantung.', exampleWord: '安心', exampleReading: 'あんしん', exampleMeaning: 'Lega / Tenang' },
  { kanji: '知', level: 'N4', onyomi: 'チ', kunyomi: 'し(る)', meaning: 'Tahu / Kenal', strokes: 8, mnemonic: 'Ucapan (口) cepat seperti anak panah (矢).', exampleWord: '知る', exampleReading: 'しる', exampleMeaning: 'Mengetahui' },
  { kanji: '意', level: 'N4', onyomi: 'イ', kunyomi: '-', meaning: 'Makna / Niat', strokes: 13, mnemonic: 'Suara (音) yang datang dari hati (心).', exampleWord: '意味', exampleReading: 'いみ', exampleMeaning: 'Arti / Makna', commonVocab: [{ word: '意味', reading: 'いみ', romaji: 'imi', meaning: 'Arti / makna' }, { word: '意外', reading: 'いがい', romaji: 'igai', meaning: 'Tak terduga / di luar dugaan' }] },
  { kanji: '味', level: 'N4', onyomi: 'ミ', kunyomi: 'あじ', meaning: 'Rasa', strokes: 8, mnemonic: 'Mulut (口) merasakan sesuatu yang belum dikenal (未).', exampleWord: '美味しい', exampleReading: 'おいしい', exampleMeaning: 'Enak / Lezat', commonVocab: [{ word: '美味しい', reading: 'おいしい', romaji: 'oishii', meaning: 'Enak / lezat' }, { word: '気味', reading: 'きみ', romaji: 'kimi', meaning: 'Sedikit terasa / kecenderungan' }] },
  { kanji: '使', level: 'N4', onyomi: 'シ', kunyomi: 'つか(う)', meaning: 'Menggunakan', strokes: 8, mnemonic: 'Orang (亻) menjalankan tugas utusan.', exampleWord: '使う', exampleReading: 'つかう', exampleMeaning: 'Menggunakan' },
  { kanji: '作', level: 'N4', onyomi: 'サク・サ', kunyomi: 'つく(る)', meaning: 'Membuat', strokes: 7, mnemonic: 'Orang (亻) bekerja memahat sesuatu.', exampleWord: '作る', exampleReading: 'つくる', exampleMeaning: 'Membuat' },
  { kanji: '始', level: 'N4', onyomi: 'シ', kunyomi: 'はじ(める)', meaning: 'Mulai', strokes: 8, mnemonic: 'Awal kehidupan baru dari panggung (台).', exampleWord: '始まる', exampleReading: 'はじまる', exampleMeaning: 'Dimulai', commonVocab: [{ word: '始まる', reading: 'はじまる', romaji: 'hajimaru', meaning: 'Dimulai' }, { word: '始める', reading: 'はじめる', romaji: 'hajimeru', meaning: 'Memulai' }] },
  { kanji: '終', level: 'N4', onyomi: 'シュウ', kunyomi: 'お(わる)', meaning: 'Selesai / Akhir', strokes: 11, mnemonic: 'Benang (糸) terikat di akhir musim dingin (冬).', exampleWord: '終わる', exampleReading: 'おわる', exampleMeaning: 'Berakhir', commonVocab: [{ word: '終わる', reading: 'おわる', romaji: 'owaru', meaning: 'Berakhir' }, { word: '終始', reading: 'しゅうし', romaji: 'shūshi', meaning: 'Dari awal hingga akhir' }] },
  { kanji: '待', level: 'N4', onyomi: 'タイ', kunyomi: 'ま(つ)', meaning: 'Menunggu', strokes: 9, mnemonic: 'Berjalan (彳) menuju kuil (寺) untuk menunggu.', exampleWord: '待つ', exampleReading: 'まつ', exampleMeaning: 'Menunggu' },
  { kanji: '持', level: 'N4', onyomi: 'ジ', kunyomi: 'も(つ)', meaning: 'Membawa / Punya', strokes: 9, mnemonic: 'Tangan (扌) memegang persembahan di kuil (寺).', exampleWord: '持つ', exampleReading: 'もつ', exampleMeaning: 'Membawa / Memegang' },
  { kanji: '教', level: 'N4', onyomi: 'キョウ', kunyomi: 'おし(える)', meaning: 'Mengajar', strokes: 11, mnemonic: 'Membimbing anak (子) dengan tongkat pengajar (攵).', exampleWord: '教室', exampleReading: 'きょうしつ', exampleMeaning: 'Ruang kelas' },
  { kanji: '旅', level: 'N4', onyomi: 'リョ', kunyomi: 'たび', meaning: 'Perjalanan', strokes: 10, mnemonic: 'Bendera rombongan orang yang bepergian.', exampleWord: '旅行', exampleReading: 'りょこう', exampleMeaning: 'Wisata / Traveling' },
  { kanji: '病', level: 'N4', onyomi: 'ビョウ', kunyomi: 'やまい', meaning: 'Sakit / Penyakit', strokes: 10, mnemonic: 'Radikal penyakit (疒) menaungi orang yang terbaring.', exampleWord: '病院', exampleReading: 'びょういん', exampleMeaning: 'Rumah sakit', commonVocab: [{ word: '病院', reading: 'びょういん', romaji: 'byōin', meaning: 'Rumah sakit' }, { word: '病気', reading: 'びょうき', romaji: 'byōki', meaning: 'Penyakit / sakit' }] },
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

  // ================= JLPT N3 (267 Kanji unik) =================
  ...N3_KANJI_DATA,

  // ================= JLPT N2 (57 Kanji unik) =================
  ...N2_KANJI_DATA,

  // ================= JLPT N1 =================
  ...N1_KANJI_DATA,
]);
