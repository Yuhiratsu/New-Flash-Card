import { KanjiVocabItem } from '../types/flashcard';
import { N3_MASTER_VOCAB_A, N3MasterVocabEntry } from './kanjiN3MasterVocabA';
import { N3_MASTER_VOCAB_B } from './kanjiN3MasterVocabB';

const ALL_N3_MASTER_VOCAB: N3MasterVocabEntry[] = [
  ...N3_MASTER_VOCAB_A,
  ...N3_MASTER_VOCAB_B,
];

function toVocabItem(entry: N3MasterVocabEntry): KanjiVocabItem {
  return {
    word: entry.word,
    reading: entry.reading,
    romaji: entry.romaji,
    meaning: entry.meaning,
  };
}

/**
 * Mengambil seluruh kosakata target Kanji Master N3 yang mengandung karakter kanji `ch`.
 * Prioritas urutan:
 * 1. Kosakata dari halaman pelajaran utama kanji `ch` (urutan buku: baca -> tulis -> khusus)
 * 2. Kosakata lintas halaman yang mengandung `ch` + daftar khusus hal. 164 (`P164`)
 * Dideduplikasi berdasarkan pasangan `${word}|${reading}`.
 */
export function getMasterVocabForKanji(ch: string): KanjiVocabItem[] {
  const seen = new Set<string>();
  const primary: KanjiVocabItem[] = [];
  const secondary: KanjiVocabItem[] = [];

  for (const entry of ALL_N3_MASTER_VOCAB) {
    if (!entry.word.includes(ch)) continue;
    const key = `${entry.word}|${entry.reading}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (entry.pageKanji !== 'P164' && entry.pageKanji.includes(ch)) {
      primary.push(toVocabItem(entry));
    } else {
      secondary.push(toVocabItem(entry));
    }
  }

  return [...primary, ...secondary];
}

/**
 * Mengambil kosakata khusus dari hal. 164 untuk kanji yang berada di luar daftar 376 kanji buku
 * agar seluruh 36 kosakata hal. 164 tetap tersedia di website.
 */
export function getP164VocabForKanji(ch: string): KanjiVocabItem[] {
  const seen = new Set<string>();
  const result: KanjiVocabItem[] = [];
  for (const entry of N3_MASTER_VOCAB_B) {
    if (entry.pageKanji !== 'P164' || !entry.word.includes(ch)) continue;
    const key = `${entry.word}|${entry.reading}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(toVocabItem(entry));
  }
  return result;
}
