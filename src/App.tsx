import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppView,
  ConfidenceRating,
  Flashcard,
  JlptLevel,
  KanjiItem,
  StudySettings,
  StudySubMode,
} from './types/flashcard';
import { DECK_CATEGORIES, INITIAL_JAPANESE_DECKS } from './data/japaneseDecks';
import { TopBar } from './components/TopBar';
import { StudyStage } from './components/StudyStage';
import { StudySidebar } from './components/StudySidebar';
import { KanaLab } from './components/KanaLab';
import { DecksLibrary } from './components/DecksLibrary';
import { QuizMode } from './components/QuizMode';
import { CardModal } from './components/CardModal';
import { playTone, speakJapanese } from './utils/speech';
import retryNihongoLogo from './assets/retry-nihongo-logo.png';
import {
  computeUnlockedLevels,
  DEFAULT_UNLOCKED_LEVELS,
  isCardLevelUnlocked,
  JLPT_LEVELS_ORDERED,
  SingleQuizScoresMap,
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

  const [settings, setSettings] = useState<StudySettings>(() => {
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
  const [studySubMode, setStudySubMode] = useState<StudySubMode>('flashcard');
  const [activeDeck, setActiveDeck] = useState<string>('Salam & Dasar');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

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
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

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

  const deckNames = useMemo(() => {
    const set = new Set<string>(DECK_CATEGORIES);
    cards.forEach((c) => set.add(c.deck));
    return Array.from(set);
  }, [cards]);

  const unlockedCards = useMemo(() => {
    return cards.filter((c) => isCardLevelUnlocked(c.level, unlockedLevels));
  }, [cards, unlockedLevels]);

  const activeCards = useMemo(() => {
    if (activeDeck === 'All') return unlockedCards;
    if (activeDeck === 'Kata Kerja') {
      return unlockedCards.filter(
        (c) => c.partOfSpeech === 'kata kerja' || c.deck === 'Kata Kerja'
      );
    }
    if (activeDeck === 'Kata Benda') {
      return unlockedCards.filter(
        (c) => c.partOfSpeech === 'kata benda' || c.deck === 'Kata Benda'
      );
    }
    if (activeDeck === 'Kata Sifat-i') {
      return unlockedCards.filter(
        (c) => c.partOfSpeech === 'kata sifat-i' || c.deck === 'Kata Sifat-i'
      );
    }
    if (activeDeck === 'Kata Sifat-na') {
      return unlockedCards.filter(
        (c) => c.partOfSpeech === 'kata sifat-na' || c.deck === 'Kata Sifat-na'
      );
    }
    if (activeDeck === 'Kanji Dasar') {
      return unlockedCards.filter(
        (c) => c.deck === 'Kanji Dasar' || c.partOfSpeech === 'kanji'
      );
    }
    return unlockedCards.filter((c) => c.deck === activeDeck);
  }, [unlockedCards, activeDeck]);

  const safeIndex = Math.min(currentIndex, Math.max(0, activeCards.length - 1));
  const currentCard = activeCards[safeIndex] ?? null;
  const prevCard = safeIndex > 0 ? activeCards[safeIndex - 1] : null;
  const nextCard =
    safeIndex < activeCards.length - 1 ? activeCards[safeIndex + 1] : null;

  const handleToggleSetting = (key: keyof StudySettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectView = useCallback(
    (nextView: AppView) => {
      if (isQuizSessionLocked && nextView !== activeView) {
        return;
      }
      if (nextView === activeView) {
        if (nextView === 'study') setStudySubMode('flashcard');
        return;
      }
      const prevIdx = VIEW_ORDER.indexOf(activeView);
      const nextIdx = VIEW_ORDER.indexOf(nextView);
      setNavDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
      setTransitionCount((c) => c + 1);
      setActiveView(nextView);
      if (nextView === 'study') setStudySubMode('flashcard');
    },
    [activeView, isQuizSessionLocked]
  );

  const handleSelectDeck = (deckName: string) => {
    setActiveDeck(deckName);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
    playTone('flip', settings.soundEffects);
  }, [settings.soundEffects]);

  const handlePrev = useCallback(() => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      setIsFlipped(false);
      playTone('flip', settings.soundEffects);
    }
  }, [safeIndex, settings.soundEffects]);

  const handleNext = useCallback(() => {
    if (safeIndex < activeCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setIsFlipped(false);
      playTone('flip', settings.soundEffects);
    }
  }, [safeIndex, activeCards.length, settings.soundEffects]);

  const handleShuffle = () => {
    setCards((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setCurrentIndex(0);
    setIsFlipped(false);
    playTone('soft', settings.soundEffects);
  };

  const handleSpeakCard = useCallback((text: string, slow = false) => {
    speakJapanese(text, slow);
  }, []);

  const handleRate = useCallback(
    (rating: ConfidenceRating) => {
      if (!currentCard) return;

      const nextMastery =
        rating === 'easy'
          ? 'mastered'
          : rating === 'again'
            ? 'learning'
            : rating === 'good' && currentCard.reviewCount >= 1
              ? 'mastered'
              : 'learning';

      if (rating === 'good' || rating === 'easy') {
        setStarsEarned((s) => s + 1);
      }

      setCards((prev) => {
        const updated = prev.map((c) =>
          c.id === currentCard.id
            ? {
                ...c,
                mastery: nextMastery as Flashcard['mastery'],
                reviewCount: c.reviewCount + 1,
              }
            : c
        );

        if (rating === 'again' && updated.length > 2) {
          const idx = updated.findIndex((c) => c.id === currentCard.id);
          if (idx !== -1) {
            const [item] = updated.splice(idx, 1);
            updated.splice(Math.min(idx + 3, updated.length), 0, item);
          }
        }
        return updated;
      });

      playTone(
        rating === 'easy' || rating === 'good' ? 'good' : 'flip',
        settings.soundEffects
      );

      setIsFlipped(false);
      if (rating !== 'again' && safeIndex < activeCards.length - 1) {
        setCurrentIndex(safeIndex + 1);
      }
    },
    [currentCard, safeIndex, activeCards.length, settings.soundEffects]
  );

  const handleToggleFavorite = (id: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c))
    );
  };

  const handleSavePronunciationScore = (id: string, score: number) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              pronunciationScore: Math.max(score, c.pronunciationScore ?? 0),
            }
          : c
      )
    );
    setStarsEarned((s) => s + 1);
    playTone('good', settings.soundEffects);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) {
        if (e.key === 'Escape') setModalOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (activeView === 'study' && studySubMode === 'flashcard') {
        if (e.code === 'Space') {
          e.preventDefault();
          handleFlip();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        } else if (e.key.toLowerCase() === 'a' && currentCard) {
          e.preventDefault();
          handleSpeakCard(
            currentCard.reading || currentCard.japanese,
            settings.slowAudio
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeView,
    studySubMode,
    modalOpen,
    currentCard,
    settings.slowAudio,
    handleFlip,
    handlePrev,
    handleNext,
    handleSpeakCard,
  ]);

  const handleSaveCard = (saved: Flashcard) => {
    setCards((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [saved, ...prev];
    });
    setActiveDeck(saved.deck);
    setCurrentIndex(0);
    setIsFlipped(false);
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
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <StudyStage
                    card={currentCard}
                    prevCard={prevCard}
                    nextCard={nextCard}
                    currentIndex={safeIndex}
                    totalCards={activeCards.length}
                    isFlipped={isFlipped}
                    subMode={studySubMode}
                    settings={settings}
                    starsEarned={starsEarned}
                    onChangeSubMode={setStudySubMode}
                    onFlip={handleFlip}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onShuffle={handleShuffle}
                    onRate={handleRate}
                    onToggleFavorite={handleToggleFavorite}
                    onSavePronunciationScore={handleSavePronunciationScore}
                    onEditCard={(card) => {
                      setEditingCard(card);
                      setModalOpen(true);
                    }}
                    onSpeakCard={handleSpeakCard}
                  />
                </div>

                <div className="lg:col-span-4">
                  <StudySidebar
                    decks={deckNames}
                    activeDeck={activeDeck}
                    onSelectDeck={handleSelectDeck}
                    allCards={cards}
                    unlockedLevels={unlockedLevels}
                    currentCard={currentCard}
                    settings={settings}
                    onToggleSetting={handleToggleSetting}
                  />
                </div>
              </div>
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
                onStudyDeck={(deck) => {
                  handleSelectDeck(deck);
                  handleSelectView('study');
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
          <span>Pintasan: Spasi untuk balik · A untuk dengar · ← → untuk pindah</span>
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
