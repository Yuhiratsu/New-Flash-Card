import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem } from '../types/flashcard';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { JLPT_VERB_LIST } from '../data/verbData';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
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
  ACCESS_MESSAGES,
  AuthUserLike,
  canAccessLevel,
  getEffectiveUnlockedTier,
} from '../utils/accessControl';

interface HomeProgressDashboardProps {
  cards: Flashcard[];
  customKanji: KanjiItem[];
  starsEarned: number;
  unlockedLevels: UnlockedLevelsMap;
  tierProgress: TierProgressMap;
  singleQuizScores: SingleQuizScoresMap;
  quizHistory: QuizHistoryEntry[];
  authUser?: AuthUserLike | null;
  hasFullAccess?: boolean;
  onRequireLogin?: (title: string, message: string) => void;
  onStartQuiz: () => void;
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
  hasFullAccess = false,
  onRequireLogin,
  onStartQuiz,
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

  const handleSelectDashboardLevel = (lvl: JlptLevel) => {
    if (!authUser && !canAccessLevel(null, lvl)) {
      onRequireLogin?.(
        `Level JLPT ${lvl} Memerlukan Login`,
        ACCESS_MESSAGES.levelN3ToN1
      );
      return;
    }
    setSelectedLevel(lvl);
  };
  const [trendFilter, setTrendFilter] = useState<TrendFilter>('all');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [hoveredPillar, setHoveredPillar] = useState<QuizHistoryCategory | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [arcReady, setArcReady] = useState(false);

  const linePathRef = useRef<SVGPathElement | null>(null);
  const [lineLength, setLineLength] = useState(0);
  const [lineDrawn, setLineDrawn] = useState(false);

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

  const radarDataPolygon = radarPillars
    .map((p) => {
      const pt = getRadarPoint(p.score, p.angleDeg);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const radarTargetPolygon = radarPillars
    .map((p) => {
      const pt = getRadarPoint(selectedLevelStats.targetAvg, p.angleDeg);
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

  const heroHeadline =
    quizSummary.totalSessions === 0
      ? `Mulai perjalanan menuju JLPT ${highestUnlockedLevel}`
      : nextLevelReq && !unlockedLevels[nextLevelReq.to]
        ? `Progres aktif menuju JLPT ${nextLevelReq.to}`
        : `Penguasaan mantap di JLPT ${highestUnlockedLevel}`;

  return (
    <div className="space-y-6 sm:space-y-7 pb-6">
      {/* ==================== 1. HERO OVERVIEW & ANIMATED MASTERY DIAL ==================== */}
      <section
        aria-label="Ringkasan Perkembangan Belajar"
        className="dash-fade-up bg-white border border-[#E2E7F0] rounded-xl p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#68778C]">
              <span className="font-semibold text-[#1D3B5E]">
                Laporan Perkembangan Belajar
              </span>
              <span aria-hidden="true">·</span>
              <span>Level Aktif JLPT {highestUnlockedLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{LEVEL_SUBTITLES[highestUnlockedLevel]}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1B2B40] leading-tight [text-wrap:balance]">
              {heroHeadline}
            </h1>

            <p className="text-sm sm:text-[15px] text-[#53647B] leading-relaxed max-w-2xl">
              {quizSummary.totalSessions === 0 ? (
                <>
                  Selesaikan sesi kuis pertama Anda untuk menghidupkan grafik tren
                  nilai, peta kekuatan empat pilar, dan progres pembukaan level JLPT
                  N5 hingga N1.
                </>
              ) : remainingToAdvance > 0 && nextLevelReq ? (
                <>
                  Rata-rata penguasaan di{' '}
                  <strong className="font-semibold text-[#1D3B5E]">
                    JLPT {selectedLevel}
                  </strong>{' '}
                  saat ini{' '}
                  <span className="font-mono-num font-semibold text-[#1B2B40]">
                    {Math.round(selectedLevelStats.average)}%
                  </span>
                  . Butuh{' '}
                  <span className="font-mono-num font-semibold text-[#E35B59]">
                    +{remainingToAdvance}%
                  </span>{' '}
                  lagi untuk membuka level {nextLevelReq.to}.
                </>
              ) : (
                <>
                  Luar biasa! Anda telah memenuhi standar ketuntasan di{' '}
                  <strong className="font-semibold text-[#1D3B5E]">
                    JLPT {selectedLevel}
                  </strong>{' '}
                  dengan rata-rata{' '}
                  <span className="font-mono-num font-semibold text-[#2A7A6F]">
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
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg bg-[#E35B59] hover:bg-[#CE4A48] text-white text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E35B59]"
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
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg border border-[#D4DCE8] bg-white hover:bg-[#F7F8FB] text-[#1D3B5E] text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B5E]"
              >
                <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Catatan Materi</span>
              </button>
            </div>
          </div>

          {/* Right: Concentric Animated SVG Mastery Gauge */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-center justify-center lg:justify-end gap-5 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#EDF1F7]">
            <div className="relative w-[184px] h-[184px] shrink-0">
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
                    <stop offset="0%" stopColor="#1D3B5E" />
                    <stop offset="65%" stopColor="#E35B59" />
                    <stop offset="100%" stopColor="#E5B347" />
                  </linearGradient>
                </defs>

                {/* Outer track */}
                <circle
                  cx="92"
                  cy="92"
                  r={outerRadius}
                  fill="none"
                  stroke="#EDF1F7"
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
                  stroke="#F2F5FA"
                  strokeWidth="6"
                />
                <circle
                  cx="92"
                  cy="92"
                  r={innerRadius}
                  fill="none"
                  stroke="#1D3B5E"
                  strokeOpacity="0.4"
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
                <span className="text-[11px] font-medium text-[#68778C]">
                  JLPT {selectedLevel}
                </span>
                <span className="text-3xl font-extrabold font-mono-num text-[#1B2B40] leading-none mt-1">
                  {animatedActiveAvg}%
                </span>
              </div>
            </div>

            <div className="space-y-3 text-left w-full max-w-[240px] sm:w-auto sm:min-w-[168px]">
              <div>
                <div className="text-xs text-[#68778C]">Cincin Luar</div>
                <div className="text-sm font-semibold text-[#1B2B40] flex items-center justify-between gap-3">
                  <span>Rata-Rata {selectedLevel}</span>
                  <span className="font-mono-num text-[#E35B59]">
                    {Math.round(selectedLevelStats.average)}%
                  </span>
                </div>
              </div>
              <div className="h-px bg-[#EDF1F7]" />
              <div>
                <div className="text-xs text-[#68778C]">Cincin Dalam</div>
                <div className="text-sm font-semibold text-[#1B2B40] flex items-center justify-between gap-3">
                  <span>Total N5–N1</span>
                  <span className="font-mono-num text-[#1D3B5E]">
                    {overallCurriculumPercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. 4-COLUMN TABULAR KPI STRIP ==================== */}
      <section
        aria-label="Ringkasan Metrik Pembelajaran"
        className="dash-fade-up bg-white border border-[#E2E7F0] rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-[#EDF1F7]"
        style={{ animationDelay: '70ms' }}
      >
        <div className="p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#68778C]">
            Rata-Rata Skor Kuis
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2B40]">
              {animatedQuizAvg}%
            </span>
            {quizSummary.delta !== null && (
              <span
                className={`text-xs font-mono-num font-semibold ${
                  quizSummary.delta >= 0 ? 'text-[#2A7A6F]' : 'text-[#E35B59]'
                }`}
              >
                {quizSummary.delta >= 0 ? `+${quizSummary.delta}%` : `${quizSummary.delta}%`}
              </span>
            )}
          </div>
          <div className="text-xs text-[#68778C]">
            {quizSummary.latestScore !== null
              ? `Sesi terakhir ${quizSummary.latestScore}%`
              : 'Belum ada riwayat kuis'}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1.5 border-l border-[#EDF1F7] sm:border-l-0">
          <div className="text-xs font-medium text-[#68778C]">
            Total Sesi Kuis
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2B40]">
              {animatedSessions}
            </span>
            <span className="text-xs text-[#68778C]">sesi</span>
          </div>
          <div className="text-xs text-[#68778C]">
            <span className="font-mono-num font-semibold text-[#2A7A6F]">
              {quizSummary.passedSessions}
            </span>{' '}
            lulus standar ≥{PASSING_SCORE}%
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#68778C]">
            Cakupan Materi Dikuasai
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#1B2B40]">
              {animatedMastered}
            </span>
            <span className="text-xs font-mono-num text-[#68778C]">
              / {materialCoverage.totalItems}
            </span>
          </div>
          <div className="text-xs text-[#68778C]">
            <span className="font-mono-num font-semibold text-[#1D3B5E]">
              {unlockedLevelCount}/5
            </span>{' '}
            level JLPT terbuka
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1.5 border-l border-[#EDF1F7] sm:border-l-0">
          <div className="text-xs font-medium text-[#68778C]">
            Bintang Belajar
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#B4831D]">
              {animatedStars}
            </span>
            <span className="text-xs text-[#68778C]">bintang</span>
          </div>
          <div className="text-xs text-[#68778C]">
            {quizSummary.totalQuestionsAnswered > 0 ? (
              <>
                <span className="font-mono-num font-semibold text-[#1B2B40]">
                  {quizSummary.totalQuestionsAnswered}
                </span>{' '}
                soal kuis terjawab
              </>
            ) : (
              'Raih bintang dari jawaban tepat'
            )}
          </div>
        </div>
      </section>

      {/* ==================== 3. MAIN ANALYTICS STAGE: TREND LINE + 4-PILLAR RADAR ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT (7 COLS): ANIMATED QUIZ TREND AREA/LINE CHART */}
        <div
          className="dash-fade-up lg:col-span-7 bg-white border border-[#E2E7F0] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
          style={{ animationDelay: '130ms' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#1B2B40]">
                Grafik Perkembangan Nilai Kuis
              </h2>
              <p className="text-xs text-[#68778C] mt-0.5">
                {filteredTrendHistory.length > 0
                  ? `Menampilkan ${filteredTrendHistory.length} sesi terakhir · Garis putus-putus emas menandai target lulus ${PASSING_SCORE}%`
                  : 'Progres nilai kuis Anda akan tergambar otomatis setiap sesi selesai'}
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
                          className="fill-[#8A97AA] text-[10px] font-mono-num"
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
                    className="fill-[#B4831D] text-[10px] font-semibold font-mono-num"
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
                            className="fill-[#8A97AA] text-[10px] font-mono-num"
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
              /* Clean Animated Blueprint Empty State */
              <div className="relative py-6 px-4 rounded-lg bg-[#F8FAFD] border border-dashed border-[#D4DCE8] text-center space-y-4">
                <svg
                  viewBox="0 0 420 110"
                  className="w-full max-w-md mx-auto h-[96px]"
                  aria-hidden="true"
                >
                  {[25, 55, 85].map((y) => (
                    <line
                      key={y}
                      x1="12"
                      x2="408"
                      y1={y}
                      y2={y}
                      stroke="#E2E7F0"
                      strokeWidth="1"
                    />
                  ))}
                  <line
                    x1="12"
                    x2="408"
                    y1="28"
                    y2="28"
                    stroke="#E5B347"
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M 24 88 C 90 80, 130 66, 195 54 C 260 42, 320 34, 392 22"
                    fill="none"
                    stroke="#1D3B5E"
                    strokeOpacity="0.28"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                  />
                  {[
                    [24, 88],
                    [116, 72],
                    [210, 52],
                    [304, 36],
                    [392, 22],
                  ].map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="4"
                      fill="#FFFFFF"
                      stroke="#E35B59"
                      strokeOpacity="0.45"
                      strokeWidth="2"
                      className="dash-point-pop"
                      style={{ animationDelay: `${160 + i * 90}ms` }}
                    />
                  ))}
                </svg>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#1B2B40]">
                    {trendFilter === 'all'
                      ? 'Belum ada sesi kuis yang terekam'
                      : `Belum ada sesi untuk kategori ${CATEGORY_META[trendFilter].label}`}
                  </p>
                  <p className="text-xs text-[#68778C] max-w-sm mx-auto">
                    Selesaikan satu sesi kuis untuk memunculkan kurva perkembangan nilai
                    Anda secara otomatis di sini.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onStartQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kerjakan Kuis Sekarang</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (5 COLS): ANIMATED 4-PILLAR SKILL RADAR */}
        <div
          className="dash-fade-up lg:col-span-5 bg-white border border-[#E2E7F0] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{ animationDelay: '180ms' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#1B2B40]">
                Keseimbangan 4 Pilar Kuis
              </h2>
              <p className="text-xs text-[#68778C] mt-0.5">
                Profil penguasaan di JLPT {selectedLevel}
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
                        ? 'bg-[#1D3B5E] text-white'
                        : isUnlocked
                          ? 'text-[#53647B] hover:text-[#1B2B40]'
                          : 'text-[#9BA7B8] hover:text-[#1D3B5E]'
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
          <div className="flex items-center justify-center py-1">
            <svg
              key={`radar-${selectedLevel}`}
              viewBox="-36 -16 312 272"
              className="w-full max-w-[290px] h-auto"
              role="img"
              aria-label={`Grafik radar 4 pilar kuis JLPT ${selectedLevel}`}
            >
              <defs>
                <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1D3B5E" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#E35B59" stopOpacity="0.26" />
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

              {/* Gold target boundary polygon */}
              <polygon
                points={radarTargetPolygon}
                fill="none"
                stroke="#E5B347"
                strokeWidth="1.25"
                strokeDasharray="4 3"
              />

              {/* Animated learner mastery polygon */}
              <g className="dash-radar-expand">
                <polygon
                  points={radarDataPolygon}
                  fill="url(#radarFill)"
                  stroke="#1D3B5E"
                  strokeWidth="2.25"
                  strokeLinejoin="round"
                />

                {radarPillars.map((p) => {
                  const pt = getRadarPoint(p.score, p.angleDeg);
                  const isActive = hoveredPillar === p.key;
                  return (
                    <circle
                      key={p.key}
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 4}
                      fill="#FFFFFF"
                      stroke={CATEGORY_META[p.key].color}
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
                      isActive ? 'fill-[#E35B59]' : 'fill-[#1B2B40]'
                    }`}
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>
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
        className="dash-fade-up bg-white border border-[#E2E7F0] rounded-xl p-5 sm:p-6 space-y-6"
        style={{ animationDelay: '230ms' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1B2B40]">
              Peta Perjalanan & Penguasaan Materi JLPT
            </h2>
            <p className="text-xs text-[#68778C] mt-0.5">
              Pilih level JLPT untuk meninjau capaian 5 tingkat kuis serta penguasaan
              kurikulum
            </p>
          </div>
          <div className="text-xs text-[#68778C]">
            Standar buka level: N5→N4{' '}
            <span className="font-mono-num font-semibold text-[#1B2B40]">90%</span> ·
            N4→N3{' '}
            <span className="font-mono-num font-semibold text-[#1B2B40]">87%</span> ·
            N3→N1{' '}
            <span className="font-mono-num font-semibold text-[#1B2B40]">85%</span>
          </div>
        </div>

        {/* 5-Stage Connected JLPT Roadmap */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-6 left-[10%] right-[10%] h-[3px] bg-[#EDF1F7] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#1D3B5E] via-[#E35B59] to-[#E5B347] dash-bar-x"
              style={{
                width: `${Math.min(100, ((unlockedLevelCount - 1) / 4) * 100 + (selectedLevelStats.average / 100) * 25)}%`,
                animationDelay: '240ms',
              }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 relative">
            {levelBreakdowns.map((item) => {
              const isSelected = selectedLevel === item.level;
              const avgRounded = Math.round(item.average);

              return (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => handleSelectDashboardLevel(item.level)}
                  className={`text-left p-3.5 rounded-lg border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B5E] ${
                    isSelected
                      ? 'bg-[#F4F7FB] border-[#1D3B5E] ring-1 ring-[#1D3B5E]'
                      : item.unlocked
                        ? 'bg-white border-[#E2E7F0] hover:border-[#B6C4D8]'
                        : 'bg-[#FAFBFD] border-[#E8EDF4] hover:border-[#D4DCE8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-base font-extrabold font-mono-num ${
                        item.unlocked ? 'text-[#1D3B5E]' : 'text-[#8A97AA]'
                      }`}
                    >
                      {item.level}
                    </span>
                    {item.completed ? (
                      <CheckCircle2
                        className="w-4 h-4 text-[#2A7A6F] shrink-0"
                        aria-hidden="true"
                      />
                    ) : item.unlocked ? (
                      <Award
                        className="w-4 h-4 text-[#E5B347] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="w-3.5 h-3.5 text-[#9BA7B8] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="text-[11px] text-[#68778C] mt-1 truncate">
                    {LEVEL_SUBTITLES[item.level]}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-[#1B2B40]">
                      {avgRounded}%
                    </span>
                    <span className="text-[11px] text-[#68778C]">
                      {item.completed
                        ? 'Tuntas'
                        : item.unlocked
                          ? 'Aktif'
                          : !authUser && !canAccessLevel(null, item.level)
                            ? 'Perlu Login'
                            : 'Terkunci'}
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 rounded-full bg-[#E8EDF5] overflow-hidden">
                    <div
                      key={`lvl-bar-${item.level}`}
                      className="h-full rounded-full dash-bar-x"
                      style={{
                        width: `${avgRounded}%`,
                        backgroundColor: item.completed
                          ? '#2A7A6F'
                          : item.unlocked
                            ? '#E35B59'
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
        className="dash-fade-up bg-white border border-[#E2E7F0] rounded-xl overflow-hidden"
        style={{ animationDelay: '280ms' }}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#EDF1F7] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#1B2B40]">
              Riwayat Pengerjaan Kuis Terbaru
            </h2>
            <p className="text-xs text-[#68778C] mt-0.5">
              Catatan otomatis dari setiap sesi kuis yang Anda selesaikan
            </p>
          </div>
          {recentHistoryDesc.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllHistory((v) => !v)}
              className="text-xs font-semibold text-[#1D3B5E] hover:text-[#E35B59] transition-colors whitespace-nowrap"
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
                <tr className="border-b border-[#EDF1F7] bg-[#F8FAFD] text-[11px] font-semibold text-[#68778C]">
                  <th className="py-2.5 px-5 sm:px-6">Kategori</th>
                  <th className="py-2.5 px-3">Level & Tingkat</th>
                  <th className="py-2.5 px-3 text-right">Jawaban Benar</th>
                  <th className="py-2.5 px-3 text-right">Skor</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-5 sm:px-6 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F7] text-xs sm:text-sm">
                {visibleHistory.map((item) => {
                  const meta = CATEGORY_META[item.category];
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F9FBFE] transition-colors"
                    >
                      <td className="py-3 px-5 sm:px-6 font-semibold text-[#1B2B40] whitespace-nowrap">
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
                      <td className="py-3 px-3 text-right font-mono-num font-bold text-[#1B2B40] whitespace-nowrap">
                        {item.scorePercent}%
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            item.passed ? 'text-[#2A7A6F]' : 'text-[#E35B59]'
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E35B59] hover:bg-[#CE4A48] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Mulai Kuis Pertama</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
