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
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem } from '../types/flashcard';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { JLPT_QUESTIONS_BY_LEVEL } from '../data/jlptQuestions';
import { playTone, speakJapanese } from '../utils/speech';
import {
  evaluateKanjiDrawing,
  KanjiCheckResult,
  StrokePoint,
} from '../utils/kanjiMatcher';

interface QuizModeProps {
  cards: Flashcard[];
  customKanji?: KanjiItem[];
  slowAudio: boolean;
  soundEffects: boolean;
  onOpenVocabularyList: () => void;
  onEarnStars: (stars: number) => void;
  onSessionLockChange?: (locked: boolean) => void;
}

type QuizCategory = 'kanji' | 'vocab' | 'jlpt';
type VocabSubMode = 'meaning' | 'listening';

interface KanjiQuizQuestion {
  kind: 'choice-meaning' | 'choice-reading' | 'write';
  target: KanjiItem;
  choices: KanjiItem[];
}

interface TierProgressEntry {
  unlockedTier: number;
  bestScores: Record<number, number>;
}

type TierProgressMap = Record<string, TierProgressEntry>;

const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const QUESTION_TIME_LIMIT = 10;
const PASSING_SCORE_PERCENT = 85;
const STORAGE_TIER_PROGRESS_KEY = 'kotonoha_quiz_tier_progress_v1';

const TIER_DEFINITIONS = [
  { tier: 1, label: 'Tingkat 1', targetQuestions: 5 },
  { tier: 2, label: 'Tingkat 2', targetQuestions: 10 },
  { tier: 3, label: 'Tingkat 3', targetQuestions: 20 },
  { tier: 4, label: 'Tingkat 4', targetQuestions: 40 },
  { tier: 5, label: 'Tingkat 5', targetQuestions: 80 },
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
  onOpenVocabularyList,
  onEarnStars,
  onSessionLockChange,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [hasStartedSession, setHasStartedSession] = useState(false);
  const [quizCategory, setQuizCategory] = useState<QuizCategory>('kanji');
  const [selectedLevel, setSelectedLevel] = useState<JlptLevel>('N5');
  const [vocabSubMode, setVocabSubMode] = useState<VocabSubMode>('meaning');
  const [selectedTier, setSelectedTier] = useState<number>(1);

  const [tierProgress, setTierProgress] = useState<TierProgressMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TIER_PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Fallback
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_TIER_PROGRESS_KEY, JSON.stringify(tierProgress));
  }, [tierProgress]);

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

  const jlptQuestions = useMemo(() => {
    return JLPT_QUESTIONS_BY_LEVEL[selectedLevel];
  }, [selectedLevel]);

  const hasTierSystem =
    quizCategory === 'kanji' ||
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
    ? activeTierDef.targetQuestions
    : 10;

  const activePoolLength =
    quizCategory === 'kanji'
      ? kanjiPool.length
      : quizCategory === 'vocab'
        ? vocabPool.length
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

  const totalScore =
    totalQuestions > 0 ? Math.floor((correctCount * 100) / totalQuestions) : 0;
  const passedCurrentTier = totalScore >= PASSING_SCORE_PERCENT;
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
    if (hasTierSystem && totalQuestions > 0) {
      const finalPercent = Math.floor((finalCorrect * 100) / totalQuestions);
      setTierProgress((prev) => {
        const current = prev[tierProgressKey] ?? {
          unlockedTier: 1,
          bestScores: {},
        };
        const prevBest = current.bestScores[selectedTier] ?? 0;
        const nextBest = Math.max(prevBest, finalPercent);
        const nextUnlocked =
          finalPercent >= PASSING_SCORE_PERCENT && selectedTier < 5
            ? Math.max(current.unlockedTier, selectedTier + 1)
            : current.unlockedTier;

        return {
          ...prev,
          [tierProgressKey]: {
            unlockedTier: nextUnlocked,
            bestScores: {
              ...current.bestScores,
              [selectedTier]: nextBest,
            },
          },
        };
      });
    }
    setIsFinished(true);
  };

  const handleOpenSetFromMenu = (cat: QuizCategory, subMode?: VocabSubMode) => {
    if (isSessionLocked) return;
    const isTierCat = cat === 'kanji' || (cat === 'vocab' && subMode === 'meaning');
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
  };

  const handleSelectTier = (tier: number) => {
    if (isSessionLocked || tier > unlockedTier) return;
    setSelectedTier(tier);
    setHasStartedSession(false);
    resetQuizState(0);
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
    if (isSessionLocked) return;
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
    seed,
    vocabSubMode,
    isMenuOpen,
    hasStartedSession,
  ]);

  const hasAnsweredCurrent =
    selectedId !== null || (writeChecked && writeOutcome !== null);

  const isWriteQuestion =
    quizCategory === 'kanji' && currentKanjiQuestion?.kind === 'write';

  const isTimerActive =
    !isMenuOpen &&
    hasStartedSession &&
    !isFinished &&
    quizCategory !== 'jlpt' &&
    !isWriteQuestion &&
    ((quizCategory === 'kanji' && Boolean(currentKanjiQuestion)) ||
      (quizCategory === 'vocab' && Boolean(currentVocabQuestion))) &&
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
    <section className="max-w-3xl mx-auto space-y-5">
      {isMenuOpen ? (
        /* ================= MENU UTAMA KUIS (GAYA KARTU BERMAIN) ================= */
        <div className="max-w-md sm:max-w-xl mx-auto relative overflow-hidden rounded-[30px] border-4 border-white bg-gradient-to-b from-[#45A8F5] via-[#3796EC] to-[#2A82DC] shadow-[0_14px_34px_rgba(39,130,220,0.22)] px-4 pt-4 pb-14 sm:px-6 sm:pt-5 sm:pb-16">
          {/* Awan latar lembut */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 -right-6 w-36 h-20 rounded-full bg-white/15 blur-[1px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-44 -left-8 w-32 h-16 rounded-full bg-white/12"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-24 -right-6 w-28 h-14 rounded-full bg-white/12"
          />

          <div className="relative z-10 space-y-4">
            {/* Bar Atas: Avatar + Judul & Pemilih Level JLPT N5-N1 */}
            <div className="bg-[#CBEFFF] border-2 border-white/80 rounded-full px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2.5 pl-0.5">
                <div className="w-8 h-8 rounded-full bg-[#FFE6D5] border-2 border-[#0F2B46] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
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
                <span className="text-xs sm:text-sm font-extrabold text-[#0F2B46] whitespace-nowrap">
                  Kotonoha Kuis
                </span>
              </div>

              <div
                className="flex items-center gap-0.5 bg-[#FDE047] border border-[#0F2B46]/20 rounded-full p-0.5"
                role="group"
                aria-label="Pilih level JLPT"
              >
                {JLPT_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleChangeLevel(lvl)}
                    className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                      selectedLevel === lvl
                        ? 'bg-[#0F2B46] text-[#FDE047]'
                        : 'text-[#0F2B46]/80 hover:text-[#0F2B46]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Kartu Hero Selamat Datang */}
            <div className="relative rounded-[26px] bg-gradient-to-br from-[#9CE9F6] via-[#7DE1F2] to-[#56CFE9] border-2 border-[#0F2B46] shadow-[0_5px_0_#0F2B46] px-5 py-5 sm:px-6 sm:py-6 flex items-center justify-between gap-3 overflow-hidden">
              <div className="space-y-1.5 z-10 max-w-[58%]">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2B46] leading-tight text-balance">
                  Ayo Latihan Kuis!
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#134666]">
                  Level aktif: JLPT {selectedLevel}
                </p>
              </div>

              {/* Ilustrasi Trio Maskot Belajar */}
              <div className="shrink-0 w-32 h-24 sm:w-40 sm:h-28 -my-2">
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

            {/* Grid 2x2 Kartu Pilihan Kuis */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 pt-1">
              {/* 1. Kuis Kanji */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('kanji')}
                className="rounded-[24px] bg-[#E8F6FF] hover:bg-[#DCF1FF] border-2 border-[#0F2B46] shadow-[0_5px_0_#0F2B46] active:translate-y-1 active:shadow-[0_1px_0_#0F2B46] transition-all p-4 sm:p-5 flex flex-col items-center justify-between text-center min-h-[168px] sm:min-h-[188px] group"
              >
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-extrabold text-[#0F2B46]">
                    Kuis Kanji
                  </p>
                  <p className="text-[11px] font-semibold text-[#476480] font-mono-num">
                    5 Tingkat · {kanjiPool.length} kanji
                  </p>
                </div>

                <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform">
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
                className="rounded-[24px] bg-[#F1FAE9] hover:bg-[#E7F7D8] border-2 border-[#0F2B46] shadow-[0_5px_0_#0F2B46] active:translate-y-1 active:shadow-[0_1px_0_#0F2B46] transition-all p-4 sm:p-5 flex flex-col items-center justify-between text-center min-h-[168px] sm:min-h-[188px] group"
              >
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-extrabold text-[#0F2B46]">
                    Kuis Kosakata
                  </p>
                  <p className="text-[11px] font-semibold text-[#476480] font-mono-num">
                    5 Tingkat · {vocabPool.length} kata
                  </p>
                </div>

                <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    {/* Blok Atas */}
                    <rect x="33" y="14" width="30" height="30" rx="6" fill="#22C5D4" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="48" y="36" textAnchor="middle" fill="#0F2B46" fontSize="18" fontWeight="700">
                      あ
                    </text>
                    {/* Blok Kiri Bawah */}
                    <rect x="16" y="48" width="30" height="30" rx="6" fill="#F9735B" stroke="#0F2B46" strokeWidth="2.5" />
                    <text x="31" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700">
                      い
                    </text>
                    {/* Blok Kanan Bawah */}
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
                className="rounded-[24px] bg-[#F4EEFF] hover:bg-[#ECE2FF] border-2 border-[#0F2B46] shadow-[0_5px_0_#0F2B46] active:translate-y-1 active:shadow-[0_1px_0_#0F2B46] transition-all p-4 sm:p-5 flex flex-col items-center justify-between text-center min-h-[168px] sm:min-h-[188px] group"
              >
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-extrabold text-[#0F2B46]">
                    Kuis Mendengar
                  </p>
                  <p className="text-[11px] font-semibold text-[#476480] font-mono-num">
                    {vocabPool.length} kata · Mode Audio
                  </p>
                </div>

                <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    {/* Buku Terbuka */}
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
                    {/* Ikon Gelombang Suara */}
                    <circle cx="65" cy="50" r="8" fill="#1C9FAF" stroke="#0F2B46" strokeWidth="2" />
                    <path
                      d="M63 47l4 3-4 3z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
              </button>

              {/* 4. Kuis Soal JLPT */}
              <button
                type="button"
                onClick={() => handleOpenSetFromMenu('jlpt')}
                className="rounded-[24px] bg-[#FFF2E4] hover:bg-[#FFE8D1] border-2 border-[#0F2B46] shadow-[0_5px_0_#0F2B46] active:translate-y-1 active:shadow-[0_1px_0_#0F2B46] transition-all p-4 sm:p-5 flex flex-col items-center justify-between text-center min-h-[168px] sm:min-h-[188px] group"
              >
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-extrabold text-[#0F2B46]">
                    Kuis Soal JLPT
                  </p>
                  <p className="text-[11px] font-semibold text-[#476480] font-mono-num">
                    Paket Soal {selectedLevel}
                  </p>
                </div>

                <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
                    {/* Teman Belajar Pink */}
                    <ellipse cx="36" cy="54" rx="18" ry="15" fill="#F472B6" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="31" cy="52" r="2.2" fill="#0F2B46" />
                    <circle cx="41" cy="52" r="2.2" fill="#0F2B46" />
                    {/* Teman Belajar Kuning */}
                    <ellipse cx="62" cy="64" rx="19" ry="16" fill="#FACC15" stroke="#0F2B46" strokeWidth="2.5" />
                    <circle cx="57" cy="62" r="2.2" fill="#0F2B46" />
                    <circle cx="67" cy="62" r="2.2" fill="#0F2B46" />
                    {/* Lencana N5 */}
                    <rect x="40" y="18" width="32" height="18" rx="6" fill="#FFFFFF" stroke="#0F2B46" strokeWidth="2" />
                    <text x="56" y="31" textAnchor="middle" fill="#0F2B46" fontSize="11" fontWeight="800">
                      {selectedLevel}
                    </text>
                  </svg>
                </div>
              </button>
            </div>
          </div>

          {/* Hiasan Rumput & Bunga Bawah Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-11 overflow-hidden"
          >
            <svg
              viewBox="0 0 400 44"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                d="M0 24 Q100 6 200 22 T400 18 L400 44 L0 44 Z"
                fill="#7ED356"
              />
              <circle cx="34" cy="24" r="5" fill="#FFFFFF" />
              <circle cx="34" cy="24" r="2" fill="#FACC15" />
              <circle cx="115" cy="28" r="4.5" fill="#FFFFFF" />
              <circle cx="115" cy="28" r="1.8" fill="#FACC15" />
              <circle cx="290" cy="25" r="5" fill="#FFFFFF" />
              <circle cx="290" cy="25" r="2" fill="#FACC15" />
              <circle cx="360" cy="26" r="4.5" fill="#FFFFFF" />
              <circle cx="360" cy="26" r="1.8" fill="#FACC15" />
            </svg>
          </div>
        </div>
      ) : (
        <>
          {/* Bar Navigasi Kembali ke Menu */}
          <div className="bg-white border border-[#E5E8EC] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E5E8EC] hover:border-[#1C9FAF] text-xs font-semibold text-[#333740] hover:text-[#1C9FAF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-[#E5E8EC] disabled:hover:text-[#333740]"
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
                    : 'Kuis Soal JLPT'}
              </span>
            </div>

            <span className="text-xs font-semibold text-[#7B828E]">
              JLPT {selectedLevel}
            </span>
          </div>

          {/* ================= 1. KUIS SOAL JLPT (KOSONG UNTUK NANTI) ================= */}
          {quizCategory === 'jlpt' && (
            <div className="bg-white border-[1.5px] border-[#F4B41A]">
              <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 text-center tracking-wide">
                Kuis Soal JLPT {selectedLevel}
              </div>
              <div className="p-10 text-center space-y-3">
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
            <div className="space-y-5">
              {hasTierSystem && (
                <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#333740]">
                        Pilih Tingkat Kuis ({selectedLevel})
                      </h3>
                      <p className="text-xs text-[#7B828E]">
                        Raih skor minimal {PASSING_SCORE_PERCENT}% untuk membuka tingkat berikutnya.
                      </p>
                    </div>
                    <span className="text-xs font-mono-num font-semibold text-[#1C9FAF]">
                      Terbuka: {unlockedTier}/5
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    {TIER_DEFINITIONS.map((t) => {
                      const isLocked = t.tier > unlockedTier;
                      const isSelected = selectedTier === t.tier;
                      const best = currentTierProgress.bestScores[t.tier];
                      const hasPassed =
                        best !== undefined && best >= PASSING_SCORE_PERCENT;
                      const availableForTier = Math.min(
                        t.targetQuestions,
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
                              {availableForTier < t.targetQuestions &&
                              activePoolLength >= 4
                                ? `${availableForTier}/${t.targetQuestions} Soal`
                                : `${t.targetQuestions} Soal`}
                            </p>
                            <p className="text-[11px] leading-tight text-[#7B828E]">
                              {isLocked
                                ? `Butuh ≥${PASSING_SCORE_PERCENT}% di Tingkat ${t.tier - 1}`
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

              <div className="max-w-lg mx-auto bg-white border-[1.5px] border-[#F4B41A]">
                <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between">
                  <span>
                    {quizCategory === 'kanji'
                      ? `Kuis Kanji JLPT ${selectedLevel} · ${activeTierDef.label}`
                      : vocabSubMode === 'listening'
                        ? `Kuis Mendengar JLPT ${selectedLevel}`
                        : `Kuis Kosakata JLPT ${selectedLevel} · ${activeTierDef.label}`}
                  </span>
                  <span>{totalQuestions} Soal</span>
                </div>

                {!isSetPlayable ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-base font-semibold text-[#333740]">
                      Butuh minimal 4 {quizCategory === 'kanji' ? 'kanji' : 'kosakata'} di
                      level {selectedLevel} untuk memulai kuis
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

          {/* ================= 2. HASIL KUIS KANJI / KOSAKATA ================= */}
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
                <h2 className="text-2xl font-medium text-[#333740]">
                  {hasTierSystem
                    ? passedCurrentTier
                      ? 'Selamat, Syarat Terpenuhi!'
                      : 'Belum Memenuhi Syarat'
                    : 'Selamat!'}
                </h2>

                <div className="bg-[#1C9FAF] text-white px-6 py-7 rounded-xs shadow-sm space-y-3.5 text-left max-w-xs mx-auto">
                  <p className="text-xs uppercase tracking-wider text-white/80">
                    {quizCategory === 'kanji'
                      ? `Kuis Kanji · ${selectedLevel} · ${activeTierDef.label}`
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

                {hasTierSystem && (
                  <div
                    className={`max-w-sm mx-auto px-4 py-3 rounded border text-xs leading-relaxed ${
                      passedCurrentTier
                        ? 'bg-[#E8F7F9] border-[#1C9FAF]/40 text-[#0F4C5C]'
                        : 'bg-[#FFF5F4] border-[#E84E40]/35 text-[#B42318]'
                    }`}
                  >
                    {passedCurrentTier ? (
                      selectedTier < 5 ? (
                        <span>
                          Skor Anda mencapai ≥{PASSING_SCORE_PERCENT}%. Tingkat{' '}
                          {selectedTier + 1} kini telah terbuka!
                        </span>
                      ) : (
                        <span>
                          Luar biasa! Anda telah menuntaskan seluruh 5 tingkat untuk
                          JLPT {selectedLevel}.
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-start gap-2 text-left">
                        <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Skor di bawah {PASSING_SCORE_PERCENT}% ({totalScore}%).{' '}
                          {selectedTier < 5
                            ? `Tingkat ${selectedTier + 1} tetap terkunci hingga Anda meraih skor minimal ${PASSING_SCORE_PERCENT}% pada Tingkat ${selectedTier}.`
                            : `Raih minimal ${PASSING_SCORE_PERCENT}% untuk menuntaskan tingkat ini.`}
                        </span>
                      </span>
                    )}
                  </div>
                )}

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
            <div className="max-w-lg mx-auto space-y-4">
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
                              className="w-full flex items-start gap-3 text-left py-1.5 group disabled:cursor-default"
                            >
                              <span className="mt-0.5 shrink-0">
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
            <div className="max-w-lg mx-auto space-y-4">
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
                          className="w-full flex items-start gap-3 text-left py-1.5 group disabled:cursor-default"
                        >
                          <span className="mt-0.5 shrink-0">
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
        </>
      )}
    </section>
  );
};
