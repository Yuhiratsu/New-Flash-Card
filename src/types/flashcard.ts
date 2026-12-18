export type DeckCategory =
  | 'Salam & Dasar'
  | 'Dasar Hiragana'
  | 'Makanan & Perjalanan'
  | 'Kata Sehari-hari'
  | 'Kanji Dasar'
  | 'Kosakata N4'
  | 'Kosakata N3'
  | 'Kosakata N2'
  | 'Kosakata N1';

export type AppView = 'study' | 'courses' | 'notebook' | 'quiz';

export type StudySubMode = 'flashcard' | 'pronounce';

export type MasteryStatus = 'new' | 'learning' | 'mastered';

export type ConfidenceRating = 'again' | 'hard' | 'good' | 'easy';

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface RubySegment {
  text: string;
  reading?: string;
}

export interface ExampleSentence {
  japanese: string;
  reading: string;
  romaji: string;
  indonesian: string;
}

export interface Flashcard {
  id: string;
  deck: DeckCategory | string;
  level: string;
  partOfSpeech?: string;
  japanese: string;
  reading: string;
  romaji: string;
  meaning: string;
  segments?: RubySegment[];
  pitchPattern?: Array<'L' | 'H'>;
  breakdown?: string;
  mnemonic: string;
  example: ExampleSentence;
  mastery: MasteryStatus;
  reviewCount: number;
  favorite?: boolean;
  pronunciationScore?: number;
}

export interface StudySettings {
  showFurigana: boolean;
  showRomaji: boolean;
  showPitchAccent: boolean;
  slowAudio: boolean;
  soundEffects: boolean;
}

export interface KanaItem {
  kana: string;
  romaji: string;
  row: string;
  strokes: number;
  mnemonic: string;
  exampleWord: string;
  exampleReading: string;
  exampleMeaning: string;
  baseKana?: string;
  diacritic?: 'tenten' | 'maru';
  soundRule?: string;
}

export interface KanjiVocabItem {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
}

export interface KanjiExampleSentence {
  japanese: string;
  reading: string;
  romaji: string;
  indonesian: string;
  note?: string;
}

export interface KanjiItem {
  kanji: string;
  level: JlptLevel;
  rank?: number;
  category?: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  strokes: number;
  mnemonic: string;
  exampleWord: string;
  exampleReading: string;
  exampleMeaning: string;
  commonVocab?: KanjiVocabItem[];
  exampleSentences?: KanjiExampleSentence[];
}

export interface GrammarExample {
  japanese: string;
  reading: string;
  romaji: string;
  indonesian: string;
  note?: string;
}

export interface GrammarSubPoint {
  code: string;
  title: string;
  pattern: string;
  explanation: string;
  pdfExamples: GrammarExample[];
  newExamples: GrammarExample[];
}

export interface GrammarConjugationRow {
  kategori: string;
  bentukSopan: string;
  bentukDenganWa: string;
  romaji: string;
}

export interface GrammarPoint {
  id: string;
  chapterNumber?: number;
  bookPages?: string;
  title: string;
  category: 'Partikel' | 'Pola Kalimat';
  level: JlptLevel;
  pattern: string;
  summary: string;
  explanation: string;
  comparisonTip?: string;
  examples: GrammarExample[];
  subPoints?: GrammarSubPoint[];
  conjugationTable?: GrammarConjugationRow[];
}

