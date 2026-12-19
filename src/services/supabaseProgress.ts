import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { JlptLevel } from '../types/flashcard';
import {
  computeUnlockedLevels,
  DEFAULT_UNLOCKED_LEVELS,
  getLevelQuizBreakdown,
  JLPT_LEVELS_ORDERED,
  QuizHistoryCategory,
  QuizHistoryEntry,
  SingleQuizScoresMap,
  TierProgressMap,
  UnlockedLevelsMap,
} from '../utils/levelProgress';
import {
  isAuthSessionInvalidError,
  sanitizeDisplayName,
  validateQuizSubmission,
} from '../utils/security';

export interface UserProfile {
  id: string;
  display_name: string;
  current_jlpt: JlptLevel;
  xp: number;
  streak_days: number;
  last_study_date: string | null;
}

interface UserProgressRow {
  user_id: string;
  jlpt_level: string;
  category: string;
  module_key: string;
  is_unlocked: boolean;
  is_completed: boolean;
  best_score: number;
  updated_at: string;
}

interface QuizAttemptRow {
  id?: string | number;
  user_id: string;
  jlpt_level: string;
  category: string;
  score: number;
  total_questions: number;
  duration_seconds: number;
  passed: boolean;
  created_at: string;
}

export interface LoadedCloudState {
  profile: UserProfile;
  tierProgress: TierProgressMap;
  singleQuizScores: SingleQuizScoresMap;
  unlockedLevels: UnlockedLevelsMap;
  quizHistory: QuizHistoryEntry[];
  sessionInvalid?: boolean;
}

export interface SaveQuizResult {
  profile: UserProfile | null;
  sessionInvalid?: boolean;
}

function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayDateString(today: Date = new Date()): string {
  const prev = new Date(today);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateString(prev);
}

function normalizeJlptLevel(raw?: string | null): JlptLevel {
  const upper = String(raw || 'N5').toUpperCase();
  if (
    upper === 'N5' ||
    upper === 'N4' ||
    upper === 'N3' ||
    upper === 'N2' ||
    upper === 'N1'
  ) {
    return upper;
  }
  return 'N5';
}

function normalizeHistoryCategory(raw?: string | null): QuizHistoryCategory {
  const val = String(raw || 'vocab').toLowerCase();
  if (val.startsWith('kanji')) return 'kanji';
  if (val.startsWith('listening')) return 'listening';
  if (val.startsWith('verb')) return 'verb';
  return 'vocab';
}

export function getHighestUnlockedJlpt(
  unlockedLevels: UnlockedLevelsMap
): JlptLevel {
  for (let i = JLPT_LEVELS_ORDERED.length - 1; i >= 0; i--) {
    const lvl = JLPT_LEVELS_ORDERED[i];
    if (unlockedLevels[lvl]) return lvl;
  }
  return 'N5';
}

export function getDisplayNameFromUser(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const fromMeta =
    typeof meta?.display_name === 'string'
      ? sanitizeDisplayName(meta.display_name)
      : '';
  if (fromMeta) return fromMeta;
  if (user.email) {
    const prefix = sanitizeDisplayName(user.email.split('@')[0] || '');
    if (prefix) return prefix;
  }
  return 'Pelajar Nihongo';
}

export async function fetchOrCreateProfile(
  user: User
): Promise<{ profile: UserProfile; sessionInvalid: boolean }> {
  const fallbackName = getDisplayNameFromUser(user);

  const selectColumns =
    'id, display_name, current_jlpt, xp, streak_days, last_study_date';

  const { data: existing, error } = await supabase
    .from('profiles')
    .select(selectColumns)
    .eq('id', user.id)
    .maybeSingle();

  if (error && isAuthSessionInvalidError(error)) {
    return {
      profile: {
        id: user.id,
        display_name: fallbackName,
        current_jlpt: 'N5',
        xp: 0,
        streak_days: 0,
        last_study_date: null,
      },
      sessionInvalid: true,
    };
  }

  if (!error && existing) {
    const safeName = sanitizeDisplayName(existing.display_name || '') || fallbackName;
    return {
      profile: {
        id: existing.id,
        display_name: safeName,
        current_jlpt: normalizeJlptLevel(existing.current_jlpt),
        xp: Math.max(0, Math.floor(Number(existing.xp) || 0)),
        streak_days: Math.max(0, Math.floor(Number(existing.streak_days) || 0)),
        last_study_date: existing.last_study_date ?? null,
      },
      sessionInvalid: false,
    };
  }

  // Trigger Supabase pasca-signup mungkin butuh jeda singkat
  await new Promise((resolve) => setTimeout(resolve, 350));

  const { data: retried, error: retryError } = await supabase
    .from('profiles')
    .select(selectColumns)
    .eq('id', user.id)
    .maybeSingle();

  if (retryError && isAuthSessionInvalidError(retryError)) {
    return {
      profile: {
        id: user.id,
        display_name: fallbackName,
        current_jlpt: 'N5',
        xp: 0,
        streak_days: 0,
        last_study_date: null,
      },
      sessionInvalid: true,
    };
  }

  if (retried) {
    const safeName = sanitizeDisplayName(retried.display_name || '') || fallbackName;
    return {
      profile: {
        id: retried.id,
        display_name: safeName,
        current_jlpt: normalizeJlptLevel(retried.current_jlpt),
        xp: Math.max(0, Math.floor(Number(retried.xp) || 0)),
        streak_days: Math.max(0, Math.floor(Number(retried.streak_days) || 0)),
        last_study_date: retried.last_study_date ?? null,
      },
      sessionInvalid: false,
    };
  }

  return {
    profile: {
      id: user.id,
      display_name: fallbackName,
      current_jlpt: 'N5',
      xp: 0,
      streak_days: 0,
      last_study_date: null,
    },
    sessionInvalid: false,
  };
}

export async function loadUserCloudData(user: User): Promise<LoadedCloudState> {
  const [profileResult, progressRes, attemptsRes] = await Promise.all([
    fetchOrCreateProfile(user),
    supabase
      .from('user_progress')
      .select(
        'user_id, jlpt_level, category, module_key, is_unlocked, is_completed, best_score, updated_at'
      )
      .eq('user_id', user.id),
    supabase
      .from('quiz_attempts')
      .select(
        'id, user_id, jlpt_level, category, score, total_questions, duration_seconds, passed, created_at'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const sessionInvalid =
    profileResult.sessionInvalid ||
    isAuthSessionInvalidError(progressRes.error) ||
    isAuthSessionInvalidError(attemptsRes.error);

  if (sessionInvalid) {
    return {
      profile: profileResult.profile,
      tierProgress: {},
      singleQuizScores: {},
      unlockedLevels: DEFAULT_UNLOCKED_LEVELS,
      quizHistory: [],
      sessionInvalid: true,
    };
  }

  const tierProgress: TierProgressMap = {};
  const singleQuizScores: SingleQuizScoresMap = {};
  const unlockedOverride: Partial<UnlockedLevelsMap> = { N5: true };

  if (!progressRes.error && Array.isArray(progressRes.data)) {
    const rows = progressRes.data as UserProgressRow[];
    for (const row of rows) {
      const level = normalizeJlptLevel(row.jlpt_level);
      const bestScore = Math.max(0, Math.min(100, Math.round(Number(row.best_score) || 0)));

      if (
        row.category === 'kanji' ||
        row.category === 'vocab' ||
        row.category === 'verb'
      ) {
        const tierMatch = String(row.module_key || '').match(/^tier-(\d+)$/);
        if (tierMatch) {
          const tierNum = Number(tierMatch[1]);
          if (tierNum >= 1 && tierNum <= 5) {
            const key = `${row.category}:${level}`;
            const current = tierProgress[key] ?? {
              unlockedTier: 1,
              bestScores: {},
            };
            let nextUnlockedTier = current.unlockedTier;
            if (row.is_unlocked) {
              nextUnlockedTier = Math.max(nextUnlockedTier, tierNum);
            }
            if ((bestScore >= 85 || row.is_completed) && tierNum < 5) {
              nextUnlockedTier = Math.max(nextUnlockedTier, tierNum + 1);
            }
            const nextBestScores = { ...current.bestScores };
            if (bestScore > 0 || row.is_completed) {
              nextBestScores[tierNum] = Math.max(
                nextBestScores[tierNum] ?? 0,
                bestScore
              );
            }
            tierProgress[key] = {
              unlockedTier: nextUnlockedTier,
              bestScores: nextBestScores,
            };
          }
        }
      } else if (row.category === 'listening') {
        const key = `listening:${level}`;
        singleQuizScores[key] = Math.max(singleQuizScores[key] ?? 0, bestScore);
      } else if (row.category === 'level_unlock') {
        if (row.is_unlocked) {
          unlockedOverride[level] = true;
        }
      }
    }
  }

  const unlockedLevels = computeUnlockedLevels(
    tierProgress,
    singleQuizScores,
    { ...DEFAULT_UNLOCKED_LEVELS, ...unlockedOverride }
  );

  const quizHistory: QuizHistoryEntry[] = [];
  if (!attemptsRes.error && Array.isArray(attemptsRes.data)) {
    const rows = ([...attemptsRes.data] as QuizAttemptRow[]).reverse();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const totalQ = Math.max(1, Math.min(500, Math.floor(Number(row.total_questions) || 1)));
      const scorePercent = Math.max(0, Math.min(100, Math.floor(Number(row.score) || 0)));
      const correctCount = Math.min(
        totalQ,
        Math.round((scorePercent / 100) * totalQ)
      );
      const ts = row.created_at ? new Date(row.created_at).getTime() : Date.now();
      quizHistory.push({
        id: row.id ? `sb-${String(row.id).slice(0, 48)}` : `sb-${ts}-${i}`,
        timestamp: Number.isNaN(ts) ? Date.now() : ts,
        category: normalizeHistoryCategory(row.category),
        level: normalizeJlptLevel(row.jlpt_level),
        scorePercent,
        correctCount,
        totalQuestions: totalQ,
        passed: Boolean(row.passed),
      });
    }
  }

  const derivedLevel = getHighestUnlockedJlpt(unlockedLevels);
  const syncedProfile: UserProfile = {
    ...profileResult.profile,
    current_jlpt:
      JLPT_LEVELS_ORDERED.indexOf(derivedLevel) >
      JLPT_LEVELS_ORDERED.indexOf(profileResult.profile.current_jlpt)
        ? derivedLevel
        : profileResult.profile.current_jlpt,
  };

  return {
    profile: syncedProfile,
    tierProgress,
    singleQuizScores,
    unlockedLevels,
    quizHistory,
    sessionInvalid: false,
  };
}

export async function saveQuizCompletionToSupabase(params: {
  userId: string;
  currentProfile: UserProfile | null;
  category: QuizHistoryCategory;
  level: JlptLevel;
  tier?: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  nextTierProgress: TierProgressMap;
  nextSingleScores: SingleQuizScoresMap;
  nextUnlockedLevels: UnlockedLevelsMap;
}): Promise<SaveQuizResult> {
  const {
    userId,
    currentProfile,
    category,
    level,
    tier,
    correctCount,
    totalQuestions,
    durationSeconds,
    nextTierProgress,
    nextSingleScores,
    nextUnlockedLevels,
  } = params;

  const validated = validateQuizSubmission({
    category,
    level,
    tier,
    correctCount,
    totalQuestions,
    durationSeconds,
  });

  if (!validated.valid || !validated.sanitized) {
    return { profile: currentProfile, sessionInvalid: false };
  }

  const safeScorePercent = validated.sanitized.scorePercent;
  const safeCorrectCount = validated.sanitized.correctCount;
  const safeTotalQuestions = validated.sanitized.totalQuestions;
  const safeDurationSeconds = validated.sanitized.durationSeconds;

  const nowIso = new Date().toISOString();
  const passed = safeScorePercent >= 85;
  const earnedXp = Math.max(5, safeCorrectCount * 10 + (passed ? 25 : 0));

  // 1. Simpan riwayat pengerjaan ke quiz_attempts
  const attemptInsertPromise = supabase.from('quiz_attempts').insert({
    user_id: userId,
    jlpt_level: level,
    category,
    score: safeScorePercent,
    total_questions: safeTotalQuestions,
    duration_seconds: safeDurationSeconds,
    passed,
    created_at: nowIso,
  });

  // 2. Bangun upsert untuk user_progress (constraint unik: user_id, jlpt_level, category, module_key)
  const progressRows: UserProgressRow[] = [];

  if (
    (category === 'kanji' || category === 'vocab' || category === 'verb') &&
    typeof tier === 'number'
  ) {
    const key = `${category}:${level}`;
    const entry = nextTierProgress[key];
    const bestScore = Math.max(
      safeScorePercent,
      entry?.bestScores?.[tier] ?? 0
    );

    progressRows.push({
      user_id: userId,
      jlpt_level: level,
      category,
      module_key: `tier-${tier}`,
      is_unlocked: true,
      is_completed: bestScore >= 85,
      best_score: bestScore,
      updated_at: nowIso,
    });

    if (passed && tier < 5) {
      const nextTier = tier + 1;
      const nextBest = entry?.bestScores?.[nextTier] ?? 0;
      progressRows.push({
        user_id: userId,
        jlpt_level: level,
        category,
        module_key: `tier-${nextTier}`,
        is_unlocked: true,
        is_completed: nextBest >= 85,
        best_score: nextBest,
        updated_at: nowIso,
      });
    }
  } else if (category === 'listening') {
    const bestScore = Math.max(
      safeScorePercent,
      nextSingleScores[`listening:${level}`] ?? 0
    );
    progressRows.push({
      user_id: userId,
      jlpt_level: level,
      category: 'listening',
      module_key: 'main',
      is_unlocked: true,
      is_completed: bestScore >= 85,
      best_score: bestScore,
      updated_at: nowIso,
    });
  }

  for (const lvl of JLPT_LEVELS_ORDERED) {
    if (nextUnlockedLevels[lvl]) {
      const breakdown = getLevelQuizBreakdown(
        lvl,
        nextTierProgress,
        nextSingleScores
      );
      progressRows.push({
        user_id: userId,
        jlpt_level: lvl,
        category: 'level_unlock',
        module_key: 'level',
        is_unlocked: true,
        is_completed: Math.round(breakdown.average) >= 85,
        best_score: Math.round(breakdown.average),
        updated_at: nowIso,
      });
    }
  }

  const progressUpsertPromise =
    progressRows.length > 0
      ? supabase.from('user_progress').upsert(progressRows, {
          onConflict: 'user_id,jlpt_level,category,module_key',
        })
      : Promise.resolve({ error: null });

  // 3. Perbarui XP, current_jlpt, streak_days, dan last_study_date di profiles
  const todayStr = getLocalDateString();
  const yesterdayStr = getYesterdayDateString();
  const prevXp = Math.max(0, currentProfile?.xp ?? 0);
  const prevStreak = Math.max(0, currentProfile?.streak_days ?? 0);
  const prevLastStudy = currentProfile?.last_study_date ?? null;

  let nextStreak = 1;
  if (prevLastStudy === todayStr) {
    nextStreak = Math.max(1, prevStreak);
  } else if (prevLastStudy === yesterdayStr) {
    nextStreak = Math.max(1, prevStreak) + 1;
  }

  const nextXp = prevXp + earnedXp;
  const nextJlpt = getHighestUnlockedJlpt(nextUnlockedLevels);

  const profileUpdatePromise = supabase
    .from('profiles')
    .update({
      xp: nextXp,
      current_jlpt: nextJlpt,
      streak_days: nextStreak,
      last_study_date: todayStr,
    })
    .eq('id', userId)
    .select('id, display_name, current_jlpt, xp, streak_days, last_study_date')
    .maybeSingle();

  const [attemptRes, progressRes, profileRes] = await Promise.all([
    attemptInsertPromise,
    progressUpsertPromise,
    profileUpdatePromise,
  ]);

  if (
    isAuthSessionInvalidError(attemptRes.error) ||
    isAuthSessionInvalidError(progressRes.error) ||
    isAuthSessionInvalidError(profileRes.error)
  ) {
    return { profile: null, sessionInvalid: true };
  }

  if (!profileRes.error && profileRes.data) {
    const safeName =
      sanitizeDisplayName(profileRes.data.display_name || '') ||
      currentProfile?.display_name ||
      'Pelajar Nihongo';
    return {
      profile: {
        id: profileRes.data.id,
        display_name: safeName,
        current_jlpt: normalizeJlptLevel(profileRes.data.current_jlpt),
        xp: Math.max(0, Math.floor(Number(profileRes.data.xp) || nextXp)),
        streak_days: Math.max(
          0,
          Math.floor(Number(profileRes.data.streak_days) || nextStreak)
        ),
        last_study_date: profileRes.data.last_study_date ?? todayStr,
      },
      sessionInvalid: false,
    };
  }

  if (currentProfile) {
    return {
      profile: {
        ...currentProfile,
        xp: nextXp,
        current_jlpt: nextJlpt,
        streak_days: nextStreak,
        last_study_date: todayStr,
      },
      sessionInvalid: false,
    };
  }

  return { profile: null, sessionInvalid: false };
}
