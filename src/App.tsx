import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppView,
  Flashcard,
  JlptLevel,
  KanjiItem,
  StudySettings,
} from './types/flashcard';
import { DECK_CATEGORIES, INITIAL_JAPANESE_DECKS } from './data/japaneseDecks';
import { TopBar } from './components/TopBar';
import { HomeProgressDashboard } from './components/HomeProgressDashboard';
import { KanaLab } from './components/KanaLab';
import { DecksLibrary } from './components/DecksLibrary';
import { QuizMode } from './components/QuizMode';
import { CardModal } from './components/CardModal';
import retryNihongoLogo from './assets/retry-nihongo-logo.png';
import {
  computeUnlockedLevels,
  DEFAULT_UNLOCKED_LEVELS,
  JLPT_LEVELS_ORDERED,
  QuizHistoryCategory,
  QuizHistoryEntry,
  SingleQuizScoresMap,
  STORAGE_QUIZ_HISTORY_KEY,
  STORAGE_SINGLE_QUIZ_SCORES_KEY,
  STORAGE_TIER_PROGRESS_KEY,
  STORAGE_UNLOCKED_LEVELS_KEY,
  TierProgressMap,
  UnlockedLevelsMap,
} from './utils/levelProgress';

const STORAGE_CARDS_KEY = 'kotonoha_cards_id_v1';
const STORAGE_CUSTOM_KANJI_KEY = 'kotonoha_custom_kanji_v1';
const STORAGE_SETTINGS_KEY = 'kotonoha_settings_v2';
const STORAGE_STARS_KEY = 'kotonoha_stars_v1';

const VIEW_ORDER: AppView[] = ['study', 'courses', 'notebook', 'quiz'];

const DEFAULT_SETTINGS: StudySettings = {
  showFurigana: true,
  showRomaji: true,
  showPitchAccent: true,
  slowAudio: false,
  soundEffects: true,
};

export function App() {
  const [cards, setCards] = useState<Flashcard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CARDS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const synced = parsed.map((c: Flashcard) =>
            c.id === 'jp-33' && c.level === 'JLPT N5'
              ? { ...c, level: 'JLPT N4' }
              : c
          );
          const existingIds = new Set(synced.map((c: Flashcard) => c.id));
          const missing = INITIAL_JAPANESE_DECKS.filter(
            (c) => !existingIds.has(c.id)
          );
          return missing.length > 0 ? [...synced, ...missing] : synced;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_JAPANESE_DECKS;
  });

  const [settings] = useState<StudySettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_SETTINGS;
  });

  const [starsEarned, setStarsEarned] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STARS_KEY);
      if (saved) return Number(saved) || 0;
    } catch {
      // Fallback
    }
    return 0;
  });

  const [activeView, setActiveView] = useState<AppView>('study');
  const [isQuizSessionLocked, setIsQuizSessionLocked] = useState(false);
  const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');
  const [transitionCount, setTransitionCount] = useState(0);

  const [customKanji, setCustomKanji] = useState<KanjiItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_KANJI_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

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

  const [singleQuizScores, setSingleQuizScores] = useState<SingleQuizScoresMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SINGLE_QUIZ_SCORES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Fallback
    }
    return {};
  });

  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUIZ_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [unlockedLevels, setUnlockedLevels] = useState<UnlockedLevelsMap>(() => {
    try {
      const savedUnlocked = localStorage.getItem(STORAGE_UNLOCKED_LEVELS_KEY);
      const parsedUnlocked = savedUnlocked ? JSON.parse(savedUnlocked) : undefined;
      const savedTier = localStorage.getItem(STORAGE_TIER_PROGRESS_KEY);
      const parsedTier = savedTier ? JSON.parse(savedTier) : {};
      const savedSingle = localStorage.getItem(STORAGE_SINGLE_QUIZ_SCORES_KEY);
      const parsedSingle = savedSingle ? JSON.parse(savedSingle) : {};
      return computeUnlockedLevels(
        parsedTier && typeof parsedTier === 'object' ? parsedTier : {},
        parsedSingle && typeof parsedSingle === 'object' ? parsedSingle : {},
        parsedUnlocked && typeof parsedUnlocked === 'object'
          ? parsedUnlocked
          : DEFAULT_UNLOCKED_LEVELS
      );
    } catch {
      return DEFAULT_UNLOCKED_LEVELS;
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_CARDS_KEY, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CUSTOM_KANJI_KEY, JSON.stringify(customKanji));
  }, [customKanji]);

  useEffect(() => {
    localStorage.setItem(STORAGE_STARS_KEY, String(starsEarned));
  }, [starsEarned]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TIER_PROGRESS_KEY, JSON.stringify(tierProgress));
  }, [tierProgress]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_SINGLE_QUIZ_SCORES_KEY,
      JSON.stringify(singleQuizScores)
    );
  }, [singleQuizScores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_QUIZ_HISTORY_KEY, JSON.stringify(quizHistory));
  }, [quizHistory]);

  useEffect(() => {
    setUnlockedLevels((prev) => {
      const next = computeUnlockedLevels(tierProgress, singleQuizScores, prev);
      const changed = JLPT_LEVELS_ORDERED.some((lvl) => next[lvl] !== prev[lvl]);
      return changed ? next : prev;
    });
  }, [tierProgress, singleQuizScores]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_UNLOCKED_LEVELS_KEY,
      JSON.stringify(unlockedLevels)
    );
  }, [unlockedLevels]);

  const handleRecordTierScore = useCallback(
    (
      category: 'kanji' | 'vocab' | 'verb',
      level: JlptLevel,
      tier: number,
      scorePercent: number
    ) => {
      setTierProgress((prev) => {
        const key = `${category}:${level}`;
        const current = prev[key] ?? {
          unlockedTier: 1,
          bestScores: {},
        };
        const prevBest = current.bestScores[tier] ?? 0;
        const nextBest = Math.max(prevBest, scorePercent);
        const nextUnlocked =
          scorePercent >= 85 && tier < 5
            ? Math.max(current.unlockedTier, tier + 1)
            : current.unlockedTier;

        return {
          ...prev,
          [key]: {
            unlockedTier: nextUnlocked,
            bestScores: {
              ...current.bestScores,
              [tier]: nextBest,
            },
          },
        };
      });
    },
    []
  );

  const handleRecordSingleQuizScore = useCallback(
    (
      category: 'listening' | 'verb',
      level: JlptLevel,
      scorePercent: number
    ) => {
      setSingleQuizScores((prev) => {
        const key = `${category}:${level}`;
        const prevBest = prev[key] ?? 0;
        return {
          ...prev,
          [key]: Math.max(prevBest, scorePercent),
        };
      });
    },
    []
  );

  const handleRecordQuizAttempt = useCallback(
    (attempt: {
      category: QuizHistoryCategory;
      level: JlptLevel;
      tier?: number;
      scorePercent: number;
      correctCount: number;
      totalQuestions: number;
    }) => {
      const entry: QuizHistoryEntry = {
        id: `qh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        category: attempt.category,
        level: attempt.level,
        tier: attempt.tier,
        scorePercent: attempt.scorePercent,
        correctCount: attempt.correctCount,
        totalQuestions: attempt.totalQuestions,
        passed: attempt.scorePercent >= 85,
      };
      setQuizHistory((prev) => [...prev.slice(-99), entry]);
    },
    []
  );

  const deckNames = useMemo(() => {
    const set = new Set<string>(DECK_CATEGORIES);
    cards.forEach((c) => set.add(c.deck));
    return Array.from(set);
  }, [cards]);

  const handleSelectView = useCallback(
    (nextView: AppView) => {
      if (isQuizSessionLocked && nextView !== activeView) {
        return;
      }
      if (nextView === activeView) {
        return;
      }
      const prevIdx = VIEW_ORDER.indexOf(activeView);
      const nextIdx = VIEW_ORDER.indexOf(nextView);
      setNavDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
      setTransitionCount((c) => c + 1);
      setActiveView(nextView);
    },
    [activeView, isQuizSessionLocked]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen && e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleSaveCard = (saved: Flashcard) => {
    setCards((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [saved, ...prev];
    });
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleMastery = (id: string) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, mastery: c.mastery === 'mastered' ? 'learning' : 'mastered' }
          : c
      )
    );
  };

  const handleToggleFavorite = (id: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FB] text-[#1B2B40] pb-20 md:pb-0">
      <TopBar
        activeView={activeView}
        onSelectView={handleSelectView}
        isLocked={isQuizSessionLocked}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 overflow-x-clip">
        <div key={`${activeView}-${transitionCount}`} className="relative">
          {transitionCount > 0 && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-20 overflow-hidden ${
                navDirection === 'forward'
                  ? 'shoji-edge-forward'
                  : 'shoji-edge-backward'
              }`}
            >
              <div className="w-[3px] h-full bg-gradient-to-b from-[#E5B347] via-[#E35B59]/75 to-transparent" />
            </div>
          )}

          <div
            className={
              transitionCount > 0
                ? navDirection === 'forward'
                  ? 'shoji-panel-forward'
                  : 'shoji-panel-backward'
                : ''
            }
          >
            {activeView === 'study' && (
              <HomeProgressDashboard
                cards={cards}
                customKanji={customKanji}
                starsEarned={starsEarned}
                unlockedLevels={unlockedLevels}
                tierProgress={tierProgress}
                singleQuizScores={singleQuizScores}
                quizHistory={quizHistory}
                onStartQuiz={() => handleSelectView('quiz')}
                onOpenNotebook={() => handleSelectView('notebook')}
                onOpenCourses={() => handleSelectView('courses')}
              />
            )}

            {activeView === 'courses' && (
              <KanaLab unlockedLevels={unlockedLevels} />
            )}

            {activeView === 'notebook' && (
              <DecksLibrary
                cards={cards}
                customKanji={customKanji}
                unlockedLevels={unlockedLevels}
                onEditCard={(card) => {
                  setEditingCard(card);
                  setModalOpen(true);
                }}
                onDeleteCard={handleDeleteCard}
                onDeleteCustomKanji={(kanjiChar, level) => {
                  setCustomKanji((prev) =>
                    prev.filter((k) => !(k.kanji === kanjiChar && k.level === level))
                  );
                }}
                onToggleMastery={handleToggleMastery}
                onToggleFavorite={handleToggleFavorite}
                onStudyDeck={() => {
                  handleSelectView('quiz');
                }}
              />
            )}

            {activeView === 'quiz' && (
              <QuizMode
                cards={cards}
                customKanji={customKanji}
                slowAudio={settings.slowAudio}
                soundEffects={settings.soundEffects}
                unlockedLevels={unlockedLevels}
                tierProgress={tierProgress}
                onRecordTierScore={handleRecordTierScore}
                onRecordSingleQuizScore={handleRecordSingleQuizScore}
                onRecordQuizAttempt={handleRecordQuizAttempt}
                onOpenVocabularyList={() => handleSelectView('notebook')}
                onEarnStars={(n) => setStarsEarned((s) => s + n)}
                onSessionLockChange={setIsQuizSessionLocked}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="hidden md:block border-t border-[#E2E7F0] bg-white py-3.5 px-6 text-xs text-[#68778C]">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src={retryNihongoLogo}
              alt="RETRY NIHONGO"
              className="w-6 h-6 rounded object-contain"
            />
            <span className="font-semibold text-[#1D3B5E]">
              RETRY NIHONGO · Ayo Belajar Bersama!
            </span>
          </div>
          <span>Pantau perkembangan belajar dan taklukkan JLPT N5 hingga N1</span>
        </div>
      </footer>

      <CardModal
        isOpen={modalOpen}
        editingCard={editingCard}
        decks={deckNames}
        unlockedLevels={unlockedLevels}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCard}
      />
    </div>
  );
}

export default App;
