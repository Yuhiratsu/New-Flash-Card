import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import {
  AppView,
  Flashcard,
  JlptLevel,
  KanjiItem,
  StudySettings,
} from './types/flashcard';
import { DECK_CATEGORIES, INITIAL_JAPANESE_DECKS } from './data/japaneseDecks';
import { TopBar, MobileMenuShortcut } from './components/TopBar';
import {
  HomeProgressDashboard,
  QuickQuizIntent,
} from './components/HomeProgressDashboard';
import { KanaLab } from './components/KanaLab';
import { DecksLibrary } from './components/DecksLibrary';
import { QuizMode } from './components/QuizMode';
import { CardModal } from './components/CardModal';
import { AuthModal } from './components/AuthModal';
import { AuthGatePage } from './components/AuthGatePage';
import { AccessPromptKind, AccessPromptModal } from './components/AccessPromptModal';
import { SettingsModal } from './components/SettingsModal';
import { ProfileModal } from './components/ProfileModal';
import { SiteFooter } from './components/SiteFooter';
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
} from './components/TrustPages';
import {
  AppRoute,
  applyRouteSeo,
  isPublicTrustRoute,
  normalizeRoute,
  syncTrailingSlashUrl,
} from './utils/router';
import { supabase } from './lib/supabase';
import {
  getDisplayNameFromUser,
  loadUserCloudData,
  saveQuizCompletionToSupabase,
  UserProfile,
} from './services/supabaseProgress';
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
import {
  isAuthSessionInvalidError,
  validateCustomKanjiStorage,
  validateFlashcardsStorage,
  validateQuizHistoryStorage,
  validateQuizSubmission,
  validateSettingsStorage,
  validateSingleQuizScoresStorage,
  validateStarsStorage,
  validateTierProgressStorage,
  validateUnlockedLevelsStorage,
} from './utils/security';
import {
  ACCESS_MESSAGES,
  canAccessJlptExam,
  canAccessLevel,
  getAccessibleLevelsMap,
  isAdminUser,
} from './utils/accessControl';
import {
  computeDailyProgressSnapshot,
  getWrongQuestions,
  recordCompletedQuizDay,
} from './utils/dailyStudyTracker';

const STORAGE_CARDS_KEY = 'kotonoha_cards_id_v1';
const STORAGE_CUSTOM_KANJI_KEY = 'kotonoha_custom_kanji_v1';
const STORAGE_SETTINGS_KEY = 'kotonoha_settings_v2';
const STORAGE_STARS_KEY = 'kotonoha_stars_v1';
const STORAGE_DARK_MODE_KEY = 'retry_nihongo_dark_mode_v1';

const VIEW_ORDER: AppView[] = ['study', 'courses', 'notebook', 'quiz'];

const DEFAULT_SETTINGS: StudySettings = {
  showFurigana: true,
  showRomaji: true,
  showPitchAccent: true,
  slowAudio: false,
  soundEffects: true,
};

function purgeCorruptedProgressStorage(): void {
  try {
    localStorage.removeItem(STORAGE_TIER_PROGRESS_KEY);
    localStorage.removeItem(STORAGE_SINGLE_QUIZ_SCORES_KEY);
    localStorage.removeItem(STORAGE_UNLOCKED_LEVELS_KEY);
    localStorage.removeItem(STORAGE_QUIZ_HISTORY_KEY);
    localStorage.removeItem(STORAGE_STARS_KEY);
  } catch {
    // Abaikan bila penyimpanan dibatasi browser
  }
}

export function App() {
  const [cards, setCards] = useState<Flashcard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CARDS_KEY);
      const checked = validateFlashcardsStorage(saved, INITIAL_JAPANESE_DECKS);
      if (checked.corrupted) {
        localStorage.removeItem(STORAGE_CARDS_KEY);
      }
      return checked.value;
    } catch {
      return INITIAL_JAPANESE_DECKS;
    }
  });

  const [settings, setSettings] = useState<StudySettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      const checked = validateSettingsStorage(saved, DEFAULT_SETTINGS);
      if (checked.corrupted) {
        localStorage.removeItem(STORAGE_SETTINGS_KEY);
      }
      return checked.value;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_DARK_MODE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [starsEarned, setStarsEarned] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STARS_KEY);
      const checked = validateStarsStorage(saved);
      if (checked.corrupted) {
        localStorage.removeItem(STORAGE_STARS_KEY);
      }
      return checked.value;
    } catch {
      return 0;
    }
  });

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    syncTrailingSlashUrl()
  );
  const [activeView, setActiveView] = useState<AppView>('study');
  const [isQuizSessionLocked, setIsQuizSessionLocked] = useState(false);
  const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');
  const [transitionCount, setTransitionCount] = useState(0);

  const [customKanji, setCustomKanji] = useState<KanjiItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_KANJI_KEY);
      const checked = validateCustomKanjiStorage(saved);
      if (checked.corrupted) {
        localStorage.removeItem(STORAGE_CUSTOM_KANJI_KEY);
      }
      return checked.value;
    } catch {
      return [];
    }
  });

  const [tierProgress, setTierProgress] = useState<TierProgressMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TIER_PROGRESS_KEY);
      const checked = validateTierProgressStorage(saved);
      if (checked.corrupted) {
        purgeCorruptedProgressStorage();
      }
      return checked.value;
    } catch {
      return {};
    }
  });

  const [singleQuizScores, setSingleQuizScores] = useState<SingleQuizScoresMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SINGLE_QUIZ_SCORES_KEY);
      const checked = validateSingleQuizScoresStorage(saved);
      if (checked.corrupted) {
        purgeCorruptedProgressStorage();
      }
      return checked.value;
    } catch {
      return {};
    }
  });

  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUIZ_HISTORY_KEY);
      const checked = validateQuizHistoryStorage(saved);
      if (checked.corrupted) {
        localStorage.removeItem(STORAGE_QUIZ_HISTORY_KEY);
      }
      return checked.value;
    } catch {
      return [];
    }
  });

  const [unlockedLevels, setUnlockedLevels] = useState<UnlockedLevelsMap>(() => {
    try {
      const savedTier = validateTierProgressStorage(
        localStorage.getItem(STORAGE_TIER_PROGRESS_KEY)
      );
      const savedSingle = validateSingleQuizScoresStorage(
        localStorage.getItem(STORAGE_SINGLE_QUIZ_SCORES_KEY)
      );
      const checked = validateUnlockedLevelsStorage(
        localStorage.getItem(STORAGE_UNLOCKED_LEVELS_KEY),
        savedTier.value,
        savedSingle.value
      );
      if (savedTier.corrupted || savedSingle.corrupted || checked.corrupted) {
        purgeCorruptedProgressStorage();
      }
      return checked.value;
    } catch {
      return DEFAULT_UNLOCKED_LEVELS;
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [mobileDetailOpenTrigger, setMobileDetailOpenTrigger] = useState(0);
  const [mobileProgressScrollTrigger, setMobileProgressScrollTrigger] = useState(0);
  const [menuShortcutNotice, setMenuShortcutNotice] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudHydrating, setCloudHydrating] = useState(false);
  const [quickQuizIntent, setQuickQuizIntent] = useState<QuickQuizIntent | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [authNoticeMessage, setAuthNoticeMessage] = useState<string | null>(null);
  const [accessPrompt, setAccessPrompt] = useState<{
    isOpen: boolean;
    kind: AccessPromptKind;
    title: string;
    message: string;
  }>({
    isOpen: false,
    kind: 'login-required',
    title: '',
    message: '',
  });

  const authUserRef = useRef<User | null>(null);
  const userProfileRef = useRef<UserProfile | null>(null);
  const tierProgressRef = useRef<TierProgressMap>(tierProgress);
  const singleQuizScoresRef = useRef<SingleQuizScoresMap>(singleQuizScores);
  const unlockedLevelsRef = useRef<UnlockedLevelsMap>(unlockedLevels);
  const loadedUserIdRef = useRef<string | null>(null);
  const authFailureCountRef = useRef(0);

  useEffect(() => {
    authUserRef.current = authUser;
  }, [authUser]);

  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);

  useEffect(() => {
    tierProgressRef.current = tierProgress;
  }, [tierProgress]);

  useEffect(() => {
    singleQuizScoresRef.current = singleQuizScores;
  }, [singleQuizScores]);

  useEffect(() => {
    unlockedLevelsRef.current = unlockedLevels;
  }, [unlockedLevels]);

  const recoverFromInvalidSession = useCallback(async (reasonNotice?: string) => {
    loadedUserIdRef.current = null;
    authFailureCountRef.current = 0;
    authUserRef.current = null;
    userProfileRef.current = null;
    tierProgressRef.current = {};
    singleQuizScoresRef.current = {};
    unlockedLevelsRef.current = DEFAULT_UNLOCKED_LEVELS;

    setAuthUser(null);
    setUserProfile(null);
    setTierProgress({});
    setSingleQuizScores({});
    setUnlockedLevels(DEFAULT_UNLOCKED_LEVELS);
    setQuizHistory([]);
    setStarsEarned(0);
    purgeCorruptedProgressStorage();

    try {
      await supabase.auth.signOut();
    } catch {
      // Abaikan jika sesi sudah kedaluwarsa di server
    }

    setAuthNoticeMessage(
      reasonNotice ||
        'Sesi login Anda telah berakhir atau perlu diperbarui. Silakan masuk kembali dengan aman.'
    );
    setAuthModalMode('login');
    setAuthModalOpen(true);
  }, []);

  const hydrateFromSupabaseUser = useCallback(
    async (user: User) => {
      setCloudHydrating(true);
      try {
        const cloud = await loadUserCloudData(user);
        if (cloud.sessionInvalid) {
          authFailureCountRef.current += 1;
          await recoverFromInvalidSession();
          return;
        }
        if (authUserRef.current?.id !== user.id) return;

        authFailureCountRef.current = 0;
        setAuthNoticeMessage(null);
        tierProgressRef.current = cloud.tierProgress;
        singleQuizScoresRef.current = cloud.singleQuizScores;
        unlockedLevelsRef.current = cloud.unlockedLevels;
        userProfileRef.current = cloud.profile;

        setTierProgress(cloud.tierProgress);
        setSingleQuizScores(cloud.singleQuizScores);
        setUnlockedLevels(cloud.unlockedLevels);
        setQuizHistory(cloud.quizHistory);
        setUserProfile(cloud.profile);
      } catch (err) {
        if (isAuthSessionInvalidError(err)) {
          authFailureCountRef.current += 1;
          await recoverFromInvalidSession();
        }
      } finally {
        setCloudHydrating(false);
      }
    },
    [recoverFromInvalidSession]
  );

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (!mounted) return;
        if (error && isAuthSessionInvalidError(error)) {
          await recoverFromInvalidSession();
          return;
        }

        const user = session?.user ?? null;
        authUserRef.current = user;
        setAuthUser(user);

        if (user) {
          loadedUserIdRef.current = user.id;
          await hydrateFromSupabaseUser(user);
        }
      } catch (err) {
        if (mounted && isAuthSessionInvalidError(err)) {
          await recoverFromInvalidSession();
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      const user = session?.user ?? null;
      authUserRef.current = user;
      setAuthUser(user);

      if (event === 'SIGNED_OUT' || !user) {
        loadedUserIdRef.current = null;
        authFailureCountRef.current = 0;
        userProfileRef.current = null;
        tierProgressRef.current = {};
        singleQuizScoresRef.current = {};
        unlockedLevelsRef.current = DEFAULT_UNLOCKED_LEVELS;

        setUserProfile(null);
        setTierProgress({});
        setSingleQuizScores({});
        setUnlockedLevels(DEFAULT_UNLOCKED_LEVELS);
        setQuizHistory([]);
        setStarsEarned(0);
        purgeCorruptedProgressStorage();

        setAuthLoading(false);
        return;
      }

      if (event === 'TOKEN_REFRESHED') {
        authFailureCountRef.current = 0;
      }

      if (
        (event === 'SIGNED_IN' || event === 'USER_UPDATED') &&
        loadedUserIdRef.current !== user.id
      ) {
        loadedUserIdRef.current = user.id;
        void hydrateFromSupabaseUser(user).finally(() => {
          if (mounted) setAuthLoading(false);
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateFromSupabaseUser, recoverFromInvalidSession]);

  const handleLogout = useCallback(async () => {
    if (isQuizSessionLocked) return;
    setAuthNoticeMessage(null);
    await supabase.auth.signOut();
  }, [isQuizSessionLocked]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CARDS_KEY, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', darkMode);
    }
    try {
      localStorage.setItem(STORAGE_DARK_MODE_KEY, darkMode ? '1' : '0');
    } catch {
      // Abaikan jika penyimpanan dibatasi browser
    }
  }, [darkMode]);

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
      const prev = tierProgressRef.current;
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

      const nextMap: TierProgressMap = {
        ...prev,
        [key]: {
          unlockedTier: nextUnlocked,
          bestScores: {
            ...current.bestScores,
            [tier]: nextBest,
          },
        },
      };
      tierProgressRef.current = nextMap;
      setTierProgress(nextMap);
    },
    []
  );

  const handleRecordSingleQuizScore = useCallback(
    (
      category: 'listening' | 'verb',
      level: JlptLevel,
      scorePercent: number
    ) => {
      const prev = singleQuizScoresRef.current;
      const key = `${category}:${level}`;
      const prevBest = prev[key] ?? 0;
      const nextMap: SingleQuizScoresMap = {
        ...prev,
        [key]: Math.max(prevBest, scorePercent),
      };
      singleQuizScoresRef.current = nextMap;
      setSingleQuizScores(nextMap);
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
      durationSeconds?: number;
    }) => {
      const checked = validateQuizSubmission({
        category: attempt.category,
        level: attempt.level,
        tier: attempt.tier,
        correctCount: attempt.correctCount,
        totalQuestions: attempt.totalQuestions,
        durationSeconds: attempt.durationSeconds ?? 10,
      });
      if (!checked.valid || !checked.sanitized) return;

      const safe = checked.sanitized;
      const entry: QuizHistoryEntry = {
        id: `qh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        category: safe.category,
        level: safe.level,
        tier: safe.tier,
        scorePercent: safe.scorePercent,
        correctCount: safe.correctCount,
        totalQuestions: safe.totalQuestions,
        passed: safe.scorePercent >= 85,
      };
      setQuizHistory((prev) => [...prev.slice(-99), entry]);
      recordCompletedQuizDay();

      const nextUnlocked = computeUnlockedLevels(
        tierProgressRef.current,
        singleQuizScoresRef.current,
        unlockedLevelsRef.current
      );
      unlockedLevelsRef.current = nextUnlocked;

      const currentUser = authUserRef.current;
      if (currentUser) {
        void saveQuizCompletionToSupabase({
          userId: currentUser.id,
          currentProfile: userProfileRef.current,
          category: safe.category,
          level: safe.level,
          tier: safe.tier,
          scorePercent: safe.scorePercent,
          correctCount: safe.correctCount,
          totalQuestions: safe.totalQuestions,
          durationSeconds: safe.durationSeconds,
          nextTierProgress: tierProgressRef.current,
          nextSingleScores: singleQuizScoresRef.current,
          nextUnlockedLevels: nextUnlocked,
        }).then((result) => {
          if (result.sessionInvalid) {
            authFailureCountRef.current += 1;
            if (authFailureCountRef.current >= 1) {
              void recoverFromInvalidSession();
            }
            return;
          }
          if (result.profile && authUserRef.current?.id === currentUser.id) {
            authFailureCountRef.current = 0;
            userProfileRef.current = result.profile;
            setUserProfile(result.profile);
          }
        });
      }
    },
    [recoverFromInvalidSession]
  );

  const hasOwnerFullAccess = useMemo(
    () => isAdminUser(authUser),
    [authUser]
  );

  const effectiveUnlockedLevels = useMemo(
    () => getAccessibleLevelsMap(authUser),
    [authUser]
  );

  const handleRequireLogin = useCallback((title: string, message: string) => {
    setAccessPrompt({
      isOpen: true,
      kind: 'login-required',
      title,
      message,
    });
  }, []);

  const handleShowComingSoon = useCallback((title: string, message: string) => {
    setAccessPrompt({
      isOpen: true,
      kind: 'coming-soon',
      title,
      message,
    });
  }, []);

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

  const handleNavigateRoute = useCallback(
    (nextRoute: AppRoute) => {
      if (
        isQuizSessionLocked &&
        !isPublicTrustRoute(currentRoute) &&
        currentRoute !== '/login' &&
        nextRoute !== currentRoute
      ) {
        return;
      }
      if (typeof window !== 'undefined' && window.location.pathname !== nextRoute) {
        try {
          window.history.pushState({ route: nextRoute }, '', nextRoute);
        } catch {
          // Abaikan bila history API dibatasi browser
        }
      }
      setCurrentRoute(nextRoute);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [currentRoute, isQuizSessionLocked]
  );

  useEffect(() => {
    applyRouteSeo(currentRoute);
  }, [currentRoute]);

  useEffect(() => {
    if (currentRoute === '/login' && authUser) {
      handleNavigateRoute('/');
    }
  }, [currentRoute, authUser, handleNavigateRoute]);

  // Proteksi parameter URL langsung (mencegah bypass akses N3-N1, Tingkat 2+, atau Soal JLPT lewat URL)
  useEffect(() => {
    if (authLoading || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const levelParam = params.get('level')?.toUpperCase() as JlptLevel | undefined;
    const tierParamRaw = params.get('tier');
    const tierParam = tierParamRaw ? Number(tierParamRaw) : undefined;
    const quizParam = params.get('quiz')?.toLowerCase();

    if (quizParam === 'jlpt' && !canAccessJlptExam(authUser)) {
      handleShowComingSoon('Kuis Soal JLPT', ACCESS_MESSAGES.soalJlptComingSoon);
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // Abaikan
      }
      return;
    }

    if (
      levelParam &&
      JLPT_LEVELS_ORDERED.includes(levelParam) &&
      !canAccessLevel(
        authUser,
        levelParam,
        Number.isInteger(tierParam) ? tierParam : undefined
      )
    ) {
      const isTierBlock =
        !authUser &&
        (levelParam === 'N5' || levelParam === 'N4') &&
        Number.isInteger(tierParam) &&
        (tierParam ?? 1) > 1;
      handleRequireLogin(
        isTierBlock
          ? `Lanjut ke Tingkat ${tierParam}`
          : `Level JLPT ${levelParam} Memerlukan Login`,
        isTierBlock
          ? ACCESS_MESSAGES.quizTier2Plus
          : ACCESS_MESSAGES.levelN3ToN1
      );
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // Abaikan
      }
    }
  }, [authLoading, authUser, handleRequireLogin, handleShowComingSoon]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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

  const displayProfile: UserProfile | null = useMemo(() => {
    if (userProfile) return userProfile;
    if (!authUser) return null;
    return {
      id: authUser.id,
      display_name: getDisplayNameFromUser(authUser),
      current_jlpt: 'N5',
      xp: 0,
      streak_days: 0,
      last_study_date: null,
    };
  }, [userProfile, authUser]);

  const dailySnapshot = useMemo(
    () =>
      computeDailyProgressSnapshot(
        quizHistory,
        displayProfile?.streak_days,
        displayProfile?.last_study_date
      ),
    [quizHistory, displayProfile?.streak_days, displayProfile?.last_study_date]
  );

  useEffect(() => {
    if (!menuShortcutNotice) return;
    const t = window.setTimeout(() => setMenuShortcutNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [menuShortcutNotice]);

  const handleMobileMenuShortcut = useCallback(
    (shortcut: MobileMenuShortcut) => {
      if (isQuizSessionLocked) return;
      setMenuShortcutNotice(null);

      if (shortcut === 'notebook') {
        handleSelectView('notebook');
        return;
      }
      if (shortcut === 'courses') {
        handleSelectView('courses');
        return;
      }
      if (shortcut === 'history') {
        handleSelectView('study');
        setMobileDetailOpenTrigger((n) => n + 1);
        return;
      }
      if (shortcut === 'progress') {
        handleSelectView('study');
        setMobileProgressScrollTrigger((n) => n + 1);
        return;
      }
      if (shortcut === 'sprint5') {
        setQuickQuizIntent({
          mode: 'sprint5',
          category: 'vocab',
          level: 'N5',
          tier: 1,
          nonce: Date.now(),
        });
        handleSelectView('quiz');
        return;
      }
      if (shortcut === 'review-wrong') {
        const wrongList = getWrongQuestions();
        const accessibleWrong = wrongList.find((w) =>
          canAccessLevel(authUser, w.level, 1)
        );
        if (!accessibleWrong) {
          handleSelectView('study');
          setMenuShortcutNotice(
            'Belum ada soal yang salah. Yuk mulai kuis 5 menit terlebih dahulu!'
          );
          return;
        }
        setQuickQuizIntent({
          mode: 'review-wrong',
          category: accessibleWrong.category,
          level: accessibleWrong.level,
          tier: 1,
          nonce: Date.now(),
        });
        handleSelectView('quiz');
      }
    },
    [authUser, handleSelectView, isQuizSessionLocked]
  );

  if (currentRoute === '/about') {
    return <AboutPage onNavigate={handleNavigateRoute} />;
  }

  if (currentRoute === '/contact') {
    return <ContactPage onNavigate={handleNavigateRoute} />;
  }

  if (currentRoute === '/privacy-policy') {
    return <PrivacyPolicyPage onNavigate={handleNavigateRoute} />;
  }

  if (currentRoute === '/terms') {
    return <TermsPage onNavigate={handleNavigateRoute} />;
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FB] text-[#1B2B40] p-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-white p-1 ring-1 ring-[#E5B347]/80 shadow-[0_6px_20px_rgba(29,59,94,0.10)] flex items-center justify-center overflow-hidden">
            <img
              src={retryNihongoLogo}
              alt="RETRY NIHONGO"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <p className="text-base font-extrabold tracking-tight text-[#1D3B5E]">
              RETRY NIHONGO
            </p>
            <p className="inline-flex items-center gap-2 text-xs text-[#68778C]">
              <Loader2
                className="w-3.5 h-3.5 animate-spin text-[#1D3B5E]"
                aria-hidden="true"
              />
              <span>Memeriksa sesi akun Anda...</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (currentRoute === '/login' && !authUser) {
    return (
      <AuthGatePage
        initialMode={authModalMode}
        noticeMessage={authNoticeMessage}
        onNavigate={handleNavigateRoute}
        onAuthSuccess={() => {
          setAuthNoticeMessage(null);
          handleNavigateRoute('/');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F5EFE3] md:bg-[#F7F8FB] dark:bg-[#0F172A] text-[#1B2B40] dark:text-[#F1F5F9] pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      <TopBar
        activeView={activeView}
        onSelectView={handleSelectView}
        isLocked={isQuizSessionLocked}
        userProfile={displayProfile}
        authLoading={authLoading}
        streakDays={dailySnapshot.streakDays}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onMenuShortcut={handleMobileMenuShortcut}
        onNavigateRoute={handleNavigateRoute}
        onOpenAuthModal={(mode = 'login') => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8 overflow-x-clip">
        {menuShortcutNotice && (
          <div
            role="status"
            className="mb-3 rounded-xl bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] px-3.5 py-2.5 text-xs font-medium text-[#1B2A4A] dark:text-white flex items-center justify-between gap-2 shadow-xs"
          >
            <span>{menuShortcutNotice}</span>
            <button
              type="button"
              onClick={() => setMenuShortcutNotice(null)}
              className="text-xs font-bold text-[#D8452F] shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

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
                unlockedLevels={effectiveUnlockedLevels}
                tierProgress={tierProgress}
                singleQuizScores={singleQuizScores}
                quizHistory={quizHistory}
                authUser={authUser}
                userProfile={displayProfile}
                isLoadingData={cloudHydrating}
                slowAudio={settings.slowAudio}
                hasFullAccess={hasOwnerFullAccess}
                mobileDetailOpenTrigger={mobileDetailOpenTrigger}
                mobileProgressScrollTrigger={mobileProgressScrollTrigger}
                onRequireLogin={handleRequireLogin}
                onStartQuiz={() => handleSelectView('quiz')}
                onQuickStartQuiz={(intent) => {
                  setQuickQuizIntent(intent);
                  handleSelectView('quiz');
                }}
                onOpenNotebook={() => handleSelectView('notebook')}
                onOpenCourses={() => handleSelectView('courses')}
              />
            )}

            {activeView === 'courses' && (
              <KanaLab
                unlockedLevels={effectiveUnlockedLevels}
                authUser={authUser}
                onRequireLogin={handleRequireLogin}
              />
            )}

            {activeView === 'notebook' && (
              <DecksLibrary
                cards={cards}
                customKanji={customKanji}
                unlockedLevels={effectiveUnlockedLevels}
                authUser={authUser}
                onRequireLogin={handleRequireLogin}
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
                unlockedLevels={effectiveUnlockedLevels}
                tierProgress={tierProgress}
                authUser={authUser}
                hasFullAccess={hasOwnerFullAccess}
                quickLaunch={quickQuizIntent}
                onRequireLogin={handleRequireLogin}
                onShowComingSoon={handleShowComingSoon}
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

      <SiteFooter
        hideOnMobile={true}
        currentRoute={currentRoute}
        onNavigate={handleNavigateRoute}
        disabled={isQuizSessionLocked}
        subtitle="Pantau perkembangan belajar dan taklukkan JLPT N5 hingga N1"
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        userProfile={displayProfile}
        email={authUser?.email ?? null}
        streakDays={dailySnapshot.streakDays}
        todayQuizzes={dailySnapshot.todayQuizzes}
        dailyTarget={dailySnapshot.dailyTarget}
        onLogout={handleLogout}
      />

      <CardModal
        isOpen={modalOpen}
        editingCard={editingCard}
        decks={deckNames}
        unlockedLevels={effectiveUnlockedLevels}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCard}
      />

      <AccessPromptModal
        isOpen={accessPrompt.isOpen}
        kind={accessPrompt.kind}
        title={accessPrompt.title}
        message={accessPrompt.message}
        onClose={() =>
          setAccessPrompt((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
        onOpenLogin={(mode = 'login') => {
          setAuthNoticeMessage(accessPrompt.message);
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        noticeMessage={authNoticeMessage}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthNoticeMessage(null);
        }}
        onAuthSuccess={() => {
          setAuthNoticeMessage(null);
        }}
      />
    </div>
  );
}

export default App;
