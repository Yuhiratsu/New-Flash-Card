import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem } from '../types/flashcard';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { JLPT_VERB_LIST } from '../data/verbData';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';
import type { UserProfile } from '../services/supabaseProgress';
import {
  extractJlptLevel,
  getLevelQuizBreakdown,
  JLPT_LEVELS_ORDERED,
  LEVEL_ADVANCE_REQUIREMENTS,
  QuizHistoryCategory,
  QuizHistoryEntry,
  SingleQuizScoresMap,
  TierProgressMap,
  UnlockedLevelsMap,
} from '../utils/levelProgress';
import {
  computeDailyProgressSnapshot,
  getDailyFeaturedKanji,
  getMascotGreeting,
  getWrongQuestions,
  hasCelebratedFirstStar,
  markFirstStarCelebrated,
} from '../utils/dailyStudyTracker';
import { DailyWordCard } from './DailyWordCard';
import {
  ACCESS_MESSAGES,
  AuthUserLike,
  canAccessLevel,
  getEffectiveUnlockedTier,
} from '../utils/accessControl';

export interface QuickQuizIntent {
  mode: 'resume' | 'sprint5' | 'review-wrong';
  category: QuizHistoryCategory;
  level: JlptLevel;
  tier?: number;
  nonce: number;
}

interface HomeProgressDashboardProps {
  cards: Flashcard[];
  customKanji: KanjiItem[];
  starsEarned: number;
  unlockedLevels: UnlockedLevelsMap;
  tierProgress: TierProgressMap;
  singleQuizScores: SingleQuizScoresMap;
  quizHistory: QuizHistoryEntry[];
  authUser?: AuthUserLike | null;
  userProfile?: UserProfile | null;
  isLoadingData?: boolean;
  slowAudio?: boolean;
  hasFullAccess?: boolean;
  mobileDetailOpenTrigger?: number;
  mobileProgressScrollTrigger?: number;
  onRequireLogin?: (title: string, message: string) => void;
  onStartQuiz: () => void;
  onQuickStartQuiz?: (intent: QuickQuizIntent) => void;
  onOpenNotebook: () => void;
  onOpenCourses: () => void;
}

type TrendFilter = 'all' | QuizHistoryCategory;

const CATEGORY_META: Record<
  QuizHistoryCategory,
  { label: string; shortLabel: string; color: string; softBg: string }
> = {
  kanji: {
    label: 'Kanji',
    shortLabel: 'Kanji',
    color: '#E35B59',
    softBg: '#FDEEEE',
  },
  vocab: {
    label: 'Kosakata',
    shortLabel: 'Kosakata',
    color: '#1D3B5E',
    softBg: '#EEF3F9',
  },
  listening: {
    label: 'Mendengar',
    shortLabel: 'Dengar',
    color: '#E5B347',
    softBg: '#FCF6E6',
  },
  verb: {
    label: 'Kata Kerja',
    shortLabel: 'Kerja',
    color: '#2A7A6F',
    softBg: '#EAF5F3',
  },
};

const LEVEL_SUBTITLES: Record<JlptLevel, string> = {
  N5: 'Dasar & Pengenalan',
  N4: 'Komunikasi Harian',
  N3: 'Menengah Praktis',
  N2: 'Mandiri & Profesional',
  N1: 'Mahir & Akademik',
};

const PASSING_SCORE = 85;

function useAnimatedNumber(target: number, durationMs: number): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    setValue(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function formatDateTimeShort(timestamp: number): string {
  if (!timestamp) return 'Tersimpan';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return 'Baru saja';
  }
}

function formatShortLabel(timestamp: number, index: number): string {
  if (!timestamp) return `#${index + 1}`;
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(timestamp));
  } catch {
    return `#${index + 1}`;
  }
}

function getLevelTargetAverage(level: JlptLevel): number {
  const req = LEVEL_ADVANCE_REQUIREMENTS.find((r) => r.from === level);
  return req ? req.minAverage : 85;
}

export const HomeProgressDashboard: React.FC<HomeProgressDashboardProps> = ({
  cards,
  customKanji,
  starsEarned,
  unlockedLevels,
  tierProgress,
  singleQuizScores,
  quizHistory,
  authUser = null,
  userProfile = null,
  isLoadingData = false,
  slowAudio = false,
  hasFullAccess = false,
  mobileDetailOpenTrigger = 0,
  mobileProgressScrollTrigger = 0,
  onRequireLogin,
  onStartQuiz,
  onQuickStartQuiz,
  onOpenNotebook,
  onOpenCourses,
}) => {
  const highestUnlockedLevel = useMemo<JlptLevel>(() => {
    let highest: JlptLevel = 'N5';
    for (const lvl of JLPT_LEVELS_ORDERED) {
      if (unlockedLevels[lvl]) highest = lvl;
    }
    return highest;
  }, [unlockedLevels]);

  const [selectedLevel, setSelectedLevel] = useState<JlptLevel>(
    hasFullAccess || !authUser ? 'N5' : highestUnlockedLevel
  );

  useEffect(() => {
    if (!canAccessLevel(authUser, selectedLevel)) {
      setSelectedLevel('N5');
    }
  }, [authUser, selectedLevel]);

  const [mobileLockedTip, setMobileLockedTip] = useState<{
    level: JlptLevel;
    message: string;
    needsLogin: boolean;
  } | null>(null);

  const handleSelectDashboardLevel = (lvl: JlptLevel, isMobileStrip = false) => {
    if (!authUser && !canAccessLevel(null, lvl)) {
      if (isMobileStrip) {
        setMobileLockedTip({
          level: lvl,
          message: `Login untuk membuka materi dan kuis JLPT ${lvl}.`,
          needsLogin: true,
        });
        return;
      }
      onRequireLogin?.(
        `Level JLPT ${lvl} Memerlukan Login`,
        ACCESS_MESSAGES.levelN3ToN1
      );
      return;
    }
    if (isMobileStrip && !unlockedLevels[lvl]) {
      setMobileLockedTip({
        level: lvl,
        message: `Selesaikan ${activeRoadmapLevel} untuk membuka JLPT ${lvl}.`,
        needsLogin: false,
      });
      return;
    }
    setMobileLockedTip(null);
    setSelectedLevel(lvl);
  };
  const [trendFilter, setTrendFilter] = useState<TrendFilter>('all');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [hoveredPillar, setHoveredPillar] = useState<QuizHistoryCategory | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [arcReady, setArcReady] = useState(false);
  const [wordOffset, setWordOffset] = useState(0);
  const [showFirstStarConfetti, setShowFirstStarConfetti] = useState(false);
  const [wrongReviewNotice, setWrongReviewNotice] = useState<string | null>(null);
  const [mobileProgresTab, setMobileProgresTab] = useState<'radar' | 'grafik'>('radar');
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);

  const mobileProgresRef = useRef<HTMLElement | null>(null);
  const mobileDetailRef = useRef<HTMLElement | null>(null);
  const mobileHistoryRef = useRef<HTMLDivElement | null>(null);

  const linePathRef = useRef<SVGPathElement | null>(null);
  const [lineLength, setLineLength] = useState(0);
  const [lineDrawn, setLineDrawn] = useState(false);

  useEffect(() => {
    if (mobileDetailOpenTrigger <= 0) return;
    setIsMobileDetailOpen(true);
    const id = window.setTimeout(() => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = mobileHistoryRef.current ?? mobileDetailRef.current;
      target?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 90);
    return () => window.clearTimeout(id);
  }, [mobileDetailOpenTrigger]);

  useEffect(() => {
    if (mobileProgressScrollTrigger <= 0) return;
    const id = window.setTimeout(() => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      mobileProgresRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 70);
    return () => window.clearTimeout(id);
  }, [mobileProgressScrollTrigger]);

  useEffect(() => {
    setArcReady(false);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setArcReady(true));
    });
    return () => cancelAnimationFrame(id);
  }, [selectedLevel]);

  // Combine real quiz history with fallback baseline points from legacy tierProgress/singleQuizScores if history is empty
  const effectiveHistory = useMemo<QuizHistoryEntry[]>(() => {
    if (quizHistory.length > 0) {
      return [...quizHistory].sort((a, b) => a.timestamp - b.timestamp);
    }

    const legacy: QuizHistoryEntry[] = [];
    let seq = 1;
    for (const lvl of JLPT_LEVELS_ORDERED) {
      for (const cat of ['kanji', 'vocab', 'verb'] as const) {
        const entry = tierProgress[`${cat}:${lvl}`];
        if (entry?.bestScores) {
          const tiers = Object.keys(entry.bestScores)
            .map(Number)
            .sort((a, b) => a - b);
          for (const t of tiers) {
            const score = entry.bestScores[t];
            if (typeof score === 'number' && !Number.isNaN(score)) {
              legacy.push({
                id: `legacy-${cat}-${lvl}-${t}`,
                timestamp: 0,
                category: cat,
                level: lvl,
                tier: t,
                scorePercent: Math.round(score),
                correctCount: 0,
                totalQuestions: 0,
                passed: score >= PASSING_SCORE,
              });
              seq += 1;
            }
          }
        }
      }
      const listenScore = singleQuizScores[`listening:${lvl}`];
      if (typeof listenScore === 'number' && listenScore > 0) {
        legacy.push({
          id: `legacy-listening-${lvl}-${seq}`,
          timestamp: 0,
          category: 'listening',
          level: lvl,
          scorePercent: Math.round(listenScore),
          correctCount: 0,
          totalQuestions: 0,
          passed: listenScore >= PASSING_SCORE,
        });
      }
    }
    return legacy;
  }, [quizHistory, tierProgress, singleQuizScores]);

  const filteredTrendHistory = useMemo(() => {
    const base =
      trendFilter === 'all'
        ? effectiveHistory
        : effectiveHistory.filter((item) => item.category === trendFilter);
    return base.slice(-14);
  }, [effectiveHistory, trendFilter]);

  useEffect(() => {
    setHoveredPointIdx(null);
    setLineDrawn(false);
    const id = requestAnimationFrame(() => {
      if (linePathRef.current) {
        const len = linePathRef.current.getTotalLength();
        setLineLength(len);
      }
      requestAnimationFrame(() => setLineDrawn(true));
    });
    return () => cancelAnimationFrame(id);
  }, [filteredTrendHistory]);

  const levelBreakdowns = useMemo(() => {
    return JLPT_LEVELS_ORDERED.map((lvl) => {
      const b = getLevelQuizBreakdown(lvl, tierProgress, singleQuizScores);
      const targetAvg = getLevelTargetAverage(lvl);
      const nextReq = LEVEL_ADVANCE_REQUIREMENTS.find((r) => r.from === lvl);
      const nextUnlocked = nextReq ? Boolean(unlockedLevels[nextReq.to]) : b.average >= 85;
      return {
        level: lvl,
        ...b,
        targetAvg,
        unlocked: Boolean(unlockedLevels[lvl]),
        completed: Boolean(unlockedLevels[lvl]) && (nextUnlocked || b.average >= targetAvg),
      };
    });
  }, [tierProgress, singleQuizScores, unlockedLevels]);

  const selectedLevelStats = useMemo(() => {
    return (
      levelBreakdowns.find((l) => l.level === selectedLevel) ?? levelBreakdowns[0]
    );
  }, [levelBreakdowns, selectedLevel]);

  const overallCurriculumPercent = useMemo(() => {
    const totalAvg =
      levelBreakdowns.reduce((acc, item) => acc + item.average, 0) /
      levelBreakdowns.length;
    return Math.round(totalAvg);
  }, [levelBreakdowns]);

  const unlockedLevelCount = useMemo(
    () => JLPT_LEVELS_ORDERED.filter((lvl) => unlockedLevels[lvl]).length,
    [unlockedLevels]
  );

  const quizSummary = useMemo(() => {
    const totalSessions = effectiveHistory.length;
    const passedSessions = effectiveHistory.filter((h) => h.passed).length;
    const avgScore =
      totalSessions > 0
        ? Math.round(
            effectiveHistory.reduce((acc, h) => acc + h.scorePercent, 0) /
              totalSessions
          )
        : 0;
    const latestScore =
      totalSessions > 0
        ? effectiveHistory[totalSessions - 1].scorePercent
        : null;
    const prevScore =
      totalSessions > 1
        ? effectiveHistory[totalSessions - 2].scorePercent
        : null;
    const delta =
      latestScore !== null && prevScore !== null ? latestScore - prevScore : null;
    const totalQuestionsAnswered = effectiveHistory.reduce(
      (acc, h) => acc + (h.totalQuestions || 0),
      0
    );

    return {
      totalSessions,
      passedSessions,
      avgScore,
      latestScore,
      delta,
      totalQuestionsAnswered,
    };
  }, [effectiveHistory]);

  // Real curriculum material coverage
  const materialCoverage = useMemo(() => {
    const allKanji = [...JLPT_KANJI_LIST, ...customKanji];
    const totalKanji = allKanji.length;
    const masteredKanjiEst = JLPT_LEVELS_ORDERED.reduce((acc, lvl) => {
      const levelKanjiCount = allKanji.filter((k) => k.level === lvl).length;
      const entry = tierProgress[`kanji:${lvl}`];
      const passedTiers = entry?.bestScores
        ? Object.values(entry.bestScores).filter((s) => s >= PASSING_SCORE).length
        : 0;
      const avg = getLevelQuizBreakdown(lvl, tierProgress, singleQuizScores).kanji;
      const ratio = Math.max(passedTiers / 5, avg / 100);
      return acc + Math.round(levelKanjiCount * Math.min(1, ratio));
    }, 0);

    const totalVocabCards = cards.length;
    const masteredVocabCards = cards.filter((c) => c.mastery === 'mastered').length;
    const learningVocabCards = cards.filter((c) => c.mastery === 'learning').length;
    const vocabQuizBonus = JLPT_LEVELS_ORDERED.reduce((acc, lvl) => {
      const lvlCards = cards.filter((c) => extractJlptLevel(c.level) === lvl).length;
      const avg = getLevelQuizBreakdown(lvl, tierProgress, singleQuizScores).vocab;
      return acc + Math.round(lvlCards * (avg / 100));
    }, 0);
    const effectiveVocabMastered = Math.min(
      totalVocabCards,
      Math.max(masteredVocabCards, vocabQuizBonus)
    );

    const totalVerbs = JLPT_VERB_LIST.length;
    const masteredVerbsEst = JLPT_LEVELS_ORDERED.reduce((acc, lvl) => {
      const lvlVerbs = JLPT_VERB_LIST.filter((v) => v.level === lvl).length;
      const avg = getLevelQuizBreakdown(lvl, tierProgress, singleQuizScores).verb;
      return acc + Math.round(lvlVerbs * (avg / 100));
    }, 0);

    const totalGrammar = JAPANESE_GRAMMAR_LIST.length;
    const unlockedGrammar = JAPANESE_GRAMMAR_LIST.filter(
      (g) => unlockedLevels[g.level]
    ).length;

    const totalItems = totalKanji + totalVocabCards + totalVerbs + totalGrammar;
    const totalMastered =
      masteredKanjiEst + effectiveVocabMastered + masteredVerbsEst + unlockedGrammar;

    return {
      totalItems,
      totalMastered,
      items: [
        {
          id: 'kanji',
          title: 'Kanji JLPT (N5–N1)',
          subtitle: `${masteredKanjiEst} dari ${totalKanji} karakter terkuasai lewat kuis`,
          percent: totalKanji > 0 ? Math.round((masteredKanjiEst / totalKanji) * 100) : 0,
          current: masteredKanjiEst,
          total: totalKanji,
          color: '#E35B59',
        },
        {
          id: 'vocab',
          title: 'Kosakata & Frasa Inti',
          subtitle: `${effectiveVocabMastered} dikuasai · ${learningVocabCards} sedang dipelajari`,
          percent:
            totalVocabCards > 0
              ? Math.round((effectiveVocabMastered / totalVocabCards) * 100)
              : 0,
          current: effectiveVocabMastered,
          total: totalVocabCards,
          color: '#1D3B5E',
        },
        {
          id: 'verb',
          title: 'Konjugasi Kata Kerja',
          subtitle: `${masteredVerbsEst} dari ${totalVerbs} bentuk Masu & Te terlatih`,
          percent: totalVerbs > 0 ? Math.round((masteredVerbsEst / totalVerbs) * 100) : 0,
          current: masteredVerbsEst,
          total: totalVerbs,
          color: '#2A7A6F',
        },
        {
          id: 'grammar',
          title: 'Partikel & Pola Kalimat',
          subtitle: `${unlockedGrammar} dari ${totalGrammar} materi terbuka sesuai level JLPT`,
          percent:
            totalGrammar > 0 ? Math.round((unlockedGrammar / totalGrammar) * 100) : 0,
          current: unlockedGrammar,
          total: totalGrammar,
          color: '#E5B347',
        },
      ],
    };
  }, [cards, customKanji, tierProgress, singleQuizScores, unlockedLevels]);

  // Animated count-ups
  const animatedActiveAvg = useAnimatedNumber(
    Math.round(selectedLevelStats.average),
    900
  );
  const animatedQuizAvg = useAnimatedNumber(quizSummary.avgScore, 850);
  const animatedSessions = useAnimatedNumber(quizSummary.totalSessions, 750);
  const animatedMastered = useAnimatedNumber(
    materialCoverage.totalMastered,
    900
  );
  const animatedStars = useAnimatedNumber(starsEarned, 800);

  // Hero SVG Gauge Math
  const outerRadius = 72;
  const outerCircumference = 2 * Math.PI * outerRadius;
  const outerProgress = Math.max(0, Math.min(100, selectedLevelStats.average));
  const outerOffset = outerCircumference * (1 - (arcReady ? outerProgress / 100 : 0));

  const innerRadius = 54;
  const innerCircumference = 2 * Math.PI * innerRadius;
  const innerOffset =
    innerCircumference * (1 - (arcReady ? overallCurriculumPercent / 100 : 0));

  // Trend Line Chart Coordinate System
  const chartW = 640;
  const chartH = 248;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    const count = filteredTrendHistory.length;
    if (count === 0) return [];
    return filteredTrendHistory.map((item, idx) => {
      const x =
        count === 1
          ? padL + plotW / 2
          : padL + (idx / (count - 1)) * plotW;
      const clamped = Math.max(0, Math.min(100, item.scorePercent));
      const y = padT + plotH * (1 - clamped / 100);
      return { x, y, entry: item, idx };
    });
  }, [filteredTrendHistory, plotW, plotH]);

  const smoothLinePath = useMemo(
    () => buildSmoothPath(chartPoints),
    [chartPoints]
  );

  const smoothAreaPath = useMemo(() => {
    if (chartPoints.length === 0) return '';
    if (chartPoints.length === 1) {
      const p = chartPoints[0];
      return `M ${p.x - 24} ${padT + plotH} L ${p.x - 24} ${p.y} L ${p.x + 24} ${p.y} L ${p.x + 24} ${padT + plotH} Z`;
    }
    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    return `${smoothLinePath} L ${last.x.toFixed(2)} ${(padT + plotH).toFixed(2)} L ${first.x.toFixed(2)} ${(padT + plotH).toFixed(2)} Z`;
  }, [chartPoints, smoothLinePath, plotH]);

  const targetLineY = padT + plotH * (1 - PASSING_SCORE / 100);
  const activeStrokeColor =
    trendFilter === 'all' ? '#1D3B5E' : CATEGORY_META[trendFilter].color;

  // Radar Chart Coordinate System
  const radarCenter = 120;
  const radarMaxR = 84;
  const radarPillars: Array<{
    key: QuizHistoryCategory;
    label: string;
    score: number;
    angleDeg: number;
    labelDx: number;
    labelDy: number;
    anchor: 'middle' | 'start' | 'end';
  }> = [
    {
      key: 'kanji',
      label: 'Kanji',
      score: Math.round(selectedLevelStats.kanji),
      angleDeg: -90,
      labelDx: 0,
      labelDy: -14,
      anchor: 'middle',
    },
    {
      key: 'vocab',
      label: 'Kosakata',
      score: Math.round(selectedLevelStats.vocab),
      angleDeg: 0,
      labelDx: 12,
      labelDy: 4,
      anchor: 'start',
    },
    {
      key: 'listening',
      label: 'Mendengar',
      score: Math.round(selectedLevelStats.listening),
      angleDeg: 90,
      labelDx: 0,
      labelDy: 18,
      anchor: 'middle',
    },
    {
      key: 'verb',
      label: 'Kata Kerja',
      score: Math.round(selectedLevelStats.verb),
      angleDeg: 180,
      labelDx: -12,
      labelDy: 4,
      anchor: 'end',
    },
  ];

  const getRadarPoint = (percent: number, angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    const r = (Math.max(4, Math.min(100, percent)) / 100) * radarMaxR;
    return {
      x: radarCenter + r * Math.cos(rad),
      y: radarCenter + r * Math.sin(rad),
    };
  };

  const SAMPLE_RADAR_SCORES: Record<QuizHistoryCategory, number> = {
    kanji: 68,
    vocab: 76,
    listening: 60,
    verb: 72,
  };

  const isRadarEmpty = radarPillars.every((p) => p.score === 0);

  const radarDataPolygon = radarPillars
    .map((p) => {
      const val = isRadarEmpty ? SAMPLE_RADAR_SCORES[p.key] : p.score;
      const pt = getRadarPoint(val, p.angleDeg);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const radarTargetPolygon = radarPillars
    .map((p) => {
      const pt = getRadarPoint(80, p.angleDeg);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  // 5-Tier Matrix for selected level
  const tierCategories: Array<{
    key: 'kanji' | 'vocab' | 'verb';
    label: string;
    color: string;
  }> = [
    { key: 'kanji', label: 'Kuis Kanji', color: '#E35B59' },
    { key: 'vocab', label: 'Kuis Kosakata', color: '#1D3B5E' },
    { key: 'verb', label: 'Kuis Kata Kerja', color: '#2A7A6F' },
  ];

  const recentHistoryDesc = useMemo(
    () => [...effectiveHistory].reverse(),
    [effectiveHistory]
  );
  const visibleHistory = showAllHistory
    ? recentHistoryDesc
    : recentHistoryDesc.slice(0, 6);

  const nextLevelReq = LEVEL_ADVANCE_REQUIREMENTS.find(
    (r) => r.from === selectedLevel
  );
  const remainingToAdvance = Math.max(
    0,
    Math.ceil(selectedLevelStats.targetAvg - selectedLevelStats.average)
  );

  const dailyProgress = useMemo(
    () =>
      computeDailyProgressSnapshot(
        effectiveHistory,
        userProfile?.streak_days,
        userProfile?.last_study_date
      ),
    [effectiveHistory, userProfile?.streak_days, userProfile?.last_study_date]
  );

  const mascotGreeting = useMemo(
    () =>
      getMascotGreeting({
        isNewUser: quizSummary.totalSessions === 0 && starsEarned === 0,
        daysSinceLastStudy: dailyProgress.daysSinceLastStudy,
        todayQuizzes: dailyProgress.todayQuizzes,
        dailyTarget: dailyProgress.dailyTarget,
        displayName: userProfile?.display_name ?? null,
      }),
    [
      quizSummary.totalSessions,
      starsEarned,
      dailyProgress.daysSinceLastStudy,
      dailyProgress.todayQuizzes,
      dailyProgress.dailyTarget,
      userProfile?.display_name,
    ]
  );

  const featuredKanji = useMemo(
    () => getDailyFeaturedKanji(unlockedLevels, customKanji, wordOffset),
    [unlockedLevels, customKanji, wordOffset]
  );

  const wrongQuestions = useMemo(() => getWrongQuestions(), [quizHistory]);

  const animatedTodayQuizzes = useAnimatedNumber(
    Math.min(dailyProgress.dailyTarget, dailyProgress.todayQuizzes),
    700
  );
  const animatedStreak = useAnimatedNumber(dailyProgress.streakDays, 750);

  useEffect(() => {
    if (starsEarned >= 1 && !hasCelebratedFirstStar()) {
      markFirstStarCelebrated();
      setShowFirstStarConfetti(true);
      const timer = window.setTimeout(() => setShowFirstStarConfetti(false), 2200);
      return () => window.clearTimeout(timer);
    }
  }, [starsEarned]);

  const dailyRingRadius = 26;
  const dailyRingCircumference = 2 * Math.PI * dailyRingRadius;
  const dailyRingPercent = Math.min(
    1,
    dailyProgress.todayQuizzes / Math.max(1, dailyProgress.dailyTarget)
  );
  const dailyRingOffset =
    dailyRingCircumference * (1 - (arcReady ? dailyRingPercent : 0));

  const handleQuickAction = (mode: 'resume' | 'sprint5' | 'review-wrong') => {
    setWrongReviewNotice(null);
    if (!onQuickStartQuiz) {
      onStartQuiz();
      return;
    }

    if (mode === 'resume') {
      const latest = recentHistoryDesc[0];
      const targetLevel =
        latest && canAccessLevel(authUser, latest.level) ? latest.level : 'N5';
      const targetCat: QuizHistoryCategory = latest ? latest.category : 'kanji';
      const targetTier =
        latest?.tier && canAccessLevel(authUser, targetLevel, latest.tier)
          ? latest.tier
          : 1;
      onQuickStartQuiz({
        mode: 'resume',
        category: targetCat,
        level: targetLevel,
        tier: targetTier,
        nonce: Date.now(),
      });
      return;
    }

    if (mode === 'sprint5') {
      const sprintLevel: JlptLevel = canAccessLevel(authUser, selectedLevel)
        ? selectedLevel
        : 'N5';
      onQuickStartQuiz({
        mode: 'sprint5',
        category: 'vocab',
        level: sprintLevel,
        tier: 1,
        nonce: Date.now(),
      });
      return;
    }

    // Ulangi soal yang salah
    const accessibleWrong = wrongQuestions.find((w) =>
      canAccessLevel(authUser, w.level, 1)
    );
    if (!accessibleWrong) {
      setWrongReviewNotice(
        'Belum ada soal yang perlu diulang saat ini. Teruskan latihanmu!'
      );
      return;
    }
    onQuickStartQuiz({
      mode: 'review-wrong',
      category: accessibleWrong.category,
      level: accessibleWrong.level,
      tier: 1,
      nonce: Date.now(),
    });
  };

  const heroHeadline =
    quizSummary.totalSessions === 0
      ? `Mulai perjalanan menuju JLPT ${highestUnlockedLevel}`
      : nextLevelReq && !unlockedLevels[nextLevelReq.to]
        ? `Progres aktif menuju JLPT ${nextLevelReq.to}`
        : `Penguasaan mantap di JLPT ${highestUnlockedLevel}`;

  const activeRoadmapLevel: JlptLevel = useMemo(() => {
    const firstActive = levelBreakdowns.find((l) => l.unlocked && !l.completed);
    if (firstActive) return firstActive.level;
    return highestUnlockedLevel;
  }, [levelBreakdowns, highestUnlockedLevel]);

  const SAKURA_PETALS = [
    { left: '14%', dur: '9.5s', delay: '0s', size: 13 },
    { left: '36%', dur: '11.2s', delay: '1.8s', size: 11 },
    { left: '58%', dur: '8.8s', delay: '0.7s', size: 14 },
    { left: '78%', dur: '10.6s', delay: '2.9s', size: 12 },
    { left: '90%', dur: '12s', delay: '1.1s', size: 10 },
  ];

  if (isLoadingData) {
    return (
      <div
        className="space-y-4 md:space-y-6 pb-8 rounded-2xl bg-[#F5EFE3] dark:bg-[#0F172A] p-3 sm:p-5"
        aria-busy="true"
        aria-label="Memuat ringkasan belajar"
      >
        <div className="rounded-2xl bg-[#1B2A4A] p-5 sm:p-8 space-y-4 animate-pulse">
          <div className="h-4 w-48 bg-white/15 rounded" />
          <div className="h-8 w-3/4 bg-white/20 rounded" />
          <div className="h-4 w-2/3 bg-white/10 rounded" />
          <div className="flex gap-3 pt-2">
            <div className="h-10 w-40 bg-[#D8452F]/70 rounded-lg" />
            <div className="h-10 w-36 bg-white/15 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] p-4 animate-pulse space-y-2"
            >
              <div className="h-3 w-24 bg-[#EAE4D7] dark:bg-[#243760] rounded" />
              <div className="h-7 w-16 bg-[#E2DDD0] dark:bg-[#2E416B] rounded" />
            </div>
          ))}
        </div>
        <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-72 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 md:space-y-7 pb-3 md:pb-6 rounded-2xl sm:rounded-3xl bg-[#F5EFE3] dark:bg-[#0F172A] p-3 sm:p-5 lg:p-6 border border-[#E7DFCE] dark:border-[#1E293B]">
      {/* ==================== MOBILE COMPACT BERANDA (< 768px): 2 LAYAR RINGKAS ==================== */}
      <div className="md:hidden space-y-3">
        {/* LAYAR 1 — 1. Kartu Hero Tunggal Navy */}
        <section
          aria-label="Ringkasan Belajar Mobile"
          className="dash-fade-up relative overflow-hidden rounded-2xl bg-[#1B2A4A] text-white p-4 shadow-[0_10px_28px_rgba(27,42,74,0.22)]"
        >
          {/* Kanji latar halus */}
          <div
            aria-hidden="true"
            className="font-jp pointer-events-none select-none absolute -right-2 -top-3 text-[112px] font-extrabold leading-none text-white opacity-[0.06] tracking-tight"
          >
            日本
          </div>

          {/* Kelopak sakura ringan */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {SAKURA_PETALS.slice(0, 4).map((petal, idx) => (
              <svg
                key={`mob-petal-${idx}`}
                viewBox="0 0 24 24"
                width={petal.size}
                height={petal.size}
                className="sakura-petal absolute -top-6"
                style={
                  {
                    left: petal.left,
                    '--dur': petal.dur,
                    '--delay': petal.delay,
                  } as React.CSSProperties
                }
              >
                <path
                  d="M12 2C15 5 18 9 17 14C16 18 13 20 12 21C11 20 8 18 7 14C6 9 9 5 12 2Z"
                  fill="#F9B4C4"
                  fillOpacity="0.8"
                />
              </svg>
            ))}
          </div>

          <div className="relative z-10 space-y-3">
            {/* Baris atas: Maskot + gelembung ucapan 1 baris */}
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-full bg-[#F5EFE3] p-0.5 ring-1 ring-[#E5B347]/80 shadow-xs shrink-0 overflow-hidden">
                <img
                  src={retryNihongoLogo}
                  alt="Maskot pemandu RETRY NIHONGO"
                  className="w-full h-full object-cover object-top scale-110"
                />
              </div>

              <div className="flex-1 min-w-0 bg-white text-[#1B2A4A] rounded-full px-3.5 py-2 shadow-sm">
                <p className="text-xs font-medium leading-snug truncate">
                  {mascotGreeting.message}
                </p>
              </div>
            </div>

            {/* Judul target */}
            <h1 className="text-[21px] font-extrabold tracking-tight text-white leading-tight">
              Menuju JLPT {activeRoadmapLevel}
            </h1>

            {/* Ring x/3 + Target hari ini */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 shrink-0">
                  <svg
                    viewBox="0 0 64 64"
                    className="w-full h-full"
                    role="img"
                    aria-label={`${dailyProgress.todayQuizzes} dari ${dailyProgress.dailyTarget} kuis hari ini`}
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r={dailyRingRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={dailyRingRadius}
                      fill="none"
                      stroke={
                        dailyProgress.todayQuizzes >= dailyProgress.dailyTarget
                          ? '#1D9E75'
                          : '#D8452F'
                      }
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={dailyRingCircumference}
                      strokeDashoffset={dailyRingOffset}
                      transform="rotate(-90 32 32)"
                      style={{
                        transition:
                          'stroke-dashoffset 850ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-mono-num text-xs font-extrabold text-white">
                    {animatedTodayQuizzes}/{dailyProgress.dailyTarget}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-[#E2E8F0]">
                    Target hari ini
                  </div>
                  <div className="text-[11px] text-[#CBD5E1]">
                    {dailyProgress.todayQuizzes >= dailyProgress.dailyTarget
                      ? 'Target harian tercapai!'
                      : `Selesai ${dailyProgress.todayQuizzes} dari ${dailyProgress.dailyTarget} kuis`}
                  </div>
                </div>
              </div>
            </div>

            {/* SATU tombol penuh vermilion */}
            <button
              type="button"
              onClick={() => handleQuickAction('sprint5')}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D8452F] hover:bg-[#C13925] active:scale-[0.99] text-white text-sm font-bold shadow-[0_6px_16px_rgba(216,69,47,0.35)] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Mulai kuis 5 menit</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* LAYAR 1 — 2. Baris Chip Horizontal */}
        <section aria-label="Aksi Cepat Mobile" className="space-y-1.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => handleQuickAction('resume')}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] hover:bg-[#FAF8F4] dark:hover:bg-[#243760] text-[#1B2A4A] dark:text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-[#D8452F] shrink-0" aria-hidden="true" />
              <span>Lanjutkan</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickAction('review-wrong')}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] hover:bg-[#FAF8F4] dark:hover:bg-[#243760] text-[#1B2A4A] dark:text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D8452F] shrink-0" aria-hidden="true" />
              <span>
                Ulangi salah
                {wrongQuestions.length > 0 ? ` (${wrongQuestions.length})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenNotebook}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] hover:bg-[#FAF8F4] dark:hover:bg-[#243760] text-[#1B2A4A] dark:text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <BookMarked className="w-3.5 h-3.5 text-[#1D9E75] shrink-0" aria-hidden="true" />
              <span>Catatan materi</span>
            </button>
          </div>

          {wrongReviewNotice && (
            <p className="text-xs text-[#1D9E75] dark:text-[#6EE7B7] font-medium px-1">
              {wrongReviewNotice}
            </p>
          )}
        </section>

        {/* LAYAR 1 — 3. Kartu "Perjalananmu" Ringkas (~60px) */}
        <section
          aria-label="Perjalananmu JLPT N5 hingga N1"
          className="bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl px-3.5 py-3 shadow-[0_2px_10px_rgba(27,42,74,0.04)]"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#5B6577] dark:text-[#CBD5E1]">
              Perjalananmu
            </span>
            <span className="text-[11px] font-mono-num font-semibold text-[#1B2A4A] dark:text-[#FAF2E1]">
              JLPT {selectedLevel} · {Math.round(selectedLevelStats.average)}%
            </span>
          </div>

          <div className="relative flex items-center justify-between">
            {/* Garis penghubung horizontal */}
            <div
              aria-hidden="true"
              className="absolute left-5 right-5 top-5 h-[3px] border-t-[3px] border-dashed border-[#DDD6C6] dark:border-[#334155]"
            />

            {levelBreakdowns.map((item) => {
              const isCompleted = item.completed;
              const isActive =
                !isCompleted && item.unlocked && item.level === activeRoadmapLevel;
              const isUnlocked = item.unlocked;
              const isLocked = !isUnlocked;
              const isSelected = selectedLevel === item.level;

              return (
                <button
                  key={`mob-node-${item.level}`}
                  type="button"
                  onClick={() => handleSelectDashboardLevel(item.level, true)}
                  aria-label={
                    isLocked
                      ? `JLPT ${item.level} terkunci. Ketuk untuk info pembukaan`
                      : `JLPT ${item.level} ${isCompleted ? 'selesai' : 'aktif'}`
                  }
                  className="relative z-10 min-w-[44px] flex flex-col items-center gap-0.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] rounded-lg"
                >
                  <span
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center font-mono-num text-xs font-extrabold transition-transform ${
                      isCompleted
                        ? 'bg-[#1D9E75] text-white'
                        : isActive || isUnlocked
                          ? 'bg-[#D8452F] text-white'
                          : 'bg-[#F5EFE3] dark:bg-[#243760] text-[#5B6577] dark:text-[#CBD5E1] border border-[#DDD6C6] dark:border-[#3B4F7E]'
                    } ${isSelected ? 'ring-2 ring-[#1B2A4A] dark:ring-[#E5B347] scale-105' : ''}`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="roadmap-active-pulse absolute inset-0 rounded-full border-2 border-[#D8452F]"
                      />
                    )}
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                    ) : isLocked ? (
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <span>{item.level}</span>
                    )}
                  </span>
                  <span
                    className={`text-[11px] font-mono-num font-bold leading-none ${
                      isCompleted
                        ? 'text-[#1D9E75] dark:text-[#6EE7B7]'
                        : isActive || isUnlocked
                          ? 'text-[#D8452F] dark:text-[#FF9B8B]'
                          : 'text-[#5B6577] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {item.level}
                  </span>
                </button>
              );
            })}
          </div>

          {mobileLockedTip && (
            <div className="mt-2 pt-2 border-t border-[#EFEAE0] dark:border-[#2C3E66] flex items-center justify-between gap-2 text-[11px] text-[#1B2A4A] dark:text-[#F1F5F9]">
              <span className="min-w-0 truncate">{mobileLockedTip.message}</span>
              {mobileLockedTip.needsLogin && (
                <button
                  type="button"
                  onClick={() => {
                    onRequireLogin?.(
                      `Level JLPT ${mobileLockedTip.level} Memerlukan Login`,
                      ACCESS_MESSAGES.levelN3ToN1
                    );
                  }}
                  className="px-2.5 py-1 rounded-md bg-[#D8452F] text-white text-[11px] font-bold shrink-0"
                >
                  Masuk
                </button>
              )}
            </div>
          )}
        </section>

        {/* LAYAR 2 — 1. Kartu "Kanji hari ini" (Flip Card Ringkas) */}
        <DailyWordCard
          kanjiItem={featuredKanji}
          slowAudio={slowAudio}
          onCycleWord={() => setWordOffset((o) => o + 1)}
        />

        {/* LAYAR 2 — 2. Kartu "Progresmu" dengan Tab Radar | Grafik */}
        <section
          ref={mobileProgresRef}
          aria-label="Progresmu"
          className="bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-4 space-y-3 shadow-[0_2px_12px_rgba(27,42,74,0.04)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-bold text-[#1B2A4A] dark:text-white truncate">
                Progresmu
              </h2>
              {((mobileProgresTab === 'radar' && isRadarEmpty) ||
                (mobileProgresTab === 'grafik' &&
                  filteredTrendHistory.length === 0)) && (
                <span className="text-[11px] font-semibold text-[#5B6577] dark:text-[#CBD5E1] bg-[#F5EFE3] dark:bg-[#13203B] px-2 py-0.5 rounded">
                  Contoh
                </span>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Pilih tampilan progres"
              className="flex items-center gap-1 p-1 rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileProgresTab === 'radar'}
                onClick={() => setMobileProgresTab('radar')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mobileProgresTab === 'radar'
                    ? 'bg-white dark:bg-[#243760] text-[#1B2A4A] dark:text-white shadow-xs'
                    : 'text-[#5B6577] dark:text-[#CBD5E1]'
                }`}
              >
                Radar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileProgresTab === 'grafik'}
                onClick={() => setMobileProgresTab('grafik')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mobileProgresTab === 'grafik'
                    ? 'bg-white dark:bg-[#243760] text-[#1B2A4A] dark:text-white shadow-xs'
                    : 'text-[#5B6577] dark:text-[#CBD5E1]'
                }`}
              >
                Grafik
              </button>
            </div>
          </div>

          {mobileProgresTab === 'radar' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                  {isRadarEmpty
                    ? 'Contoh 4 pilar · Target 80% (garis hijau)'
                    : `JLPT ${selectedLevel} · Target 80% tiap pilar`}
                </p>
                <div
                  role="tablist"
                  aria-label="Level JLPT pada radar"
                  className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#F5EFE3] dark:bg-[#13203B]"
                >
                  {JLPT_LEVELS_ORDERED.map((lvl) => {
                    const isSelected = selectedLevel === lvl;
                    const requiresLogin = !authUser && !canAccessLevel(null, lvl);
                    return (
                      <button
                        key={`mob-rad-${lvl}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectDashboardLevel(lvl)}
                        className={`min-h-[32px] px-2 py-1 rounded-md text-[11px] font-mono-num font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#1B2A4A] dark:bg-[#D8452F] text-white'
                            : requiresLogin
                              ? 'text-[#8A97AA]'
                              : 'text-[#5B6577] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <svg
                  key={`mob-radar-${selectedLevel}-${isRadarEmpty ? 'sample' : 'real'}`}
                  viewBox="-36 -16 312 272"
                  className="w-full max-w-[248px] h-auto"
                  role="img"
                  aria-label={`Grafik radar 4 pilar kuis JLPT ${selectedLevel}`}
                >
                  <defs>
                    <linearGradient
                      id="radarFillMobile"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#1B2A4A"
                        stopOpacity={isRadarEmpty ? '0.14' : '0.32'}
                      />
                      <stop
                        offset="100%"
                        stopColor="#D8452F"
                        stopOpacity={isRadarEmpty ? '0.12' : '0.26'}
                      />
                    </linearGradient>
                  </defs>

                  {[25, 50, 75, 100].map((pct) => {
                    const poly = radarPillars
                      .map((p) => {
                        const pt = getRadarPoint(pct, p.angleDeg);
                        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                      })
                      .join(' ');
                    return (
                      <polygon
                        key={pct}
                        points={poly}
                        fill="none"
                        stroke={pct === 100 ? '#CBD5E1' : '#E5EAF2'}
                        strokeOpacity="0.65"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {radarPillars.map((p) => {
                    const outer = getRadarPoint(100, p.angleDeg);
                    return (
                      <line
                        key={p.key}
                        x1={radarCenter}
                        y1={radarCenter}
                        x2={outer.x}
                        y2={outer.y}
                        stroke="#CBD5E1"
                        strokeOpacity="0.55"
                        strokeWidth="1"
                      />
                    );
                  })}

                  <polygon
                    points={radarTargetPolygon}
                    fill="#1D9E75"
                    fillOpacity="0.06"
                    stroke="#1D9E75"
                    strokeWidth="1.8"
                    strokeDasharray="5 4"
                  />

                  <g className="dash-radar-expand">
                    <polygon
                      points={radarDataPolygon}
                      fill="url(#radarFillMobile)"
                      stroke={isRadarEmpty ? '#5B6577' : '#D8452F'}
                      strokeOpacity={isRadarEmpty ? 0.65 : 1}
                      strokeWidth="2"
                      strokeDasharray={isRadarEmpty ? '4 3' : undefined}
                      strokeLinejoin="round"
                    />
                    {radarPillars.map((p) => {
                      const val = isRadarEmpty
                        ? SAMPLE_RADAR_SCORES[p.key]
                        : p.score;
                      const pt = getRadarPoint(val, p.angleDeg);
                      return (
                        <circle
                          key={p.key}
                          cx={pt.x}
                          cy={pt.y}
                          r="4"
                          fill="#FFFFFF"
                          stroke={CATEGORY_META[p.key].color}
                          strokeOpacity={isRadarEmpty ? 0.6 : 1}
                          strokeWidth="2.5"
                        />
                      );
                    })}
                  </g>

                  {radarPillars.map((p) => {
                    const outer = getRadarPoint(100, p.angleDeg);
                    return (
                      <text
                        key={`mob-lbl-${p.key}`}
                        x={outer.x + p.labelDx}
                        y={outer.y + p.labelDy}
                        textAnchor={p.anchor}
                        className="text-[11px] font-semibold fill-[#1B2A4A] dark:fill-[#F1F5F9]"
                      >
                        {p.label}
                      </text>
                    );
                  })}
                </svg>

                <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#5B6577] dark:text-[#CBD5E1] pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="w-4 h-0 border-t-2 border-dashed border-[#1D9E75]"
                    />
                    <span>Target 80%</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`w-3 h-2 rounded-xs ${
                        isRadarEmpty
                          ? 'border border-dashed border-[#5B6577] bg-[#1B2A4A]/15'
                          : 'border border-[#D8452F] bg-[#D8452F]/25'
                      }`}
                    />
                    <span>{isRadarEmpty ? 'Contoh capaian' : 'Capaian kamu'}</span>
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div
                role="tablist"
                aria-label="Filter kategori grafik kuis mobile"
                className="flex items-center gap-1 p-1 rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] overflow-x-auto"
              >
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'kanji', label: 'Kanji' },
                    { id: 'vocab', label: 'Kosakata' },
                    { id: 'listening', label: 'Dengar' },
                    { id: 'verb', label: 'Kerja' },
                  ] as Array<{ id: TrendFilter; label: string }>
                ).map((tab) => {
                  const active = trendFilter === tab.id;
                  return (
                    <button
                      key={`mob-f-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTrendFilter(tab.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-[#243760] text-[#1B2A4A] dark:text-white shadow-xs'
                          : 'text-[#5B6577] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {filteredTrendHistory.length > 0 ? (
                <div className="space-y-2">
                  <svg
                    key={`mob-trend-${trendFilter}-${filteredTrendHistory.length}`}
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-[182px] overflow-visible"
                    role="img"
                    aria-label="Grafik perkembangan nilai kuis"
                  >
                    <defs>
                      <linearGradient
                        id="trendAreaGradientMobile"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={activeStrokeColor}
                          stopOpacity="0.24"
                        />
                        <stop
                          offset="100%"
                          stopColor={activeStrokeColor}
                          stopOpacity="0.01"
                        />
                      </linearGradient>
                    </defs>

                    {[0, 25, 50, 75, 100].map((val) => {
                      const y = padT + plotH * (1 - val / 100);
                      return (
                        <g key={val}>
                          <line
                            x1={padL}
                            x2={chartW - padR}
                            y1={y}
                            y2={y}
                            stroke="#E5EAF2"
                            strokeOpacity="0.6"
                            strokeWidth="1"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-[#5B6577] dark:fill-[#CBD5E1] text-[11px] font-mono-num"
                          >
                            {val}%
                          </text>
                        </g>
                      );
                    })}

                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={targetLineY}
                      y2={targetLineY}
                      stroke="#1D9E75"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    <path
                      d={smoothAreaPath}
                      fill="url(#trendAreaGradientMobile)"
                      className="dash-area-fade"
                    />
                    <path
                      d={smoothLinePath}
                      fill="none"
                      stroke={activeStrokeColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {chartPoints.map((pt, idx) => {
                      const catColor = CATEGORY_META[pt.entry.category].color;
                      return (
                        <g
                          key={`mob-pt-${pt.entry.id}`}
                          onClick={() =>
                            setHoveredPointIdx((cur) => (cur === idx ? null : idx))
                          }
                        >
                          <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredPointIdx === idx ? 6 : 4.5}
                            fill="#FFFFFF"
                            stroke={catColor}
                            strokeWidth="2.5"
                          />
                        </g>
                      );
                    })}
                  </svg>

                  <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1] flex items-center justify-between pt-1 border-t border-[#EFEAE0] dark:border-[#2C3E66]">
                    {hoveredPointIdx !== null && chartPoints[hoveredPointIdx] ? (
                      <>
                        <span className="font-semibold text-[#1B2A4A] dark:text-white truncate">
                          {CATEGORY_META[chartPoints[hoveredPointIdx].entry.category].label}{' '}
                          · {chartPoints[hoveredPointIdx].entry.level}
                        </span>
                        <span className="font-mono-num font-bold text-[#1B2A4A] dark:text-white shrink-0">
                          {chartPoints[hoveredPointIdx].entry.scorePercent}%
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Ketuk titik grafik untuk detail</span>
                        <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-white">
                          Terbaru{' '}
                          {
                            filteredTrendHistory[filteredTrendHistory.length - 1]
                              .scorePercent
                          }
                          %
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#E9E2D2] dark:border-[#2C3E66] p-2.5">
                    <div className="flex items-center justify-between text-[11px] text-[#5B6577] dark:text-[#CBD5E1] mb-1">
                      <span>Contoh tren 6 sesi</span>
                      <span className="font-mono-num font-semibold text-[#1D9E75]">
                        Lulus {PASSING_SCORE}%
                      </span>
                    </div>
                    <svg
                      viewBox={`0 0 ${chartW} ${chartH}`}
                      className="w-full h-[160px] overflow-visible opacity-75"
                      role="img"
                      aria-label="Contoh grafik tren nilai"
                    >
                      <defs>
                        <linearGradient
                          id="sampleTrendFillMobile"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#1B2A4A" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#1B2A4A" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {[0, 50, 100].map((val) => {
                        const y = padT + plotH * (1 - val / 100);
                        return (
                          <g key={val}>
                            <line
                              x1={padL}
                              x2={chartW - padR}
                              y1={y}
                              y2={y}
                              stroke="#E5EAF2"
                              strokeOpacity="0.6"
                              strokeWidth="1"
                            />
                            <text
                              x={padL - 8}
                              y={y + 4}
                              textAnchor="end"
                              className="fill-[#5B6577] dark:fill-[#CBD5E1] text-[11px] font-mono-num"
                            >
                              {val}%
                            </text>
                          </g>
                        );
                      })}

                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={targetLineY}
                        y2={targetLineY}
                        stroke="#1D9E75"
                        strokeWidth="1.5"
                        strokeDasharray="5 4"
                      />

                      {(() => {
                        const sampleScores = [55, 62, 68, 74, 82, 88];
                        const pts = sampleScores.map((sc, i) => ({
                          x: padL + (i / (sampleScores.length - 1)) * plotW,
                          y: padT + plotH * (1 - sc / 100),
                        }));
                        const lineD = buildSmoothPath(pts);
                        const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(2)} ${(padT + plotH).toFixed(2)} L ${pts[0].x.toFixed(2)} ${(padT + plotH).toFixed(2)} Z`;
                        return (
                          <>
                            <path d={areaD} fill="url(#sampleTrendFillMobile)" />
                            <path
                              d={lineD}
                              fill="none"
                              stroke="#D8452F"
                              strokeWidth="2.5"
                              strokeDasharray="6 5"
                              strokeLinecap="round"
                            />
                            {pts.map((pt, idx) => (
                              <circle
                                key={`mob-sp-${idx}`}
                                cx={pt.x}
                                cy={pt.y}
                                r="4"
                                fill="#FFFFFF"
                                stroke="#D8452F"
                                strokeWidth="2.2"
                              />
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                  <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                    Otomatis terisi nilai asli setelah kamu menyelesaikan kuis pertama.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* LAYAR 2 — 3. Accordion "Detail dan riwayat" (tertutup default di mobile) */}
        <section
          ref={mobileDetailRef}
          aria-label="Detail dan riwayat belajar"
          className="bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(27,42,74,0.04)]"
        >
          <button
            type="button"
            aria-expanded={isMobileDetailOpen}
            aria-controls="mobile-detail-riwayat-panel"
            onClick={() => setIsMobileDetailOpen((prev) => !prev)}
            className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#243760] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#1B2A4A] dark:text-white">
                Detail dan riwayat
              </div>
              <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1] truncate">
                4 pilar · capaian tingkat 1–5 · riwayat kuis ({quizSummary.totalSessions})
              </div>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-[#5B6577] dark:text-[#CBD5E1] shrink-0 transition-transform duration-200 ${
                isMobileDetailOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {isMobileDetailOpen && (
            <div
              id="mobile-detail-riwayat-panel"
              className="px-4 pb-4 pt-2 border-t border-[#EFEAE0] dark:border-[#2C3E66] space-y-5"
            >
              {/* Ringkasan 4 Metrik */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3">
                  <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                    Rata-rata skor
                  </div>
                  <div className="text-lg font-extrabold font-mono-num text-[#1B2A4A] dark:text-white mt-0.5">
                    {animatedQuizAvg}%
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3">
                  <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                    Total sesi kuis
                  </div>
                  <div className="text-lg font-extrabold font-mono-num text-[#1B2A4A] dark:text-white mt-0.5">
                    {animatedSessions} sesi
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3">
                  <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                    Materi dikuasai
                  </div>
                  <div className="text-lg font-extrabold font-mono-num text-[#1B2A4A] dark:text-white mt-0.5">
                    {animatedMastered}/{materialCoverage.totalItems}
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3">
                  <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                    Bintang belajar
                  </div>
                  <div className="text-lg font-extrabold font-mono-num text-[#B4831D] dark:text-[#E5B347] mt-0.5">
                    {animatedStars}
                  </div>
                </div>
              </div>

              {/* Bar 4 Pilar */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#1B2A4A] dark:text-white">
                  Kekuatan 4 Pilar · JLPT {selectedLevel}
                </h3>
                <div className="divide-y divide-[#EFEAE0] dark:divide-[#2C3E66]">
                  {radarPillars.map((pillar) => {
                    const meta = CATEGORY_META[pillar.key];
                    return (
                      <div
                        key={`mob-p-${pillar.key}`}
                        className="py-2 flex items-center gap-2.5"
                      >
                        <div className="w-20 text-xs font-semibold text-[#1B2A4A] dark:text-[#F1F5F9] shrink-0">
                          {pillar.label}
                        </div>
                        <div className="flex-1 h-2 rounded-full bg-[#EFEAE0] dark:bg-[#13203B] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(pillar.score > 0 ? 4 : 0, pillar.score)}%`,
                              backgroundColor: meta.color,
                            }}
                          />
                        </div>
                        <div className="w-10 text-right text-xs font-mono-num font-bold text-[#1B2A4A] dark:text-white shrink-0">
                          {pillar.score}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Capaian Tingkat 1-5 */}
              <div className="space-y-3 pt-2 border-t border-[#EFEAE0] dark:border-[#2C3E66]">
                <h3 className="text-xs font-bold text-[#1B2A4A] dark:text-white">
                  Capaian Tingkat 1–5 · JLPT {selectedLevel}
                </h3>
                {tierCategories.map((cat) => {
                  const entry = tierProgress[`${cat.key}:${selectedLevel}`];
                  const unlockedTier = selectedLevelStats.unlocked
                    ? getEffectiveUnlockedTier(
                        authUser,
                        selectedLevel,
                        entry?.unlockedTier ?? 1
                      )
                    : 0;
                  return (
                    <div key={`mob-tier-${cat.key}`} className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#1B2A4A] dark:text-[#F1F5F9]">
                        {cat.label}
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((tier) => {
                          const score = entry?.bestScores?.[tier] ?? 0;
                          const isTierUnlocked = tier <= unlockedTier;
                          return (
                            <div
                              key={tier}
                              className="rounded-lg bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] py-1.5 text-center"
                            >
                              <div className="text-[11px] font-mono-num font-bold text-[#1B2A4A] dark:text-white">
                                {score > 0 ? `${score}%` : isTierUnlocked ? '0%' : '—'}
                              </div>
                              <div className="text-[11px] font-mono-num text-[#5B6577] dark:text-[#CBD5E1]">
                                T{tier}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Penguasaan Materi Kurikulum */}
              <div className="space-y-2.5 pt-2 border-t border-[#EFEAE0] dark:border-[#2C3E66]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#1B2A4A] dark:text-white">
                    Penguasaan Materi Kurikulum
                  </h3>
                  <button
                    type="button"
                    onClick={onOpenCourses}
                    className="text-xs font-semibold text-[#D8452F]"
                  >
                    Buka Kursus →
                  </button>
                </div>
                {materialCoverage.items.map((mat) => (
                  <div key={`mob-mat-${mat.id}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1B2A4A] dark:text-[#F1F5F9]">
                        {mat.title}
                      </span>
                      <span className="font-mono-num font-bold text-[#1B2A4A] dark:text-white">
                        {mat.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EFEAE0] dark:bg-[#13203B] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(mat.percent > 0 ? 3 : 0, mat.percent)}%`,
                          backgroundColor: mat.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Riwayat Kuis */}
              <div
                ref={mobileHistoryRef}
                className="space-y-2.5 pt-2 border-t border-[#EFEAE0] dark:border-[#2C3E66]"
              >
                <h3 className="text-xs font-bold text-[#1B2A4A] dark:text-white">
                  Riwayat Pengerjaan Kuis Terbaru
                </h3>
                {visibleHistory.length > 0 ? (
                  <div className="divide-y divide-[#EFEAE0] dark:divide-[#2C3E66]">
                    {visibleHistory.map((item) => (
                      <div
                        key={`mob-h-${item.id}`}
                        className="py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#1B2A4A] dark:text-white truncate">
                            {CATEGORY_META[item.category].label} · JLPT {item.level}
                            {item.tier ? ` T${item.tier}` : ''}
                          </div>
                          <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                            {formatDateTimeShort(item.timestamp)}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono-num font-bold text-[#1B2A4A] dark:text-white">
                            {item.scorePercent}%
                          </div>
                          <div
                            className={`text-[11px] font-semibold ${
                              item.passed ? 'text-[#1D9E75]' : 'text-[#D8452F]'
                            }`}
                          >
                            {item.passed ? 'Lulus' : 'Latihan'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#5B6577] dark:text-[#CBD5E1]">
                    Belum ada riwayat kuis. Tekan &ldquo;Mulai kuis 5 menit&rdquo; di atas untuk memulai!
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ==================== DESKTOP LAYOUT (>= 768px) — TETAP UTUH ==================== */}
      <div className="hidden md:block space-y-6 lg:space-y-7">
        {/* ==================== 1. HERO BERKARAKTER JEPANG + MASKOT + MASTERY DIAL ==================== */}
        <section
          aria-label="Ringkasan Perkembangan Belajar"
          className="dash-fade-up relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1B2A4A] via-[#1E3156] to-[#233A63] text-white p-5 sm:p-7 shadow-[0_12px_32px_rgba(27,42,74,0.18)]"
        >
        {/* Kanji raksasa transparan di latar */}
        <div
          aria-hidden="true"
          className="font-jp pointer-events-none select-none absolute -right-4 -bottom-6 sm:right-6 sm:-bottom-8 text-[128px] sm:text-[184px] lg:text-[216px] font-extrabold leading-none text-white opacity-[0.06] tracking-tight"
        >
          日本語
        </div>

        {/* Kelopak sakura kecil yang jatuh pelan (CSS ringan) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {SAKURA_PETALS.map((petal, idx) => (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              width={petal.size}
              height={petal.size}
              className="sakura-petal absolute -top-6"
              style={
                {
                  left: petal.left,
                  '--dur': petal.dur,
                  '--delay': petal.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M12 2C15 5 18 9 17 14C16 18 13 20 12 21C11 20 8 18 7 14C6 9 9 5 12 2Z"
                fill="#F9B4C4"
                fillOpacity="0.85"
              />
            </svg>
          ))}
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            {/* Maskot pemandu dari logo + gelembung ucapan dinamis */}
            <div className="flex items-start gap-3 sm:gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white p-1 border-2 border-[#E5B347]/85 shadow-md shrink-0 overflow-hidden">
                <img
                  src={retryNihongoLogo}
                  alt="Maskot pemandu RETRY NIHONGO"
                  className="w-full h-full object-cover object-top scale-110"
                />
              </div>

              <div className="relative bg-white text-[#1B2A4A] rounded-2xl rounded-tl-xs px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-md max-w-xl border border-[#FAF2E1]">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#D8452F]">
                  <span className="font-jp">{mascotGreeting.badge}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span className="text-[#53647B] font-semibold">
                    Pemandu Belajar
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#1B2A4A] leading-snug mt-0.5">
                  {mascotGreeting.message}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D5DFEE]">
              <span className="font-semibold text-[#FAF2E1]">
                Laporan Perkembangan Belajar
              </span>
              <span aria-hidden="true">·</span>
              <span>Level Aktif JLPT {highestUnlockedLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{LEVEL_SUBTITLES[highestUnlockedLevel]}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight [text-wrap:balance]">
              {heroHeadline}
            </h1>

            <p className="text-sm sm:text-[15px] text-[#DCE5F2] leading-relaxed max-w-2xl">
              {quizSummary.totalSessions === 0 ? (
                <>
                  Selesaikan sesi kuis pertama Anda untuk menghidupkan grafik tren
                  nilai, peta kekuatan empat pilar, dan progres pembukaan level JLPT
                  N5 hingga N1.
                </>
              ) : remainingToAdvance > 0 && nextLevelReq ? (
                <>
                  Rata-rata penguasaan di{' '}
                  <strong className="font-semibold text-white">
                    JLPT {selectedLevel}
                  </strong>{' '}
                  saat ini{' '}
                  <span className="font-mono-num font-semibold text-[#FAF2E1]">
                    {Math.round(selectedLevelStats.average)}%
                  </span>
                  . Butuh{' '}
                  <span className="font-mono-num font-semibold text-[#FF9B8B]">
                    +{remainingToAdvance}%
                  </span>{' '}
                  lagi untuk membuka level {nextLevelReq.to}.
                </>
              ) : (
                <>
                  Luar biasa! Anda telah memenuhi standar ketuntasan di{' '}
                  <strong className="font-semibold text-white">
                    JLPT {selectedLevel}
                  </strong>{' '}
                  dengan rata-rata{' '}
                  <span className="font-mono-num font-semibold text-[#6EE7B7]">
                    {Math.round(selectedLevelStats.average)}%
                  </span>
                  . Terus pertahankan konsistensi latihan Anda.
                </>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onStartQuiz}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#D8452F] hover:bg-[#C13925] text-white text-xs sm:text-sm font-bold shadow-[0_6px_16px_rgba(216,69,47,0.35)] transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>
                  {quizSummary.totalSessions === 0
                    ? 'Mulai Kuis Pertama'
                    : 'Lanjut Latihan Kuis'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenNotebook}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-4 py-2.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/18 text-white text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Catatan Materi</span>
              </button>
            </div>
          </div>

          {/* Right: Concentric Animated SVG Mastery Gauge */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-center justify-center lg:justify-end gap-5 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/15">
            <div className="relative w-[180px] h-[180px] shrink-0 rounded-full bg-white/8 p-1.5 backdrop-blur-xs">
              <svg
                viewBox="0 0 184 184"
                className="w-full h-full"
                role="img"
                aria-label={`Penguasaan JLPT ${selectedLevel} sebesar ${Math.round(selectedLevelStats.average)} persen`}
              >
                <defs>
                  <linearGradient
                    id="heroGaugeGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#E5B347" />
                    <stop offset="60%" stopColor="#D8452F" />
                    <stop offset="100%" stopColor="#F9B4C4" />
                  </linearGradient>
                </defs>

                {/* Outer track */}
                <circle
                  cx="92"
                  cy="92"
                  r={outerRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="12"
                />
                {/* Outer animated progress arc */}
                <circle
                  cx="92"
                  cy="92"
                  r={outerRadius}
                  fill="none"
                  stroke="url(#heroGaugeGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={outerCircumference}
                  strokeDashoffset={outerOffset}
                  transform="rotate(-90 92 92)"
                  style={{
                    transition:
                      'stroke-dashoffset 1050ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />

                {/* Inner track (Overall N5–N1 curriculum) */}
                <circle
                  cx="92"
                  cy="92"
                  r={innerRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="6"
                />
                <circle
                  cx="92"
                  cy="92"
                  r={innerRadius}
                  fill="none"
                  stroke="#FAF2E1"
                  strokeOpacity="0.65"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={innerCircumference}
                  strokeDashoffset={innerOffset}
                  transform="rotate(-90 92 92)"
                  style={{
                    transition:
                      'stroke-dashoffset 1150ms cubic-bezier(0.16, 1, 0.3, 1) 120ms',
                  }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] font-medium text-[#D5DFEE]">
                  JLPT {selectedLevel}
                </span>
                <span className="text-3xl font-extrabold font-mono-num text-white leading-none mt-1">
                  {animatedActiveAvg}%
                </span>
              </div>
            </div>

            <div className="space-y-3 text-left w-full max-w-[240px] sm:w-auto sm:min-w-[168px]">
              <div>
                <div className="text-xs text-[#C7D4E7]">Cincin Luar</div>
                <div className="text-sm font-semibold text-white flex items-center justify-between gap-3">
                  <span>Rata-Rata {selectedLevel}</span>
                  <span className="font-mono-num text-[#FF9B8B]">
                    {Math.round(selectedLevelStats.average)}%
                  </span>
                </div>
              </div>
              <div className="h-px bg-white/15" />
              <div>
                <div className="text-xs text-[#C7D4E7]">Cincin Dalam</div>
                <div className="text-sm font-semibold text-white flex items-center justify-between gap-3">
                  <span>Total N5–N1</span>
                  <span className="font-mono-num text-[#E5B347]">
                    {overallCurriculumPercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 1B. TARGET HARIAN, STREAK, TOMBOL CEPAT & KATA HARI INI ==================== */}
      <section
        aria-label="Target Harian dan Kata Hari Ini"
        className="dash-fade-up grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        style={{ animationDelay: '50ms' }}
      >
        {/* Daily Target Ring + Streak + 3 Quick Action Buttons */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Ring x/3 kuis hari ini */}
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 shrink-0">
                <svg
                  viewBox="0 0 64 64"
                  className="w-full h-full"
                  role="img"
                  aria-label={`${dailyProgress.todayQuizzes} dari ${dailyProgress.dailyTarget} kuis hari ini`}
                >
                  <circle
                    cx="32"
                    cy="32"
                    r={dailyRingRadius}
                    fill="none"
                    stroke="#EFEAE0"
                    strokeWidth="6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={dailyRingRadius}
                    fill="none"
                    stroke={
                      dailyProgress.todayQuizzes >= dailyProgress.dailyTarget
                        ? '#16A34A'
                        : '#D8452F'
                    }
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={dailyRingCircumference}
                    strokeDashoffset={dailyRingOffset}
                    transform="rotate(-90 32 32)"
                    style={{
                      transition:
                        'stroke-dashoffset 850ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-mono-num text-xs font-extrabold text-[#1B2A4A] dark:text-white">
                  {animatedTodayQuizzes}/{dailyProgress.dailyTarget}
                </div>
              </div>

              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1B2A4A] dark:text-white">
                  Target Harian: {dailyProgress.todayQuizzes}/{dailyProgress.dailyTarget} kuis hari ini
                </h2>
                <p className="text-xs text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
                  {dailyProgress.todayQuizzes >= dailyProgress.dailyTarget
                    ? 'Target harian tercapai! Bonus konsistensi hari ini aktif.'
                    : `Selesaikan ${dailyProgress.dailyTarget - dailyProgress.todayQuizzes} kuis lagi untuk memenuhi target harian.`}
                </p>
              </div>
            </div>

            {/* Streak counter */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF7EC] dark:bg-[#13203B] border border-[#EDE0C4] dark:border-[#2C3E66] shrink-0">
              <Flame
                className={`w-5 h-5 shrink-0 ${
                  dailyProgress.streakDays > 0 ? 'text-[#D8452F]' : 'text-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-extrabold font-mono-num text-[#1B2A4A] dark:text-white leading-none">
                  {animatedStreak} hari
                </div>
                <div className="text-[11px] text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
                  Streak belajar
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-[#F0EAE0] dark:bg-[#2C3E66]" />

          {/* 3 Tombol Cepat */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#53647B] dark:text-[#CBD5E1]">
              Mulai Cepat
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickAction('resume')}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1B2A4A] hover:bg-[#142038] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
              >
                <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Lanjutkan terakhir</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickAction('sprint5')}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#D8452F] hover:bg-[#C13925] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F]"
              >
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Kuis 5 menit</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickAction('review-wrong')}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#D4DCE8] bg-[#FAF8F4] hover:bg-[#F1ECE1] text-[#1B2A4A] text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Ulangi soal yang salah
                  {wrongQuestions.length > 0 ? ` (${wrongQuestions.length})` : ''}
                </span>
              </button>
            </div>

            {wrongReviewNotice && (
              <p className="text-xs text-[#2A7A6F] font-medium pt-0.5">
                {wrongReviewNotice}
              </p>
            )}
          </div>
        </div>

        {/* Kartu Kanji / Kata Hari Ini (Flip Card) */}
        <div className="lg:col-span-5">
          <DailyWordCard
            kanjiItem={featuredKanji}
            slowAudio={slowAudio}
            onCycleWord={() => setWordOffset((o) => o + 1)}
          />
        </div>
      </section>

      {/* ==================== 2. 4-COLUMN TABULAR KPI STRIP + JALUR N5–N1 ==================== */}
      <section
        aria-label="Ringkasan Metrik Pembelajaran"
        className="dash-fade-up bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover"
        style={{ animationDelay: '90ms' }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-[#EFEAE0] dark:divide-[#2C3E66]">
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="text-xs font-medium text-[#68778C] dark:text-[#CBD5E1]">
              Rata-Rata Skor Kuis
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {animatedQuizAvg}%
              </span>
              {quizSummary.delta !== null && (
                <span
                  className={`text-xs font-mono-num font-semibold ${
                    quizSummary.delta >= 0 ? 'text-[#16A34A]' : 'text-[#D8452F]'
                  }`}
                >
                  {quizSummary.delta >= 0 ? `+${quizSummary.delta}%` : `${quizSummary.delta}%`}
                </span>
              )}
            </div>
            <div className="text-xs text-[#68778C] dark:text-[#CBD5E1]">
              {quizSummary.latestScore !== null
                ? `Sesi terakhir ${quizSummary.latestScore}%`
                : 'Belum ada riwayat kuis'}
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1.5 border-l border-[#EFEAE0] dark:border-[#2C3E66] sm:border-l-0">
            <div className="text-xs font-medium text-[#68778C] dark:text-[#CBD5E1]">
              Total Sesi Kuis
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {animatedSessions}
              </span>
              <span className="text-xs text-[#68778C] dark:text-[#CBD5E1]">sesi</span>
            </div>
            <div className="text-xs text-[#68778C] dark:text-[#CBD5E1]">
              <span className="font-mono-num font-semibold text-[#16A34A]">
                {quizSummary.passedSessions}
              </span>{' '}
              lulus standar ≥{PASSING_SCORE}%
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="text-xs font-medium text-[#68778C] dark:text-[#CBD5E1]">
              Cakupan Materi Dikuasai
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {animatedMastered}
              </span>
              <span className="text-xs font-mono-num text-[#68778C] dark:text-[#CBD5E1]">
                / {materialCoverage.totalItems}
              </span>
            </div>
            <div className="text-xs text-[#68778C] dark:text-[#CBD5E1]">
              Kanji, kosakata, kerja &amp; partikel
            </div>
          </div>

          <div className="relative p-4 sm:p-5 space-y-1.5 border-l border-[#EFEAE0] dark:border-[#2C3E66] sm:border-l-0 overflow-hidden">
            {showFirstStarConfetti && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
              >
                {[
                  { cx: '-28px', cy: '-38px', cr: '-140deg', color: '#D8452F' },
                  { cx: '26px', cy: '-42px', cr: '160deg', color: '#E5B347' },
                  { cx: '-40px', cy: '-14px', cr: '-95deg', color: '#16A34A' },
                  { cx: '38px', cy: '-16px', cr: '115deg', color: '#1B2A4A' },
                  { cx: '0px', cy: '-48px', cr: '210deg', color: '#F9B4C4' },
                  { cx: '14px', cy: '-30px', cr: '-180deg', color: '#E5B347' },
                ].map((c, idx) => (
                  <span
                    key={idx}
                    className="star-confetti-piece absolute w-2 h-2 rounded-xs"
                    style={
                      {
                        backgroundColor: c.color,
                        '--cx': c.cx,
                        '--cy': c.cy,
                        '--cr': c.cr,
                        animationDelay: `${idx * 45}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            <div className="text-xs font-medium text-[#68778C] dark:text-[#CBD5E1] flex items-center justify-between gap-2">
              <span>Bintang Belajar</span>
              <Star className="w-3.5 h-3.5 text-[#D99B1D]" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#B4831D] dark:text-[#E5B347]">
                {animatedStars}
              </span>
              <span className="text-xs text-[#68778C] dark:text-[#CBD5E1]">bintang</span>
            </div>
            <div className="text-xs text-[#68778C] dark:text-[#CBD5E1]">
              {quizSummary.totalQuestionsAnswered > 0 ? (
                <>
                  <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-white">
                    {quizSummary.totalQuestionsAnswered}
                  </span>{' '}
                  soal kuis terjawab
                </>
              ) : (
                'Raih bintang dari jawaban tepat'
              )}
            </div>
          </div>
        </div>

        {/* Jalur 5 Node Perjalanan JLPT N5 -> N1 (Menggantikan teks "2/5 level terbuka") */}
        <div className="border-t border-[#EFEAE0] dark:border-[#2C3E66] bg-[#FAF8F4] dark:bg-[#13203B] px-4 sm:px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-[#1B2A4A] dark:text-white">
              Peta Perjalanan JLPT N5 → N1
            </span>
            <span className="text-[11px] text-[#68778C] dark:text-[#CBD5E1]">
              Ketuk level untuk meninjau target &amp; progresmu
            </span>
          </div>

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-2">
            {/* Garis penghubung horizontal (desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-8 right-8 top-5 h-[3px] bg-[#E2DDD0] rounded-full"
            />
            {/* Garis penghubung vertikal (mobile) */}
            <div
              aria-hidden="true"
              className="md:hidden absolute left-[19px] top-5 bottom-5 w-[3px] bg-[#E2DDD0] rounded-full"
            />

            {levelBreakdowns.map((item) => {
              const isCompleted = item.completed;
              const isActive =
                !isCompleted && item.unlocked && item.level === activeRoadmapLevel;
              const isUnlocked = item.unlocked;
              const isLocked = !isUnlocked;
              const isSelected = selectedLevel === item.level;
              const lockTooltip =
                !authUser && !canAccessLevel(null, item.level)
                  ? `Selesaikan ${activeRoadmapLevel} & login untuk membuka`
                  : `Selesaikan ${activeRoadmapLevel} untuk membuka`;

              return (
                <div
                  key={`strip-${item.level}`}
                  className="relative z-10 flex md:flex-col items-center gap-3 md:gap-1.5 group md:flex-1"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectDashboardLevel(item.level)}
                    title={isLocked ? lockTooltip : `JLPT ${item.level} · ${LEVEL_SUBTITLES[item.level]}`}
                    aria-label={
                      isLocked
                        ? `JLPT ${item.level} terkunci. ${lockTooltip}`
                        : `JLPT ${item.level} ${isCompleted ? 'selesai' : 'aktif'}`
                    }
                    className={`relative w-10 h-10 rounded-full flex items-center justify-center font-mono-num text-xs font-extrabold transition-transform duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] ${
                      isCompleted
                        ? 'bg-[#16A34A] text-white shadow-sm'
                        : isActive || isUnlocked
                          ? 'bg-[#D8452F] text-white shadow-sm'
                          : 'bg-[#E2E8F0] text-[#64748B] border border-[#CBD5E1]'
                    } ${isSelected ? 'ring-3 ring-[#1B2A4A]/25 scale-105' : 'group-hover:scale-105'}`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="roadmap-active-pulse absolute inset-0 rounded-full border-2 border-[#D8452F]"
                      />
                    )}
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                    ) : isLocked ? (
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <span>{item.level}</span>
                    )}
                  </button>

                  <div className="flex md:flex-col items-baseline md:items-center gap-2 md:gap-0 text-left md:text-center min-w-0">
                    <span
                      className={`text-xs font-bold font-mono-num ${
                        isLocked ? 'text-[#64748B]' : 'text-[#1B2A4A]'
                      }`}
                    >
                      {item.level}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isCompleted
                          ? 'text-[#15803D]'
                          : isActive || isUnlocked
                            ? 'text-[#D8452F]'
                            : 'text-[#68778C]'
                      }`}
                    >
                      {isCompleted
                        ? 'Selesai'
                        : isActive || isUnlocked
                          ? 'Aktif'
                          : 'Terkunci'}
                    </span>
                  </div>

                  {/* Tooltip aksesibel saat hover/fokus untuk node terkunci */}
                  {isLocked && (
                    <div
                      role="tooltip"
                      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 md:absolute md:-top-9 md:left-1/2 md:-translate-x-1/2 hidden md:block whitespace-nowrap rounded-md bg-[#1B2A4A] text-white text-[11px] font-medium px-2.5 py-1 shadow-md z-20"
                    >
                      {lockTooltip}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 3. MAIN ANALYTICS STAGE: TREND LINE + 4-PILLAR RADAR ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT (7 COLS): ANIMATED QUIZ TREND AREA/LINE CHART */}
        <div
          className="dash-fade-up lg:col-span-7 bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover"
          style={{ animationDelay: '130ms' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#1B2B40] dark:text-white">
                  Grafik Perkembangan Nilai Kuis
                </h2>
                {filteredTrendHistory.length === 0 && (
                  <span className="text-[11px] font-semibold text-[#68778C] dark:text-[#CBD5E1] bg-[#F1F4F9] dark:bg-[#13203B] px-2 py-0.5 rounded">
                    Contoh
                  </span>
                )}
              </div>
              <p className="text-xs text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
                {filteredTrendHistory.length > 0
                  ? `Menampilkan ${filteredTrendHistory.length} sesi terakhir · Garis putus-putus emas menandai target lulus ${PASSING_SCORE}%`
                  : 'Pratinjau contoh · Garis akan terisi otomatis dengan nilai asli setelah kuis pertama selesai'}
              </p>
            </div>

            {/* Interactive Segmented Filter */}
            <div
              role="tablist"
              aria-label="Filter kategori grafik kuis"
              className="flex items-center gap-1 p-1 rounded-lg bg-[#F1F4F9] overflow-x-auto max-w-full"
            >
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'kanji', label: 'Kanji' },
                  { id: 'vocab', label: 'Kosakata' },
                  { id: 'listening', label: 'Dengar' },
                  { id: 'verb', label: 'Kerja' },
                ] as Array<{ id: TrendFilter; label: string }>
              ).map((tab) => {
                const active = trendFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTrendFilter(tab.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#1D3B5E] shadow-xs'
                        : 'text-[#68778C] hover:text-[#1B2B40]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="relative w-full">
            {filteredTrendHistory.length > 0 ? (
              <div className="relative">
                <svg
                  key={`trend-${trendFilter}-${filteredTrendHistory.length}`}
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-[220px] sm:h-[250px] overflow-visible"
                  role="img"
                  aria-label="Grafik garis perkembangan nilai kuis"
                >
                  <defs>
                    <linearGradient
                      id="trendAreaGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={activeStrokeColor}
                        stopOpacity="0.24"
                      />
                      <stop
                        offset="100%"
                        stopColor={activeStrokeColor}
                        stopOpacity="0.01"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal percentage gridlines */}
                  {[0, 25, 50, 75, 100].map((val) => {
                    const y = padT + plotH * (1 - val / 100);
                    return (
                      <g key={val}>
                        <line
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
                          y2={y}
                          stroke="#EDF1F7"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#8A97AA] text-[11px] font-mono-num"
                        >
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Passing 85% dashed threshold line */}
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={targetLineY}
                    y2={targetLineY}
                    stroke="#E5B347"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={chartW - padR}
                    y={targetLineY - 5}
                    textAnchor="end"
                    className="fill-[#B4831D] text-[11px] font-semibold font-mono-num"
                  >
                    Lulus {PASSING_SCORE}%
                  </text>

                  {/* Animated Gradient Area Fill */}
                  <path
                    d={smoothAreaPath}
                    fill="url(#trendAreaGradient)"
                    className="dash-area-fade"
                  />

                  {/* Animated SVG Stroke Path */}
                  <path
                    ref={linePathRef}
                    d={smoothLinePath}
                    fill="none"
                    stroke={activeStrokeColor}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={lineLength || undefined}
                    strokeDashoffset={
                      lineLength ? (lineDrawn ? 0 : lineLength) : 0
                    }
                    style={{
                      transition: lineLength
                        ? 'stroke-dashoffset 1150ms cubic-bezier(0.16, 1, 0.3, 1)'
                        : undefined,
                    }}
                  />

                  {/* Active Crosshair Guide */}
                  {hoveredPointIdx !== null && chartPoints[hoveredPointIdx] && (
                    <line
                      x1={chartPoints[hoveredPointIdx].x}
                      x2={chartPoints[hoveredPointIdx].x}
                      y1={padT}
                      y2={padT + plotH}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Data Nodes + X-Axis Labels */}
                  {chartPoints.map((pt, idx) => {
                    const isHovered = hoveredPointIdx === idx;
                    const catColor = CATEGORY_META[pt.entry.category].color;
                    const showXLabel =
                      chartPoints.length <= 7 ||
                      idx === 0 ||
                      idx === chartPoints.length - 1 ||
                      idx % Math.ceil(chartPoints.length / 6) === 0;

                    return (
                      <g key={pt.entry.id}>
                        {showXLabel && (
                          <text
                            x={pt.x}
                            y={chartH - 10}
                            textAnchor="middle"
                            className="fill-[#8A97AA] text-[11px] font-mono-num"
                          >
                            {formatShortLabel(pt.entry.timestamp, idx)}
                          </text>
                        )}

                        <g
                          className="dash-point-pop cursor-pointer"
                          style={{
                            animationDelay: `${Math.min(720, 220 + idx * 65)}ms`,
                          }}
                          onMouseEnter={() => setHoveredPointIdx(idx)}
                          onMouseLeave={() => setHoveredPointIdx(null)}
                          onClick={() =>
                            setHoveredPointIdx((cur) => (cur === idx ? null : idx))
                          }
                        >
                          {/* Larger invisible hit area */}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="14"
                            fill="transparent"
                          />
                          {isHovered && (
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="10"
                              fill={catColor}
                              fillOpacity="0.18"
                            />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isHovered ? 6 : 4.5}
                            fill="#FFFFFF"
                            stroke={catColor}
                            strokeWidth={isHovered ? 3 : 2.5}
                          />
                        </g>
                      </g>
                    );
                  })}
                </svg>

                {/* Hover / Tap Inspection Strip */}
                <div className="mt-2 pt-3 border-t border-[#EDF1F7] flex flex-wrap items-center justify-between gap-2 text-xs min-h-[36px]">
                  {hoveredPointIdx !== null && chartPoints[hoveredPointIdx] ? (
                    (() => {
                      const e = chartPoints[hoveredPointIdx].entry;
                      const meta = CATEGORY_META[e.category];
                      return (
                        <>
                          <div className="flex flex-wrap items-center gap-2 text-[#1B2B40]">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: meta.color }}
                              aria-hidden="true"
                            />
                            <span className="font-semibold">
                              {meta.label} · JLPT {e.level}
                              {e.tier ? ` · Tingkat ${e.tier}` : ''}
                            </span>
                            <span className="text-[#68778C]">
                              {formatDateTimeShort(e.timestamp)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 font-mono-num">
                            {e.totalQuestions > 0 && (
                              <span className="text-[#68778C]">
                                Benar {e.correctCount}/{e.totalQuestions}
                              </span>
                            )}
                            <span className="font-bold text-[#1B2B40]">
                              {e.scorePercent}%
                            </span>
                            <span
                              className={
                                e.passed
                                  ? 'font-semibold text-[#2A7A6F]'
                                  : 'font-semibold text-[#E35B59]'
                              }
                            >
                              {e.passed ? 'Lulus' : 'Latihan'}
                            </span>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <span className="text-[#68778C]">
                        Arahkan atau ketuk titik pada grafik untuk melihat detail sesi.
                      </span>
                      <div className="flex items-center gap-4 text-[#68778C]">
                        <span>
                          Tertinggi:{' '}
                          <strong className="font-mono-num text-[#1B2B40]">
                            {Math.max(
                              ...filteredTrendHistory.map((h) => h.scorePercent)
                            )}
                            %
                          </strong>
                        </span>
                        <span>
                          Terbaru:{' '}
                          <strong className="font-mono-num text-[#1B2B40]">
                            {
                              filteredTrendHistory[
                                filteredTrendHistory.length - 1
                              ].scorePercent
                            }
                            %
                          </strong>
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* Lively Sample Preview State (automatically replaced after 1st quiz) */
              <div className="relative space-y-3">
                <div className="relative rounded-lg bg-[#FAFBFD] border border-[#E6ECF5] p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#68778C] mb-1">
                    <span className="font-semibold text-[#53647B]">
                      Contoh pola perkembangan 6 sesi
                    </span>
                    <span className="font-mono-num text-[#15803D] font-semibold">
                      Target lulus {PASSING_SCORE}%
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-[196px] sm:h-[220px] overflow-visible opacity-60"
                    role="img"
                    aria-label="Contoh grafik perkembangan nilai kuis sebelum ada riwayat"
                  >
                    <defs>
                      <linearGradient
                        id="sampleTrendFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#1B2A4A" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#1B2A4A" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {[0, 25, 50, 75, 100].map((val) => {
                      const y = padT + plotH * (1 - val / 100);
                      return (
                        <g key={val}>
                          <line
                            x1={padL}
                            x2={chartW - padR}
                            y1={y}
                            y2={y}
                            stroke="#E5EAF2"
                            strokeWidth="1"
                          />
                          <text
                            x={padL - 10}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-[#8A97AA] text-[11px] font-mono-num"
                          >
                            {val}%
                          </text>
                        </g>
                      );
                    })}

                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={targetLineY}
                      y2={targetLineY}
                      stroke="#16A34A"
                      strokeOpacity="0.7"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />

                    {(() => {
                      const sampleScores = [55, 62, 68, 74, 82, 88];
                      const sampleLabels = ['Sesi 1', 'Sesi 2', 'Sesi 3', 'Sesi 4', 'Sesi 5', 'Sesi 6'];
                      const pts = sampleScores.map((sc, i) => ({
                        x: padL + (i / (sampleScores.length - 1)) * plotW,
                        y: padT + plotH * (1 - sc / 100),
                        sc,
                        lbl: sampleLabels[i],
                      }));
                      const lineD = buildSmoothPath(pts);
                      const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(2)} ${(padT + plotH).toFixed(2)} L ${pts[0].x.toFixed(2)} ${(padT + plotH).toFixed(2)} Z`;

                      return (
                        <>
                          <path d={areaD} fill="url(#sampleTrendFill)" />
                          <path
                            d={lineD}
                            fill="none"
                            stroke="#1B2A4A"
                            strokeOpacity="0.65"
                            strokeWidth="2.5"
                            strokeDasharray="6 5"
                            strokeLinecap="round"
                          />
                          {pts.map((pt, idx) => (
                            <g key={pt.lbl}>
                              <text
                                x={pt.x}
                                y={chartH - 10}
                                textAnchor="middle"
                                className="fill-[#8A97AA] text-[11px] font-mono-num"
                              >
                                {pt.lbl}
                              </text>
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="4"
                                fill="#FFFFFF"
                                stroke="#D8452F"
                                strokeOpacity="0.75"
                                strokeWidth="2.2"
                                className="dash-point-pop"
                                style={{ animationDelay: `${140 + idx * 70}ms` }}
                              />
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#53647B]">
                    {trendFilter === 'all'
                      ? 'Data contoh akan langsung terganti setelah kuis pertamamu.'
                      : `Belum ada sesi asli untuk ${CATEGORY_META[trendFilter].label}.`}
                  </span>
                  <button
                    type="button"
                    onClick={onStartQuiz}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D8452F] hover:bg-[#C13925] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mulai Kuis Sekarang</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (5 COLS): ANIMATED 4-PILLAR SKILL RADAR */}
        <div
          className="dash-fade-up lg:col-span-5 bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover"
          style={{ animationDelay: '180ms' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#1B2B40] dark:text-white">
                  Keseimbangan 4 Pilar Kuis
                </h2>
                {isRadarEmpty && (
                  <span className="text-[11px] font-semibold text-[#68778C] dark:text-[#CBD5E1] bg-[#F1F4F9] dark:bg-[#13203B] px-2 py-0.5 rounded">
                    Contoh
                  </span>
                )}
              </div>
              <p className="text-xs text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
                {isRadarEmpty
                  ? `Pratinjau contoh · Target N5: 80% tiap pilar (garis hijau)`
                  : `Profil penguasaan di JLPT ${selectedLevel} · Target 80% tiap pilar`}
              </p>
            </div>

            {/* Compact JLPT Level Selector */}
            <div
              role="tablist"
              aria-label="Pilih level JLPT untuk grafik pilar"
              className="grid grid-cols-5 sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-[#F1F4F9] w-full sm:w-auto"
            >
              {JLPT_LEVELS_ORDERED.map((lvl) => {
                const isSelected = selectedLevel === lvl;
                const isUnlocked = unlockedLevels[lvl];
                const requiresLogin = !authUser && !canAccessLevel(null, lvl);
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    title={
                      requiresLogin
                        ? `Login untuk mengakses JLPT ${lvl}`
                        : undefined
                    }
                    onClick={() => handleSelectDashboardLevel(lvl)}
                    className={`inline-flex items-center justify-center gap-0.5 px-2 py-1 rounded-md text-xs font-mono-num font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#1B2A4A] text-white'
                        : isUnlocked
                          ? 'text-[#53647B] hover:text-[#1B2B40]'
                          : 'text-[#9BA7B8] hover:text-[#1B2A4A]'
                    }`}
                  >
                    {requiresLogin && (
                      <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{lvl}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Radar SVG */}
          <div className="flex flex-col items-center justify-center py-1 gap-2">
            <svg
              key={`radar-${selectedLevel}-${isRadarEmpty ? 'sample' : 'real'}`}
              viewBox="-36 -16 312 272"
              className="w-full max-w-[290px] h-auto"
              role="img"
              aria-label={`Grafik radar 4 pilar kuis JLPT ${selectedLevel}`}
            >
              <defs>
                <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop
                    offset="0%"
                    stopColor="#1B2A4A"
                    stopOpacity={isRadarEmpty ? '0.14' : '0.32'}
                  />
                  <stop
                    offset="100%"
                    stopColor="#D8452F"
                    stopOpacity={isRadarEmpty ? '0.12' : '0.26'}
                  />
                </linearGradient>
              </defs>

              {/* Concentric diamond webs */}
              {[25, 50, 75, 100].map((pct) => {
                const poly = radarPillars
                  .map((p) => {
                    const pt = getRadarPoint(pct, p.angleDeg);
                    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={pct}
                    points={poly}
                    fill="none"
                    stroke={pct === 100 ? '#D4DCE8' : '#EDF1F7'}
                    strokeWidth="1"
                  />
                );
              })}

              {/* Cross axes */}
              {radarPillars.map((p) => {
                const outer = getRadarPoint(100, p.angleDeg);
                return (
                  <line
                    key={p.key}
                    x1={radarCenter}
                    y1={radarCenter}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="#E5EAF2"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Green dashed N5 80% target boundary polygon */}
              <polygon
                points={radarTargetPolygon}
                fill="#16A34A"
                fillOpacity="0.04"
                stroke="#16A34A"
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />

              {/* Animated learner mastery (or faint sample) polygon */}
              <g className="dash-radar-expand">
                <polygon
                  points={radarDataPolygon}
                  fill="url(#radarFill)"
                  stroke={isRadarEmpty ? '#68778C' : '#1B2A4A'}
                  strokeOpacity={isRadarEmpty ? 0.55 : 1}
                  strokeWidth="2"
                  strokeDasharray={isRadarEmpty ? '4 3' : undefined}
                  strokeLinejoin="round"
                />

                {radarPillars.map((p) => {
                  const val = isRadarEmpty ? SAMPLE_RADAR_SCORES[p.key] : p.score;
                  const pt = getRadarPoint(val, p.angleDeg);
                  const isActive = hoveredPillar === p.key;
                  return (
                    <circle
                      key={p.key}
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 4}
                      fill="#FFFFFF"
                      stroke={CATEGORY_META[p.key].color}
                      strokeOpacity={isRadarEmpty ? 0.55 : 1}
                      strokeWidth="2.5"
                    />
                  );
                })}
              </g>

              {/* Axis labels */}
              {radarPillars.map((p) => {
                const outer = getRadarPoint(100, p.angleDeg);
                const isActive = hoveredPillar === p.key;
                return (
                  <text
                    key={`lbl-${p.key}`}
                    x={outer.x + p.labelDx}
                    y={outer.y + p.labelDy}
                    textAnchor={p.anchor}
                    className={`text-[11px] font-semibold transition-colors ${
                      isActive ? 'fill-[#D8452F]' : 'fill-[#1B2B40]'
                    }`}
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#68778C]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-4 h-0 border-t-2 border-dashed border-[#16A34A]"
                />
                <span>Target N5 (80% tiap pilar)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`w-3 h-2 rounded-xs ${
                    isRadarEmpty
                      ? 'border border-dashed border-[#68778C] bg-[#1B2A4A]/15'
                      : 'border border-[#1B2A4A] bg-[#1B2A4A]/25'
                  }`}
                />
                <span>{isRadarEmpty ? 'Contoh capaian' : 'Capaian kamu'}</span>
              </span>
            </div>
          </div>

          {/* 4-Row Tabular Breakdown */}
          <div className="divide-y divide-[#EDF1F7] border-t border-[#EDF1F7]">
            {radarPillars.map((pillar, idx) => {
              const meta = CATEGORY_META[pillar.key];
              const statusLabel =
                pillar.score >= PASSING_SCORE
                  ? 'Tuntas'
                  : pillar.score > 0
                    ? 'Berjalan'
                    : 'Belum Mulai';
              const statusClass =
                pillar.score >= PASSING_SCORE
                  ? 'text-[#2A7A6F]'
                  : pillar.score > 0
                    ? 'text-[#B4831D]'
                    : 'text-[#8A97AA]';

              return (
                <div
                  key={pillar.key}
                  onMouseEnter={() => setHoveredPillar(pillar.key)}
                  onMouseLeave={() => setHoveredPillar(null)}
                  className="py-2.5 flex items-center gap-2 sm:gap-3 transition-colors hover:bg-[#F9FBFE]"
                >
                  <div className="w-20 sm:w-24 shrink-0 text-xs font-semibold text-[#1B2B40]">
                    {pillar.label}
                  </div>
                  <div className="flex-1 h-2 rounded-full bg-[#EDF1F7] overflow-hidden">
                    <div
                      key={`pbar-${selectedLevel}-${pillar.key}`}
                      className="h-full rounded-full dash-bar-x"
                      style={{
                        width: `${Math.max(pillar.score > 0 ? 4 : 0, pillar.score)}%`,
                        backgroundColor: meta.color,
                        animationDelay: `${180 + idx * 85}ms`,
                      }}
                    />
                  </div>
                  <div className="w-9 sm:w-10 text-right text-xs font-mono-num font-bold text-[#1B2B40] shrink-0">
                    {pillar.score}%
                  </div>
                  <div
                    className={`w-16 sm:w-18 text-right text-[11px] font-medium shrink-0 ${statusClass}`}
                  >
                    {statusLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 4. JLPT N5-N1 ROADMAP + 5-TIER & CURRICULUM MASTERY ==================== */}
      <section
        className="dash-fade-up bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-5 sm:p-6 space-y-6 shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover"
        style={{ animationDelay: '230ms' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1B2A4A] dark:text-white">
              Peta Perjalanan &amp; Penguasaan Materi JLPT
            </h2>
            <p className="text-xs text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
              Pilih level JLPT untuk meninjau capaian 5 tingkat kuis serta penguasaan
              kurikulum
            </p>
          </div>
          <div className="text-xs text-[#68778C] dark:text-[#CBD5E1]">
            Standar buka level: N5→N4{' '}
            <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-white">90%</span> ·
            N4→N3{' '}
            <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-white">87%</span> ·
            N3→N1{' '}
            <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-white">85%</span>
          </div>
        </div>

        {/* 5-Stage Connected JLPT Roadmap (Vertical on narrow, Horizontal on desktop) */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-6 left-[10%] right-[10%] h-[3px] bg-[#EFEAE0] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#16A34A] via-[#D8452F] to-[#E5B347] dash-bar-x"
              style={{
                width: `${Math.min(100, ((unlockedLevelCount - 1) / 4) * 100 + (selectedLevelStats.average / 100) * 25)}%`,
                animationDelay: '240ms',
              }}
            />
          </div>

          <div className="flex flex-col md:grid md:grid-cols-5 gap-3 relative">
            {levelBreakdowns.map((item) => {
              const isSelected = selectedLevel === item.level;
              const avgRounded = Math.round(item.average);
              const isActiveNode = !item.completed && item.unlocked && item.level === activeRoadmapLevel;
              const tooltipText =
                !authUser && !canAccessLevel(null, item.level)
                  ? `Selesaikan ${activeRoadmapLevel} & login untuk membuka`
                  : `Selesaikan ${activeRoadmapLevel} untuk membuka`;

              return (
                <button
                  key={item.level}
                  type="button"
                  title={!item.unlocked ? tooltipText : undefined}
                  onClick={() => handleSelectDashboardLevel(item.level)}
                  className={`text-left p-3.5 rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] ${
                    isSelected
                      ? 'bg-[#FAF8F4] border-[#1B2A4A] ring-1 ring-[#1B2A4A]'
                      : item.completed
                        ? 'bg-[#F3FAF5] border-[#BBE5C8] hover:border-[#16A34A]'
                        : isActiveNode || item.unlocked
                          ? 'bg-[#FFF7F5] border-[#F4C2BA] hover:border-[#D8452F]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-base font-extrabold font-mono-num ${
                        item.completed
                          ? 'text-[#15803D]'
                          : item.unlocked
                            ? 'text-[#D8452F]'
                            : 'text-[#64748B]'
                      }`}
                    >
                      {item.level}
                    </span>
                    {item.completed ? (
                      <span className="w-6 h-6 rounded-full bg-[#16A34A] text-white inline-flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
                      </span>
                    ) : item.unlocked ? (
                      <span className="relative w-6 h-6 rounded-full bg-[#D8452F] text-white inline-flex items-center justify-center shrink-0 text-[11px] font-bold">
                        {isActiveNode && (
                          <span
                            aria-hidden="true"
                            className="roadmap-active-pulse absolute inset-0 rounded-full border-2 border-[#D8452F]"
                          />
                        )}
                        •
                      </span>
                    ) : (
                      <Lock
                        className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="text-[11px] text-[#68778C] mt-1 truncate">
                    {LEVEL_SUBTITLES[item.level]}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-[#1B2A4A]">
                      {avgRounded}%
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        item.completed
                          ? 'text-[#15803D]'
                          : item.unlocked
                            ? 'text-[#D8452F]'
                            : 'text-[#68778C]'
                      }`}
                    >
                      {item.completed
                        ? 'Selesai'
                        : item.unlocked
                          ? 'Aktif'
                          : !authUser && !canAccessLevel(null, item.level)
                            ? 'Perlu Login'
                            : 'Terkunci'}
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 rounded-full bg-[#EAE5D9] overflow-hidden">
                    <div
                      key={`lvl-bar-${item.level}`}
                      className="h-full rounded-full dash-bar-x"
                      style={{
                        width: `${avgRounded}%`,
                        backgroundColor: item.completed
                          ? '#16A34A'
                          : item.unlocked
                            ? '#D8452F'
                            : '#CBD5E1',
                        animationDelay: '300ms',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Deep Mastery Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2 border-t border-[#EDF1F7]">
          {/* Left: 5-Tier Mastery Bars for Selected JLPT Level */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1B2B40]">
                Capaian Tingkat 1–5 · JLPT {selectedLevel}
              </h3>
              <span className="text-xs text-[#68778C]">
                {selectedLevelStats.unlocked ? 'Level Terbuka' : 'Level Terkunci'}
              </span>
            </div>

            <div className="space-y-4">
              {tierCategories.map((cat) => {
                const entry = tierProgress[`${cat.key}:${selectedLevel}`];
                const unlockedTier = selectedLevelStats.unlocked
                  ? getEffectiveUnlockedTier(
                      authUser,
                      selectedLevel,
                      entry?.unlockedTier ?? 1
                    )
                  : 0;
                const passedCount = [1, 2, 3, 4, 5].filter(
                  (t) => (entry?.bestScores?.[t] ?? 0) >= PASSING_SCORE
                ).length;

                return (
                  <div key={cat.key} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1B2B40]">
                        {cat.label}
                      </span>
                      <span className="font-mono-num text-[#68778C]">
                        Lulus {passedCount}/5 tingkat
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((tier) => {
                        const score = entry?.bestScores?.[tier] ?? 0;
                        const isTierUnlocked = tier <= unlockedTier;
                        const isPassed = score >= PASSING_SCORE;

                        return (
                          <div
                            key={tier}
                            className="flex flex-col items-center gap-1.5"
                          >
                            <div className="w-full h-16 rounded-md bg-[#F3F6FA] border border-[#E6ECF5] relative overflow-hidden flex items-end">
                              <div
                                key={`tier-${selectedLevel}-${cat.key}-${tier}`}
                                className="w-full dash-bar-y transition-opacity"
                                style={{
                                  height: `${Math.max(score > 0 ? 10 : 0, score)}%`,
                                  backgroundColor: isPassed
                                    ? cat.color
                                    : score > 0
                                      ? '#E5B347'
                                      : 'transparent',
                                  opacity: isTierUnlocked ? 0.92 : 0.35,
                                  animationDelay: `${220 + tier * 70}ms`,
                                }}
                              />
                              <span
                                className={`absolute inset-0 flex items-center justify-center text-[11px] font-mono-num font-bold ${
                                  score >= 55
                                    ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]'
                                    : isTierUnlocked
                                      ? 'text-[#53647B]'
                                      : 'text-[#9BA7B8]'
                                }`}
                              >
                                {score > 0 ? `${score}%` : isTierUnlocked ? '0%' : '—'}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono-num text-[#68778C]">
                              T{tier}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Listening Single-Mode Bar */}
              <div className="pt-2 border-t border-[#EDF1F7] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1B2B40]">
                    Kuis Mendengar · JLPT {selectedLevel}
                  </span>
                  <span className="font-mono-num font-bold text-[#1B2B40]">
                    {Math.round(selectedLevelStats.listening)}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDF1F7] overflow-hidden">
                  <div
                    key={`listen-${selectedLevel}`}
                    className="h-full rounded-full dash-bar-x"
                    style={{
                      width: `${Math.round(selectedLevelStats.listening)}%`,
                      backgroundColor: '#E5B347',
                      animationDelay: '460ms',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Overall Curriculum Mastery Coverage */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1B2B40]">
                Penguasaan Materi Kurikulum
              </h3>
              <button
                type="button"
                onClick={onOpenCourses}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D3B5E] hover:text-[#E35B59] transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buka Kursus</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#EDF1F7]">
              {materialCoverage.items.map((mat, idx) => (
                <div key={mat.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#1B2B40]">
                        {mat.title}
                      </div>
                      <div className="text-xs text-[#68778C] mt-0.5">
                        {mat.subtitle}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-extrabold font-mono-num text-[#1B2B40]">
                        {mat.percent}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#EDF1F7] overflow-hidden">
                    <div
                      key={`mat-${mat.id}`}
                      className="h-full rounded-full dash-bar-x"
                      style={{
                        width: `${Math.max(mat.percent > 0 ? 3 : 0, mat.percent)}%`,
                        backgroundColor: mat.color,
                        animationDelay: `${260 + idx * 95}ms`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. RECENT QUIZ SESSIONS LOG TABLE ==================== */}
      <section
        className="dash-fade-up bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover"
        style={{ animationDelay: '280ms' }}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#EFEAE0] dark:border-[#2C3E66] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#1B2A4A] dark:text-white">
              Riwayat Pengerjaan Kuis Terbaru
            </h2>
            <p className="text-xs text-[#68778C] dark:text-[#CBD5E1] mt-0.5">
              Catatan otomatis dari setiap sesi kuis yang Anda selesaikan
            </p>
          </div>
          {recentHistoryDesc.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllHistory((v) => !v)}
              className="text-xs font-semibold text-[#1B2A4A] dark:text-[#FAF2E1] hover:text-[#D8452F] transition-colors whitespace-nowrap"
            >
              {showAllHistory
                ? 'Tampilkan 6 terbaru'
                : `Lihat semua (${recentHistoryDesc.length})`}
            </button>
          )}
        </div>

        {visibleHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEAE0] bg-[#FAF8F4] text-[11px] font-semibold text-[#68778C]">
                  <th className="py-2.5 px-5 sm:px-6">Kategori</th>
                  <th className="py-2.5 px-3">Level &amp; Tingkat</th>
                  <th className="py-2.5 px-3 text-right">Jawaban Benar</th>
                  <th className="py-2.5 px-3 text-right">Skor</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-5 sm:px-6 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] text-xs sm:text-sm">
                {visibleHistory.map((item) => {
                  const meta = CATEGORY_META[item.category];
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FCF9F2] transition-colors"
                    >
                      <td className="py-3 px-5 sm:px-6 font-semibold text-[#1B2A4A] whitespace-nowrap">
                        {meta.label}
                      </td>
                      <td className="py-3 px-3 text-[#53647B] whitespace-nowrap font-mono-num text-xs">
                        JLPT {item.level}
                        {item.tier ? ` · Tingkat ${item.tier}` : ''}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-[#53647B] whitespace-nowrap">
                        {item.totalQuestions > 0
                          ? `${item.correctCount}/${item.totalQuestions}`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num font-bold text-[#1B2A4A] whitespace-nowrap">
                        {item.scorePercent}%
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            item.passed ? 'text-[#16A34A]' : 'text-[#D8452F]'
                          }`}
                        >
                          {item.passed ? 'Lulus' : 'Perlu Latihan'}
                        </span>
                      </td>
                      <td className="py-3 px-5 sm:px-6 text-right text-xs text-[#68778C] font-mono-num whitespace-nowrap">
                        {formatDateTimeShort(item.timestamp)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-8 text-center space-y-3">
            <p className="text-sm text-[#53647B]">
              Belum ada sesi kuis tercatat. Mulai kuis pertama Anda untuk melacak
              perkembangan nilai dari waktu ke waktu.
            </p>
            <button
              type="button"
              onClick={onStartQuiz}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D8452F] hover:bg-[#C13925] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Mulai Kuis Pertama</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
      </div>
    </div>
  );
};
