import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Pencil,
  Trash2,
  Check,
  Heart,
  X,
  Lock,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  ArrowRight,
  Shuffle,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem, MasteryStatus } from '../types/flashcard';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
import {
  N5_PARTICLE_OVERVIEW,
  N5_PARTICLE_PRACTICE,
} from '../data/particleN5Data';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { isCardLevelUnlocked, UnlockedLevelsMap } from '../utils/levelProgress';

interface DecksLibraryProps {
  cards: Flashcard[];
  customKanji: KanjiItem[];
  unlockedLevels: UnlockedLevelsMap;
  onEditCard: (card: Flashcard) => void;
  onDeleteCard: (id: string) => void;
  onDeleteCustomKanji: (kanjiChar: string, level: JlptLevel) => void;
  onToggleMastery: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onStudyDeck: (deck: string) => void;
}

type NotebookSection = 'vocab' | 'kanji' | JlptLevel;
type GrammarFilter = 'Semua' | 'Partikel' | 'Pola Kalimat';
type LevelFilter = 'Semua' | JlptLevel;
type VocabCategoryFilter =
  | 'Semua'
  | 'Kanji Dasar'
  | 'Kata Kerja'
  | 'Kata Benda'
  | 'Kata Sifat-i'
  | 'Kata Sifat-na';

const VOCAB_CATEGORY_OPTIONS: VocabCategoryFilter[] = [
  'Semua',
  'Kanji Dasar',
  'Kata Kerja',
  'Kata Benda',
  'Kata Sifat-i',
  'Kata Sifat-na',
];

const GRAMMAR_LEVELS: Array<{
  level: JlptLevel;
  label: string;
  description: string;
}> = [
  {
    level: 'N5',
    label: 'Tata Bahasa N5',
    description: 'Partikel dasar dan pola kalimat pemula untuk percakapan sehari-hari.',
  },
  {
    level: 'N4',
    label: 'Tata Bahasa N4',
    description: 'Pola izin, kewajiban, keinginan, dan pengungkapan pendapat dasar.',
  },
  {
    level: 'N3',
    label: 'Tata Bahasa N3',
    description: 'Nuansa percakapan menengah, kebiasaan, keputusan, dan alasan.',
  },
  {
    level: 'N2',
    label: 'Tata Bahasa N2',
    description: 'Pola kalimat formal untuk berita, rapat kerja, dan bacaan panjang.',
  },
  {
    level: 'N1',
    label: 'Tata Bahasa N1',
    description: 'Ungkapan tingkat lanjut, sastra, analisis, dan bahasa resmi.',
  },
];

function matchesJlptLevel(cardLevel: string, target: JlptLevel): boolean {
  const regex = new RegExp(`\\b${target}\\b`, 'i');
  return regex.test(cardLevel.trim());
}

export const DecksLibrary: React.FC<DecksLibraryProps> = ({
  cards,
  customKanji,
  unlockedLevels,
  onEditCard,
  onDeleteCard,
  onDeleteCustomKanji,
  onToggleMastery,
  onToggleFavorite,
  onStudyDeck,
}) => {
  const [section, setSection] = useState<NotebookSection>('vocab');

  // Kosakata state
  const [query, setQuery] = useState('');
  const [vocabCategoryFilter, setVocabCategoryFilter] =
    useState<VocabCategoryFilter>('Semua');
  const [vocabLevelFilter, setVocabLevelFilter] = useState<LevelFilter>('N5');
  const [statusFilter, setStatusFilter] = useState<'all' | 'favorites' | MasteryStatus>('all');

  // Kanji Notes Flashcard state (carousel seperti Beranda)
  const [kanjiLevelFilter, setKanjiLevelFilter] = useState<JlptLevel>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [kanjiCardIndex, setKanjiCardIndex] = useState(0);
  const [isKanjiCardFlipped, setIsKanjiCardFlipped] = useState(false);
  const [shuffledKanjiKeys, setShuffledKanjiKeys] = useState<string[] | null>(null);
  const [kanjiSlideDir, setKanjiSlideDir] = useState<'next' | 'prev' | null>(null);
  const [kanjiSlideNonce, setKanjiSlideNonce] = useState(0);

  // Tata Bahasa & Partikel state
  const [grammarFilter, setGrammarFilter] = useState<GrammarFilter>('Semua');
  const [grammarQuery, setGrammarQuery] = useState('');
  const [selectedGrammarId, setSelectedGrammarId] = useState<string | null>(null);
  const [grammarOpenNonce, setGrammarOpenNonce] = useState(0);
  const [activeSubPointByChapter, setActiveSubPointByChapter] = useState<
    Record<string, string>
  >({});
  const [showParticleOverview, setShowParticleOverview] = useState(false);
  const [showParticlePractice, setShowParticlePractice] = useState(false);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>(
    {}
  );

  const grammarTocRef = useRef<HTMLDivElement | null>(null);
  const grammarDetailRef = useRef<HTMLDivElement | null>(null);

  const grammarCountsByLevel = useMemo(() => {
    const counts: Record<JlptLevel, number> = {
      N5: 0,
      N4: 0,
      N3: 0,
      N2: 0,
      N1: 0,
    };
    JAPANESE_GRAMMAR_LIST.forEach((item) => {
      counts[item.level] += 1;
    });
    return counts;
  }, []);

  const activeGrammarMeta = useMemo(() => {
    return GRAMMAR_LEVELS.find((g) => g.level === section) ?? null;
  }, [section]);

  const unlockedCards = useMemo(() => {
    return cards.filter((card) => isCardLevelUnlocked(card.level, unlockedLevels));
  }, [cards, unlockedLevels]);

  const activeVocabLevelFilter: LevelFilter =
    vocabLevelFilter === 'Semua' || unlockedLevels[vocabLevelFilter]
      ? vocabLevelFilter
      : 'N5';

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unlockedCards.filter((card) => {
      const matchesCategory =
        vocabCategoryFilter === 'Semua'
          ? true
          : vocabCategoryFilter === 'Kanji Dasar'
            ? card.deck === 'Kanji Dasar' || card.partOfSpeech === 'kanji'
            : vocabCategoryFilter === 'Kata Kerja'
              ? card.partOfSpeech === 'kata kerja' || card.deck === 'Kata Kerja'
              : vocabCategoryFilter === 'Kata Benda'
                ? card.partOfSpeech === 'kata benda' || card.deck === 'Kata Benda'
                : vocabCategoryFilter === 'Kata Sifat-i'
                  ? card.partOfSpeech === 'kata sifat-i' || card.deck === 'Kata Sifat-i'
                  : card.partOfSpeech === 'kata sifat-na' || card.deck === 'Kata Sifat-na';
      const matchesLevel =
        activeVocabLevelFilter === 'Semua' ||
        matchesJlptLevel(card.level, activeVocabLevelFilter);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'favorites' ? Boolean(card.favorite) : card.mastery === statusFilter);
      const matchesQuery =
        !q ||
        card.japanese.toLowerCase().includes(q) ||
        card.reading.toLowerCase().includes(q) ||
        card.romaji.toLowerCase().includes(q) ||
        card.meaning.toLowerCase().includes(q) ||
        card.deck.toLowerCase().includes(q) ||
        (card.partOfSpeech ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesLevel && matchesStatus && matchesQuery;
    });
  }, [unlockedCards, vocabCategoryFilter, activeVocabLevelFilter, statusFilter, query]);

  const allKanjiNotes = useMemo(() => {
    const customSet = new Set(
      customKanji.map((k) => `${k.level}:${k.kanji}`)
    );
    const merged = [
      ...customKanji.map((k) => ({ ...k, isCustom: true })),
      ...JLPT_KANJI_LIST.filter(
        (k) => !customSet.has(`${k.level}:${k.kanji}`)
      ).map((k) => ({ ...k, isCustom: false })),
    ];
    return merged.filter((k) => unlockedLevels[k.level]);
  }, [customKanji, unlockedLevels]);

  const activeKanjiLevelFilter: JlptLevel = unlockedLevels[kanjiLevelFilter]
    ? kanjiLevelFilter
    : 'N5';

  const filteredKanjiNotes = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    return allKanjiNotes.filter((item) => {
      const matchesLevel = item.level === activeKanjiLevelFilter;
      const matchesQuery =
        !q ||
        item.kanji.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q) ||
        item.exampleWord.includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [allKanjiNotes, activeKanjiLevelFilter, kanjiQuery]);

  const orderedKanjiNotes = useMemo(() => {
    if (!shuffledKanjiKeys || shuffledKanjiKeys.length === 0) {
      return filteredKanjiNotes;
    }
    const orderMap = new Map<string, number>();
    shuffledKanjiKeys.forEach((key, idx) => orderMap.set(key, idx));
    return [...filteredKanjiNotes].sort((a, b) => {
      const idxA = orderMap.get(`${a.level}-${a.kanji}`) ?? Number.MAX_SAFE_INTEGER;
      const idxB = orderMap.get(`${b.level}-${b.kanji}`) ?? Number.MAX_SAFE_INTEGER;
      return idxA - idxB;
    });
  }, [filteredKanjiNotes, shuffledKanjiKeys]);

  const safeKanjiIndex =
    orderedKanjiNotes.length > 0
      ? Math.min(kanjiCardIndex, orderedKanjiNotes.length - 1)
      : 0;
  const currentKanjiNote = orderedKanjiNotes[safeKanjiIndex] ?? null;
  const hasPrevKanji = safeKanjiIndex > 0;
  const hasNextKanji = safeKanjiIndex < orderedKanjiNotes.length - 1;
  const kanjiProgressPct =
    orderedKanjiNotes.length > 0
      ? Math.round(((safeKanjiIndex + 1) / orderedKanjiNotes.length) * 100)
      : 0;

  const handlePrevKanjiCard = () => {
    if (!hasPrevKanji) return;
    setIsKanjiCardFlipped(false);
    setKanjiSlideDir('prev');
    setKanjiSlideNonce((n) => n + 1);
    setKanjiCardIndex((idx) => Math.max(0, idx - 1));
  };

  const handleNextKanjiCard = () => {
    if (!hasNextKanji) return;
    setIsKanjiCardFlipped(false);
    setKanjiSlideDir('next');
    setKanjiSlideNonce((n) => n + 1);
    setKanjiCardIndex((idx) =>
      Math.min(Math.max(0, orderedKanjiNotes.length - 1), idx + 1)
    );
  };

  const handleShuffleKanjiCards = () => {
    if (filteredKanjiNotes.length <= 1) {
      setIsKanjiCardFlipped(false);
      setKanjiCardIndex(0);
      return;
    }
    const keys = filteredKanjiNotes.map((item) => `${item.level}-${item.kanji}`);
    for (let i = keys.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    setShuffledKanjiKeys(keys);
    setKanjiSlideDir('next');
    setKanjiSlideNonce((n) => n + 1);
    setKanjiCardIndex(0);
    setIsKanjiCardFlipped(false);
  };

  useEffect(() => {
    setKanjiCardIndex(0);
    setIsKanjiCardFlipped(false);
    setShuffledKanjiKeys(null);
    setKanjiSlideDir(null);
  }, [activeKanjiLevelFilter, kanjiQuery, section]);

  useEffect(() => {
    if (section !== 'kanji' || orderedKanjiNotes.length === 0) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (safeKanjiIndex > 0) {
          e.preventDefault();
          setIsKanjiCardFlipped(false);
          setKanjiSlideDir('prev');
          setKanjiSlideNonce((n) => n + 1);
          setKanjiCardIndex((idx) => Math.max(0, idx - 1));
        }
      } else if (e.key === 'ArrowRight') {
        if (safeKanjiIndex < orderedKanjiNotes.length - 1) {
          e.preventDefault();
          setIsKanjiCardFlipped(false);
          setKanjiSlideDir('next');
          setKanjiSlideNonce((n) => n + 1);
          setKanjiCardIndex((idx) =>
            Math.min(orderedKanjiNotes.length - 1, idx + 1)
          );
        }
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsKanjiCardFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [section, safeKanjiIndex, orderedKanjiNotes.length]);

  const filteredGrammar = useMemo(() => {
    if (section === 'vocab' || section === 'kanji') return [];
    const q = grammarQuery.trim().toLowerCase();
    return JAPANESE_GRAMMAR_LIST.filter((item) => {
      const matchesLevel = item.level === section;
      const matchesCategory =
        grammarFilter === 'Semua' || item.category === grammarFilter;
      const matchesSubPoints = Boolean(
        item.subPoints?.some(
          (sp) =>
            sp.code.toLowerCase().includes(q) ||
            sp.title.toLowerCase().includes(q) ||
            sp.explanation.toLowerCase().includes(q) ||
            sp.pattern.toLowerCase().includes(q) ||
            sp.newExamples.some(
              (ex) =>
                ex.japanese.includes(q) ||
                ex.indonesian.toLowerCase().includes(q) ||
                ex.romaji.toLowerCase().includes(q)
            )
        )
      );
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        matchesSubPoints;
      return matchesLevel && matchesCategory && matchesQuery;
    });
  }, [section, grammarFilter, grammarQuery]);

  const grammarParticles = useMemo(
    () => filteredGrammar.filter((item) => item.category === 'Partikel'),
    [filteredGrammar]
  );

  const grammarPatterns = useMemo(
    () => filteredGrammar.filter((item) => item.category === 'Pola Kalimat'),
    [filteredGrammar]
  );

  const selectedGrammarIndex = useMemo(() => {
    if (!selectedGrammarId) return -1;
    return filteredGrammar.findIndex((item) => item.id === selectedGrammarId);
  }, [filteredGrammar, selectedGrammarId]);

  const selectedGrammarPoint =
    selectedGrammarIndex >= 0 ? filteredGrammar[selectedGrammarIndex] : null;

  const handleSelectGrammar = (pointId: string) => {
    setSelectedGrammarId(pointId);
    setGrammarOpenNonce((n) => n + 1);
  };

  const handleCloseGrammar = () => {
    setSelectedGrammarId(null);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      grammarTocRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  // Gulir otomatis ke jendela penjelasan tata bahasa saat materi di daftar isi diklik
  useEffect(() => {
    if (grammarOpenNonce === 0 || !selectedGrammarPoint) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = grammarDetailRef.current;
        if (!el) return;
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        el.focus({ preventScroll: true });
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [grammarOpenNonce, selectedGrammarPoint]);

  // Tutup jendela penjelasan tata bahasa dengan tombol Escape
  useEffect(() => {
    if (!selectedGrammarPoint) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseGrammar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedGrammarPoint]);

  const handleSelectSection = (next: NotebookSection) => {
    if (next !== 'vocab' && next !== 'kanji' && !unlockedLevels[next]) {
      return;
    }
    setSection(next);
    setGrammarQuery('');
    setGrammarFilter('Semua');
    setSelectedGrammarId(null);
  };

  return (
    <section className="space-y-6">
      {/* Sub-menu Catatan: Kosakata, Kanji N5-N1, & Tata Bahasa N5-N1 */}
      <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#333740]">
              {section === 'kanji'
                ? `Catatan Kanji JLPT ${activeKanjiLevelFilter}`
                : activeGrammarMeta
                  ? activeGrammarMeta.label
                  : 'Daftar Kosakata'}
            </h2>
            <p className="text-xs text-[#7B828E] mt-0.5">
              {section === 'kanji'
                ? 'Ringkasan kanji yang juga digunakan sebagai bahan soal Kuis Kanji'
                : activeGrammarMeta
                  ? activeGrammarMeta.description
                  : 'Cari kosakata berdasarkan kategori kata atau level JLPT sebagai sumber Kuis Kosakata'}
            </p>
          </div>
        </div>

        <nav
          aria-label="Menu Catatan Belajar"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded bg-[#F3F6F8]"
        >
          <button
            type="button"
            onClick={() => handleSelectSection('vocab')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'vocab'
                ? 'bg-[#1C9FAF] text-white'
                : 'text-[#7B828E] hover:text-[#333740]'
            }`}
          >
            Kosakata ({unlockedCards.length})
          </button>

          <button
            type="button"
            onClick={() => handleSelectSection('kanji')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'kanji'
                ? 'bg-[#1C9FAF] text-white'
                : 'text-[#7B828E] hover:text-[#333740]'
            }`}
          >
            Kanji ({allKanjiNotes.length})
          </button>

          {GRAMMAR_LEVELS.map(({ level, label }) => {
            const isLocked = !unlockedLevels[level];
            const isSelected = section === level;
            return (
              <button
                key={level}
                type="button"
                disabled={isLocked}
                onClick={() => handleSelectSection(level)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  isLocked
                    ? 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                    : isSelected
                      ? 'bg-[#1C9FAF] text-white'
                      : 'text-[#7B828E] hover:text-[#333740]'
                }`}
              >
                {isLocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                <span>
                  {label}
                  {!isLocked ? ` (${grammarCountsByLevel[level]})` : ''}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div key={section} className="shoji-panel-forward">
        {section === 'vocab' ? (
          <div className="space-y-6">
            {/* Toolbar Kosakata */}
            <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-4">
              <div className="relative max-w-md">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7B828E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari bahasa Jepang, kana, romaji, atau arti..."
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>

              {/* Filter Level JLPT N5-N1 + Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF2]">
                <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8] overflow-x-auto">
                  {(['Semua', 'N5', 'N4', 'N3', 'N2', 'N1'] as LevelFilter[]).map(
                    (lvl) => {
                      const isLocked = lvl !== 'Semua' && !unlockedLevels[lvl];
                      const isSelected = activeVocabLevelFilter === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          disabled={isLocked}
                          onClick={() => {
                            if (!isLocked) setVocabLevelFilter(lvl);
                          }}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                            isLocked
                              ? 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                              : isSelected
                                ? 'bg-[#F4B41A] text-white'
                                : 'text-[#7B828E] hover:text-[#333740]'
                          }`}
                        >
                          {isLocked && (
                            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          )}
                          <span>{lvl === 'Semua' ? 'Semua Level' : `JLPT ${lvl}`}</span>
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label="Filter status kosakata"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as 'all' | 'favorites' | MasteryStatus
                      )
                    }
                    className="px-3 py-1.5 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs font-medium text-[#333740]"
                  >
                    <option value="all">Semua kartu</option>
                    <option value="favorites">Favorit ♥</option>
                    <option value="new">Baru</option>
                    <option value="learning">Sedang dipelajari</option>
                    <option value="mastered">Dikuasai</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      onStudyDeck(
                        vocabCategoryFilter === 'Semua' ? 'All' : vocabCategoryFilter
                      )
                    }
                    className="px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Pelajari Pilihan ({filteredCards.length})
                  </button>
                </div>
              </div>

              {/* Filter Kategori Kata */}
              <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8] overflow-x-auto">
                {VOCAB_CATEGORY_OPTIONS.map((categoryName) => (
                  <button
                    key={categoryName}
                    type="button"
                    onClick={() => setVocabCategoryFilter(categoryName)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      vocabCategoryFilter === categoryName
                        ? 'bg-[#1C9FAF] text-white'
                        : 'text-[#7B828E] hover:text-[#333740]'
                    }`}
                  >
                    {categoryName}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Kosakata */}
            {filteredCards.length === 0 ? (
              <div className="bg-white border border-[#E5E8EC] p-10 text-center">
                <p className="text-sm font-semibold text-[#333740]">
                  Tidak ada kosakata yang cocok dengan pencarian Anda
                </p>
                <p className="text-xs text-[#7B828E] mt-1">
                  Coba hapus kata kunci pencarian atau pilih level/kategori lain.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCards.map((card) => (
                  <article
                    key={card.id}
                    className="bg-white border border-[#E5E8EC] hover:border-[#F4B41A] transition-colors flex flex-col justify-between"
                  >
                    <div className="h-1.5 bg-[#F4B41A]" />

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#7B828E] mb-3">
                          <span className="truncate">
                            {card.deck} · {card.level}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {card.pronunciationScore !== undefined && (
                              <span className="font-mono-num text-[#E84E40] font-semibold">
                                {card.pronunciationScore}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(card.id)}
                              className="text-[#E84E40]"
                              aria-label="Favoritkan kartu"
                            >
                              <Heart
                                className="w-4 h-4"
                                fill={card.favorite ? '#E84E40' : 'none'}
                              />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-jp text-2xl font-normal text-[#333740] leading-snug">
                            {card.japanese}
                          </h3>
                          <p className="text-xs text-[#7B828E] mt-0.5 font-mono-num">
                            {card.reading !== card.japanese ? `${card.reading} · ` : ''}
                            {card.romaji}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-[#333740] mt-3">
                          {card.meaning}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleMastery(card.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded transition-colors ${
                            card.mastery === 'mastered'
                              ? 'bg-[#E8F7F9] text-[#1C9FAF]'
                              : 'text-[#7B828E] hover:bg-[#F3F6F8]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {card.mastery === 'mastered'
                              ? 'Sudah dikuasai'
                              : 'Tandai dikuasai'}
                          </span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditCard(card)}
                            className="p-1.5 rounded text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8]"
                            title="Ubah kartu"
                            aria-label="Ubah kartu"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCard(card.id)}
                            className="p-1.5 rounded text-[#7B828E] hover:text-[#E84E40] hover:bg-[#E84E40]/10"
                            title="Hapus kartu"
                            aria-label="Hapus kartu"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : section === 'kanji' ? (
          /* CATATAN KANJI JLPT N5-N1 */
          <div className="space-y-5">
            <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded bg-[#F3F6F8]">
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevel[]).map((lvl) => {
                  const isLocked = !unlockedLevels[lvl];
                  const isSelected = activeKanjiLevelFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) setKanjiLevelFilter(lvl);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                        isLocked
                          ? 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                          : isSelected
                            ? 'bg-[#F4B41A] text-white'
                            : 'text-[#7B828E] hover:text-[#333740]'
                      }`}
                    >
                      {isLocked && (
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      )}
                      <span>JLPT {lvl}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7B828E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={kanjiQuery}
                  onChange={(e) => setKanjiQuery(e.target.value)}
                  placeholder={`Cari kanji ${activeKanjiLevelFilter}, arti, atau bacaan...`}
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>
            </div>

            {!currentKanjiNote ? (
              <div className="bg-white border border-[#E5E8EC] p-10 text-center">
                <p className="text-sm font-semibold text-[#333740]">
                  Kanji tidak ditemukan untuk kata kunci tersebut
                </p>
                <p className="text-xs text-[#7B828E] mt-1">
                  Coba hapus kata kunci pencarian atau pilih level JLPT lain.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Sub-header strip seperti menu Beranda */}
                <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7B828E]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#333740]">Catatan Kanji</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#7B828E]" aria-hidden="true" />
                    <span className="font-medium text-[#333740]">
                      JLPT {activeKanjiLevelFilter}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      {orderedKanjiNotes.length} Kanji
                    </span>
                  </div>
                  <span className="font-mono-num text-[#7B828E]">
                    Kartu {safeKanjiIndex + 1} dari {orderedKanjiNotes.length}
                  </span>
                </div>

                {/* Carousel Flashcard Stage dengan panah kiri/kanan dan animasi slide */}
                <div className="relative flex items-center justify-center gap-2 sm:gap-3 py-2 overflow-x-hidden">
                  {/* Panah Kiri untuk Kembali */}
                  <button
                    type="button"
                    onClick={handlePrevKanjiCard}
                    disabled={!hasPrevKanji}
                    aria-label="Kembali ke kartu kanji sebelumnya"
                    title="Kartu sebelumnya"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#E2E6EB] bg-white text-[#333740] hover:border-[#F4B41A] hover:bg-[#FFFBF0] flex items-center justify-center transition-colors shrink-0 shadow-xs disabled:opacity-35 disabled:pointer-events-none"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </button>

                  {/* Left Peeking Card */}
                  <button
                    type="button"
                    onClick={handlePrevKanjiCard}
                    disabled={!hasPrevKanji}
                    aria-label="Kartu kanji sebelumnya"
                    className={`hidden md:flex flex-col justify-end w-9 h-[360px] bg-white border-[1.5px] border-[#F4B41A] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
                      !hasPrevKanji ? 'invisible pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <span className="w-full h-7 bg-[#F4B41A]" />
                  </button>

                  {/* Main Center Card dengan animasi slide */}
                  <div className="w-full max-w-[440px] min-w-0">
                    <div
                      key={`${currentKanjiNote.level}-${currentKanjiNote.kanji}-${kanjiSlideNonce}`}
                      className={`card-perspective w-full h-[390px] sm:h-[420px] ${
                        kanjiSlideDir === 'next'
                          ? 'kanji-slide-next'
                          : kanjiSlideDir === 'prev'
                            ? 'kanji-slide-prev'
                            : ''
                      }`}
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        aria-pressed={isKanjiCardFlipped}
                        aria-label={`Kartu Kanji ${currentKanjiNote.kanji}, ketuk untuk melihat contoh kata, kun-yomi, dan on-yomi`}
                        onClick={() => setIsKanjiCardFlipped((prev) => !prev)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsKanjiCardFlipped((prev) => !prev);
                          }
                        }}
                        className={`card-inner cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C9FAF] ${
                          isKanjiCardFlipped ? 'is-flipped' : ''
                        }`}
                      >
                        {/* SISI DEPAN: Tanpa header 'Depan', hanya Kanji, dan bar bawah 'Tap Kartu' */}
                        <div className="card-face bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
                          <div className="flex-1 px-6 py-5 flex flex-col items-center justify-between relative">
                            <div
                              className="w-full flex items-center justify-between text-xs text-[#7B828E] font-mono-num"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span>JLPT {currentKanjiNote.level}</span>
                              {currentKanjiNote.isCustom && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeleteCustomKanji(
                                      currentKanjiNote.kanji,
                                      currentKanjiNote.level
                                    )
                                  }
                                  className="p-1.5 text-[#9AA1AC] hover:text-[#E84E40] transition-colors"
                                  title="Hapus kanji tambahan"
                                  aria-label={`Hapus ${currentKanjiNote.kanji}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>

                            <div className="flex flex-col items-center text-center my-auto">
                              <span className="font-jp text-7xl sm:text-8xl font-bold text-[#333740] leading-none select-none">
                                {currentKanjiNote.kanji}
                              </span>
                            </div>

                            <div className="h-2" />
                          </div>

                          <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide">
                            Tap Kartu
                          </div>
                        </div>

                        {/* SISI BELAKANG: Contoh kata beserta cara baca Kun-yomi & On-yomi */}
                        <div className="card-face card-face-back bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
                          <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide">
                            Belakang
                          </div>

                          <div className="flex-1 px-6 py-4 overflow-y-auto flex flex-col justify-between gap-3">
                            <div className="flex items-center justify-between text-xs text-[#7B828E]">
                              <span className="font-jp font-semibold text-[#333740]">
                                Kanji {currentKanjiNote.kanji}
                              </span>
                              <span className="font-mono-num">
                                JLPT {currentKanjiNote.level}
                              </span>
                            </div>

                            <div className="my-auto space-y-3.5">
                              <div>
                                <p className="text-[11px] text-[#7B828E] uppercase tracking-wider">
                                  Arti
                                </p>
                                <h2 className="text-2xl font-bold text-[#333740] mt-0.5">
                                  {currentKanjiNote.meaning}
                                </h2>
                              </div>

                              <div className="pt-3 border-t border-[#ECEEF2] grid grid-cols-2 gap-3">
                                <div>
                                  <p className="text-[11px] text-[#7B828E]">Kun-yomi</p>
                                  <p className="font-jp text-sm font-semibold text-[#333740] mt-0.5 break-words">
                                    {currentKanjiNote.kunyomi}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[11px] text-[#7B828E]">On-yomi</p>
                                  <p className="font-jp text-sm font-semibold text-[#333740] mt-0.5 break-words">
                                    {currentKanjiNote.onyomi}
                                  </p>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-[#ECEEF2]">
                                <p className="text-[11px] text-[#7B828E]">Contoh Kata</p>
                                <p className="font-jp text-sm font-semibold text-[#333740] mt-1">
                                  {currentKanjiNote.exampleWord}{' '}
                                  <span className="font-normal text-[#7B828E]">
                                    ({currentKanjiNote.exampleReading})
                                  </span>
                                </p>
                                <p className="text-xs text-[#7B828E] mt-0.5">
                                  {currentKanjiNote.exampleMeaning}
                                </p>
                              </div>

                              {currentKanjiNote.mnemonic && (
                                <div className="pt-3 border-t border-[#ECEEF2]">
                                  <p className="text-[11px] text-[#7B828E]">
                                    Tips Mengingat
                                  </p>
                                  <p className="text-xs sm:text-sm text-[#4A505C] mt-0.5 leading-relaxed">
                                    {currentKanjiNote.mnemonic}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide">
                            Tap Kartu
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Peeking Card */}
                  <button
                    type="button"
                    onClick={handleNextKanjiCard}
                    disabled={!hasNextKanji}
                    aria-label="Kartu kanji berikutnya"
                    className={`hidden md:flex flex-col justify-end w-9 h-[360px] bg-white border-[1.5px] border-[#F4B41A] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
                      !hasNextKanji ? 'invisible pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <span className="w-full h-7 bg-[#F4B41A]" />
                  </button>

                  {/* Panah Kanan untuk Lanjut ke Kartu Selanjutnya */}
                  <button
                    type="button"
                    onClick={handleNextKanjiCard}
                    disabled={!hasNextKanji}
                    aria-label="Lanjut ke kartu kanji berikutnya"
                    title="Kartu berikutnya"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#E2E6EB] bg-white text-[#333740] hover:border-[#F4B41A] hover:bg-[#FFFBF0] flex items-center justify-center transition-colors shrink-0 shadow-xs disabled:opacity-35 disabled:pointer-events-none"
                  >
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Progress Track & Acak */}
                <div className="max-w-[440px] w-full mx-auto space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono-num text-[#7B828E]">
                    <span>
                      {safeKanjiIndex + 1}/{orderedKanjiNotes.length}
                    </span>
                    <span>JLPT {activeKanjiLevelFilter}</span>
                  </div>

                  <div className="relative h-1.5 bg-[#E2E6EB] rounded-full">
                    <div
                      className="h-full bg-[#1C9FAF] rounded-full transition-all duration-200"
                      style={{ width: `${kanjiProgressPct}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
                      style={{ left: `${kanjiProgressPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-center pt-1">
                    <button
                      type="button"
                      onClick={handleShuffleKanjiCards}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#E2E6EB] bg-white text-xs font-semibold text-[#7B828E] hover:text-[#333740] hover:bg-[#F7F9FA]"
                      title="Acak kartu kanji"
                      aria-label="Acak kartu kanji"
                    >
                      <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Acak Kartu</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* MATERI TATA BAHASA & PARTIKEL PER LEVEL JLPT (N5 – N1) */
          <div className="space-y-5">
            <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8]">
                {(['Semua', 'Partikel', 'Pola Kalimat'] as GrammarFilter[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setGrammarFilter(cat);
                        setSelectedGrammarId(null);
                      }}
                      className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                        grammarFilter === cat
                          ? 'bg-[#F4B41A] text-white'
                          : 'text-[#7B828E] hover:text-[#333740]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7B828E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={grammarQuery}
                  onChange={(e) => setGrammarQuery(e.target.value)}
                  placeholder={`Cari materi ${section} (partikel atau pola)...`}
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>
            </div>

            {/* Ringkasan Cepat & Perbandingan Penting Partikel N5 */}
            {section === 'N5' && grammarFilter !== 'Pola Kalimat' && (
              <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#333740]">
                      Panduan Ringkas 14 Partikel N5 & Poin Perbandingan
                    </h3>
                    <p className="text-xs text-[#7B828E] mt-0.5">
                      Ikhtisar fungsi utama setiap partikel dan perbedaan penting agar tidak tertukar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowParticleOverview((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E5E8EC] text-xs font-semibold text-[#1C9FAF] hover:bg-[#F3F6F8] self-start sm:self-auto whitespace-nowrap"
                  >
                    <span>
                      {showParticleOverview
                        ? 'Tutup Panduan Ringkas'
                        : 'Buka Panduan Ringkas'}
                    </span>
                    {showParticleOverview ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {showParticleOverview && (
                  <div className="pt-3 border-t border-[#ECEEF2] space-y-4">
                    <p className="text-xs text-[#4A505C] leading-relaxed">
                      {N5_PARTICLE_OVERVIEW.intro}
                    </p>

                    <div className="overflow-x-auto border border-[#ECEEF2]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FAFBFD] border-b border-[#ECEEF2] text-[#7B828E]">
                          <tr>
                            <th className="py-2 px-3 font-semibold w-12">No.</th>
                            <th className="py-2 px-3 font-semibold w-44">Partikel</th>
                            <th className="py-2 px-3 font-semibold">Fungsi Utama</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F3F6] text-[#333740]">
                          {N5_PARTICLE_OVERVIEW.quickTable.map((row) => (
                            <tr key={row.nomor}>
                              <td className="py-2 px-3 font-mono-num text-[#7B828E]">
                                {row.nomor}
                              </td>
                              <td className="py-2 px-3 font-jp font-semibold text-[#1C9FAF]">
                                {row.partikel}
                              </td>
                              <td className="py-2 px-3 text-[#4A505C] leading-relaxed">
                                {row.fungsiUtama}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-3.5 rounded bg-[#FFFBF2] border border-[#F4B41A]/35 space-y-1.5">
                      <p className="text-xs font-bold text-[#333740]">
                        Poin Perbandingan Penting
                      </p>
                      <ul className="space-y-1 text-xs text-[#4A505C] list-disc pl-4 leading-relaxed">
                        {N5_PARTICLE_OVERVIEW.comparisonTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {filteredGrammar.length === 0 ? (
              <div className="bg-white border border-[#E5E8EC] p-10 text-center">
                <p className="text-sm font-semibold text-[#333740]">
                  Tidak ada materi tata bahasa yang cocok
                </p>
                <p className="text-xs text-[#7B828E] mt-1">
                  Coba ubah filter kategori atau hapus kata kunci pencarian.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Daftar Isi Tata Bahasa (Partikel & Pola Kalimat) */}
                <div
                  ref={grammarTocRef}
                  className="scroll-mt-20 bg-white border border-[#E5E8EC]"
                >
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#333740]">
                        Daftar Isi Tata Bahasa {section}
                      </h3>
                      <p className="text-xs text-[#7B828E] mt-0.5">
                        Pilih materi partikel atau pola kalimat di bawah ini untuk membuka jendela penjelasan.
                      </p>
                    </div>
                    <span className="text-xs font-mono-num text-[#7B828E]">
                      {filteredGrammar.length} materi
                    </span>
                  </div>

                  {[
                    {
                      key: 'Partikel',
                      heading: 'Partikel',
                      items: grammarParticles,
                    },
                    {
                      key: 'Pola Kalimat',
                      heading: 'Pola Kalimat',
                      items: grammarPatterns,
                    },
                  ]
                    .filter((group) => group.items.length > 0)
                    .map((group) => (
                      <div key={group.key}>
                        <div className="bg-[#FAFBFD] px-4 sm:px-5 py-2 border-b border-[#ECEEF2] flex items-center justify-between text-xs">
                          <span className="font-bold text-[#333740]">
                            {group.heading}
                          </span>
                          <span className="font-mono-num text-[#7B828E]">
                            {group.items.length} materi
                          </span>
                        </div>

                        <ol className="divide-y divide-[#ECEEF2]">
                          {group.items.map((point, idx) => {
                            const isSelected = selectedGrammarPoint?.id === point.id;
                            const numLabel = String(idx + 1).padStart(2, '0');
                            return (
                              <li key={point.id}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectGrammar(point.id)}
                                  className={`w-full text-left px-4 sm:px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                                    isSelected
                                      ? 'bg-[#E8F7F9]'
                                      : 'hover:bg-[#FAFBFD]'
                                  }`}
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <span
                                      className={`font-mono-num text-xs font-semibold pt-0.5 w-6 shrink-0 ${
                                        isSelected
                                          ? 'text-[#1C9FAF]'
                                          : 'text-[#8C94A0]'
                                      }`}
                                    >
                                      {numLabel}
                                    </span>
                                    <div className="min-w-0">
                                      <p
                                        className={`text-sm font-semibold leading-snug ${
                                          isSelected
                                            ? 'text-[#1C9FAF]'
                                            : 'text-[#333740]'
                                        }`}
                                      >
                                        {point.title}
                                      </p>
                                      <p className="text-xs text-[#7B828E] mt-0.5 line-clamp-1">
                                        {point.summary}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 text-xs text-[#7B828E]">
                                    <span className="hidden sm:inline font-mono-num">
                                      {point.subPoints && point.subPoints.length > 0
                                        ? `${point.subPoints.length} fungsi`
                                        : point.bookPages
                                          ? `Hal. ${point.bookPages}`
                                          : `JLPT ${point.level}`}
                                    </span>
                                    <ChevronRight
                                      className={`w-4 h-4 ${
                                        isSelected
                                          ? 'text-[#1C9FAF]'
                                          : 'text-[#9AA1AE]'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    ))}
                </div>

                {/* Jendela Penjelasan Materi (muncul saat item Daftar Isi diklik) */}
                {selectedGrammarPoint &&
                  (() => {
                    const point = selectedGrammarPoint;
                    const hasSubPoints = Boolean(
                      point.subPoints && point.subPoints.length > 0
                    );
                    const activeSubCode =
                      activeSubPointByChapter[point.id] ??
                      point.subPoints?.[0]?.code ??
                      'ALL';
                    const visibleSubPoints =
                      hasSubPoints && point.subPoints
                        ? activeSubCode === 'ALL'
                          ? point.subPoints
                          : point.subPoints.filter(
                              (sp) => sp.code === activeSubCode
                            )
                        : [];
                    const prevPoint =
                      selectedGrammarIndex > 0
                        ? filteredGrammar[selectedGrammarIndex - 1]
                        : null;
                    const nextPoint =
                      selectedGrammarIndex < filteredGrammar.length - 1
                        ? filteredGrammar[selectedGrammarIndex + 1]
                        : null;

                    return (
                      <article
                        ref={grammarDetailRef}
                        tabIndex={-1}
                        className="scroll-mt-20 bg-white border-[1.5px] border-[#F4B41A] outline-none"
                      >
                        <div className="bg-[#F4B41A] text-white px-4 sm:px-5 py-2 flex items-center justify-between gap-3 text-xs font-semibold">
                          <span className="truncate">
                            Penjelasan {point.category}
                            {point.chapterNumber
                              ? ` · Bab ${point.chapterNumber}`
                              : ''}
                            {point.bookPages ? ` · Hal. ${point.bookPages}` : ''}
                            {` · JLPT ${point.level}`}
                          </span>
                          <button
                            type="button"
                            onClick={handleCloseGrammar}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                            aria-label="Tutup jendela penjelasan"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tutup</span>
                          </button>
                        </div>

                        <div className="p-4 sm:p-6 space-y-5">
                          <div>
                            <h3 className="text-base sm:text-lg font-bold text-[#333740]">
                              {point.title}
                            </h3>
                            {!hasSubPoints && (
                              <p className="text-xs font-mono-num text-[#1C9FAF] font-semibold mt-1">
                                Pola: {point.pattern}
                              </p>
                            )}
                            <p className="text-sm text-[#4A505C] mt-2 leading-relaxed">
                              {point.explanation}
                            </p>
                          </div>

                          {point.comparisonTip && (
                            <div className="pt-3 border-t border-[#ECEEF2] text-xs text-[#4A505C] leading-relaxed">
                              <strong className="text-[#333740]">
                                Catatan perbedaan:{' '}
                              </strong>
                              {point.comparisonTip}
                            </div>
                          )}

                          {hasSubPoints && point.subPoints ? (
                            <div className="pt-3 border-t border-[#ECEEF2] space-y-4">
                              {/* Tab pemilih sub-poin A–H */}
                              <div className="flex flex-wrap items-center gap-1 p-1 rounded bg-[#F3F6F8]">
                                {point.subPoints.map((sp) => {
                                  const selected = activeSubCode === sp.code;
                                  return (
                                    <button
                                      key={sp.code}
                                      type="button"
                                      onClick={() =>
                                        setActiveSubPointByChapter((prev) => ({
                                          ...prev,
                                          [point.id]: sp.code,
                                        }))
                                      }
                                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                                        selected
                                          ? 'bg-[#1C9FAF] text-white'
                                          : 'text-[#7B828E] hover:text-[#333740]'
                                      }`}
                                    >
                                      {sp.code}
                                    </button>
                                  );
                                })}
                                {point.subPoints.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveSubPointByChapter((prev) => ({
                                        ...prev,
                                        [point.id]: 'ALL',
                                      }))
                                    }
                                    className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                                      activeSubCode === 'ALL'
                                        ? 'bg-[#333740] text-white'
                                        : 'text-[#7B828E] hover:text-[#333740]'
                                    }`}
                                  >
                                    Semua ({point.subPoints.length})
                                  </button>
                                )}
                              </div>

                              <div className="space-y-5">
                                {visibleSubPoints.map((sp) => (
                                  <div
                                    key={sp.code}
                                    className="space-y-3 pb-4 border-b last:border-b-0 last:pb-0 border-[#ECEEF2]"
                                  >
                                    <div>
                                      <h4 className="text-sm font-bold text-[#333740]">
                                        {sp.code}. {sp.title}
                                      </h4>
                                      <p className="text-xs font-mono-num text-[#1C9FAF] font-semibold mt-1">
                                        Pola: {sp.pattern}
                                      </p>
                                      <p className="text-xs sm:text-sm text-[#4A505C] mt-1.5 leading-relaxed whitespace-pre-line">
                                        {sp.explanation}
                                      </p>
                                    </div>

                                    {/* Contoh kalimat dengan penjelasan penggunaan partikel */}
                                    {sp.newExamples.length > 0 && (
                                      <div className="space-y-2">
                                        <p className="text-[11px] font-semibold text-[#1C9FAF]">
                                          Contoh Penggunaan Mudah Dipahami
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                          {sp.newExamples.map((ex, idx) => (
                                            <div
                                              key={idx}
                                              className="p-3 rounded bg-[#FAFBFD] border border-[#ECEEF2] space-y-1"
                                            >
                                              <p className="font-jp text-sm font-semibold text-[#333740]">
                                                {ex.japanese}
                                              </p>
                                              {ex.reading &&
                                                ex.reading !== ex.japanese && (
                                                  <p className="font-jp text-[11px] text-[#7B828E]">
                                                    {ex.reading}
                                                  </p>
                                                )}
                                              <p className="text-[11px] text-[#7B828E] font-mono-num">
                                                {ex.romaji}
                                              </p>
                                              <p className="text-xs font-medium text-[#333740]">
                                                {ex.indonesian}
                                              </p>
                                              {ex.note && (
                                                <p className="text-[11px] text-[#4A505C] leading-relaxed pt-1 border-t border-[#ECEEF2]">
                                                  {ex.note}
                                                </p>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Contoh tambahan dari buku materi */}
                                    {sp.pdfExamples.length > 0 && (
                                      <div className="space-y-1.5">
                                        <p className="text-[11px] font-semibold text-[#7B828E]">
                                          Contoh Kalimat Tambahan
                                        </p>
                                        <div className="divide-y divide-[#F1F3F6] border border-[#ECEEF2] rounded">
                                          {sp.pdfExamples.map((ex, idx) => (
                                            <div key={idx} className="px-3 py-2">
                                              <p className="font-jp text-xs sm:text-sm font-semibold text-[#333740]">
                                                {ex.japanese}
                                              </p>
                                              <p className="text-[11px] text-[#7B828E] font-mono-num">
                                                {ex.romaji} — {ex.indonesian}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>

                              {point.conjugationTable &&
                                point.conjugationTable.length > 0 && (
                                  <div className="pt-3 border-t border-[#ECEEF2] space-y-2">
                                    <p className="text-xs font-bold text-[#333740]">
                                      Tabel Perubahan Bentuk dengan Partikel わ
                                    </p>
                                    <div className="overflow-x-auto border border-[#ECEEF2]">
                                      <table className="w-full text-left text-xs">
                                        <thead className="bg-[#FAFBFD] border-b border-[#ECEEF2] text-[#7B828E]">
                                          <tr>
                                            <th className="py-2 px-3 font-semibold">
                                              Kategori
                                            </th>
                                            <th className="py-2 px-3 font-semibold">
                                              Bentuk Sopan
                                            </th>
                                            <th className="py-2 px-3 font-semibold">
                                              Bentuk + わ
                                            </th>
                                            <th className="py-2 px-3 font-semibold">
                                              Romaji
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#F1F3F6]">
                                          {point.conjugationTable.map((row, rIdx) => (
                                            <tr key={rIdx}>
                                              <td className="py-2 px-3 text-[#4A505C]">
                                                {row.kategori}
                                              </td>
                                              <td className="py-2 px-3 font-jp text-[#333740]">
                                                {row.bentukSopan}
                                              </td>
                                              <td className="py-2 px-3 font-jp font-semibold text-[#1C9FAF]">
                                                {row.bentukDenganWa}
                                              </td>
                                              <td className="py-2 px-3 font-mono-num text-[#7B828E]">
                                                {row.romaji}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}
                            </div>
                          ) : (
                            <div className="pt-3 border-t border-[#ECEEF2] space-y-3">
                              <p className="text-xs font-semibold text-[#7B828E]">
                                Contoh Penggunaan
                              </p>
                              {point.examples.map((ex, idx) => (
                                <div
                                  key={idx}
                                  className="pb-2.5 border-b last:border-b-0 last:pb-0 border-[#F1F3F6]"
                                >
                                  <p className="font-jp text-sm font-semibold text-[#333740]">
                                    {ex.japanese}
                                  </p>
                                  <p className="text-[11px] text-[#7B828E] font-mono-num">
                                    {ex.romaji}
                                  </p>
                                  <p className="text-xs text-[#4A505C] mt-0.5">
                                    {ex.indonesian}
                                  </p>
                                  {ex.note && (
                                    <p className="text-[11px] text-[#7B828E] mt-1">
                                      {ex.note}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Navigasi antar materi & kembali ke daftar isi */}
                          <div className="pt-4 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!prevPoint}
                                onClick={() => {
                                  if (prevPoint) handleSelectGrammar(prevPoint.id);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#E5E8EC] text-xs font-semibold text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Sebelumnya</span>
                              </button>
                              <button
                                type="button"
                                disabled={!nextPoint}
                                onClick={() => {
                                  if (nextPoint) handleSelectGrammar(nextPoint.id);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#E5E8EC] text-xs font-semibold text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                <span>Berikutnya</span>
                                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={handleCloseGrammar}
                              className="px-3 py-1.5 rounded bg-[#F3F6F8] hover:bg-[#E5E8EC] text-xs font-semibold text-[#333740] whitespace-nowrap"
                            >
                              Kembali ke Daftar Isi
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })()}
              </div>
            )}

            {/* Latihan Mandiri Partikel N5 (7 Soal dari Materi Partikel) */}
            {section === 'N5' && grammarFilter !== 'Pola Kalimat' && (
              <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#333740]">
                      Latihan Soal Partikel N5 ({N5_PARTICLE_PRACTICE.length} Soal)
                    </h3>
                    <p className="text-xs text-[#7B828E] mt-0.5">
                      Uji pemahaman penggunaan partikel dengan pilihan jawaban dan pembahasan langsung.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowParticlePractice((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
                  >
                    <span>
                      {showParticlePractice
                        ? 'Tutup Latihan Soal'
                        : 'Kerjakan Latihan Soal'}
                    </span>
                    {showParticlePractice ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {showParticlePractice && (
                  <div className="pt-3 border-t border-[#ECEEF2] space-y-4">
                    {N5_PARTICLE_PRACTICE.map((q) => {
                      const picked = practiceAnswers[q.nomor];
                      const isCorrect = picked === q.jawabanBenar;
                      return (
                        <div
                          key={q.nomor}
                          className="p-4 rounded border border-[#E5E8EC] bg-[#FAFBFD] space-y-3"
                        >
                          <p className="font-jp text-sm font-semibold text-[#333740]">
                            <span className="font-mono-num text-[#1C9FAF] mr-2">
                              {q.nomor}.
                            </span>
                            {q.soal}
                          </p>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {q.pilihan.map((opt) => {
                              const selected = picked === opt;
                              const rightOpt = opt === q.jawabanBenar;
                              let btnStyle =
                                'bg-white border-[#E5E8EC] text-[#333740] hover:border-[#1C9FAF]';
                              if (picked) {
                                if (rightOpt) {
                                  btnStyle =
                                    'bg-[#E8F7F9] border-[#1C9FAF] text-[#1C9FAF] font-bold';
                                } else if (selected) {
                                  btnStyle =
                                    'bg-[#FDECEC] border-[#E84E40] text-[#E84E40] font-semibold';
                                }
                              }
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setPracticeAnswers((prev) => ({
                                      ...prev,
                                      [q.nomor]: opt,
                                    }))
                                  }
                                  className={`px-3 py-2 rounded border text-xs font-jp text-left transition-colors ${btnStyle}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          {picked && (
                            <div className="pt-2 border-t border-[#ECEEF2] space-y-1 text-xs">
                              <p
                                className={`font-semibold ${
                                  isCorrect ? 'text-[#1C9FAF]' : 'text-[#E84E40]'
                                }`}
                              >
                                {isCorrect
                                  ? 'Benar!'
                                  : `Kurang tepat — Jawaban benar: ${q.jawabanBenar}`}
                              </p>
                              <p className="font-jp font-semibold text-[#333740]">
                                {q.kalimatLengkap}{' '}
                                <span className="font-normal font-mono-num text-[#7B828E]">
                                  ({q.romaji})
                                </span>
                              </p>
                              <p className="text-[#4A505C]">
                                Arti: {q.terjemahan}
                              </p>
                              <p className="text-[#4A505C] leading-relaxed">
                                {q.pembahasanIndonesia}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </section>
  );
};
