import { JlptLevel } from '../types/flashcard';

export interface TierProgressEntry {
  unlockedTier: number;
  bestScores: Record<number, number>;
}

export type TierProgressMap = Record<string, TierProgressEntry>;
export type SingleQuizScoresMap = Record<string, number>;
export type UnlockedLevelsMap = Record<JlptLevel, boolean>;

export type QuizHistoryCategory = 'kanji' | 'vocab' | 'listening' | 'verb';

export interface QuizHistoryEntry {
  id: string;
  timestamp: number;
  category: QuizHistoryCategory;
  level: JlptLevel;
  tier?: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
}

export const JLPT_LEVELS_ORDERED: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export const STORAGE_TIER_PROGRESS_KEY = 'kotonoha_quiz_tier_progress_v1';
export const STORAGE_SINGLE_QUIZ_SCORES_KEY = 'kotonoha_quiz_single_scores_v1';
export const STORAGE_UNLOCKED_LEVELS_KEY = 'kotonoha_unlocked_levels_v1';
export const STORAGE_QUIZ_HISTORY_KEY = 'kotonoha_quiz_history_v1';

export const DEFAULT_UNLOCKED_LEVELS: UnlockedLevelsMap = {
  N5: true,
  N4: false,
  N3: false,
  N2: false,
  N1: false,
};

export const LEVEL_ADVANCE_REQUIREMENTS: Array<{
  from: JlptLevel;
  to: JlptLevel;
  minAverage: number;
}> = [
  { from: 'N5', to: 'N4', minAverage: 90 },
  { from: 'N4', to: 'N3', minAverage: 87 },
  { from: 'N3', to: 'N2', minAverage: 85 },
  { from: 'N2', to: 'N1', minAverage: 85 },
];

function getTieredCategoryAverage(
  category: 'kanji' | 'vocab' | 'verb',
  level: JlptLevel,
  tierProgress: TierProgressMap
): number {
  const entry = tierProgress[`${category}:${level}`];
  if (!entry || !entry.bestScores) return 0;
  const values = Object.values(entry.bestScores).filter(
    (v) => typeof v === 'number' && !Number.isNaN(v)
  );
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return sum / values.length;
}

export function getLevelQuizBreakdown(
  level: JlptLevel,
  tierProgress: TierProgressMap,
  singleScores: SingleQuizScoresMap
): {
  kanji: number;
  vocab: number;
  listening: number;
  verb: number;
  average: number;
} {
  const kanji = getTieredCategoryAverage('kanji', level, tierProgress);
  const vocab = getTieredCategoryAverage('vocab', level, tierProgress);
  const listening = singleScores[`listening:${level}`] ?? 0;
  const verbEntry = tierProgress[`verb:${level}`];
  const hasVerbTierScores = Boolean(
    verbEntry?.bestScores &&
      Object.values(verbEntry.bestScores).some(
        (v) => typeof v === 'number' && !Number.isNaN(v)
      )
  );
  const verb = hasVerbTierScores
    ? getTieredCategoryAverage('verb', level, tierProgress)
    : (singleScores[`verb:${level}`] ?? 0);
  const average = (kanji + vocab + listening + verb) / 4;

  return { kanji, vocab, listening, verb, average };
}

export function computeUnlockedLevels(
  tierProgress: TierProgressMap,
  singleScores: SingleQuizScoresMap,
  previous?: Partial<UnlockedLevelsMap>
): UnlockedLevelsMap {
  const n5Avg = getLevelQuizBreakdown('N5', tierProgress, singleScores).average;
  const n4Unlocked = Boolean(previous?.N4) || n5Avg >= 90;

  const n4Avg = getLevelQuizBreakdown('N4', tierProgress, singleScores).average;
  const n3Unlocked = Boolean(previous?.N3) || (n4Unlocked && n4Avg >= 87);

  const n3Avg = getLevelQuizBreakdown('N3', tierProgress, singleScores).average;
  const n2Unlocked = Boolean(previous?.N2) || (n3Unlocked && n3Avg >= 85);

  const n2Avg = getLevelQuizBreakdown('N2', tierProgress, singleScores).average;
  const n1Unlocked = Boolean(previous?.N1) || (n2Unlocked && n2Avg >= 85);

  return {
    N5: true,
    N4: n4Unlocked,
    N3: n3Unlocked,
    N2: n2Unlocked,
    N1: n1Unlocked,
  };
}

export function extractJlptLevel(levelStr: string): JlptLevel | null {
  const match = levelStr.trim().match(/\b(N5|N4|N3|N2|N1)\b/i);
  if (!match) return null;
  return match[1].toUpperCase() as JlptLevel;
}

export function isCardLevelUnlocked(
  levelStr: string,
  unlockedLevels: UnlockedLevelsMap
): boolean {
  const lvl = extractJlptLevel(levelStr);
  if (!lvl) return true;
  return Boolean(unlockedLevels[lvl]);
}
