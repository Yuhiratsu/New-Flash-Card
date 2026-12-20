import { JlptLevel, KanjiItem } from '../types/flashcard';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { QuizHistoryEntry, UnlockedLevelsMap } from './levelProgress';

export const DAILY_QUIZ_TARGET = 3;

const STORAGE_DAILY_TRACKER_KEY = 'retry_nihongo_daily_tracker_v1';
const STORAGE_WRONG_ITEMS_KEY = 'retry_nihongo_wrong_items_v1';
const STORAGE_FIRST_STAR_KEY = 'retry_nihongo_first_star_celebrated_v1';

export interface DailyStudySnapshot {
  date: string;
  todayQuizzes: number;
  streakDays: number;
  lastStudyDate: string | null;
}

export interface WrongQuizItem {
  key: string;
  category: 'kanji' | 'vocab' | 'verb' | 'listening';
  level: JlptLevel;
  itemId: string;
  label: string;
  timestamp: number;
}

export function getLocalDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateStr(date: Date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateStr(prev);
}

export function diffDaysBetweenDates(fromYmd: string, toYmd: string): number | null {
  const m1 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromYmd);
  const m2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toYmd);
  if (!m1 || !m2) return null;
  const d1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const d2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

function readStoredTracker(): DailyStudySnapshot {
  const today = getLocalDateStr();
  try {
    const raw = localStorage.getItem(STORAGE_DAILY_TRACKER_KEY);
    if (!raw) {
      return { date: today, todayQuizzes: 0, streakDays: 0, lastStudyDate: null };
    }
    const parsed = JSON.parse(raw) as Partial<DailyStudySnapshot>;
    if (!parsed || typeof parsed !== 'object') {
      localStorage.removeItem(STORAGE_DAILY_TRACKER_KEY);
      return { date: today, todayQuizzes: 0, streakDays: 0, lastStudyDate: null };
    }
    const storedDate = typeof parsed.date === 'string' ? parsed.date : today;
    const rawTodayCount =
      typeof parsed.todayQuizzes === 'number' && Number.isFinite(parsed.todayQuizzes)
        ? Math.max(0, Math.min(200, Math.floor(parsed.todayQuizzes)))
        : 0;
    const rawStreak =
      typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
        ? Math.max(0, Math.min(3650, Math.floor(parsed.streakDays)))
        : 0;
    const lastStudyDate =
      typeof parsed.lastStudyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastStudyDate)
        ? parsed.lastStudyDate
        : null;

    const yesterday = getYesterdayDateStr();
    const effectiveStreak =
      lastStudyDate === today || lastStudyDate === yesterday ? rawStreak : 0;

    return {
      date: today,
      todayQuizzes: storedDate === today ? rawTodayCount : 0,
      streakDays: effectiveStreak,
      lastStudyDate,
    };
  } catch {
    return { date: today, todayQuizzes: 0, streakDays: 0, lastStudyDate: null };
  }
}

export function writeStoredTracker(snapshot: DailyStudySnapshot): void {
  try {
    localStorage.setItem(STORAGE_DAILY_TRACKER_KEY, JSON.stringify(snapshot));
  } catch {
    // Abaikan jika penyimpanan dibatasi browser
  }
}

export function recordCompletedQuizDay(): DailyStudySnapshot {
  const today = getLocalDateStr();
  const yesterday = getYesterdayDateStr();
  const current = readStoredTracker();

  let nextStreak = current.streakDays;
  if (current.lastStudyDate === today) {
    nextStreak = Math.max(1, current.streakDays);
  } else if (current.lastStudyDate === yesterday) {
    nextStreak = Math.max(1, current.streakDays) + 1;
  } else {
    nextStreak = 1;
  }

  const next: DailyStudySnapshot = {
    date: today,
    todayQuizzes: current.todayQuizzes + 1,
    streakDays: nextStreak,
    lastStudyDate: today,
  };
  writeStoredTracker(next);
  return next;
}

export function computeDailyProgressSnapshot(
  quizHistory: QuizHistoryEntry[],
  profileStreakDays?: number,
  profileLastStudyDate?: string | null
): {
  todayQuizzes: number;
  dailyTarget: number;
  streakDays: number;
  lastStudyDate: string | null;
  daysSinceLastStudy: number | null;
} {
  const today = getLocalDateStr();
  const yesterday = getYesterdayDateStr();
  const stored = readStoredTracker();

  const historyTodayCount = quizHistory.filter((entry) => {
    if (!entry.timestamp) return false;
    return getLocalDateStr(new Date(entry.timestamp)) === today;
  }).length;

  let latestHistoryDate: string | null = null;
  for (const entry of quizHistory) {
    if (!entry.timestamp) continue;
    const ymd = getLocalDateStr(new Date(entry.timestamp));
    if (!latestHistoryDate || ymd > latestHistoryDate) {
      latestHistoryDate = ymd;
    }
  }

  let effectiveLastDate = stored.lastStudyDate;
  if (latestHistoryDate && (!effectiveLastDate || latestHistoryDate > effectiveLastDate)) {
    effectiveLastDate = latestHistoryDate;
  }
  if (
    profileLastStudyDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(profileLastStudyDate) &&
    (!effectiveLastDate || profileLastStudyDate > effectiveLastDate)
  ) {
    effectiveLastDate = profileLastStudyDate;
  }

  // Hitung streak beruntun dari riwayat lokal jika tersedia
  let historyStreak = 0;
  if (quizHistory.length > 0) {
    const activeDates = new Set<string>();
    quizHistory.forEach((h) => {
      if (h.timestamp) activeDates.add(getLocalDateStr(new Date(h.timestamp)));
    });
    if (activeDates.has(today) || activeDates.has(yesterday)) {
      const cursor = new Date();
      if (!activeDates.has(today)) {
        cursor.setDate(cursor.getDate() - 1);
      }
      while (activeDates.has(getLocalDateStr(cursor))) {
        historyStreak += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
    }
  }

  const profileStreakValid =
    profileLastStudyDate === today || profileLastStudyDate === yesterday
      ? Math.max(0, profileStreakDays ?? 0)
      : 0;

  const todayQuizzes = Math.max(stored.todayQuizzes, historyTodayCount);
  const streakDays = Math.max(
    stored.streakDays,
    historyStreak,
    profileStreakValid,
    todayQuizzes > 0 ? 1 : 0
  );

  const daysSinceLastStudy = effectiveLastDate
    ? diffDaysBetweenDates(effectiveLastDate, today)
    : null;

  return {
    todayQuizzes,
    dailyTarget: DAILY_QUIZ_TARGET,
    streakDays,
    lastStudyDate: effectiveLastDate,
    daysSinceLastStudy,
  };
}

export function getTimeOfDayGreeting(hour: number = new Date().getHours()): {
  japanese: string;
  indonesian: string;
} {
  if (hour >= 4 && hour < 11) {
    return { japanese: 'Ohayou!', indonesian: 'Selamat pagi' };
  }
  if (hour >= 11 && hour < 18) {
    return { japanese: 'Konnichiwa!', indonesian: 'Selamat siang' };
  }
  return { japanese: 'Konbanwa!', indonesian: 'Selamat malam' };
}

export function getMascotGreeting(params: {
  isNewUser: boolean;
  daysSinceLastStudy: number | null;
  todayQuizzes: number;
  dailyTarget: number;
  displayName?: string | null;
}): {
  badge: string;
  message: string;
} {
  const { isNewUser, daysSinceLastStudy, todayQuizzes, dailyTarget, displayName } = params;
  const greeting = getTimeOfDayGreeting();
  const shortName = displayName ? displayName.split(' ')[0] : '';

  if (todayQuizzes >= dailyTarget) {
    return {
      badge: 'Sugoi! すごい',
      message: `${shortName ? `Hebat, ${shortName}! ` : 'Luar biasa! '}Target ${dailyTarget} kuis hari ini sudah tercapai. Otakmu makin tajam!`,
    };
  }

  if (daysSinceLastStudy !== null && daysSinceLastStudy >= 3) {
    return {
      badge: 'Okaeri! おかえり',
      message: `Okaeri${shortName ? `, ${shortName}` : ''}! Kami kangen belajar bareng. Yuk, pemanasan lagi hari ini!`,
    };
  }

  if (isNewUser && todayQuizzes === 0) {
    return {
      badge: greeting.japanese,
      message: `${greeting.japanese} ${shortName ? `${shortName}, y` : 'Y'}uk, mulai kuis pertamamu hari ini!`,
    };
  }

  if (todayQuizzes > 0) {
    const remaining = Math.max(1, dailyTarget - todayQuizzes);
    return {
      badge: 'Ganbatte! 頑張って',
      message: `${greeting.japanese} Progres bagus! Tinggal ${remaining} kuis lagi untuk tuntaskan target hari ini.`,
    };
  }

  return {
    badge: greeting.japanese,
    message: `${greeting.japanese}${shortName ? ` ${shortName},` : ''} siap tambah kosakata dan kanji baru hari ini?`,
  };
}

export function getWrongQuestions(): WrongQuizItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_WRONG_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(STORAGE_WRONG_ITEMS_KEY);
      return [];
    }
    return parsed
      .filter(
        (item): item is WrongQuizItem =>
          Boolean(item) &&
          typeof item.key === 'string' &&
          typeof item.category === 'string' &&
          typeof item.level === 'string' &&
          typeof item.itemId === 'string'
      )
      .slice(-60);
  } catch {
    return [];
  }
}

export function recordWrongQuestion(item: Omit<WrongQuizItem, 'key' | 'timestamp'>): void {
  const key = `${item.category}:${item.level}:${item.itemId}`;
  const current = getWrongQuestions().filter((x) => x.key !== key);
  const next: WrongQuizItem[] = [
    ...current,
    {
      ...item,
      key,
      timestamp: Date.now(),
    },
  ].slice(-60);
  try {
    localStorage.setItem(STORAGE_WRONG_ITEMS_KEY, JSON.stringify(next));
  } catch {
    // Abaikan jika penyimpanan dibatasi browser
  }
}

export function removeWrongQuestion(key: string): void {
  const next = getWrongQuestions().filter((x) => x.key !== key);
  try {
    localStorage.setItem(STORAGE_WRONG_ITEMS_KEY, JSON.stringify(next));
  } catch {
    // Abaikan
  }
}

export function hasCelebratedFirstStar(): boolean {
  try {
    return localStorage.getItem(STORAGE_FIRST_STAR_KEY) === '1';
  } catch {
    return false;
  }
}

export function markFirstStarCelebrated(): void {
  try {
    localStorage.setItem(STORAGE_FIRST_STAR_KEY, '1');
  } catch {
    // Abaikan
  }
}

export function getDailyFeaturedKanji(
  unlockedLevels: UnlockedLevelsMap,
  customKanji: KanjiItem[] = [],
  offset = 0
): KanjiItem {
  const accessible = [...JLPT_KANJI_LIST, ...customKanji].filter(
    (item) => unlockedLevels[item.level]
  );
  const pool = accessible.length > 0 ? accessible : JLPT_KANJI_LIST;
  const now = new Date();
  const dayIndex =
    now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  const idx = ((dayIndex + offset) % pool.length + pool.length) % pool.length;
  return pool[idx];
}
