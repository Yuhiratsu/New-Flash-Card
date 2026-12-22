import { KanjiItem, KanjiVocabItem } from '../types/flashcard';
import { N1_BATCH1_A } from './kanjiN1Batch1A';
import { N1_BATCH1_B } from './kanjiN1Batch1B';
import { N1_BATCH2_DATA, N1_BATCH2_EXTRA_VOCAB } from './kanjiN1Batch2Data';
import { N1_BATCH3_DATA, N1_BATCH3_EXTRA_VOCAB } from './kanjiN1Batch3Data';

const N1_BASE_KANJI: KanjiItem[] = [
  {
    kanji: '概',
    level: 'N1',
    onyomi: 'ガイ',
    kunyomi: 'おおむ(ね)',
    meaning: 'Garis besar / Umumnya',
    strokes: 14,
    mnemonic: 'Pohon (木) yang meratakan takaran secara umum.',
    exampleWord: '概念',
    exampleReading: 'がいねん',
    exampleMeaning: 'Konsep',
    commonVocab: [
      { word: '概念', reading: 'がいねん', romaji: 'gainen', meaning: 'Konsep' },
      { word: '一概', reading: 'いちがい', romaji: 'ichigai', meaning: 'Secara pukul rata / secara umum' },
    ],
  },
  {
    kanji: '念',
    level: 'N1',
    onyomi: 'ネン',
    kunyomi: '-',
    meaning: 'Gagasan / Ingatan',
    strokes: 8,
    mnemonic: 'Sekarang (今) hadir kuat di dalam hati (心).',
    exampleWord: '記念',
    exampleReading: 'きねん',
    exampleMeaning: 'Peringatan / Kenang-kenangan',
  },
  {
    kanji: '哲',
    level: 'N1',
    onyomi: 'テツ',
    kunyomi: '-',
    meaning: 'Filsafat / Bijaksana',
    strokes: 10,
    mnemonic: 'Kata bijak (口) yang tajam dan jernih.',
    exampleWord: '哲学',
    exampleReading: 'てつがく',
    exampleMeaning: 'Filsafat',
  },
  {
    kanji: '抽',
    level: 'N1',
    onyomi: 'チュウ',
    kunyomi: '-',
    meaning: 'Menarik keluar / Abstrak',
    strokes: 8,
    mnemonic: 'Tangan (扌) menarik inti dari dalam.',
    exampleWord: '抽象的',
    exampleReading: 'ちゅうしょうてき',
    exampleMeaning: 'Abstrak',
    commonVocab: [
      { word: '抽象', reading: 'ちゅうしょう', romaji: 'chūshō', meaning: 'Abstrak' },
      { word: '抽象的', reading: 'ちゅうしょうてき', romaji: 'chūshōteki', meaning: 'Bersifat abstrak' },
    ],
  },
  {
    kanji: '範',
    level: 'N1',
    onyomi: 'ハン',
    kunyomi: '-',
    meaning: 'Teladan / Batas cakupan',
    strokes: 15,
    mnemonic: 'Cetakan bambu (竹) sebagai standar aturan.',
    exampleWord: '範囲',
    exampleReading: 'はんい',
    exampleMeaning: 'Cakupan / Jangkauan',
  },
  {
    kanji: '倫',
    level: 'N1',
    onyomi: 'リン',
    kunyomi: '-',
    meaning: 'Etika / Moral',
    strokes: 10,
    mnemonic: 'Tatanan hubungan antar manusia (亻).',
    exampleWord: '倫理',
    exampleReading: 'りんり',
    exampleMeaning: 'Etika',
    commonVocab: [
      { word: '倫理', reading: 'りんり', romaji: 'rinri', meaning: 'Etika' },
      { word: '倫理的', reading: 'りんりてき', romaji: 'rinriteki', meaning: 'Secara etis / bersifat moral' },
    ],
  },
  {
    kanji: '推',
    level: 'N1',
    onyomi: 'スイ',
    kunyomi: 'お(す)',
    meaning: 'Mendorong / Menyimpulkan',
    strokes: 11,
    mnemonic: 'Tangan (扌) mendorong maju dengan yakin.',
    exampleWord: '推測',
    exampleReading: 'すいそく',
    exampleMeaning: 'Dugaan / Inferensi',
  },
  {
    kanji: '妥',
    level: 'N1',
    onyomi: 'ダ',
    kunyomi: '-',
    meaning: 'Kompromi / Tepat',
    strokes: 7,
    mnemonic: 'Menenangkan keadaan agar tercapai kesepakatan.',
    exampleWord: '妥協',
    exampleReading: 'だきょう',
    exampleMeaning: 'Kompromi',
    commonVocab: [
      { word: '妥協', reading: 'だきょう', romaji: 'dakyō', meaning: 'Kompromi' },
    ],
  },
  {
    kanji: '矛',
    level: 'N1',
    onyomi: 'ム',
    kunyomi: 'ほこ',
    meaning: 'Tombak',
    strokes: 5,
    mnemonic: 'Bentuk ujung tombak tajam.',
    exampleWord: '矛盾',
    exampleReading: 'むじゅん',
    exampleMeaning: 'Kontradiksi (Tombak & Perisai)',
  },
  {
    kanji: '盾',
    level: 'N1',
    onyomi: 'ジュン',
    kunyomi: 'たて',
    meaning: 'Perisai',
    strokes: 9,
    mnemonic: 'Perisai pelindung yang menutupi mata (目).',
    exampleWord: '矛盾',
    exampleReading: 'むじゅん',
    exampleMeaning: 'Kontradiksi',
  },
  {
    kanji: '曖',
    level: 'N1',
    onyomi: 'アイ',
    kunyomi: '-',
    meaning: 'Samar / Ambigu',
    strokes: 17,
    mnemonic: 'Matahari (日) tertutup kabut cinta sehingga redup.',
    exampleWord: '曖昧',
    exampleReading: 'あいまい',
    exampleMeaning: 'Ambigu / Tidak jelas',
  },
  {
    kanji: '譲',
    level: 'N1',
    onyomi: 'ジョウ',
    kunyomi: 'ゆず(る)',
    meaning: 'Mengalah / Menyerahkan',
    strokes: 20,
    mnemonic: 'Berkata (言) sopan untuk memberikan jalan.',
    exampleWord: '譲歩',
    exampleReading: 'じょうほ',
    exampleMeaning: 'Konsesi / Mengalah',
    commonVocab: [
      { word: '譲歩', reading: 'じょうほ', romaji: 'jōho', meaning: 'Konsesi / mengalah' },
    ],
  },
  {
    kanji: '顕',
    level: 'N1',
    onyomi: 'ケン',
    kunyomi: '-',
    meaning: 'Jelas / Tampak nyata',
    strokes: 18,
    mnemonic: 'Terlihat nyata di bawah sinar matahari (日).',
    exampleWord: '顕著',
    exampleReading: 'けんちょ',
    exampleMeaning: 'Mencolok / Signifikan',
  },
  {
    kanji: '培',
    level: 'N1',
    onyomi: 'バイ',
    kunyomi: 'つちか(う)',
    meaning: 'Membudidayakan / Memupuk',
    strokes: 11,
    mnemonic: 'Menimbun tanah (土) untuk menyuburkan tanaman.',
    exampleWord: '栽培',
    exampleReading: 'さいばい',
    exampleMeaning: 'Budidaya / Kultivasi',
  },
  {
    kanji: '粋',
    level: 'N1',
    onyomi: 'スイ',
    kunyomi: 'いき',
    meaning: 'Intisari / Elegan',
    strokes: 10,
    mnemonic: 'Beras (米) pilihan paling murni dan berkualitas.',
    exampleWord: '純粋',
    exampleReading: 'じゅんすい',
    exampleMeaning: 'Murni / Tulus',
  },
];

function mergeExtraVocab(
  items: KanjiItem[],
  extraMaps: Record<string, KanjiVocabItem[]>[]
): KanjiItem[] {
  return items.map((item) => {
    const extras = extraMaps.flatMap((m) => m[item.kanji] || []);
    if (extras.length === 0) return item;
    const baseList = item.commonVocab ? [...item.commonVocab] : [];
    const seen = new Set(baseList.map((v) => `${v.word}|${v.reading}`));
    for (const v of extras) {
      const key = `${v.word}|${v.reading}`;
      if (!seen.has(key)) {
        seen.add(key);
        baseList.push(v);
      }
    }
    return { ...item, commonVocab: baseList };
  });
}

export const N1_KANJI_DATA: KanjiItem[] = mergeExtraVocab(
  [...N1_BASE_KANJI, ...N1_BATCH1_A, ...N1_BATCH1_B, ...N1_BATCH2_DATA, ...N1_BATCH3_DATA],
  [N1_BATCH2_EXTRA_VOCAB, N1_BATCH3_EXTRA_VOCAB]
);
