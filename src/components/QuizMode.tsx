import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Check,
  X,
  Star,
  ArrowRight,
  ArrowLeft,
  Eraser,
  Undo2,
  FileText,
  Clock,
  RotateCcw,
  Play,
  Square,
  Lock,
  Sparkles,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem } from '../types/flashcard';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { JLPT_QUESTIONS_BY_LEVEL } from '../data/jlptQuestions';
import { JLPT_VERB_LIST, VerbItem } from '../data/verbData';
import { playTone, speakJapanese } from '../utils/speech';
import {
  evaluateKanjiDrawing,
  KanjiCheckResult,
  StrokePoint,
} from '../utils/kanjiMatcher';

import {
  TierProgressEntry,
  TierProgressMap,
  UnlockedLevelsMap,
} from '../utils/levelProgress';

interface QuizModeProps {
  cards: Flashcard[];
  customKanji?: KanjiItem[];
  slowAudio: boolean;
  soundEffects: boolean;
  unlockedLevels: UnlockedLevelsMap;
  tierProgress: TierProgressMap;
  onRecordTierScore: (
    category: 'kanji' | 'vocab' | 'verb',
    level: JlptLevel,
    tier: number,
    scorePercent: number
  ) => void;
  onRecordSingleQuizScore: (
    category: 'listening' | 'verb',
    level: JlptLevel,
    scorePercent: number
  ) => void;
  onOpenVocabularyList: () => void;
  onEarnStars: (stars: number) => void;
  onSessionLockChange?: (locked: boolean) => void;
}

type QuizCategory = 'kanji' | 'vocab' | 'verb' | 'jlpt';
type VocabSubMode = 'meaning' | 'listening';

interface KanjiQuizQuestion {
  kind: 'choice-meaning' | 'choice-reading' | 'write';
  target: KanjiItem;
  choices: KanjiItem[];
}

interface VerbQuizQuestion {
  kind: 'meaning' | 'masu' | 'te';
  target: VerbItem;
  choices: VerbItem[];
}

const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const QUESTION_TIME_LIMIT = 10;
const PASSING_SCORE_PERCENT = 85;

const LEVEL_TIER1_QUESTIONS: Record<JlptLevel, number> = {
  N5: 10,
  N4: 20,
  N3: 40,
  N2: 80,
  N1: 160,
};

function getTierTargetQuestions(level: JlptLevel, tier: number): number {
  return LEVEL_TIER1_QUESTIONS[level] * Math.pow(2, tier - 1);
}

const TIER_DEFINITIONS = [
  { tier: 1, label: 'Tingkat 1' },
  { tier: 2, label: 'Tingkat 2' },
  { tier: 3, label: 'Tingkat 3' },
  { tier: 4, label: 'Tingkat 4' },
  { tier: 5, label: 'Tingkat 5' },
] as const;

function matchesJlptLevel(cardLevel: string, target: JlptLevel): boolean {
  const regex = new RegExp(`\\b${target}\\b`, 'i');
  return regex.test(cardLevel.trim());
}

function formatKanjiReading(item: KanjiItem): string {
  const parts: string[] = [];
  if (item.kunyomi && item.kunyomi !== '-') parts.push(item.kunyomi);
  if (item.onyomi && item.onyomi !== '-') parts.push(item.onyomi);
  return parts.join(' · ') || item.exampleReading;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestionPlan(
  poolLen: number,
  questionCount: number,
  randomize: boolean,
  isKanji: boolean,
  seedVal: number
): { order: number[]; writeMask: boolean[] } {
  if (poolLen <= 0 || questionCount <= 0) {
    return { order: [], writeMask: [] };
  }

  const baseWriteMask = Array.from(
    { length: questionCount },
    (_, i) => i % 3 === 2
  );

  const allIndices = Array.from({ length: poolLen }, (_, i) => i);

  if (randomize) {
    const shuffledPool = shuffleArray(allIndices);
    const order = Array.from(
      { length: questionCount },
      (_, i) => shuffledPool[i % poolLen]
    );
    return {
      order,
      writeMask: isKanji ? shuffleArray(baseWriteMask) : baseWriteMask,
    };
  }

  const offset = Math.max(0, seedVal - 1);
  const order = Array.from(
    { length: questionCount },
    (_, i) => (i + offset) % poolLen
  );
  return { order, writeMask: baseWriteMask };
}

export const QuizMode: React.FC<QuizModeProps> = ({
  cards,
  customKanji = [],
  slowAudio,
  soundEffects,
  unlockedLevels,
  tierProgress,
  onRecordTierScore,
  onRecordSingleQuizScore,
  onOpenVocabularyList,
  onEarnStars,
  onSessionLockChange,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [showQuizMenuCards, setShowQuizMenuCards] = useState(false);
  const [revealAnimKey, setRevealAnimKey] = useState(0);
  const [hasStartedSession, setHasStartedSession] = useState(false);
  const [quizCategory, setQuizCategory] = useState<QuizCategory>('kanji');
  const [selectedLevel, setSelectedLevel] = useState<JlptLevel>('N5');
  const [vocabSubMode, setVocabSubMode] = useState<VocabSubMode>('meaning');
  const [selectedTier, setSelectedTier] = useState<number>(1);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [seed, setSeed] = useState(1);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIME_LIMIT);
  const [timedOut, setTimedOut] = useState(false);
  const [sessionOrder, setSessionOrder] = useState<number[]>([]);
  const [kanjiWriteMask, setKanjiWriteMask] = useState<boolean[]>([]);
  const [stoppedSets, setStoppedSets] = useState<Record<string, boolean>>({});

  // Canvas state untuk soal menulis kanji
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quizCardsRef = useRef<HTMLDivElement | null>(null);
  const quizStartSectionRef = useRef<HTMLDivElement | null>(null);
  const quizStartCardRef = useRef<HTMLDivElement | null>(null);
  const quizNavBarRef = useRef<HTMLDivElement | null>(null);
  const [scrollTarget, setScrollTarget] = useState<
    null | { kind: 'cards' | 'start-section' | 'start-card' | 'nav-top'; nonce: number }
  >(null);
  const isDrawingRef = useRef(false);
  const [strokes, setStrokes] = useState<StrokePoint[][]>([]);
  const [currentStroke, setCurrentStroke] = useState<StrokePoint[]>([]);
  const [writeChecked, setWriteChecked] = useState(false);
  const [writeOutcome, setWriteOutcome] = useState<'correct' | 'wrong' | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [hasUsedRewrite, setHasUsedRewrite] = useState(false);
  const [autoCheckResult, setAutoCheckResult] = useState<KanjiCheckResult | null>(null);

  const knownKanjiLevels = useMemo(() => {
    const map = new Map<string, JlptLevel>();
    JLPT_KANJI_LIST.forEach((k) => {
      map.set(k.kanji, k.level);
    });
    return map;
  }, []);

  // Pool Kosakata dari Catatan sesuai level N5–N1 (terpisah ketat per level)
  const vocabPool = useMemo(() => {
    return cards.filter((c) => {
      if (!matchesJlptLevel(c.level, selectedLevel)) return false;
      if (c.partOfSpeech === 'kanji' || c.japanese.length === 1) {
        const canonicalLevel = knownKanjiLevels.get(c.japanese);
        if (canonicalLevel && canonicalLevel !== selectedLevel) {
          return false;
        }
      }
      return true;
    });
  }, [cards, selectedLevel, knownKanjiLevels]);

  // Pool Kanji dari Catatan (kustom + daftar kanji) sesuai level N5–N1 (terpisah ketat per level)
  const kanjiPool = useMemo(() => {
    const map = new Map<string, KanjiItem>();

    customKanji
      .filter((k) => k.level === selectedLevel)
      .forEach((k) => {
        map.set(k.kanji, k);
      });

    JLPT_KANJI_LIST.filter((k) => k.level === selectedLevel).forEach((k) => {
      if (!map.has(k.kanji)) {
        map.set(k.kanji, k);
      }
    });

    cards
      .filter(
        (c) =>
          matchesJlptLevel(c.level, selectedLevel) &&
          (c.partOfSpeech === 'kanji' || c.deck.toLowerCase().includes('kanji'))
      )
      .forEach((c) => {
        const canonicalLevel = knownKanjiLevels.get(c.japanese);
        if (canonicalLevel && canonicalLevel !== selectedLevel) {
          return;
        }
        if (!map.has(c.japanese) && c.japanese.length === 1) {
          map.set(c.japanese, {
            kanji: c.japanese,
            level: selectedLevel,
            onyomi: c.reading,
            kunyomi: c.reading,
            meaning: c.meaning,
            strokes: 4,
            mnemonic: c.mnemonic,
            exampleWord: c.example.japanese,
            exampleReading: c.example.reading,
            exampleMeaning: c.example.indonesian,
          });
        }
      });

    return Array.from(map.values());
  }, [cards, customKanji, selectedLevel, knownKanjiLevels]);

  // Pool Kata Kerja sesuai level N5–N1 (terpisah ketat per level)
  const verbPool = useMemo(() => {
    const map = new Map<string, VerbItem>();

    JLPT_VERB_LIST.filter((v) => v.level === selectedLevel).forEach((v) => {
      map.set(v.dictionary, v);
    });

    cards
      .filter(
        (c) =>
          matchesJlptLevel(c.level, selectedLevel) &&
          c.partOfSpeech === 'kata kerja'
      )
      .forEach((c) => {
        if (!map.has(c.japanese)) {
          map.set(c.japanese, {
            id: c.id,
            level: selectedLevel,
            dictionary: c.japanese,
            reading: c.reading,
            romaji: c.romaji,
            meaning: c.meaning,
            masuForm: '',
            teForm: '',
            group: 'Godan',
            exampleJapanese: c.example.japanese,
            exampleReading: c.example.reading,
            exampleMeaning: c.example.indonesian,
          });
        }
      });

    return Array.from(map.values());
  }, [cards, selectedLevel]);

  const jlptQuestions = useMemo(() => {
    return JLPT_QUESTIONS_BY_LEVEL[selectedLevel];
  }, [selectedLevel]);

  const hasTierSystem =
    quizCategory === 'kanji' ||
    quizCategory === 'verb' ||
    (quizCategory === 'vocab' && vocabSubMode === 'meaning');

  const tierProgressKey = `${quizCategory}:${selectedLevel}`;
  const currentTierProgress: TierProgressEntry = tierProgress[tierProgressKey] ?? {
    unlockedTier: 1,
    bestScores: {},
  };
  const unlockedTier = Math.max(1, Math.min(5, currentTierProgress.unlockedTier));

  const activeTierDef =
    TIER_DEFINITIONS.find((t) => t.tier === selectedTier) ?? TIER_DEFINITIONS[0];

  const activeTargetQuestions = hasTierSystem
    ? getTierTargetQuestions(selectedLevel, activeTierDef.tier)
    : 10;

  const activePoolLength =
    quizCategory === 'kanji'
      ? kanjiPool.length
      : quizCategory === 'vocab'
        ? vocabPool.length
        : quizCategory === 'verb'
          ? verbPool.length
          : jlptQuestions.length;

  const totalQuestions = Math.min(activeTargetQuestions, activePoolLength);
  const isMaterialShort =
    hasTierSystem && activePoolLength >= 4 && activePoolLength < activeTargetQuestions;

  // Generate soal Kuis Kanji (termasuk beberapa soal menulis kanji!)
  const currentKanjiQuestion = useMemo<KanjiQuizQuestion | null>(() => {
    if (quizCategory !== 'kanji' || kanjiPool.length < 4 || totalQuestions === 0) {
      return null;
    }

    const mappedIdx =
      sessionOrder[questionIndex] !== undefined
        ? sessionOrder[questionIndex] % kanjiPool.length
        : (questionIndex + Math.max(0, seed - 1)) % kanjiPool.length;
    const target = kanjiPool[mappedIdx];

    const isWriteQuestion =
      kanjiWriteMask[questionIndex] !== undefined
        ? kanjiWriteMask[questionIndex]
        : questionIndex % 3 === 2;
    const kind: KanjiQuizQuestion['kind'] = isWriteQuestion
      ? 'write'
      : (questionIndex + mappedIdx) % 2 === 0
        ? 'choice-meaning'
        : 'choice-reading';

    const distractors = kanjiPool
      .filter((k) => k.kanji !== target.kanji)
      .sort((a, b) => {
        const hashA =
          (a.kanji.charCodeAt(0) + questionIndex * 11 + seed * 5) % 29;
        const hashB =
          (b.kanji.charCodeAt(0) + questionIndex * 11 + seed * 5) % 29;
        return hashA - hashB;
      })
      .slice(0, 3);

    const choices = [target, ...distractors].sort((a, b) => {
      return (
        a.kanji.localeCompare(b.kanji) + ((questionIndex + seed) % 2 === 0 ? 1 : -1)
      );
    });

    return { kind, target, choices };
  }, [
    quizCategory,
    kanjiPool,
    questionIndex,
    seed,
    totalQuestions,
    sessionOrder,
    kanjiWriteMask,
  ]);

  // Generate soal Kuis Kosakata
  const currentVocabQuestion = useMemo(() => {
    if (quizCategory !== 'vocab' || vocabPool.length < 4 || totalQuestions === 0) {
      return null;
    }

    const mappedIdx =
      sessionOrder[questionIndex] !== undefined
        ? sessionOrder[questionIndex] % vocabPool.length
        : (questionIndex + Math.max(0, seed - 1)) % vocabPool.length;
    const promptCard = vocabPool[mappedIdx];
    const distractors = vocabPool
      .filter((c) => c.id !== promptCard.id)
      .sort((a, b) => {
        const hashA =
          (a.id.charCodeAt(a.id.length - 1) + questionIndex * 7 + seed) % 19;
        const hashB =
          (b.id.charCodeAt(b.id.length - 1) + questionIndex * 7 + seed) % 19;
        return hashA - hashB;
      })
      .slice(0, 3);

    const choices = [promptCard, ...distractors].sort((a, b) => {
      return a.id.localeCompare(b.id) + ((questionIndex + seed) % 2 === 0 ? 1 : -1);
    });

    return { promptCard, choices };
  }, [quizCategory, vocabPool, questionIndex, seed, totalQuestions, sessionOrder]);

  // Generate soal Kuis Kata Kerja
  const currentVerbQuestion = useMemo<VerbQuizQuestion | null>(() => {
    if (quizCategory !== 'verb' || verbPool.length < 4 || totalQuestions === 0) {
      return null;
    }

    const mappedIdx =
      sessionOrder[questionIndex] !== undefined
        ? sessionOrder[questionIndex] % verbPool.length
        : (questionIndex + Math.max(0, seed - 1)) % verbPool.length;
    const target = verbPool[mappedIdx];

    const hasConjugations = Boolean(target.masuForm && target.teForm);
    const kindPool: VerbQuizQuestion['kind'][] = hasConjugations
      ? ['meaning', 'masu', 'te']
      : ['meaning'];
    const kind = kindPool[questionIndex % kindPool.length];

    const validDistractorPool = verbPool.filter(
      (v) =>
        v.id !== target.id &&
        (kind === 'meaning' || Boolean(v.masuForm && v.teForm))
    );

    const distractors = validDistractorPool
      .sort((a, b) => {
        const hashA =
          (a.dictionary.charCodeAt(0) + questionIndex * 9 + seed * 3) % 23;
        const hashB =
          (b.dictionary.charCodeAt(0) + questionIndex * 9 + seed * 3) % 23;
        return hashA - hashB;
      })
      .slice(0, 3);

    const choices = [target, ...distractors].sort((a, b) => {
      return a.id.localeCompare(b.id) + ((questionIndex + seed) % 2 === 0 ? 1 : -1);
    });

    return { kind, target, choices };
  }, [quizCategory, verbPool, questionIndex, seed, totalQuestions, sessionOrder]);

  const totalScore =
    totalQuestions > 0 ? Math.floor((correctCount * 100) / totalQuestions) : 0;
  const starsEarned = correctCount;

  const resetCanvasState = () => {
    setStrokes([]);
    setCurrentStroke([]);
    setWriteChecked(false);
    setWriteOutcome(null);
    setSnapshotUrl(null);
    setHasUsedRewrite(false);
    setAutoCheckResult(null);
    isDrawingRef.current = false;
  };

  const resetQuizState = (nextSeedOffset = 0) => {
    setSelectedId(null);
    setCorrectCount(0);
    setQuestionIndex(0);
    setIsFinished(false);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setTimedOut(false);
    resetCanvasState();
    if (nextSeedOffset !== 0) setSeed((s) => s + nextSeedOffset);
  };

  const sessionKey = `${quizCategory}:${selectedLevel}:${
    quizCategory === 'vocab' ? vocabSubMode : 'default'
  }:${hasTierSystem ? selectedTier : 0}`;
  const isSetPlayable =
    quizCategory !== 'jlpt' && activePoolLength >= 4 && totalQuestions > 0;
  const isSessionLocked =
    !isMenuOpen && hasStartedSession && !isFinished && isSetPlayable;

  useEffect(() => {
    onSessionLockChange?.(isSessionLocked);
  }, [isSessionLocked, onSessionLockChange]);

  useEffect(() => {
    return () => {
      onSessionLockChange?.(false);
    };
  }, [onSessionLockChange]);

  const finishSession = (finalCorrect: number) => {
    if (totalQuestions > 0) {
      const finalPercent = Math.floor((finalCorrect * 100) / totalQuestions);
      if (hasTierSystem) {
        const tierCategory: 'kanji' | 'vocab' | 'verb' =
          quizCategory === 'kanji'
            ? 'kanji'
            : quizCategory === 'verb'
              ? 'verb'
              : 'vocab';
        onRecordTierScore(tierCategory, selectedLevel, selectedTier, finalPercent);
      } else if (quizCategory === 'vocab' && vocabSubMode === 'listening') {
        onRecordSingleQuizScore('listening', selectedLevel, finalPercent);
      }
    }
    setIsFinished(true);
  };

  const handleOpenSetFromMenu = (cat: QuizCategory, subMode?: VocabSubMode) => {
    if (isSessionLocked || !unlockedLevels[selectedLevel]) return;
    const isTierCat =
      cat === 'kanji' ||
      cat === 'verb' ||
      (cat === 'vocab' && subMode === 'meaning');
    if (isTierCat) {
      const key = `${cat}:${selectedLevel}`;
      const progress = tierProgress[key];
      const nextTier = Math.max(1, Math.min(5, progress?.unlockedTier ?? 1));
      setSelectedTier(nextTier);
    } else {
      setSelectedTier(1);
    }
    setQuizCategory(cat);
    if (subMode) setVocabSubMode(subMode);
    resetQuizState(0);
    setHasStartedSession(false);
    setIsMenuOpen(false);
    setScrollTarget((prev) => ({
      kind: 'start-section',
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handleSelectTier = (tier: number) => {
    if (isSessionLocked || tier > unlockedTier) return;
    setSelectedTier(tier);
    setHasStartedSession(false);
    resetQuizState(0);
    setScrollTarget((prev) => ({
      kind: 'start-card',
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handleBeginSession = (customSeedOffset = 0) => {
    if (!isSetPlayable) return;
    if (hasTierSystem && selectedTier > unlockedTier) return;
    const nextSeed = seed + customSeedOffset;
    if (customSeedOffset !== 0) setSeed(nextSeed);

    const shouldRandomize = Boolean(stoppedSets[sessionKey]);
    const plan = buildQuestionPlan(
      activePoolLength,
      totalQuestions,
      shouldRandomize,
      quizCategory === 'kanji',
      nextSeed
    );

    setSessionOrder(plan.order);
    setKanjiWriteMask(plan.writeMask);
    setStoppedSets((prev) => ({ ...prev, [sessionKey]: false }));

    setSelectedId(null);
    setCorrectCount(0);
    setQuestionIndex(0);
    setIsFinished(false);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setTimedOut(false);
    resetCanvasState();
    setHasStartedSession(true);
    setScrollTarget((prev) => ({
      kind: 'nav-top',
      nonce: (prev?.nonce ?? 0) + 1,
    }));

    if (
      quizCategory === 'vocab' &&
      vocabSubMode === 'listening' &&
      vocabPool.length >= 4
    ) {
      const firstIdx = plan.order[0] ?? 0;
      const firstCard = vocabPool[firstIdx % vocabPool.length];
      speakJapanese(firstCard.reading || firstCard.japanese, slowAudio);
    }
  };

  const handleStopSession = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStoppedSets((prev) => ({ ...prev, [sessionKey]: true }));
    setHasStartedSession(false);
    resetQuizState(0);
  };

  const handleBackToMenu = () => {
    if (isSessionLocked) return;
    setHasStartedSession(false);
    setIsMenuOpen(true);
    resetQuizState(0);
  };

  const handleChangeLevel = (lvl: JlptLevel) => {
    if (isSessionLocked || !unlockedLevels[lvl]) return;
    setSelectedLevel(lvl);
    setHasStartedSession(false);
    resetQuizState(0);
  };

  // Reset hitung mundur 10 detik setiap kali soal baru muncul
  useEffect(() => {
    setTimeLeft(QUESTION_TIME_LIMIT);
    setTimedOut(false);
  }, [
    questionIndex,
    quizCategory,
    selectedLevel,
    selectedTier,
    seed,
    vocabSubMode,
    isMenuOpen,
    hasStartedSession,
  ]);

  const hasAnsweredCurrent =
    selectedId !== null || (writeChecked && writeOutcome !== null);

  const isWriteQuestion =
    quizCategory === 'kanji' && currentKanjiQuestion?.kind === 'write';

  const handleToggleQuizMenuCards = () => {
    if (!showQuizMenuCards) {
      setShowQuizMenuCards(true);
      setRevealAnimKey((k) => k + 1);
      setScrollTarget((prev) => ({
        kind: 'cards',
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      playTone('good', soundEffects);
    } else {
      setShowQuizMenuCards(false);
      playTone('soft', soundEffects);
    }
  };

  // Geser tampilan otomatis ke bagian isian mulai kuis / daftar pilihan kuis
  useEffect(() => {
    if (!scrollTarget) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el =
          scrollTarget.kind === 'cards'
            ? quizCardsRef.current
            : scrollTarget.kind === 'start-section'
              ? quizStartSectionRef.current
              : scrollTarget.kind === 'start-card'
                ? quizStartCardRef.current
                : quizNavBarRef.current;
        if (!el) return;
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [scrollTarget]);

  const isTimerActive =
    !isMenuOpen &&
    hasStartedSession &&
    !isFinished &&
    quizCategory !== 'jlpt' &&
    !isWriteQuestion &&
    ((quizCategory === 'kanji' && Boolean(currentKanjiQuestion)) ||
      (quizCategory === 'vocab' && Boolean(currentVocabQuestion)) ||
      (quizCategory === 'verb' && Boolean(currentVerbQuestion))) &&
    !hasAnsweredCurrent &&
    !timedOut;

  // Hitung mundur 10 detik per soal
  useEffect(() => {
    if (!isTimerActive) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerActive]);

  // Tandai salah saat waktu habis
  useEffect(() => {
    if (timeLeft !== 0 || !isTimerActive) return;
    setTimedOut(true);
    playTone('flip', soundEffects);

    if (quizCategory === 'kanji' && currentKanjiQuestion?.kind === 'write') {
      setWriteChecked(true);
      setWriteOutcome('wrong');
      setSnapshotUrl(null);
    } else {
      setSelectedId('__TIMEOUT__');
    }
  }, [timeLeft, isTimerActive, quizCategory, currentKanjiQuestion?.kind, soundEffects]);

  // Lanjut otomatis ke soal berikutnya setelah soal terjawab atau waktu habis
  useEffect(() => {
    if (
      isMenuOpen ||
      !hasStartedSession ||
      !hasAnsweredCurrent ||
      isFinished ||
      quizCategory === 'jlpt'
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (questionIndex + 1 >= totalQuestions) {
        finishSession(correctCount);
      } else {
        const nextIdx = questionIndex + 1;
        setSelectedId(null);
        resetCanvasState();
        setTimedOut(false);
        setTimeLeft(QUESTION_TIME_LIMIT);
        setQuestionIndex(nextIdx);
        if (
          quizCategory === 'vocab' &&
          vocabSubMode === 'listening' &&
          vocabPool.length >= 4
        ) {
          const mappedIdx =
            sessionOrder[nextIdx] !== undefined
              ? sessionOrder[nextIdx] % vocabPool.length
              : (nextIdx + seed) % vocabPool.length;
          const nextCard = vocabPool[mappedIdx];
          speakJapanese(nextCard.reading || nextCard.japanese, slowAudio);
        }
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [
    isMenuOpen,
    hasStartedSession,
    hasAnsweredCurrent,
    isFinished,
    questionIndex,
    totalQuestions,
    quizCategory,
    vocabSubMode,
    vocabPool,
    seed,
    slowAudio,
    sessionOrder,
  ]);

  // Gambar ulang canvas saat strokes berubah
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Garis bantu kuadran tipis
    ctx.save();
    ctx.strokeStyle = '#E2E6EB';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.restore();

    const drawPath = (pts: StrokePoint[]) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.strokeStyle = '#333740';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      ctx.restore();
    };

    strokes.forEach(drawPath);
    if (currentStroke.length > 1) drawPath(currentStroke);
  }, [
    strokes,
    currentStroke,
    questionIndex,
    quizCategory,
    selectedLevel,
    writeChecked,
    currentKanjiQuestion?.kind,
    isMenuOpen,
    hasStartedSession,
  ]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (writeChecked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPos(e);
    setCurrentStroke([pt, { x: pt.x + 0.1, y: pt.y + 0.1 }]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || writeChecked) return;
    const pt = getPointerPos(e);
    setCurrentStroke((prev) => [...prev, pt]);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStroke.length > 0) {
      setStrokes((prev) => [...prev, currentStroke]);
      setCurrentStroke([]);
    }
  };

  const handleCheckWriting = () => {
    if (
      strokes.length === 0 ||
      !currentKanjiQuestion ||
      currentKanjiQuestion.kind !== 'write'
    ) {
      return;
    }
    const canvas = canvasRef.current;
    const url = canvas?.toDataURL('image/png') ?? null;
    const result = evaluateKanjiDrawing({
      strokes,
      canvasWidth: canvas?.width ?? 240,
      canvasHeight: canvas?.height ?? 240,
      target: currentKanjiQuestion.target,
      candidatePool: kanjiPool,
    });

    setSnapshotUrl(url);
    setAutoCheckResult(result);
    setWriteChecked(true);

    if (result.isMatch) {
      setWriteOutcome('correct');
      setCorrectCount((c) => c + 1);
      onEarnStars(1);
      playTone('good', soundEffects);
    } else if (hasUsedRewrite) {
      setWriteOutcome('wrong');
      playTone('flip', soundEffects);
    } else {
      playTone('flip', soundEffects);
    }
  };

  const handleRewriteKanji = () => {
    if (hasUsedRewrite || writeOutcome !== null) return;
    setHasUsedRewrite(true);
    setStrokes([]);
    setCurrentStroke([]);
    setWriteChecked(false);
    setSnapshotUrl(null);
    setAutoCheckResult(null);
    isDrawingRef.current = false;
  };

  const handleFinalizeWrongWriting = () => {
    if (writeOutcome !== null) return;
    setWriteOutcome('wrong');
  };

  const handleChoiceAnswer = (choiceKey: string, correctKey: string) => {
    if (selectedId) return;
    setSelectedId(choiceKey);
    if (choiceKey === correctKey) {
      setCorrectCount((c) => c + 1);
      onEarnStars(1);
      playTone('good', soundEffects);
    } else {
      playTone('flip', soundEffects);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= totalQuestions) {
      finishSession(correctCount);
      return;
    }
    const nextIdx = questionIndex + 1;
    setSelectedId(null);
    resetCanvasState();
    setTimedOut(false);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setQuestionIndex(nextIdx);

    if (quizCategory === 'vocab' && vocabSubMode === 'listening' && vocabPool.length >= 4) {
      const mappedIdx =
        sessionOrder[nextIdx] !== undefined
          ? sessionOrder[nextIdx] % vocabPool.length
          : (nextIdx + seed) % vocabPool.length;
      const nextCard = vocabPool[mappedIdx];
      speakJapanese(nextCard.reading || nextCard.japanese, slowAudio);
    }
  };

  return (
    <section className="w-full space-y-5 sm:space-y-6">
      {isMenuOpen ? (
        /* ================= MENU UTAMA KUIS (RESPONSIF DI SEMUA LAYAR) ================= */
        <div className="w-full space-y-5 sm:space-y-6">
          {/* Bar Kontrol Atas: Identitas Menu & Pemilih Level JLPT N5-N1 */}
          <div className="bg-white border border-[#E5E8EC] rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 shadow-[0_2px_12px_rgba(15,43,70,0.04)]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#FFF6DF] border border-[#F4B41A]/50 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
                  <circle cx="16" cy="17" r="9" fill="#FDE1C8" />
                  <path
                    d="M7 16c0-6 4-10 9-10s9 4 9 10c-2-3-5-4-9-4s-7 1-9 4z"
                    fill="#5A3322"
                  />
                  <circle cx="13" cy="17" r="1.2" fill="#0F2B46" />
                  <circle cx="19" cy="17" r="1.2" fill="#0F2B46" />
                  <path
                    d="M14 20.5c1.2 1 2.8 1 4 0"
                    stroke="#E84E40"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="22.5" cy="9.5" r="2.6" fill="#F4B41A" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-[#333740] leading-tight truncate">
                  Menu Kuis Kotonoha
                </h1>
                <p className="text-xs text-[#7B828E] truncate">
                  Materi disesuaikan otomatis untuk JLPT {selectedLevel}
                </p>
              </div>
            </div>

            <div
              className="grid grid-cols-5 sm:inline-flex items-center gap-1 bg-[#F3F6F8] border border-[#E5E8EC] rounded-xl p-1 w-full sm:w-auto"
              role="group"
              aria-label="Pilih level JLPT"
            >
              {JLPT_LEVELS.map((lvl) => {
                const isLocked = !unlockedLevels[lvl];
                const isSelected = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleChangeLevel(lvl)}
                    className={`min-h-[40px] sm:min-h-[36px] inline-flex items-center justify-center gap-1 px-2 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isLocked
                        ? 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                        : isSelected
                          ? 'bg-[#1C9FAF] text-white shadow-xs'
                          : 'text-[#5A6270] hover:text-[#333740] hover:bg-white/70'
                    }`}
                  >
                    {isLocked && (
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{lvl}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kartu Hero Pembuka Menu Kuis */}
          <div className="relative">
            {revealAnimKey > 0 && showQuizMenuCards && (
              <div
                key={`sparkles-${revealAnimKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 z-20"
              >
                <span
                  className="quiz-sparkle-pop absolute top-2 left-8 w-3 h-3 rounded-full bg-[#F4B41A]"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="quiz-sparkle-pop absolute top-0 right-1/4 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
                  style={{ animationDelay: '70ms' }}
                />
                <span
                  className="quiz-sparkle-pop absolute bottom-4 left-1/2 w-3 h-3 rounded-full bg-[#1C9FAF]"
                  style={{ animationDelay: '110ms' }}
                />
                <span
                  className="quiz-sparkle-pop absolute top-1/2 right-6 w-2.5 h-2.5 rounded-full bg-[#34B34A]"
                  style={{ animationDelay: '40ms' }}
                />
              </div>
            )}

            <div className="relative rounded-2xl sm:rounded-3xl bg-white border border-[#E5E8EC] shadow-[0_8px_28px_rgba(15,43,70,0.05)] p-5 sm:p-7 lg:px-10 lg:py-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-6 sm:gap-8 overflow-hidden">
              {revealAnimKey > 0 && showQuizMenuCards && (
                <span
                  key={`ring-${revealAnimKey}`}
                  aria-hidden="true"
                  className="quiz-hero-ring pointer-events-none absolute left-10 -bottom-12 w-56 h-56 rounded-full border-4 border-[#1C9FAF]/25"
                />
              )}

              <div className="space-y-4 z-10 w-full sm:w-auto sm:max-w-lg text-center sm:text-left">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold text-[#1F242D] leading-tight tracking-tight text-balance">
                    Ayo Latihan Kuis!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#666E7A] leading-relaxed">
                    Level aktif: <span className="font-semibold text-[#1C9FAF]">JLPT {selectedLevel}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>5 kategori latihan interaktif siap dipilih</span>
                  </p>
                </div>

                <div className="flex justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={handleToggleQuizMenuCards}
                    aria-expanded={showQuizMenuCards}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-6 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
                      showQuizMenuCards
                        ? 'bg-[#F3F6F8] hover:bg-[#E8EDF2] text-[#333740] border border-[#D7DDE4]'
                        : 'bg-[#1C9FAF] hover:bg-[#178998] text-white shadow-[0_4px_14px_rgba(28,159,175,0.28)]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {showQuizMenuCards ? 'Tutup Pilihan Kuis' : 'Mulai Kuis'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Ilustrasi Trio Maskot Belajar */}
              <div className="w-full sm:w-auto flex justify-center shrink-0">
                <div
                  key={`mascot-${revealAnimKey}`}
                  className={`rounded-2xl bg-[#F7FAFC] border border-[#EDF2F6] px-6 py-3 sm:px-7 sm:py-4 w-48 h-28 sm:w-52 sm:h-32 lg:w-60 lg:h-36 flex items-center justify-center ${
                    revealAnimKey > 0 && showQuizMenuCards ? 'quiz-mascot-jump' : ''
                  }`}
                >
                  <svg viewBox="0 0 180 120" className="w-full h-full" aria-hidden="true">
                    {/* Karakter Kuning Kiri */}
                    <ellipse cx="44" cy="84" rx="28" ry="26" fill="#FDE047" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="35" cy="78" r="3" fill="#0F2B46" />
                    <circle cx="52" cy="78" r="3" fill="#0F2B46" />
                    <ellipse cx="29" cy="85" rx="4.5" ry="3" fill="#FB7185" opacity="0.7" />
                    <ellipse cx="58" cy="85" rx="4.5" ry="3" fill="#FB7185" opacity="0.7" />
                    <path d="M40 84l4 4 4-4z" fill="#F97316" />

                    {/* Karakter Ungu Kecil Tengah */}
                    <ellipse cx="88" cy="95" rx="18" ry="15" fill="#A855F7" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="83" cy="92" r="2.2" fill="#FFFFFF" />
                    <circle cx="93" cy="92" r="2.2" fill="#FFFFFF" />
                    <circle cx="83" cy="92" r="1" fill="#0F2B46" />
                    <circle cx="93" cy="92" r="1" fill="#0F2B46" />

                    {/* Maskot Hijau Utama Kanan */}
                    <path
                      d="M116 112c0-26 6-52 14-66-10-2-18-10-18-20 0-12 10-21 23-21 15 0 25 11 25 26v81z"
                      fill="#34B34A"
                      stroke="#0F2B46"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <ellipse cx="131" cy="27" rx="5.5" ry="7" fill="#0F2B46" />
                    <circle cx="133" cy="24" r="2" fill="#FFFFFF" />
                    <circle cx="118" cy="28" r="1.6" fill="#0F2B46" />
                    <path
                      d="M123 36c3 2.5 7 2 9 0"
                      stroke="#0F2B46"
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <circle cx="151" cy="76" r="4" fill="#1E8232" />
                    <circle cx="145" cy="92" r="3" fill="#1E8232" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Grid Pilihan Kuis (Muncul setelah tombol ditekan, responsif Ponsel / Tablet / Komputer) */}
          {showQuizMenuCards && (
            <div
              ref={quizCardsRef}
              key={`cards-${revealAnimKey}`}
              className="scroll-mt-20 quiz-menu-unfold grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5"
            >
              {/* 1. Kuis Kanji */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('kanji')}
                style={{ animationDelay: '0ms' }}
                className="quiz-card-spring lg:col-span-2 rounded-2xl bg-[#F4FAFC] hover:bg-[#EBF6FA] border border-[#D4EBF2] hover:border-[#1C9FAF] shadow-[0_3px_12px_rgba(15,43,70,0.04)] hover:shadow-[0_10px_24px_rgba(28,159,175,0.12)] hover:-translate-y-0.5 active:scale-[0.99] transition-all p-4 sm:p-5 lg:p-6 flex flex-row sm:flex-col items-center justify-between text-left sm:text-center gap-4 min-h-[88px] sm:min-h-[196px] lg:min-h-[216px] group"
              >
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-[#1F242D]">
                    Kuis Kanji
                  </p>
                  <p className="text-xs text-[#5A6675] font-mono-num">
                    5 Tingkat · {kanjiPool.length} kanji
                  </p>
                </div>

                <div className="w-16 h-16 sm:w-22 sm:h-22 lg:w-24 lg:h-24 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    <rect x="16" y="22" width="64" height="54" rx="10" fill="#DC2626" stroke="#0F2B46" strokeWidth="2.5" />
                    <rect x="24" y="30" width="48" height="38" rx="6" fill="#FFF7ED" />
                    <text
                      x="48"
                      y="58"
                      textAnchor="middle"
                      fill="#0F2B46"
                      fontSize="26"
                      fontWeight="700"
                    >
                      漢
                    </text>
                    <path
                      d="M66 16l12 12-22 22-12-12z"
                      fill="#FACC15"
                      stroke="#0F2B46"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </button>

              {/* 2. Kuis Kosakata (Membaca) */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('vocab', 'meaning')}
                style={{ animationDelay: '75ms' }}
                className="quiz-card-spring lg:col-span-2 rounded-2xl bg-[#F4FAF2] hover:bg-[#EBF6E8] border border-[#D4EAD0] hover:border-[#34B34A] shadow-[0_3px_12px_rgba(15,43,70,0.04)] hover:shadow-[0_10px_24px_rgba(52,179,74,0.12)] hover:-translate-y-0.5 active:scale-[0.99] transition-all p-4 sm:p-5 lg:p-6 flex flex-row sm:flex-col items-center justify-between text-left sm:text-center gap-4 min-h-[88px] sm:min-h-[196px] lg:min-h-[216px] group"
              >
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-[#1F242D]">
                    Kuis Kosakata
                  </p>
                  <p className="text-xs text-[#5A6675] font-mono-num">
                    5 Tingkat · {vocabPool.length} kata
                  </p>
                </div>

                <div className="w-16 h-16 sm:w-22 sm:h-22 lg:w-24 lg:h-24 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    <rect x="33" y="14" width="30" height="30" rx="6" fill="#22C5D4" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="48" y="36" textAnchor="middle" fill="#0F2B46" fontSize="18" fontWeight="700">
                      あ
                    </text>
                    <rect x="16" y="48" width="30" height="30" rx="6" fill="#F9735B" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="31" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700">
                      い
                    </text>
                    <rect x="50" y="48" width="30" height="30" rx="6" fill="#F4B41A" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="65" y="70" textAnchor="middle" fill="#0F2B46" fontSize="18" fontWeight="700">
                      う
                    </text>
                  </svg>
                </div>
              </button>

              {/* 3. Kuis Mendengar */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('vocab', 'listening')}
                style={{ animationDelay: '150ms' }}
                className="quiz-card-spring lg:col-span-2 rounded-2xl bg-[#F7F4FD] hover:bg-[#EFEAFC] border border-[#E2DAF7] hover:border-[#8B5CF6] shadow-[0_3px_12px_rgba(15,43,70,0.04)] hover:shadow-[0_10px_24px_rgba(139,92,246,0.12)] hover:-translate-y-0.5 active:scale-[0.99] transition-all p-4 sm:p-5 lg:p-6 flex flex-row sm:flex-col items-center justify-between text-left sm:text-center gap-4 min-h-[88px] sm:min-h-[196px] lg:min-h-[216px] group"
              >
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-[#1F242D]">
                    Kuis Mendengar
                  </p>
                  <p className="text-xs text-[#5A6675] font-mono-num">
                    {vocabPool.length} kata · Mode Audio
                  </p>
                </div>

                <div className="w-16 h-16 sm:w-22 sm:h-22 lg:w-24 lg:h-24 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    <path
                      d="M14 26c12-4 24-2 34 4 10-6 22-8 34-4v44c-12-4-24-2-34 4-10-6-22-8-34-4z"
                      fill="#A78BFA"
                      stroke="#0F2B46"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <line x1="48" y1="30" x2="48" y2="74" stroke="#0F2B46" strokeWidth="2" />
                    <text x="31" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="700">
                      音
                    </text>
                    <circle cx="65" cy="50" r="8" fill="#1C9FAF" stroke="#0F2B46" strokeWidth="2" />
                    <path d="M63 47l4 3-4 3z" fill="#FFFFFF" />
                  </svg>
                </div>
              </button>

              {/* 4. Kuis Soal JLPT */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('jlpt')}
                style={{ animationDelay: '225ms' }}
                className="quiz-card-spring lg:col-span-3 rounded-2xl bg-[#FFF8F0] hover:bg-[#FFF1E2] border border-[#F5E0C5] hover:border-[#F4B41A] shadow-[0_3px_12px_rgba(15,43,70,0.04)] hover:shadow-[0_10px_24px_rgba(244,180,26,0.14)] hover:-translate-y-0.5 active:scale-[0.99] transition-all p-4 sm:p-5 lg:px-7 lg:py-6 flex flex-row sm:flex-col lg:flex-row items-center justify-between text-left sm:text-center lg:text-left gap-4 min-h-[88px] sm:min-h-[196px] lg:min-h-[156px] group"
              >
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-[#1F242D]">
                    Kuis Soal JLPT
                  </p>
                  <p className="text-xs text-[#6B5B47] font-mono-num">
                    Paket Soal {selectedLevel}
                  </p>
                </div>

                <div className="w-16 h-16 sm:w-22 sm:h-22 lg:w-24 lg:h-24 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    <ellipse cx="36" cy="54" rx="18" ry="15" fill="#F472B6" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="31" cy="52" r="2.2" fill="#0F2B46" />
                    <circle cx="41" cy="52" r="2.2" fill="#0F2B46" />
                    <ellipse cx="62" cy="64" rx="19" ry="16" fill="#FACC15" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="57" cy="62" r="2.2" fill="#0F2B46" />
                    <circle cx="67" cy="62" r="2.2" fill="#0F2B46" />
                    <rect x="40" y="18" width="32" height="18" rx="6" fill="#FFFFFF" stroke="#0F2B46" strokeWidth="2" />
                    <text x="56" y="31" textAnchor="middle" fill="#0F2B46" fontSize="11" fontWeight="800">
                      {selectedLevel}
                    </text>
                  </svg>
                </div>
              </button>

              {/* 5. Kuis Kata Kerja */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('verb')}
                style={{ animationDelay: '300ms' }}
                className="quiz-card-spring sm:col-span-2 lg:col-span-3 rounded-2xl bg-[#F2FBF8] hover:bg-[#E7F7F2] border border-[#CCEBE1] hover:border-[#14B8A6] shadow-[0_3px_12px_rgba(15,43,70,0.04)] hover:shadow-[0_10px_24px_rgba(20,184,166,0.14)] hover:-translate-y-0.5 active:scale-[0.99] transition-all p-4 sm:px-7 sm:py-5 lg:px-7 lg:py-6 flex flex-row items-center justify-between text-left gap-4 min-h-[88px] sm:min-h-[136px] lg:min-h-[156px] group"
              >
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-[#1F242D]">
                    Kuis Kata Kerja
                  </p>
                  <p className="text-xs text-[#44665F] font-mono-num">
                    5 Tingkat · {verbPool.length} kata kerja
                  </p>
                </div>

                <div className="w-20 h-16 sm:w-24 sm:h-20 lg:w-28 lg:h-20 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 112 80" className="w-full h-full" aria-hidden="true">
                    <rect x="8" y="14" width="44" height="52" rx="10" fill="#14B8A6" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="30" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="700">
                      動
                    </text>
                    <path
                      d="M56 40h14m-5-6l6 6-6 6"
                      stroke="#0F2B46"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <rect x="74" y="20" width="32" height="40" rx="8" fill="#FACC15" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="90" y="44" textAnchor="middle" fill="#0F2B46" fontSize="11" fontWeight="800">
                      ます
                    </text>
                  </svg>
                </div>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Bar Navigasi Kembali ke Menu */}
          <div
            ref={quizNavBarRef}
            className="scroll-mt-20 max-w-4xl mx-auto bg-white border border-[#E5E8EC] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isSessionLocked}
                onClick={handleBackToMenu}
                title={
                  isSessionLocked
                    ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                    : undefined
                }
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded border border-[#E5E8EC] hover:border-[#1C9FAF] text-xs font-semibold text-[#333740] hover:text-[#1C9FAF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-[#E5E8EC] disabled:hover:text-[#333740]"
              >
                {isSessionLocked ? (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Menu Kuis</span>
              </button>

              <span className="text-sm font-bold text-[#333740]">
                {quizCategory === 'kanji'
                  ? 'Kuis Kanji'
                  : quizCategory === 'vocab'
                    ? vocabSubMode === 'listening'
                      ? 'Kuis Mendengar'
                      : 'Kuis Kosakata'
                    : quizCategory === 'verb'
                      ? 'Kuis Kata Kerja'
                      : 'Kuis Soal JLPT'}
              </span>
            </div>

            <span className="text-xs font-semibold text-[#7B828E]">
              JLPT {selectedLevel}
            </span>
          </div>

          {/* ================= 1. KUIS SOAL JLPT (KOSONG UNTUK NANTI) ================= */}
          {quizCategory === 'jlpt' && (
            <div className="max-w-4xl mx-auto bg-white border-[1.5px] border-[#F4B41A]">
              <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 text-center tracking-wide">
                Kuis Soal JLPT {selectedLevel}
              </div>
              <div className="p-8 sm:p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E8F7F9] text-[#1C9FAF] flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#333740]">
                  Belum ada soal untuk JLPT {selectedLevel}
                </h3>
                <p className="text-xs sm:text-sm text-[#7B828E] max-w-md mx-auto leading-relaxed">
                  Menu Kuis Soal JLPT {selectedLevel} sudah siap dan sengaja dikosongkan
                  terlebih dahulu. Soal latihan dapat ditambahkan nanti.
                </p>
              </div>
            </div>
          )}

          {/* ================= LAYAR MULAI & 5 TINGKAT (KHUSUS KANJI & KOSAKATA) ================= */}
          {quizCategory !== 'jlpt' && !hasStartedSession && !isFinished && (
            <div
              ref={quizStartSectionRef}
              className="scroll-mt-20 max-w-4xl mx-auto space-y-5"
            >
              {hasTierSystem && (
                <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#333740]">
                      Pilih Tingkat Kuis ({selectedLevel})
                    </h3>
                    <span className="text-xs font-mono-num font-semibold text-[#1C9FAF]">
                      Terbuka: {unlockedTier}/5
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {TIER_DEFINITIONS.map((t) => {
                      const isLocked = t.tier > unlockedTier;
                      const isSelected = selectedTier === t.tier;
                      const best = currentTierProgress.bestScores[t.tier];
                      const hasPassed =
                        best !== undefined && best >= PASSING_SCORE_PERCENT;
                      const tierTargetQuestions = getTierTargetQuestions(
                        selectedLevel,
                        t.tier
                      );
                      const availableForTier = Math.min(
                        tierTargetQuestions,
                        activePoolLength
                      );

                      return (
                        <button
                          key={t.tier}
                          type="button"
                          disabled={isLocked}
                          onClick={() => handleSelectTier(t.tier)}
                          className={`p-3 rounded border text-left transition-all flex flex-col justify-between gap-2 ${
                            isLocked
                              ? 'bg-[#F8FAFC] border-[#E5E8EC] text-[#9AA1AC] cursor-not-allowed opacity-75'
                              : isSelected
                                ? 'bg-[#E8F7F9] border-[#1C9FAF] ring-1 ring-[#1C9FAF] text-[#333740]'
                                : 'bg-white border-[#E5E8EC] hover:border-[#F4B41A] text-[#333740]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold">{t.label}</span>
                            {isLocked ? (
                              <Lock
                                className="w-3.5 h-3.5 text-[#9AA1AC] shrink-0"
                                aria-hidden="true"
                              />
                            ) : hasPassed ? (
                              <span className="w-4 h-4 rounded-full bg-[#1C9FAF] text-white inline-flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5" aria-hidden="true" />
                              </span>
                            ) : null}
                          </div>

                          <div className="space-y-0.5">
                            <p className="text-xs font-mono-num font-semibold">
                              {availableForTier < tierTargetQuestions &&
                              activePoolLength >= 4
                                ? `${availableForTier}/${tierTargetQuestions} Soal`
                                : `${tierTargetQuestions} Soal`}
                            </p>
                            <p className="text-[11px] leading-tight text-[#7B828E]">
                              {isLocked
                                ? 'Terkunci'
                                : hasPassed
                                  ? `Lulus · ${best}%`
                                  : best !== undefined
                                    ? `Terbaik: ${best}%`
                                    : 'Siap dimulai'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {isMaterialShort && (
                    <div className="pt-2 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#7B828E]">
                      <span>
                        Materi {selectedLevel} saat ini tersedia untuk {activePoolLength} dari{' '}
                        {activeTargetQuestions} soal. Kekurangan soal otomatis ditambahkan
                        setelah materi baru ditambahkan di menu Catatan.
                      </span>
                      <button
                        type="button"
                        onClick={onOpenVocabularyList}
                        className="px-3 py-1 rounded border border-[#1C9FAF] text-[#1C9FAF] hover:bg-[#E8F7F9] font-semibold shrink-0"
                      >
                        Buka Catatan
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div
                ref={quizStartCardRef}
                className="scroll-mt-20 max-w-xl mx-auto bg-white border-[1.5px] border-[#F4B41A]"
              >
                <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between">
                  <span>
                    {quizCategory === 'kanji'
                      ? `Kuis Kanji JLPT ${selectedLevel} · ${activeTierDef.label}`
                      : quizCategory === 'verb'
                        ? `Kuis Kata Kerja JLPT ${selectedLevel} · ${activeTierDef.label}`
                        : vocabSubMode === 'listening'
                          ? `Kuis Mendengar JLPT ${selectedLevel}`
                          : `Kuis Kosakata JLPT ${selectedLevel} · ${activeTierDef.label}`}
                  </span>
                  <span>{totalQuestions} Soal</span>
                </div>

                {!isSetPlayable ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-base font-semibold text-[#333740]">
                      Butuh minimal 4{' '}
                      {quizCategory === 'kanji'
                        ? 'kanji'
                        : quizCategory === 'verb'
                          ? 'kata kerja'
                          : 'kosakata'}{' '}
                      di level {selectedLevel} untuk memulai kuis
                    </p>
                    <p className="text-xs text-[#7B828E]">
                      Tambahkan materi {selectedLevel} di menu Catatan agar soal otomatis
                      tersedia.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenVocabularyList}
                      className="inline-flex items-center px-4 py-2 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                    >
                      Buka Catatan
                    </button>
                  </div>
                ) : (
                  <div className="p-6 sm:p-8 text-center space-y-5">
                    <div className="space-y-1.5">
                      <h2 className="text-xl font-bold text-[#333740]">
                        Siap Memulai Paket Soal?
                      </h2>
                      <p className="text-xs sm:text-sm text-[#7B828E]">
                        {quizCategory === 'kanji'
                          ? 'Batas waktu menjawab 10 detik per soal pilihan ganda (soal menulis kanji tanpa batas waktu).'
                          : 'Batas waktu menjawab 10 detik per soal.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleBeginSession(0)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-sm font-bold transition-colors shadow-xs"
                      >
                        <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                        <span>Mulai</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= 2. HASIL KUIS KANJI / KOSAKATA / KATA KERJA ================= */}
          {quizCategory !== 'jlpt' && isFinished && (
            <div className="max-w-md mx-auto space-y-6">
              <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex items-center justify-between text-xs font-mono-num text-[#333740]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
                  <span>Skor : {totalScore}%</span>
                </span>
                <span>
                  {correctCount}/{totalQuestions} benar
                </span>
              </div>

              <div className="py-4 text-center space-y-5">
                <h2 className="text-2xl font-medium text-[#333740]">Selamat!</h2>

                <div className="bg-[#1C9FAF] text-white px-6 py-7 rounded-xs shadow-sm space-y-3.5 text-left max-w-xs mx-auto">
                  <p className="text-xs uppercase tracking-wider text-white/80">
                    {quizCategory === 'kanji'
                      ? `Kuis Kanji · ${selectedLevel} · ${activeTierDef.label}`
                      : quizCategory === 'verb'
                        ? `Kuis Kata Kerja · ${selectedLevel} · ${activeTierDef.label}`
                        : vocabSubMode === 'listening'
                          ? `Kuis Mendengar · JLPT ${selectedLevel}`
                          : `Kuis Kosakata · ${selectedLevel} · ${activeTierDef.label}`}
                  </p>
                  <p className="text-sm font-medium font-mono-num">
                    Skor Anda : {totalScore}% ({correctCount}/{totalQuestions})
                  </p>
                  <p className="text-sm font-medium font-mono-num">
                    Menyelesaikan {totalQuestions} soal
                  </p>
                  <p className="text-sm font-medium font-mono-num">
                    Bintang Diperoleh : {starsEarned}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleBackToMenu}
                    className="px-4 py-2 rounded-xs border border-[#E5E8EC] bg-white hover:bg-[#F3F6F8] text-[#333740] text-xs font-semibold transition-colors"
                  >
                    Menu Kuis
                  </button>
                  <button
                    type="button"
                    onClick={onOpenVocabularyList}
                    className="px-4 py-2 rounded-xs bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold transition-colors"
                  >
                    Buka Catatan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBeginSession(3)}
                    className="px-4 py-2 rounded-xs bg-[#B4BBC4] hover:bg-[#9CA4AF] text-white text-xs font-semibold transition-colors"
                  >
                    Uji Lagi
                  </button>
                  {hasTierSystem &&
                    selectedTier < 5 &&
                    selectedTier + 1 <= unlockedTier && (
                      <button
                        type="button"
                        onClick={() => handleSelectTier(selectedTier + 1)}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xs bg-[#F4B41A] hover:bg-[#E0A312] text-white text-xs font-semibold transition-colors"
                      >
                        <span>Lanjut ke Tingkat {selectedTier + 1}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                </div>
              </div>
            </div>
          )}

      {/* ================= 3. KUIS KANJI (PILIHAN + MENULIS) ================= */}
      {quizCategory === 'kanji' && hasStartedSession && !isFinished && (
        <>
          {!currentKanjiQuestion ? (
            <div className="bg-white border-[1.5px] border-[#F4B41A] p-10 text-center max-w-md mx-auto">
              <p className="text-base font-semibold text-[#333740]">
                Butuh minimal 4 kanji di level {selectedLevel} untuk memulai kuis
              </p>
            </div>
          ) : (
            <div className="max-w-xl lg:max-w-2xl mx-auto space-y-4">
              {/* Bar Skor */}
              <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono-num text-[#333740] font-semibold">
                  <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
                  <span>Skor : {totalScore}%</span>
                </div>

                <div className="flex items-center gap-2">
                  {currentKanjiQuestion.kind !== 'write' ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono-num text-xs font-semibold ${
                        timeLeft <= 3 && !hasAnsweredCurrent
                          ? 'bg-[#E84E40] text-white'
                          : 'bg-[#F3F6F8] text-[#333740]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{timeLeft} dtk</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E8F7F9] text-[#1C9FAF] text-xs font-semibold">
                      Tanpa batas waktu
                    </span>
                  )}
                  <span className="text-xs font-medium text-[#7B828E]">
                    Kanji {selectedLevel} · {activeTierDef.label}
                  </span>
                  <button
                    type="button"
                    onClick={handleStopSession}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E84E40] hover:bg-[#D54033] text-white text-xs font-semibold transition-colors"
                    title="Hentikan sesi kuis"
                  >
                    <Square className="w-3 h-3 fill-white" aria-hidden="true" />
                    <span>Hentikan</span>
                  </button>
                </div>
              </div>

              {/* Kartu Soal Kanji */}
              <div className="bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
                <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between">
                  <span>
                    {currentKanjiQuestion.kind === 'write'
                      ? 'Menulis Kanji'
                      : currentKanjiQuestion.kind === 'choice-reading'
                        ? 'Cara Baca Kanji'
                        : 'Arti Kanji'}
                  </span>
                  <span>
                    Soal {questionIndex + 1} / {totalQuestions}
                  </span>
                </div>

                {/* Indikator Waktu 10 Detik (hanya untuk soal pilihan ganda) */}
                {currentKanjiQuestion.kind !== 'write' && (
                  <div className="h-1 bg-[#F1F3F6]">
                    <div
                      className={`h-full transition-all duration-1000 linear ${
                        timeLeft <= 3 ? 'bg-[#E84E40]' : 'bg-[#1C9FAF]'
                      }`}
                      style={{ width: `${(timeLeft / QUESTION_TIME_LIMIT) * 100}%` }}
                    />
                  </div>
                )}

                <div className="p-6 space-y-5">
                  {currentKanjiQuestion.kind === 'write' ? (
                    /* SOAL MENULIS KANJI */
                    <div className="space-y-4">
                      <div className="text-center space-y-1.5">
                        <p className="text-xs font-semibold text-[#1C9FAF]">
                          Tuliskan kanji yang sesuai dengan arti & bacaan berikut:
                        </p>
                        <h3 className="text-2xl font-bold text-[#333740]">
                          {currentKanjiQuestion.target.meaning}
                        </h3>
                        <p className="text-xs text-[#7B828E] font-mono-num">
                          {formatKanjiReading(currentKanjiQuestion.target)} ·{' '}
                          {currentKanjiQuestion.target.strokes} goresan
                        </p>
                        <p className="text-[11px] text-[#7B828E]">
                          Petunjuk contoh: {currentKanjiQuestion.target.exampleReading} (
                          {currentKanjiQuestion.target.exampleMeaning})
                        </p>
                      </div>

                      {!writeChecked ? (
                        <div className="flex flex-col items-center gap-3">
                          {hasUsedRewrite && (
                            <span className="px-2.5 py-0.5 rounded bg-[#FFF7DF] border border-[#F4B41A]/60 text-[11px] font-semibold text-[#9A6E04]">
                              Kesempatan menulis ulang terakhir (0 tersisa setelah ini)
                            </span>
                          )}

                          <canvas
                            ref={canvasRef}
                            width={240}
                            height={240}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                            className="w-[220px] h-[220px] border-[1.5px] border-[#E5E8EC] bg-[#FAFBFD] touch-none cursor-crosshair"
                          />

                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <span className="text-xs font-mono-num text-[#7B828E] mr-1">
                              Goresan: {strokes.length}/{currentKanjiQuestion.target.strokes}
                            </span>
                            <button
                              type="button"
                              onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                              disabled={strokes.length === 0}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E5E8EC] text-xs font-medium text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40"
                            >
                              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Urung</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setStrokes([])}
                              disabled={strokes.length === 0}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E5E8EC] text-xs font-medium text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40"
                            >
                              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCheckWriting}
                              disabled={strokes.length === 0}
                              className="px-4 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold disabled:opacity-40"
                            >
                              Periksa Tulisan
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* HASIL PEMERIKSAAN OTOMATIS TULISAN KANJI */
                        <div className="space-y-4">
                          <div
                            className={`grid gap-3 mx-auto ${
                              writeOutcome !== null
                                ? 'grid-cols-2 max-w-sm'
                                : 'grid-cols-1 max-w-[180px]'
                            }`}
                          >
                            <div className="border border-[#E5E8EC] bg-[#FAFBFD] p-3 text-center space-y-1 flex flex-col justify-between">
                              <p className="text-[11px] font-semibold text-[#7B828E]">
                                Tulisan Anda
                              </p>
                              {snapshotUrl ? (
                                <img
                                  src={snapshotUrl}
                                  alt="Tulisan kanji Anda"
                                  className="w-28 h-28 mx-auto object-contain"
                                />
                              ) : (
                                <p className="text-xs text-[#E84E40] my-auto py-8">
                                  Tidak sempat ditulis
                                </p>
                              )}
                              <p className="text-[11px] font-mono-num text-[#7B828E]">
                                {strokes.length} goresan
                              </p>
                            </div>

                            {writeOutcome !== null && (
                              <div className="border border-[#1C9FAF]/40 bg-[#E8F7F9]/40 p-3 text-center space-y-1 flex flex-col justify-between">
                                <p className="text-[11px] font-semibold text-[#1C9FAF]">
                                  Kanji Benar
                                </p>
                                <div className="font-jp text-6xl text-[#333740] leading-none my-auto py-2">
                                  {currentKanjiQuestion.target.kanji}
                                </div>
                                <p className="text-[11px] font-mono-num text-[#7B828E]">
                                  {currentKanjiQuestion.target.strokes} goresan
                                </p>
                              </div>
                            )}
                          </div>

                          {autoCheckResult && (
                            <p
                              className={`text-xs text-center font-medium ${
                                autoCheckResult.isMatch
                                  ? 'text-[#1C9FAF]'
                                  : 'text-[#E84E40]'
                              }`}
                            >
                              {writeOutcome === null
                                ? 'Tulisan belum cocok dengan kanji yang diminta. Anda memiliki 1 kesempatan untuk menulis ulang.'
                                : autoCheckResult.feedback}
                            </p>
                          )}

                          {writeOutcome === null ? (
                            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={handleRewriteKanji}
                                disabled={hasUsedRewrite}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold disabled:opacity-40"
                              >
                                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Tulis Ulang (1 Kesempatan)</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleFinalizeWrongWriting}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#E5E8EC] text-[#4A505C] hover:bg-[#F3F6F8] text-xs font-semibold"
                              >
                                <span>Lihat Jawaban & Lanjut</span>
                              </button>
                            </div>
                          ) : (
                            <div className="pt-3 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-2">
                              {writeOutcome === 'correct' ? (
                                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#333740]">
                                  <span>Benar!</span>
                                  <span className="w-6 h-6 rounded-full bg-[#F4B41A] text-white inline-flex items-center justify-center">
                                    <Star className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs font-medium text-[#E84E40]">
                                  Kanji yang tepat: {currentKanjiQuestion.target.kanji} (
                                  {currentKanjiQuestion.target.exampleWord})
                                </span>
                              )}

                              <div className="flex items-center gap-2">
                                {hasUsedRewrite && writeOutcome === 'wrong' && (
                                  <button
                                    type="button"
                                    disabled
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E5E8EC] text-[11px] font-medium text-[#9AA1AC] cursor-not-allowed"
                                  >
                                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                    <span>Tulis Ulang (0/1)</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={handleNext}
                                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                                >
                                  <span>
                                    {questionIndex + 1 >= totalQuestions ? 'Selesai' : 'Lanjut'}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* SOAL PILIHAN GANDA KANJI */
                    <>
                      <div className="text-center space-y-2">
                        <h2 className="font-jp text-5xl font-normal text-[#333740]">
                          {currentKanjiQuestion.target.kanji}
                        </h2>
                        <p className="text-xs text-[#7B828E]">
                          {currentKanjiQuestion.kind === 'choice-reading'
                            ? `Arti: ${currentKanjiQuestion.target.meaning} — pilih cara bacanya`
                            : `Pilih arti yang tepat (${currentKanjiQuestion.target.strokes} goresan)`}
                        </p>
                      </div>

                      <div className="space-y-3">
                        {currentKanjiQuestion.choices.map((choice) => {
                          const isSelected = selectedId === choice.kanji;
                          const isCorrect =
                            choice.kanji === currentKanjiQuestion.target.kanji;
                          const showOutcome = selectedId !== null;

                          return (
                            <button
                              key={choice.kanji}
                              type="button"
                              disabled={showOutcome}
                              onClick={() =>
                                handleChoiceAnswer(
                                  choice.kanji,
                                  currentKanjiQuestion.target.kanji
                                )
                              }
                              className="w-full min-h-[44px] flex items-center gap-3 text-left px-3 py-2.5 rounded-lg border border-transparent hover:border-[#E5E8EC] hover:bg-[#FAFBFD] transition-colors group disabled:cursor-default disabled:hover:border-transparent disabled:hover:bg-transparent"
                            >
                              <span className="shrink-0">
                                {showOutcome && isCorrect ? (
                                  <span className="w-5 h-5 rounded-full bg-[#1C9FAF] text-white flex items-center justify-center">
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                ) : showOutcome && isSelected && !isCorrect ? (
                                  <span className="w-5 h-5 rounded-full bg-[#E84E40] text-white flex items-center justify-center">
                                    <X className="w-3.5 h-3.5" />
                                  </span>
                                ) : (
                                  <span className="w-5 h-5 rounded-full border border-[#9AA1AC] group-hover:border-[#1C9FAF] block" />
                                )}
                              </span>

                              <span
                                className={`text-sm leading-snug ${
                                  showOutcome && isCorrect
                                    ? 'font-semibold text-[#1C9FAF]'
                                    : showOutcome && isSelected && !isCorrect
                                      ? 'text-[#E84E40]'
                                      : 'text-[#4A505C] group-hover:text-[#333740]'
                                }`}
                              >
                                {currentKanjiQuestion.kind === 'choice-reading' ? (
                                  <span className="font-jp">
                                    {formatKanjiReading(choice)}
                                  </span>
                                ) : (
                                  choice.meaning
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {selectedId && (
                        <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                          {selectedId === currentKanjiQuestion.target.kanji ? (
                            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#333740]">
                              <span>Benar!</span>
                              <span className="w-6 h-6 rounded-full bg-[#F4B41A] text-white inline-flex items-center justify-center">
                                <Star
                                  className="w-3.5 h-3.5 fill-white"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-[#E84E40]">
                              {selectedId === '__TIMEOUT__' ? 'Waktu habis! ' : ''}
                              Jawaban benar:{' '}
                              {currentKanjiQuestion.kind === 'choice-reading'
                                ? formatKanjiReading(currentKanjiQuestion.target)
                                : currentKanjiQuestion.target.meaning}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={handleNext}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                          >
                            <span>
                              {questionIndex + 1 >= totalQuestions ? 'Selesai' : 'Lanjut'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={hasAnsweredCurrent ? handleNext : undefined}
                  className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide"
                >
                  {hasAnsweredCurrent
                    ? questionIndex + 1 >= totalQuestions
                      ? 'Menampilkan hasil...'
                      : 'Lanjut ke soal berikutnya...'
                    : currentKanjiQuestion.kind === 'write'
                      ? writeChecked && writeOutcome === null
                        ? 'Gunakan 1 kesempatan menulis ulang atau lihat jawaban'
                        : hasUsedRewrite
                          ? 'Kesempatan menulis ulang terakhir — periksa tulisan'
                          : 'Tulis kanji lalu periksa tulisan'
                      : 'Pilih jawaban'}
                </button>
              </div>

              {/* Progress Track */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-mono-num text-[#7B828E]">
                  <span>
                    {questionIndex + 1}/{totalQuestions}
                  </span>
                </div>
                <div className="relative h-1.5 bg-[#E2E6EB] rounded-full">
                  <div
                    className="h-full bg-[#1C9FAF] rounded-full transition-all duration-200"
                    style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
                    style={{ left: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= 4. KUIS KOSAKATA (DARI CATATAN N5–N1) ================= */}
      {quizCategory === 'vocab' && hasStartedSession && !isFinished && (
        <>
          {!currentVocabQuestion ? (
            <div className="bg-white border-[1.5px] border-[#F4B41A] p-10 text-center max-w-md mx-auto">
              <p className="text-base font-semibold text-[#333740]">
                Butuh minimal 4 kosakata di Catatan untuk level {selectedLevel}
              </p>
              <p className="text-sm text-[#7B828E] mt-1">
                Kembali ke Menu Kuis untuk memilih level JLPT lain atau periksa daftar kosakata di menu Catatan.
              </p>
            </div>
          ) : (
            <div className="max-w-xl lg:max-w-2xl mx-auto space-y-4">
              {/* Bar Skor & Tombol Hentikan */}
              <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono-num text-[#333740] font-semibold">
                  <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
                  <span>Skor : {totalScore}%</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono-num text-xs font-semibold ${
                      timeLeft <= 3 && !selectedId
                        ? 'bg-[#E84E40] text-white'
                        : 'bg-[#F3F6F8] text-[#333740]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{timeLeft} dtk</span>
                  </span>

                  <span className="text-xs font-medium text-[#7B828E]">
                    {vocabSubMode === 'listening'
                      ? `Mendengar ${selectedLevel}`
                      : `Kosakata ${selectedLevel} · ${activeTierDef.label}`}
                  </span>

                  <button
                    type="button"
                    onClick={handleStopSession}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E84E40] hover:bg-[#D54033] text-white text-xs font-semibold transition-colors"
                    title="Hentikan sesi kuis"
                  >
                    <Square className="w-3 h-3 fill-white" aria-hidden="true" />
                    <span>Hentikan</span>
                  </button>
                </div>
              </div>

              {/* Kartu Soal Kosakata */}
              <div className="bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
                <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between">
                  <span>
                    {vocabSubMode === 'listening'
                      ? `Mendengar JLPT ${selectedLevel}`
                      : `Kosakata JLPT ${selectedLevel} · ${activeTierDef.label}`}
                  </span>
                  <span>
                    Soal {questionIndex + 1} / {totalQuestions}
                  </span>
                </div>

                {/* Indikator Waktu 10 Detik */}
                <div className="h-1 bg-[#F1F3F6]">
                  <div
                    className={`h-full transition-all duration-1000 linear ${
                      timeLeft <= 3 ? 'bg-[#E84E40]' : 'bg-[#1C9FAF]'
                    }`}
                    style={{ width: `${(timeLeft / QUESTION_TIME_LIMIT) * 100}%` }}
                  />
                </div>

                <div className="p-6 space-y-5">
                  {vocabSubMode === 'meaning' ? (
                    <div className="text-center space-y-2">
                      <h2 className="font-jp text-3xl sm:text-4xl font-normal text-[#333740]">
                        {currentVocabQuestion.promptCard.japanese}
                      </h2>
                      <p className="text-xs text-[#7B828E] font-mono-num">
                        {currentVocabQuestion.promptCard.reading !==
                        currentVocabQuestion.promptCard.japanese
                          ? `${currentVocabQuestion.promptCard.reading} · `
                          : ''}
                        {currentVocabQuestion.promptCard.romaji}
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-2 space-y-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(
                            currentVocabQuestion.promptCard.reading ||
                              currentVocabQuestion.promptCard.japanese,
                            slowAudio
                          )
                        }
                        className="w-14 h-14 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white inline-flex items-center justify-center"
                        title="Putar audio"
                        aria-label="Putar audio bahasa Jepang"
                      >
                        <Volume2 className="w-6 h-6" />
                      </button>
                      <p className="text-xs text-[#7B828E]">
                        {selectedId
                          ? `${currentVocabQuestion.promptCard.japanese} (${currentVocabQuestion.promptCard.romaji})`
                          : 'Dengarkan dan pilih frasa yang tepat'}
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {currentVocabQuestion.choices.map((choice) => {
                      const isSelected = selectedId === choice.id;
                      const isCorrect =
                        choice.id === currentVocabQuestion.promptCard.id;
                      const showOutcome = selectedId !== null;

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={showOutcome}
                          onClick={() =>
                            handleChoiceAnswer(
                              choice.id,
                              currentVocabQuestion.promptCard.id
                            )
                          }
                          className="w-full min-h-[44px] flex items-center gap-3 text-left px-3 py-2.5 rounded-lg border border-transparent hover:border-[#E5E8EC] hover:bg-[#FAFBFD] transition-colors group disabled:cursor-default disabled:hover:border-transparent disabled:hover:bg-transparent"
                        >
                          <span className="shrink-0">
                            {showOutcome && isCorrect ? (
                              <span className="w-5 h-5 rounded-full bg-[#1C9FAF] text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : showOutcome && isSelected && !isCorrect ? (
                              <span className="w-5 h-5 rounded-full bg-[#E84E40] text-white flex items-center justify-center">
                                <X className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="w-5 h-5 rounded-full border border-[#9AA1AC] group-hover:border-[#1C9FAF] block" />
                            )}
                          </span>

                          <span
                            className={`text-sm leading-snug ${
                              showOutcome && isCorrect
                                ? 'font-semibold text-[#1C9FAF]'
                                : showOutcome && isSelected && !isCorrect
                                  ? 'text-[#E84E40]'
                                  : 'text-[#4A505C] group-hover:text-[#333740]'
                            }`}
                          >
                            {vocabSubMode === 'meaning' ? (
                              choice.meaning
                            ) : (
                              <>
                                <span className="font-jp font-semibold text-[#333740]">
                                  {choice.japanese}
                                </span>{' '}
                                <span className="text-xs text-[#7B828E]">
                                  — {choice.meaning}
                                </span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedId && (
                    <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                      {selectedId === currentVocabQuestion.promptCard.id ? (
                        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#333740]">
                          <span>Benar!</span>
                          <span className="w-6 h-6 rounded-full bg-[#F4B41A] text-white inline-flex items-center justify-center">
                            <Star
                              className="w-3.5 h-3.5 fill-white"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[#E84E40]">
                          {selectedId === '__TIMEOUT__' ? 'Waktu habis! ' : ''}
                          Jawaban benar: {currentVocabQuestion.promptCard.meaning}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                      >
                        <span>
                          {questionIndex + 1 >= totalQuestions ? 'Selesai' : 'Lanjut'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={selectedId ? handleNext : undefined}
                  className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide"
                >
                  {selectedId
                    ? questionIndex + 1 >= totalQuestions
                      ? 'Menampilkan hasil...'
                      : 'Lanjut ke soal berikutnya...'
                    : 'Pilih jawaban'}
                </button>
              </div>

              {/* Progress Track */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-mono-num text-[#7B828E]">
                  <span>
                    {questionIndex + 1}/{totalQuestions}
                  </span>
                </div>
                <div className="relative h-1.5 bg-[#E2E6EB] rounded-full">
                  <div
                    className="h-full bg-[#1C9FAF] rounded-full transition-all duration-200"
                    style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
                    style={{ left: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= 5. KUIS KATA KERJA (PER LEVEL N5–N1) ================= */}
      {quizCategory === 'verb' && hasStartedSession && !isFinished && (
        <>
          {!currentVerbQuestion ? (
            <div className="bg-white border-[1.5px] border-[#F4B41A] p-10 text-center max-w-md mx-auto">
              <p className="text-base font-semibold text-[#333740]">
                Butuh minimal 4 kata kerja di level {selectedLevel} untuk memulai kuis
              </p>
            </div>
          ) : (
            <div className="max-w-xl lg:max-w-2xl mx-auto space-y-4">
              {/* Bar Skor & Tombol Hentikan */}
              <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono-num text-[#333740] font-semibold">
                  <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
                  <span>Skor : {totalScore}%</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono-num text-xs font-semibold ${
                      timeLeft <= 3 && !selectedId
                        ? 'bg-[#E84E40] text-white'
                        : 'bg-[#F3F6F8] text-[#333740]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{timeLeft} dtk</span>
                  </span>

                  <span className="text-xs font-medium text-[#7B828E]">
                    Kata Kerja {selectedLevel} · {activeTierDef.label}
                  </span>

                  <button
                    type="button"
                    onClick={handleStopSession}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E84E40] hover:bg-[#D54033] text-white text-xs font-semibold transition-colors"
                    title="Hentikan sesi kuis"
                  >
                    <Square className="w-3 h-3 fill-white" aria-hidden="true" />
                    <span>Hentikan</span>
                  </button>
                </div>
              </div>

              {/* Kartu Soal Kata Kerja */}
              <div className="bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
                <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between">
                  <span>
                    {currentVerbQuestion.kind === 'masu'
                      ? 'Bentuk Sopan (-masu)'
                      : currentVerbQuestion.kind === 'te'
                        ? 'Bentuk Sambung (-te)'
                        : 'Arti Kata Kerja'}
                  </span>
                  <span>
                    Soal {questionIndex + 1} / {totalQuestions}
                  </span>
                </div>

                {/* Indikator Waktu 10 Detik */}
                <div className="h-1 bg-[#F1F3F6]">
                  <div
                    className={`h-full transition-all duration-1000 linear ${
                      timeLeft <= 3 ? 'bg-[#E84E40]' : 'bg-[#1C9FAF]'
                    }`}
                    style={{ width: `${(timeLeft / QUESTION_TIME_LIMIT) * 100}%` }}
                  />
                </div>

                <div className="p-6 space-y-5">
                  <div className="text-center space-y-2">
                    <h2 className="font-jp text-3xl sm:text-4xl font-normal text-[#333740]">
                      {currentVerbQuestion.target.dictionary}
                    </h2>
                    <p className="text-xs text-[#7B828E] font-mono-num">
                      {currentVerbQuestion.target.reading !==
                      currentVerbQuestion.target.dictionary
                        ? `${currentVerbQuestion.target.reading} · `
                        : ''}
                      {currentVerbQuestion.target.romaji} · Kelompok{' '}
                      {currentVerbQuestion.target.group}
                    </p>
                    <p className="text-xs font-semibold text-[#1C9FAF]">
                      {currentVerbQuestion.kind === 'masu'
                        ? 'Pilih bentuk sopan (-masu) yang tepat:'
                        : currentVerbQuestion.kind === 'te'
                          ? 'Pilih bentuk -te yang tepat:'
                          : 'Pilih arti kata kerja yang tepat:'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {currentVerbQuestion.choices.map((choice) => {
                      const isSelected = selectedId === choice.id;
                      const isCorrect =
                        choice.id === currentVerbQuestion.target.id;
                      const showOutcome = selectedId !== null;
                      const choiceLabel =
                        currentVerbQuestion.kind === 'masu'
                          ? choice.masuForm
                          : currentVerbQuestion.kind === 'te'
                            ? choice.teForm
                            : choice.meaning;

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={showOutcome}
                          onClick={() =>
                            handleChoiceAnswer(
                              choice.id,
                              currentVerbQuestion.target.id
                            )
                          }
                          className="w-full min-h-[44px] flex items-center gap-3 text-left px-3 py-2.5 rounded-lg border border-transparent hover:border-[#E5E8EC] hover:bg-[#FAFBFD] transition-colors group disabled:cursor-default disabled:hover:border-transparent disabled:hover:bg-transparent"
                        >
                          <span className="shrink-0">
                            {showOutcome && isCorrect ? (
                              <span className="w-5 h-5 rounded-full bg-[#1C9FAF] text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : showOutcome && isSelected && !isCorrect ? (
                              <span className="w-5 h-5 rounded-full bg-[#E84E40] text-white flex items-center justify-center">
                                <X className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="w-5 h-5 rounded-full border border-[#9AA1AC] group-hover:border-[#1C9FAF] block" />
                            )}
                          </span>

                          <span
                            className={`text-sm leading-snug ${
                              currentVerbQuestion.kind !== 'meaning' ? 'font-jp' : ''
                            } ${
                              showOutcome && isCorrect
                                ? 'font-semibold text-[#1C9FAF]'
                                : showOutcome && isSelected && !isCorrect
                                  ? 'text-[#E84E40]'
                                  : 'text-[#4A505C] group-hover:text-[#333740]'
                            }`}
                          >
                            {choiceLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedId && (
                    <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                      {selectedId === currentVerbQuestion.target.id ? (
                        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#333740]">
                          <span>Benar!</span>
                          <span className="w-6 h-6 rounded-full bg-[#F4B41A] text-white inline-flex items-center justify-center">
                            <Star
                              className="w-3.5 h-3.5 fill-white"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[#E84E40]">
                          {selectedId === '__TIMEOUT__' ? 'Waktu habis! ' : ''}
                          Jawaban benar:{' '}
                          {currentVerbQuestion.kind === 'masu'
                            ? currentVerbQuestion.target.masuForm
                            : currentVerbQuestion.kind === 'te'
                              ? currentVerbQuestion.target.teForm
                              : currentVerbQuestion.target.meaning}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                      >
                        <span>
                          {questionIndex + 1 >= totalQuestions ? 'Selesai' : 'Lanjut'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={selectedId ? handleNext : undefined}
                  className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide"
                >
                  {selectedId
                    ? questionIndex + 1 >= totalQuestions
                      ? 'Menampilkan hasil...'
                      : 'Lanjut ke soal berikutnya...'
                    : 'Pilih jawaban'}
                </button>
              </div>

              {/* Progress Track */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-mono-num text-[#7B828E]">
                  <span>
                    {questionIndex + 1}/{totalQuestions}
                  </span>
                </div>
                <div className="relative h-1.5 bg-[#E2E6EB] rounded-full">
                  <div
                    className="h-full bg-[#1C9FAF] rounded-full transition-all duration-200"
                    style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
                    style={{ left: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
        </>
      )}
    </section>
  );
};
