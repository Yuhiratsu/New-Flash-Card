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
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  PenTool,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem, MasteryStatus } from '../types/flashcard';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
import {
  N5_PARTICLE_OVERVIEW,
  N5_PARTICLE_PRACTICE,
} from '../data/particleN5Data';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { KANJI_STROKE_ORDER } from '../data/kanjiStrokeOrder';
import { JLPT_VERB_LIST, VerbItem } from '../data/verbData';
import { conjugateVerb } from '../utils/verbConjugator';
import {
  extractJlptLevel,
  isCardLevelUnlocked,
  UnlockedLevelsMap,
} from '../utils/levelProgress';
import {
  ACCESS_MESSAGES,
  AuthUserLike,
  canAccessLevel,
} from '../utils/accessControl';

interface DecksLibraryProps {
  cards: Flashcard[];
  customKanji: KanjiItem[];
  unlockedLevels: UnlockedLevelsMap;
  authUser?: AuthUserLike | null;
  onRequireLogin?: (title: string, message: string) => void;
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
  | 'Kata Kerja'
  | 'Kata Benda'
  | 'Kata Sifat-i'
  | 'Kata Sifat-na'
  | 'Kata Keterangan & Penghubung';
type VerbGroupFilter = 'Group 1' | 'Group 2' | 'Group 3';

const VOCAB_CATEGORY_OPTIONS: VocabCategoryFilter[] = [
  'Kata Kerja',
  'Kata Benda',
  'Kata Sifat-i',
  'Kata Sifat-na',
  'Kata Keterangan & Penghubung',
];

const VERB_GROUP_OPTIONS: Array<{
  id: VerbGroupFilter;
  groupKey: VerbItem['group'];
  label: string;
  japaneseName: string;
  accentColor: string;
  description: string;
}> = [
  {
    id: 'Group 1',
    groupKey: 'Godan',
    label: 'Group 1',
    japaneseName: 'Godan · 五段動詞',
    accentColor: '#E35B59',
    description:
      'Kata kerja berakhiran bunyi -u (-く, -ぐ, -す, -つ, -ぬ, -ぶ, -む, -る, -う) dengan perubahan konsonan akhir saat dikonjugasikan.',
  },
  {
    id: 'Group 2',
    groupKey: 'Ichidan',
    label: 'Group 2',
    japaneseName: 'Ichidan · 一段動詞',
    accentColor: '#1D3B5E',
    description:
      'Kata kerja berakhiran -iru atau -eru yang melepas akhiran る saat diubah ke bentuk sopan (-ます) maupun bentuk -て.',
  },
  {
    id: 'Group 3',
    groupKey: 'Tidak Beraturan',
    label: 'Group 3',
    japaneseName: 'Tidak Beraturan · 不規則動詞',
    accentColor: '#E5B347',
    description:
      'Kata kerja khusus する (suru), kata kerja gabungan 〜する, dan 来る (kuru) yang mengikuti pola konjugasi khusus.',
  },
];

function inferVerbGroupFromCard(japanese: string, reading: string): VerbItem['group'] {
  const jp = japanese.trim();
  const rd = reading.trim();
  if (
    jp.endsWith('する') ||
    rd.endsWith('する') ||
    jp === '来る' ||
    rd === 'くる' ||
    jp.endsWith('します')
  ) {
    return 'Tidak Beraturan';
  }
  if (jp.endsWith('える') || jp.endsWith('いる')) {
    return 'Ichidan';
  }
  return 'Godan';
}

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
  authUser = null,
  onRequireLogin,
  onEditCard,
  onDeleteCard,
  onDeleteCustomKanji,
  onToggleMastery,
  onToggleFavorite,
  onStudyDeck,
}) => {
  const [section, setSection] = useState<NotebookSection>('vocab');

  const isLevelAllowed = (lvl: JlptLevel) =>
    Boolean(unlockedLevels[lvl]) && canAccessLevel(authUser, lvl);

  useEffect(() => {
    if (section !== 'vocab' && section !== 'kanji' && !isLevelAllowed(section)) {
      setSection('vocab');
    }
  }, [section, unlockedLevels, authUser]);

  // Kosakata state
  const [query, setQuery] = useState('');
  const [vocabCategoryFilter, setVocabCategoryFilter] =
    useState<VocabCategoryFilter>('Kata Kerja');
  const [verbGroupFilter, setVerbGroupFilter] =
    useState<VerbGroupFilter>('Group 1');
  const [verbFormMode, setVerbFormMode] = useState<'basic' | 'n4'>('basic');
  const [expandedVerbId, setExpandedVerbId] = useState<string | null>(null);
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
  const [outgoingKanjiCard, setOutgoingKanjiCard] = useState<{
    note: KanjiItem & { isCustom: boolean };
    wasFlipped: boolean;
    dir: 'next' | 'prev';
    nonce: number;
  } | null>(null);
  const kanjiSlideTimerRef = useRef<number | null>(null);

  // State Animasi & Panduan Urutan Goresan Kanji di Catatan
  const [showKanjiStrokePanel, setShowKanjiStrokePanel] = useState(true);
  const [kanjiStrokeAnim, setKanjiStrokeAnim] = useState<{
    idx: number;
    progress: number;
  }>({ idx: 0, progress: 1 });
  const [isPlayingKanjiStroke, setIsPlayingKanjiStroke] = useState(false);
  const [kanjiAnimRunId, setKanjiAnimRunId] = useState(0);
  const [slowKanjiAnim, setSlowKanjiAnim] = useState(false);
  const [showAllKanjiStrokeSteps, setShowAllKanjiStrokeSteps] = useState(false);
  const kanjiActivePathRef = useRef<SVGPathElement | null>(null);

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

  const allUnlockedVerbs = useMemo<VerbItem[]>(() => {
    const seen = new Set<string>();
    const list: VerbItem[] = [];

    JLPT_VERB_LIST.forEach((v) => {
      if (unlockedLevels[v.level]) {
        seen.add(v.dictionary);
        list.push(v);
      }
    });

    unlockedCards
      .filter((c) => c.partOfSpeech === 'kata kerja' || c.deck === 'Kata Kerja')
      .forEach((c) => {
        const normalizedDict =
          c.japanese === 'わかりました' ? '分かる' : c.japanese;
        if (!seen.has(normalizedDict)) {
          seen.add(normalizedDict);
          const lvl = extractJlptLevel(c.level) ?? 'N5';
          const isWakarimashita = c.japanese === 'わかりました';
          list.push({
            id: `card-${c.id}`,
            level: lvl,
            dictionary: normalizedDict,
            reading: isWakarimashita ? 'わかる' : c.reading,
            romaji: isWakarimashita ? 'wakaru' : c.romaji,
            meaning: c.meaning,
            masuForm: isWakarimashita ? '分かります' : '',
            teForm: isWakarimashita ? '分かって' : '',
            group: isWakarimashita
              ? 'Godan'
              : inferVerbGroupFromCard(c.japanese, c.reading),
            exampleJapanese: c.example.japanese,
            exampleReading: c.example.reading,
            exampleMeaning: c.example.indonesian,
          });
        }
      });

    return list;
  }, [unlockedCards, unlockedLevels]);

  const kosakataTotalCount = useMemo(() => {
    const uniqueVerbCount = new Set(allUnlockedVerbs.map((v) => v.dictionary)).size;
    const nonVerbVocabCount = unlockedCards.filter(
      (c) =>
        c.partOfSpeech === 'kata benda' ||
        c.deck === 'Kata Benda' ||
        c.partOfSpeech === 'kata sifat-i' ||
        c.deck === 'Kata Sifat-i' ||
        c.partOfSpeech === 'kata sifat-na' ||
        c.deck === 'Kata Sifat-na' ||
        c.partOfSpeech === 'kata keterangan & penghubung' ||
        c.partOfSpeech === 'kata keterangan' ||
        c.partOfSpeech === 'kata penghubung' ||
        c.deck === 'Kata Keterangan & Penghubung'
    ).length;
    return uniqueVerbCount + nonVerbVocabCount;
  }, [unlockedCards, allUnlockedVerbs]);

  const levelAndQueryVerbs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const seenInAll = new Set<string>();
    return allUnlockedVerbs.filter((v) => {
      const matchesLevel =
        activeVocabLevelFilter === 'Semua' || v.level === activeVocabLevelFilter;
      if (!matchesLevel) return false;
      if (activeVocabLevelFilter === 'Semua') {
        if (seenInAll.has(v.dictionary)) return false;
        seenInAll.add(v.dictionary);
      }
      if (!q) return true;
      const forms = conjugateVerb(v);
      return (
        v.dictionary.toLowerCase().includes(q) ||
        v.reading.toLowerCase().includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        forms.masu.toLowerCase().includes(q) ||
        forms.negative.toLowerCase().includes(q) ||
        forms.past.toLowerCase().includes(q) ||
        forms.te.toLowerCase().includes(q) ||
        forms.potential.toLowerCase().includes(q) ||
        forms.volitional.toLowerCase().includes(q) ||
        forms.imperative.toLowerCase().includes(q) ||
        forms.prohibitive.toLowerCase().includes(q) ||
        forms.conditional.toLowerCase().includes(q) ||
        forms.passive.toLowerCase().includes(q) ||
        forms.causative.toLowerCase().includes(q) ||
        forms.readings.masu.toLowerCase().includes(q) ||
        forms.readings.negative.toLowerCase().includes(q) ||
        forms.readings.past.toLowerCase().includes(q) ||
        forms.readings.te.toLowerCase().includes(q) ||
        forms.readings.potential.toLowerCase().includes(q) ||
        forms.readings.volitional.toLowerCase().includes(q) ||
        forms.readings.imperative.toLowerCase().includes(q) ||
        forms.readings.prohibitive.toLowerCase().includes(q) ||
        forms.readings.conditional.toLowerCase().includes(q) ||
        forms.readings.passive.toLowerCase().includes(q) ||
        forms.readings.causative.toLowerCase().includes(q)
      );
    });
  }, [allUnlockedVerbs, activeVocabLevelFilter, query]);

  const activeVerbGroupMeta = useMemo(() => {
    return (
      VERB_GROUP_OPTIONS.find((g) => g.id === verbGroupFilter) ??
      VERB_GROUP_OPTIONS[0]
    );
  }, [verbGroupFilter]);

  const filteredVerbs = useMemo(() => {
    return levelAndQueryVerbs.filter(
      (v) => v.group === activeVerbGroupMeta.groupKey
    );
  }, [levelAndQueryVerbs, activeVerbGroupMeta]);

  const verbGroupCounts = useMemo(() => {
    const counts: Record<VerbGroupFilter, number> = {
      'Group 1': 0,
      'Group 2': 0,
      'Group 3': 0,
    };
    levelAndQueryVerbs.forEach((v) => {
      if (v.group === 'Godan') counts['Group 1'] += 1;
      else if (v.group === 'Ichidan') counts['Group 2'] += 1;
      else counts['Group 3'] += 1;
    });
    return counts;
  }, [levelAndQueryVerbs]);

  const filteredCards = useMemo(() => {
    if (vocabCategoryFilter === 'Kata Kerja') return [];
    const q = query.trim().toLowerCase();
    return unlockedCards.filter((card) => {
      const matchesCategory =
        vocabCategoryFilter === 'Kata Benda'
          ? card.partOfSpeech === 'kata benda' || card.deck === 'Kata Benda'
          : vocabCategoryFilter === 'Kata Sifat-i'
            ? card.partOfSpeech === 'kata sifat-i' || card.deck === 'Kata Sifat-i'
            : vocabCategoryFilter === 'Kata Sifat-na'
              ? card.partOfSpeech === 'kata sifat-na' || card.deck === 'Kata Sifat-na'
              : card.partOfSpeech === 'kata keterangan & penghubung' ||
                card.partOfSpeech === 'kata keterangan' ||
                card.partOfSpeech === 'kata penghubung' ||
                card.deck === 'Kata Keterangan & Penghubung';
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
    const seenKanji = new Set<string>();
    const merged: (KanjiItem & { isCustom: boolean })[] = [];
    for (const k of customKanji) {
      if (!unlockedLevels[k.level] || seenKanji.has(k.kanji)) continue;
      seenKanji.add(k.kanji);
      merged.push({ ...k, isCustom: true });
    }
    for (const k of JLPT_KANJI_LIST) {
      if (!unlockedLevels[k.level] || seenKanji.has(k.kanji)) continue;
      seenKanji.add(k.kanji);
      merged.push({ ...k, isCustom: false });
    }
    return merged;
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
        item.exampleWord.includes(q) ||
        item.exampleReading.includes(q) ||
        item.exampleMeaning.toLowerCase().includes(q) ||
        Boolean(
          item.commonVocab?.some(
            (v) =>
              v.word.includes(q) ||
              v.reading.includes(q) ||
              v.meaning.toLowerCase().includes(q)
          )
        );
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

  useEffect(() => {
    return () => {
      if (kanjiSlideTimerRef.current !== null) {
        window.clearTimeout(kanjiSlideTimerRef.current);
      }
    };
  }, []);

  const triggerKanjiSlide = (dir: 'next' | 'prev') => {
    const nextNonce = kanjiSlideNonce + 1;
    if (currentKanjiNote) {
      setOutgoingKanjiCard({
        note: currentKanjiNote,
        wasFlipped: isKanjiCardFlipped,
        dir,
        nonce: nextNonce,
      });
      if (kanjiSlideTimerRef.current !== null) {
        window.clearTimeout(kanjiSlideTimerRef.current);
      }
      kanjiSlideTimerRef.current = window.setTimeout(() => {
        setOutgoingKanjiCard(null);
        kanjiSlideTimerRef.current = null;
      }, 390);
    }
    setKanjiSlideDir(dir);
    setKanjiSlideNonce(nextNonce);
  };

  const handlePrevKanjiCard = () => {
    if (!hasPrevKanji) return;
    triggerKanjiSlide('prev');
    setIsKanjiCardFlipped(false);
    setKanjiCardIndex((idx) => Math.max(0, idx - 1));
  };

  const handleNextKanjiCard = () => {
    if (!hasNextKanji) return;
    triggerKanjiSlide('next');
    setIsKanjiCardFlipped(false);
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
    triggerKanjiSlide('next');
    const keys = filteredKanjiNotes.map((item) => `${item.level}-${item.kanji}`);
    for (let i = keys.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    setShuffledKanjiKeys(keys);
    setKanjiCardIndex(0);
    setIsKanjiCardFlipped(false);
  };

  useEffect(() => {
    if (kanjiSlideTimerRef.current !== null) {
      window.clearTimeout(kanjiSlideTimerRef.current);
      kanjiSlideTimerRef.current = null;
    }
    setOutgoingKanjiCard(null);
    setKanjiCardIndex(0);
    setIsKanjiCardFlipped(false);
    setShuffledKanjiKeys(null);
    setKanjiSlideDir(null);
  }, [activeKanjiLevelFilter, kanjiQuery, section]);

  const currentKanjiStrokeGuide = useMemo(() => {
    if (!currentKanjiNote) return null;
    return KANJI_STROKE_ORDER[currentKanjiNote.kanji] ?? null;
  }, [currentKanjiNote]);

  const totalKanjiStrokes = currentKanjiStrokeGuide
    ? currentKanjiStrokeGuide.strokes.length
    : 0;
  const activeKanjiStrokeIdx = Math.min(
    kanjiStrokeAnim.idx,
    Math.max(0, totalKanjiStrokes - 1)
  );

  useEffect(() => {
    if (
      section !== 'kanji' ||
      !showKanjiStrokePanel ||
      !currentKanjiStrokeGuide ||
      currentKanjiStrokeGuide.strokes.length === 0
    ) {
      setIsPlayingKanjiStroke(false);
      setKanjiStrokeAnim({ idx: 0, progress: 1 });
      return;
    }
    setKanjiStrokeAnim({ idx: 0, progress: 0 });
    setIsPlayingKanjiStroke(true);
    setShowAllKanjiStrokeSteps(false);
  }, [
    section,
    showKanjiStrokePanel,
    currentKanjiNote?.kanji,
    currentKanjiStrokeGuide,
  ]);

  useEffect(() => {
    if (
      isPlayingKanjiStroke &&
      currentKanjiStrokeGuide &&
      currentKanjiStrokeGuide.strokes.length > 0 &&
      kanjiStrokeAnim.idx >= currentKanjiStrokeGuide.strokes.length - 1 &&
      kanjiStrokeAnim.progress >= 1
    ) {
      setIsPlayingKanjiStroke(false);
    }
  }, [
    isPlayingKanjiStroke,
    kanjiStrokeAnim.idx,
    kanjiStrokeAnim.progress,
    currentKanjiStrokeGuide,
  ]);

  useEffect(() => {
    if (
      !isPlayingKanjiStroke ||
      !currentKanjiStrokeGuide ||
      currentKanjiStrokeGuide.strokes.length === 0
    ) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setKanjiStrokeAnim({
        idx: currentKanjiStrokeGuide.strokes.length - 1,
        progress: 1,
      });
      setIsPlayingKanjiStroke(false);
      return;
    }

    const strokeCount = currentKanjiStrokeGuide.strokes.length;
    let rafId = 0;
    let lastTs = performance.now();
    let pauseUntil = 0;

    const tick = (now: number) => {
      if (now < pauseUntil) {
        lastTs = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(64, now - lastTs);
      lastTs = now;

      const rawLength = kanjiActivePathRef.current?.getTotalLength() || 70;
      const strokeDurationMs = slowKanjiAnim
        ? Math.max(820, Math.min(3200, (rawLength / 62) * 1000))
        : Math.max(420, Math.min(1850, (rawLength / 115) * 1000));

      setKanjiStrokeAnim((prev) => {
        const nextProg = prev.progress + dt / strokeDurationMs;
        if (nextProg < 1) {
          return { idx: prev.idx, progress: nextProg };
        }
        if (prev.idx + 1 < strokeCount) {
          pauseUntil = now + (slowKanjiAnim ? 240 : 130);
          return { idx: prev.idx + 1, progress: 0 };
        }
        return { idx: prev.idx, progress: 1 };
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    isPlayingKanjiStroke,
    slowKanjiAnim,
    currentKanjiStrokeGuide,
    kanjiAnimRunId,
  ]);

  const handleTogglePlayKanjiStroke = () => {
    if (!currentKanjiStrokeGuide || currentKanjiStrokeGuide.strokes.length === 0) {
      return;
    }
    if (
      !isPlayingKanjiStroke &&
      kanjiStrokeAnim.idx >= currentKanjiStrokeGuide.strokes.length - 1 &&
      kanjiStrokeAnim.progress >= 1
    ) {
      setKanjiStrokeAnim({ idx: 0, progress: 0 });
      setKanjiAnimRunId((n) => n + 1);
      setIsPlayingKanjiStroke(true);
      return;
    }
    setIsPlayingKanjiStroke((v) => !v);
  };

  const handleReplayKanjiStroke = () => {
    if (!currentKanjiStrokeGuide || currentKanjiStrokeGuide.strokes.length === 0) {
      return;
    }
    setKanjiStrokeAnim({ idx: 0, progress: 0 });
    setKanjiAnimRunId((n) => n + 1);
    setIsPlayingKanjiStroke(true);
  };

  const handleSelectKanjiStrokeStep = (idx: number) => {
    if (!currentKanjiStrokeGuide) return;
    const clamped = Math.max(
      0,
      Math.min(idx, currentKanjiStrokeGuide.strokes.length - 1)
    );
    setIsPlayingKanjiStroke(false);
    setKanjiStrokeAnim({ idx: clamped, progress: 1 });
  };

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
          handlePrevKanjiCard();
        }
      } else if (e.key === 'ArrowRight') {
        if (safeKanjiIndex < orderedKanjiNotes.length - 1) {
          e.preventDefault();
          handleNextKanjiCard();
        }
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsKanjiCardFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const renderKanjiCardFaces = (
    note: KanjiItem & { isCustom: boolean },
    interactive: boolean
  ) => (
    <>
      {/* SISI DEPAN: Tanpa header atas, hanya Kanji, dan bar bawah 'Tap Kartu' */}
      <div className="card-face bg-white border-[1.5px] border-[#E5B347] flex flex-col justify-between">
        <div className="flex-1 px-6 py-5 flex flex-col items-center justify-between relative">
          <div
            className="w-full flex items-center justify-between text-xs text-[#68778C] font-mono-num"
            onClick={interactive ? (e) => e.stopPropagation() : undefined}
          >
            <span>JLPT {note.level}</span>
            {interactive && note.isCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustomKanji(note.kanji, note.level)}
                className="p-1.5 text-[#99A5B7] hover:text-[#E35B59] transition-colors"
                title="Hapus kanji tambahan"
                aria-label={`Hapus ${note.kanji}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col items-center text-center my-auto">
            <span className="font-jp text-7xl sm:text-8xl font-bold text-[#1B2B40] leading-none select-none">
              {note.kanji}
            </span>
          </div>

          <div className="h-2" />
        </div>

        <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
          Tap Kartu
        </div>
      </div>

      {/* SISI BELAKANG: Tanpa header atas & tanpa tulisan 'Belakang', contoh kata beserta Kun-yomi & On-yomi */}
      <div className="card-face card-face-back bg-white border-[1.5px] border-[#E5B347] flex flex-col justify-between">
        <div className="flex-1 px-6 py-5 overflow-y-auto flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-[#68778C]">
            <span className="font-jp font-semibold text-[#1B2B40]">
              Kanji {note.kanji}
            </span>
            <span className="font-mono-num">
              {note.strokes} guratan · JLPT {note.level}
            </span>
          </div>

          <div className="my-auto space-y-3.5">
            <div>
              <p className="text-[11px] text-[#68778C] uppercase tracking-wider">
                Arti
              </p>
              <h2 className="text-2xl font-bold text-[#1B2B40] mt-0.5">
                {note.meaning}
              </h2>
            </div>

            <div className="pt-3 border-t border-[#EBF0F6] grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-[#68778C]">Kun-yomi</p>
                <p className="font-jp text-sm font-semibold text-[#1B2B40] mt-0.5 break-words">
                  {note.kunyomi}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#68778C]">On-yomi</p>
                <p className="font-jp text-sm font-semibold text-[#1B2B40] mt-0.5 break-words">
                  {note.onyomi}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EBF0F6]">
              <p className="text-[11px] text-[#68778C]">Contoh Kata</p>
              <p className="font-jp text-sm font-semibold text-[#1B2B40] mt-1">
                {note.exampleWord}{' '}
                <span className="font-normal text-[#68778C]">
                  ({note.exampleReading})
                </span>
              </p>
              <p className="text-xs text-[#68778C] mt-0.5">
                {note.exampleMeaning}
              </p>
            </div>

            {note.mnemonic && (
              <div className="pt-3 border-t border-[#EBF0F6]">
                <p className="text-[11px] text-[#68778C]">Tips Mengingat</p>
                <p className="text-xs sm:text-sm text-[#3B4B5E] mt-0.5 leading-relaxed">
                  {note.mnemonic}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
          Tap Kartu
        </div>
      </div>
    </>
  );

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
    if (next !== 'vocab' && next !== 'kanji') {
      if (!authUser && !canAccessLevel(null, next)) {
        onRequireLogin?.(
          `Tata Bahasa JLPT ${next} Memerlukan Login`,
          ACCESS_MESSAGES.levelN3ToN1
        );
        return;
      }
      if (!isLevelAllowed(next)) {
        return;
      }
    }
    setSection(next);
    setGrammarQuery('');
    setGrammarFilter('Semua');
    setSelectedGrammarId(null);
  };

  return (
    <section className="space-y-6">
      {/* Sub-menu Catatan: Kosakata, Kanji N5-N1, & Tata Bahasa N5-N1 */}
      <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#1B2B40]">
              {section === 'kanji'
                ? `Catatan Kanji JLPT ${activeKanjiLevelFilter}`
                : activeGrammarMeta
                  ? activeGrammarMeta.label
                  : 'Daftar Kosakata'}
            </h2>
            <p className="text-xs text-[#68778C] mt-0.5">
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
          className="flex flex-wrap items-center gap-1.5 p-1 rounded bg-[#F1F4F9]"
        >
          <button
            type="button"
            onClick={() => handleSelectSection('vocab')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'vocab'
                ? 'bg-[#1D3B5E] text-white'
                : 'text-[#68778C] hover:text-[#1B2B40]'
            }`}
          >
            Kosakata ({kosakataTotalCount})
          </button>

          <button
            type="button"
            onClick={() => handleSelectSection('kanji')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'kanji'
                ? 'bg-[#1D3B5E] text-white'
                : 'text-[#68778C] hover:text-[#1B2B40]'
            }`}
          >
            Kanji ({allKanjiNotes.length})
          </button>

          {GRAMMAR_LEVELS.map(({ level, label }) => {
            const isLocked = !isLevelAllowed(level);
            const requiresLogin = !authUser && !canAccessLevel(null, level);
            const isSelected = section === level;
            return (
              <button
                key={level}
                type="button"
                disabled={isLocked && !requiresLogin}
                title={
                  requiresLogin
                    ? `Login untuk mengakses ${label}`
                    : undefined
                }
                onClick={() => handleSelectSection(level)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  isLocked
                    ? requiresLogin
                      ? 'text-[#7B899D] hover:text-[#1D3B5E] hover:bg-white/70 cursor-pointer'
                      : 'text-[#A5B0C0] cursor-not-allowed opacity-70'
                    : isSelected
                      ? 'bg-[#1D3B5E] text-white'
                      : 'text-[#68778C] hover:text-[#1B2B40]'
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
            <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 space-y-4">
              <div className="relative max-w-md">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#68778C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari bahasa Jepang, kana, romaji, atau arti..."
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] placeholder-[#68778C] focus:outline-none focus:border-[#1D3B5E]"
                />
              </div>

              {/* Filter Level JLPT N5-N1 + Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBF0F6]">
                <div className="flex items-center gap-1 p-1 rounded bg-[#F1F4F9] overflow-x-auto">
                  {(['Semua', 'N5', 'N4', 'N3', 'N2', 'N1'] as LevelFilter[]).map(
                    (lvl) => {
                      const isLocked = lvl !== 'Semua' && !isLevelAllowed(lvl);
                      const requiresLogin =
                        lvl !== 'Semua' && !authUser && !canAccessLevel(null, lvl);
                      const isSelected = activeVocabLevelFilter === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          disabled={isLocked && !requiresLogin}
                          title={
                            requiresLogin
                              ? `Login untuk mengakses Kosakata JLPT ${lvl}`
                              : undefined
                          }
                          onClick={() => {
                            if (requiresLogin) {
                              onRequireLogin?.(
                                `Materi JLPT ${lvl} Memerlukan Login`,
                                ACCESS_MESSAGES.levelN3ToN1
                              );
                              return;
                            }
                            if (!isLocked) setVocabLevelFilter(lvl);
                          }}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                            isLocked
                              ? requiresLogin
                                ? 'text-[#7B899D] hover:text-[#1D3B5E] hover:bg-white/70 cursor-pointer'
                                : 'text-[#A5B0C0] cursor-not-allowed opacity-70'
                              : isSelected
                                ? 'bg-[#E5B347] text-white'
                                : 'text-[#68778C] hover:text-[#1B2B40]'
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
                  {vocabCategoryFilter !== 'Kata Kerja' && (
                    <select
                      aria-label="Filter status kosakata"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(
                          e.target.value as 'all' | 'favorites' | MasteryStatus
                        )
                      }
                      className="px-3 py-1.5 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-xs font-medium text-[#1B2B40]"
                    >
                      <option value="all">Semua kartu</option>
                      <option value="favorites">Favorit ♥</option>
                      <option value="new">Baru</option>
                      <option value="learning">Sedang dipelajari</option>
                      <option value="mastered">Dikuasai</option>
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => onStudyDeck(vocabCategoryFilter)}
                    className="px-3.5 py-1.5 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Pelajari Pilihan (
                    {vocabCategoryFilter === 'Kata Kerja'
                      ? filteredVerbs.length
                      : filteredCards.length}
                    )
                  </button>
                </div>
              </div>

              {/* Filter Kategori Kata */}
              <div className="flex items-center gap-1 p-1 rounded bg-[#F1F4F9] overflow-x-auto">
                {VOCAB_CATEGORY_OPTIONS.map((categoryName) => (
                  <button
                    key={categoryName}
                    type="button"
                    onClick={() => setVocabCategoryFilter(categoryName)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      vocabCategoryFilter === categoryName
                        ? 'bg-[#1D3B5E] text-white'
                        : 'text-[#68778C] hover:text-[#1B2B40]'
                    }`}
                  >
                    {categoryName}
                  </button>
                ))}
              </div>

              {/* Sub-menu Group 1, Group 2, Group 3 khusus Kata Kerja */}
              {vocabCategoryFilter === 'Kata Kerja' && (
                <div className="pt-3 border-t border-[#EBF0F6] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="tablist"
                      aria-label="Pilih Group Kata Kerja"
                      className="flex items-center gap-1 p-1 rounded bg-[#F1F4F9] overflow-x-auto"
                    >
                      {VERB_GROUP_OPTIONS.map((grp) => {
                        const isSelected = verbGroupFilter === grp.id;
                        return (
                          <button
                            key={grp.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setVerbGroupFilter(grp.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-[#E35B59] text-white shadow-xs'
                                : 'text-[#68778C] hover:text-[#1B2B40]'
                            }`}
                          >
                            <span>{grp.label}</span>
                            <span
                              className={`font-mono-num text-[11px] ${
                                isSelected ? 'text-white/90' : 'text-[#8A97AA]'
                              }`}
                            >
                              ({verbGroupCounts[grp.id]})
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="text-xs font-semibold text-[#1D3B5E]">
                      {activeVerbGroupMeta.japaneseName}
                    </span>
                  </div>

                  <p className="text-xs text-[#68778C] leading-relaxed">
                    {activeVerbGroupMeta.description}
                  </p>
                </div>
              )}
            </div>

            {/* Table List Kata Kerja (Semua Group: Group 1, Group 2, Group 3) */}
            {vocabCategoryFilter === 'Kata Kerja' ? (
              filteredVerbs.length === 0 ? (
                <div className="bg-white border border-[#E2E7F0] p-10 text-center">
                  <p className="text-sm font-semibold text-[#1B2B40]">
                    Tidak ada kata kerja di {verbGroupFilter} yang cocok dengan pencarian Anda
                  </p>
                  <p className="text-xs text-[#68778C] mt-1">
                    Coba hapus kata kunci pencarian atau pilih level JLPT / Group lain.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#E2E7F0] rounded-lg overflow-hidden">
                  <div
                    className="h-1.5"
                    style={{ backgroundColor: activeVerbGroupMeta.accentColor }}
                  />
                  <div className="px-4 sm:px-5 py-3 border-b border-[#EBF0F6] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-[#1B2B40]">
                      <span className="font-bold">
                        Tabel Perubahan {activeVerbGroupMeta.label}
                      </span>
                      <span className="text-[#68778C]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#68778C]">
                        {filteredVerbs.length} kata kerja
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div
                        role="tablist"
                        aria-label="Mode bentuk perubahan kata kerja"
                        className="inline-flex items-center gap-1 p-0.5 rounded bg-[#F1F4F9]"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={verbFormMode === 'basic'}
                          onClick={() => setVerbFormMode('basic')}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            verbFormMode === 'basic'
                              ? 'bg-[#1D3B5E] text-white'
                              : 'text-[#68778C] hover:text-[#1B2B40]'
                          }`}
                        >
                          Bentuk Dasar
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={verbFormMode === 'n4'}
                          onClick={() => setVerbFormMode('n4')}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            verbFormMode === 'n4'
                              ? 'bg-[#1D3B5E] text-white'
                              : 'text-[#68778C] hover:text-[#1B2B40]'
                          }`}
                        >
                          Bentuk Lanjutan (N4–N3)
                        </button>
                      </div>

                      <span className="text-[#68778C] hidden sm:inline">
                        Klik baris untuk contoh kalimat
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[820px]">
                      <thead>
                        <tr className="bg-[#F8FAFD] border-b border-[#E2E7F0] text-[11px] font-semibold text-[#53647B]">
                          <th className="py-3 px-4 sm:px-5 w-[200px]">
                            Bentuk Kamus & Arti
                          </th>
                          {verbFormMode === 'basic' ? (
                            <>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Sopan (~ます)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Negatif (~ない)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Lampau (~た)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Bentuk ~て
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Potensial (可能形)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Ajakan (意向形)
                              </th>
                            </>
                          ) : (
                            <>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Perintah (命令形)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Larangan (禁止形)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Kondisional (ば形)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Pasif (受身形)
                              </th>
                              <th className="py-3 px-3 whitespace-nowrap">
                                Kausatif (使役形)
                              </th>
                            </>
                          )}
                          <th className="py-3 pr-4 pl-2 w-9 text-right">
                            <span className="sr-only">Detail</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EDF1F7] text-xs sm:text-sm">
                        {filteredVerbs.map((verb) => {
                          const forms = conjugateVerb(verb);
                          const isExpanded = expandedVerbId === verb.id;
                          const visibleCells: Array<{
                            key: string;
                            value: string;
                            reading: string;
                            emphasize?: boolean;
                          }> =
                            verbFormMode === 'basic'
                              ? [
                                  {
                                    key: 'masu',
                                    value: forms.masu,
                                    reading: forms.readings.masu,
                                  },
                                  {
                                    key: 'negative',
                                    value: forms.negative,
                                    reading: forms.readings.negative,
                                  },
                                  {
                                    key: 'past',
                                    value: forms.past,
                                    reading: forms.readings.past,
                                  },
                                  {
                                    key: 'te',
                                    value: forms.te,
                                    reading: forms.readings.te,
                                    emphasize: true,
                                  },
                                  {
                                    key: 'potential',
                                    value: forms.potential,
                                    reading: forms.readings.potential,
                                  },
                                  {
                                    key: 'volitional',
                                    value: forms.volitional,
                                    reading: forms.readings.volitional,
                                  },
                                ]
                              : [
                                  {
                                    key: 'imperative',
                                    value: forms.imperative,
                                    reading: forms.readings.imperative,
                                  },
                                  {
                                    key: 'prohibitive',
                                    value: forms.prohibitive,
                                    reading: forms.readings.prohibitive,
                                  },
                                  {
                                    key: 'conditional',
                                    value: forms.conditional,
                                    reading: forms.readings.conditional,
                                    emphasize: true,
                                  },
                                  {
                                    key: 'passive',
                                    value: forms.passive,
                                    reading: forms.readings.passive,
                                  },
                                  {
                                    key: 'causative',
                                    value: forms.causative,
                                    reading: forms.readings.causative,
                                  },
                                ];

                          return (
                            <React.Fragment key={verb.id}>
                              <tr
                                onClick={() =>
                                  setExpandedVerbId((cur) =>
                                    cur === verb.id ? null : verb.id
                                  )
                                }
                                className={`cursor-pointer transition-colors ${
                                  isExpanded
                                    ? 'bg-[#F4F7FB]'
                                    : 'hover:bg-[#F9FBFE]'
                                }`}
                              >
                                <td className="py-3.5 px-4 sm:px-5 align-top">
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-jp text-base sm:text-[17px] font-semibold text-[#1B2B40] whitespace-nowrap">
                                      {forms.dictionary}
                                    </span>
                                    <span className="font-mono-num text-[11px] font-semibold text-[#68778C] shrink-0">
                                      {verb.level}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-[#68778C] font-mono-num mt-0.5">
                                    {verb.reading !== verb.dictionary
                                      ? `${verb.reading} · `
                                      : ''}
                                    {verb.romaji}
                                  </div>
                                  <div className="text-xs font-medium text-[#1D3B5E] mt-1">
                                    {verb.meaning}
                                  </div>
                                </td>

                                {visibleCells.map((cell) => (
                                  <td
                                    key={cell.key}
                                    className="py-3.5 px-3 align-middle whitespace-nowrap"
                                  >
                                    <div
                                      className={`font-jp text-sm ${
                                        cell.value === '—'
                                          ? 'text-[#9AA5B4]'
                                          : cell.emphasize
                                            ? 'font-semibold text-[#1D3B5E]'
                                            : 'text-[#1B2B40]'
                                      }`}
                                    >
                                      {cell.value}
                                    </div>
                                    {cell.value !== '—' &&
                                      cell.reading !== cell.value && (
                                        <div className="font-jp text-[11px] text-[#68778C]">
                                          {cell.reading}
                                        </div>
                                      )}
                                  </td>
                                ))}

                                <td className="py-3.5 pr-4 pl-2 align-middle text-right text-[#68778C]">
                                  {isExpanded ? (
                                    <ChevronUp
                                      className="w-4 h-4 inline-block text-[#E35B59]"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <ChevronDown
                                      className="w-4 h-4 inline-block"
                                      aria-hidden="true"
                                    />
                                  )}
                                </td>
                              </tr>

                              {isExpanded && verb.exampleJapanese && (
                                <tr className="bg-[#FAFBFD]">
                                  <td
                                    colSpan={verbFormMode === 'basic' ? 8 : 7}
                                    className="px-4 sm:px-5 py-3.5 border-t border-[#EBF0F6]"
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="space-y-0.5">
                                        <div className="text-[11px] font-semibold text-[#68778C]">
                                          Contoh Kalimat · {activeVerbGroupMeta.label} (
                                          {verb.group})
                                        </div>
                                        <div className="font-jp text-sm font-semibold text-[#1B2B40]">
                                          {verb.exampleJapanese}
                                        </div>
                                        {verb.exampleReading && (
                                          <div className="font-jp text-xs text-[#68778C]">
                                            {verb.exampleReading}
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-xs sm:text-sm font-medium text-[#1D3B5E]">
                                        “{verb.exampleMeaning}”
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            ) : filteredCards.length === 0 ? (
              <div className="bg-white border border-[#E2E7F0] p-10 text-center">
                <p className="text-sm font-semibold text-[#1B2B40]">
                  Tidak ada kosakata yang cocok dengan pencarian Anda
                </p>
                <p className="text-xs text-[#68778C] mt-1">
                  Coba hapus kata kunci pencarian atau pilih level/kategori lain.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCards.map((card) => (
                  <article
                    key={card.id}
                    className="bg-white border border-[#E2E7F0] hover:border-[#E5B347] transition-colors flex flex-col justify-between"
                  >
                    <div className="h-1.5 bg-[#E5B347]" />

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#68778C] mb-3">
                          <span className="truncate">
                            {card.deck} · {card.level}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {card.pronunciationScore !== undefined && (
                              <span className="font-mono-num text-[#E35B59] font-semibold">
                                {card.pronunciationScore}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(card.id)}
                              className="text-[#E35B59]"
                              aria-label="Favoritkan kartu"
                            >
                              <Heart
                                className="w-4 h-4"
                                fill={card.favorite ? '#E35B59' : 'none'}
                              />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-jp text-2xl font-normal text-[#1B2B40] leading-snug">
                            {card.japanese}
                          </h3>
                          <p className="text-xs text-[#68778C] mt-0.5 font-mono-num">
                            {card.reading !== card.japanese ? `${card.reading} · ` : ''}
                            {card.romaji}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-[#1B2B40] mt-3">
                          {card.meaning}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EBF0F6] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleMastery(card.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded transition-colors ${
                            card.mastery === 'mastered'
                              ? 'bg-[#EEF3F9] text-[#1D3B5E]'
                              : 'text-[#68778C] hover:bg-[#F1F4F9]'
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
                            className="p-1.5 rounded text-[#68778C] hover:text-[#1B2B40] hover:bg-[#F1F4F9]"
                            title="Ubah kartu"
                            aria-label="Ubah kartu"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCard(card.id)}
                            className="p-1.5 rounded text-[#68778C] hover:text-[#E35B59] hover:bg-[#E35B59]/10"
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
            <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded bg-[#F1F4F9]">
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevel[]).map((lvl) => {
                  const isLocked = !isLevelAllowed(lvl);
                  const requiresLogin = !authUser && !canAccessLevel(null, lvl);
                  const isSelected = activeKanjiLevelFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={isLocked && !requiresLogin}
                      title={
                        requiresLogin
                          ? `Login untuk mengakses Kanji JLPT ${lvl}`
                          : undefined
                      }
                      onClick={() => {
                        if (requiresLogin) {
                          onRequireLogin?.(
                            `Materi JLPT ${lvl} Memerlukan Login`,
                            ACCESS_MESSAGES.levelN3ToN1
                          );
                          return;
                        }
                        if (!isLocked) setKanjiLevelFilter(lvl);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                        isLocked
                          ? requiresLogin
                            ? 'text-[#7B899D] hover:text-[#1D3B5E] hover:bg-white/70 cursor-pointer'
                            : 'text-[#A5B0C0] cursor-not-allowed opacity-70'
                          : isSelected
                            ? 'bg-[#E5B347] text-white'
                            : 'text-[#68778C] hover:text-[#1B2B40]'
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
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#68778C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={kanjiQuery}
                  onChange={(e) => setKanjiQuery(e.target.value)}
                  placeholder={`Cari kanji ${activeKanjiLevelFilter}, arti, atau bacaan...`}
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-xs text-[#1B2B40] placeholder-[#68778C] focus:outline-none focus:border-[#1D3B5E]"
                />
              </div>
            </div>

            {!currentKanjiNote ? (
              <div className="bg-white border border-[#E2E7F0] p-10 text-center">
                <p className="text-sm font-semibold text-[#1B2B40]">
                  Kanji tidak ditemukan untuk kata kunci tersebut
                </p>
                <p className="text-xs text-[#68778C] mt-1">
                  Coba hapus kata kunci pencarian atau pilih level JLPT lain.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Sub-header strip seperti menu Beranda */}
                <div className="bg-white border border-[#E2E7F0] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#68778C]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#1B2B40]">Catatan Kanji</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#68778C]" aria-hidden="true" />
                    <span className="font-medium text-[#1B2B40]">
                      JLPT {activeKanjiLevelFilter}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      {orderedKanjiNotes.length} Kanji
                    </span>
                  </div>
                  <span className="font-mono-num text-[#68778C]">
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
                    className="relative z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#DCE3ED] bg-white text-[#1B2B40] hover:border-[#E5B347] hover:bg-[#FAF2E1]/55 flex items-center justify-center transition-colors shrink-0 shadow-xs disabled:opacity-35 disabled:pointer-events-none"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </button>

                  {/* Left Peeking Card */}
                  <button
                    type="button"
                    onClick={handlePrevKanjiCard}
                    disabled={!hasPrevKanji}
                    aria-label="Kartu kanji sebelumnya"
                    className={`relative z-20 hidden md:flex flex-col justify-end w-9 h-[360px] bg-white border-[1.5px] border-[#E5B347] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
                      !hasPrevKanji ? 'invisible pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <span className="w-full h-7 bg-[#E5B347]" />
                  </button>

                  {/* Main Center Card dengan animasi cross-slide halus */}
                  <div className="relative w-full max-w-[440px] min-w-0 h-[390px] sm:h-[420px]">
                    {outgoingKanjiCard && (
                      <div
                        key={`out-${outgoingKanjiCard.nonce}`}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 card-perspective w-full h-full ${
                          outgoingKanjiCard.dir === 'next'
                            ? 'kanji-slide-out-next'
                            : 'kanji-slide-out-prev'
                        }`}
                      >
                        <div
                          className={`card-inner ${
                            outgoingKanjiCard.wasFlipped ? 'is-flipped' : ''
                          }`}
                        >
                          {renderKanjiCardFaces(outgoingKanjiCard.note, false)}
                        </div>
                      </div>
                    )}

                    <div
                      key={`${currentKanjiNote.level}-${currentKanjiNote.kanji}-${kanjiSlideNonce}`}
                      className={`relative z-10 card-perspective w-full h-full ${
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
                        className={`card-inner cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3B5E] ${
                          isKanjiCardFlipped ? 'is-flipped' : ''
                        }`}
                      >
                        {renderKanjiCardFaces(currentKanjiNote, true)}
                      </div>
                    </div>
                  </div>

                  {/* Right Peeking Card */}
                  <button
                    type="button"
                    onClick={handleNextKanjiCard}
                    disabled={!hasNextKanji}
                    aria-label="Kartu kanji berikutnya"
                    className={`relative z-20 hidden md:flex flex-col justify-end w-9 h-[360px] bg-white border-[1.5px] border-[#E5B347] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
                      !hasNextKanji ? 'invisible pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <span className="w-full h-7 bg-[#E5B347]" />
                  </button>

                  {/* Panah Kanan untuk Lanjut ke Kartu Selanjutnya */}
                  <button
                    type="button"
                    onClick={handleNextKanjiCard}
                    disabled={!hasNextKanji}
                    aria-label="Lanjut ke kartu kanji berikutnya"
                    title="Kartu berikutnya"
                    className="relative z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#DCE3ED] bg-white text-[#1B2B40] hover:border-[#E5B347] hover:bg-[#FAF2E1]/55 flex items-center justify-center transition-colors shrink-0 shadow-xs disabled:opacity-35 disabled:pointer-events-none"
                  >
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Progress Track & Acak */}
                <div className="max-w-[440px] w-full mx-auto space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono-num text-[#68778C]">
                    <span>
                      {safeKanjiIndex + 1}/{orderedKanjiNotes.length}
                    </span>
                    <span>JLPT {activeKanjiLevelFilter}</span>
                  </div>

                  <div className="relative h-1.5 bg-[#DCE3ED] rounded-full">
                    <div
                      className="h-full bg-[#1D3B5E] rounded-full transition-all duration-200"
                      style={{ width: `${kanjiProgressPct}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E35B59]"
                      style={{ left: `${kanjiProgressPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={handleShuffleKanjiCards}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#DCE3ED] bg-white text-xs font-semibold text-[#68778C] hover:text-[#1B2B40] hover:bg-[#F8FAFD]"
                      title="Acak kartu kanji"
                      aria-label="Acak kartu kanji"
                    >
                      <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Acak Kartu</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowKanjiStrokePanel((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border text-xs font-semibold transition-colors ${
                        showKanjiStrokePanel
                          ? 'border-[#1D3B5E] bg-[#1D3B5E] text-white'
                          : 'border-[#DCE3ED] bg-white text-[#1B2B40] hover:bg-[#F8FAFD]'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {showKanjiStrokePanel
                          ? 'Tutup Urutan Penulisan'
                          : 'Lihat Urutan Penulisan'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Panel Urutan Penulisan & Contoh Penggunaan Kanji di Catatan */}
                {showKanjiStrokePanel && (
                  <div className="max-w-[760px] w-full mx-auto bg-white border-[1.5px] border-[#E5B347] overflow-hidden">
                    <div className="bg-[#FAF2E1]/80 border-b border-[#E5B347]/40 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-jp text-lg font-bold text-[#1B2B40]">
                          {currentKanjiNote.kanji}
                        </span>
                        <span className="text-xs font-bold text-[#1D3B5E]">
                          Urutan Penulisan & Contoh Penggunaan
                        </span>
                      </div>
                      <span className="text-[11px] font-mono-num text-[#68778C]">
                        {currentKanjiNote.strokes} guratan · JLPT {currentKanjiNote.level}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 space-y-5">
                      {currentKanjiStrokeGuide ? (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-[#1B2B40]">
                                Animasi & Urutan Goresan
                              </p>
                              <p className="text-[11px] text-[#68778C] font-mono-num">
                                Goresan {activeKanjiStrokeIdx + 1} dari{' '}
                                {totalKanjiStrokes}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSlowKanjiAnim((v) => !v)}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                                slowKanjiAnim
                                  ? 'bg-[#E5B347] text-white'
                                  : 'bg-[#F1F4F9] text-[#68778C] hover:text-[#1B2B40]'
                              }`}
                            >
                              Kecepatan: {slowKanjiAnim ? 'Pelan' : 'Normal'}
                            </button>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center gap-4">
                            <div className="relative w-40 h-40 shrink-0 border border-[#E2E7F0] bg-[#F8FAFD]">
                              <svg
                                viewBox="0 0 109 109"
                                className="w-full h-full"
                                role="img"
                                aria-label={`Animasi urutan goresan ${currentKanjiNote.kanji}`}
                              >
                                <line
                                  x1="54.5"
                                  y1="0"
                                  x2="54.5"
                                  y2="109"
                                  stroke="#DCE3ED"
                                  strokeWidth="1"
                                  strokeDasharray="3 3"
                                />
                                <line
                                  x1="0"
                                  y1="54.5"
                                  x2="109"
                                  y2="54.5"
                                  stroke="#DCE3ED"
                                  strokeWidth="1"
                                  strokeDasharray="3 3"
                                />

                                {currentKanjiStrokeGuide.strokes.map((st, idx) => (
                                  <path
                                    key={`note-ghost-${idx}`}
                                    d={st.d}
                                    fill="none"
                                    stroke="#E3E8F0"
                                    strokeWidth="6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                ))}

                                {currentKanjiStrokeGuide.strokes.map((st, idx) => {
                                  if (idx >= activeKanjiStrokeIdx) return null;
                                  return (
                                    <path
                                      key={`note-done-${idx}`}
                                      d={st.d}
                                      fill="none"
                                      stroke="#1B2B40"
                                      strokeWidth="6"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  );
                                })}

                                {currentKanjiStrokeGuide.strokes[
                                  activeKanjiStrokeIdx
                                ] && (
                                  <path
                                    ref={kanjiActivePathRef}
                                    d={
                                      currentKanjiStrokeGuide.strokes[
                                        activeKanjiStrokeIdx
                                      ].d
                                    }
                                    fill="none"
                                    stroke="#E35B59"
                                    strokeWidth="6.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    pathLength={100}
                                    strokeDasharray="100 105"
                                    strokeDashoffset={Math.max(
                                      0,
                                      100 * (1 - kanjiStrokeAnim.progress)
                                    )}
                                  />
                                )}
                              </svg>
                            </div>

                            <div className="flex-1 w-full space-y-2.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={handleTogglePlayKanjiStroke}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold transition-colors"
                                >
                                  {isPlayingKanjiStroke ? (
                                    <>
                                      <Pause
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>Jeda</span>
                                    </>
                                  ) : (
                                    <>
                                      <Play
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>Putar</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={handleReplayKanjiStroke}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E2E7F0] text-xs font-medium text-[#1B2B40] hover:bg-[#F1F4F9]"
                                >
                                  <RotateCcw
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Ulangi</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectKanjiStrokeStep(
                                      activeKanjiStrokeIdx - 1
                                    )
                                  }
                                  disabled={activeKanjiStrokeIdx === 0}
                                  className="p-1.5 rounded border border-[#E2E7F0] text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40"
                                  aria-label="Goresan sebelumnya"
                                >
                                  <SkipBack className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectKanjiStrokeStep(
                                      activeKanjiStrokeIdx + 1
                                    )
                                  }
                                  disabled={
                                    activeKanjiStrokeIdx >= totalKanjiStrokes - 1
                                  }
                                  className="p-1.5 rounded border border-[#E2E7F0] text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40"
                                  aria-label="Goresan berikutnya"
                                >
                                  <SkipForward className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="p-2.5 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs text-[#1B2B40]">
                                <span className="font-semibold text-[#1D3B5E]">
                                  Goresan {activeKanjiStrokeIdx + 1}:{' '}
                                </span>
                                <span>
                                  {
                                    currentKanjiStrokeGuide.strokes[
                                      activeKanjiStrokeIdx
                                    ]?.label
                                  }
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="p-3 rounded bg-[#FAF2E1]/70 border border-[#E5B347]/45 text-[#3B4B5E] leading-relaxed">
                              <strong className="text-[#1B2B40]">
                                Panduan Menulis:{' '}
                              </strong>
                              {currentKanjiStrokeGuide.guideline}
                            </div>

                            {totalKanjiStrokes > 1 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowAllKanjiStrokeSteps((v) => !v)
                                  }
                                  className="text-xs font-semibold text-[#1D3B5E] hover:underline"
                                >
                                  {showAllKanjiStrokeSteps
                                    ? 'Sembunyikan daftar urutan goresan'
                                    : `Lihat semua ${totalKanjiStrokes} langkah urutan goresan`}
                                </button>

                                {showAllKanjiStrokeSteps && (
                                  <ol className="space-y-1 max-h-44 overflow-y-auto pr-1 text-xs text-[#3B4B5E]">
                                    {currentKanjiStrokeGuide.strokes.map(
                                      (st, idx) => (
                                        <li key={`note-step-${idx}`}>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleSelectKanjiStrokeStep(idx)
                                            }
                                            className={`w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                                              idx === activeKanjiStrokeIdx
                                                ? 'bg-[#EEF3F9] text-[#1B2B40] font-semibold'
                                                : 'hover:bg-[#F1F4F9]'
                                            }`}
                                          >
                                            <span className="font-mono-num text-[#1D3B5E] mr-1.5">
                                              {idx + 1}.
                                            </span>
                                            {st.label}
                                          </button>
                                        </li>
                                      )
                                    )}
                                  </ol>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#68778C]">
                          Total goresan: {currentKanjiNote.strokes} guratan.
                        </p>
                      )}

                      {/* Kosakata Umum & Contoh Kalimat */}
                      <div className="pt-4 border-t border-[#EBF0F6] grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-[#1B2B40]">
                            Kosakata Umum
                          </p>
                          {currentKanjiNote.commonVocab &&
                          currentKanjiNote.commonVocab.length > 0 ? (
                            <div className="divide-y divide-[#F1F4F9] border border-[#EBF0F6] rounded">
                              {currentKanjiNote.commonVocab.map((v, idx) => (
                                <div key={idx} className="px-3 py-2 text-xs">
                                  <span className="font-jp font-semibold text-[#1B2B40]">
                                    {v.word}
                                  </span>{' '}
                                  <span className="font-jp text-[#68778C]">
                                    ({v.reading})
                                  </span>
                                  <span className="text-[#3B4B5E]">
                                    {' '}
                                    — {v.meaning}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-3 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs">
                              <span className="font-jp font-semibold text-[#1B2B40]">
                                {currentKanjiNote.exampleWord}
                              </span>{' '}
                              <span className="font-jp text-[#68778C]">
                                ({currentKanjiNote.exampleReading})
                              </span>
                              <span className="text-[#3B4B5E]">
                                {' '}
                                — {currentKanjiNote.exampleMeaning}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-bold text-[#1B2B40]">
                            Contoh Kalimat Penggunaan
                          </p>
                          {currentKanjiNote.exampleSentences &&
                          currentKanjiNote.exampleSentences.length > 0 ? (
                            <div className="space-y-2">
                              {currentKanjiNote.exampleSentences.map((ex, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs space-y-0.5"
                                >
                                  <p className="font-jp font-semibold text-[#1B2B40]">
                                    {ex.japanese}
                                  </p>
                                  <p className="text-[11px] text-[#68778C] font-mono-num">
                                    {ex.romaji}
                                  </p>
                                  <p className="text-[#3B4B5E]">
                                    {ex.indonesian}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-3 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs text-[#68778C]">
                              Gunakan kata{' '}
                              <strong className="font-jp text-[#1B2B40]">
                                {currentKanjiNote.exampleWord}
                              </strong>{' '}
                              ({currentKanjiNote.exampleReading}) untuk arti “
                              {currentKanjiNote.exampleMeaning}”.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* MATERI TATA BAHASA & PARTIKEL PER LEVEL JLPT (N5 – N1) */
          <div className="space-y-5">
            <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded bg-[#F1F4F9]">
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
                          ? 'bg-[#E5B347] text-white'
                          : 'text-[#68778C] hover:text-[#1B2B40]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#68778C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={grammarQuery}
                  onChange={(e) => setGrammarQuery(e.target.value)}
                  placeholder={`Cari materi ${section} (partikel atau pola)...`}
                  className="w-full pl-9 pr-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-xs text-[#1B2B40] placeholder-[#68778C] focus:outline-none focus:border-[#1D3B5E]"
                />
              </div>
            </div>

            {/* Ringkasan Cepat & Perbandingan Penting Partikel N5 */}
            {section === 'N5' && grammarFilter !== 'Pola Kalimat' && (
              <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#1B2B40]">
                      Panduan Ringkas 14 Partikel N5 & Poin Perbandingan
                    </h3>
                    <p className="text-xs text-[#68778C] mt-0.5">
                      Ikhtisar fungsi utama setiap partikel dan perbedaan penting agar tidak tertukar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowParticleOverview((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2E7F0] text-xs font-semibold text-[#1D3B5E] hover:bg-[#F1F4F9] self-start sm:self-auto whitespace-nowrap"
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
                  <div className="pt-3 border-t border-[#EBF0F6] space-y-4">
                    <p className="text-xs text-[#3B4B5E] leading-relaxed">
                      {N5_PARTICLE_OVERVIEW.intro}
                    </p>

                    <div className="overflow-x-auto border border-[#EBF0F6]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFD] border-b border-[#EBF0F6] text-[#68778C]">
                          <tr>
                            <th className="py-2 px-3 font-semibold w-12">No.</th>
                            <th className="py-2 px-3 font-semibold w-44">Partikel</th>
                            <th className="py-2 px-3 font-semibold">Fungsi Utama</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBF0F6] text-[#1B2B40]">
                          {N5_PARTICLE_OVERVIEW.quickTable.map((row) => (
                            <tr key={row.nomor}>
                              <td className="py-2 px-3 font-mono-num text-[#68778C]">
                                {row.nomor}
                              </td>
                              <td className="py-2 px-3 font-jp font-semibold text-[#1D3B5E]">
                                {row.partikel}
                              </td>
                              <td className="py-2 px-3 text-[#3B4B5E] leading-relaxed">
                                {row.fungsiUtama}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-3.5 rounded bg-[#FAF2E1]/70 border border-[#E5B347]/45 space-y-1.5">
                      <p className="text-xs font-bold text-[#1B2B40]">
                        Poin Perbandingan Penting
                      </p>
                      <ul className="space-y-1 text-xs text-[#3B4B5E] list-disc pl-4 leading-relaxed">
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
              <div className="bg-white border border-[#E2E7F0] p-10 text-center">
                <p className="text-sm font-semibold text-[#1B2B40]">
                  Tidak ada materi tata bahasa yang cocok
                </p>
                <p className="text-xs text-[#68778C] mt-1">
                  Coba ubah filter kategori atau hapus kata kunci pencarian.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Daftar Isi Tata Bahasa (Partikel & Pola Kalimat) */}
                <div
                  ref={grammarTocRef}
                  className="scroll-mt-20 bg-white border border-[#E2E7F0]"
                >
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#EBF0F6] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#1B2B40]">
                        Daftar Isi Tata Bahasa {section}
                      </h3>
                      <p className="text-xs text-[#68778C] mt-0.5">
                        Pilih materi partikel atau pola kalimat di bawah ini untuk membuka jendela penjelasan.
                      </p>
                    </div>
                    <span className="text-xs font-mono-num text-[#68778C]">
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
                        <div className="bg-[#F8FAFD] px-4 sm:px-5 py-2 border-b border-[#EBF0F6] flex items-center justify-between text-xs">
                          <span className="font-bold text-[#1B2B40]">
                            {group.heading}
                          </span>
                          <span className="font-mono-num text-[#68778C]">
                            {group.items.length} materi
                          </span>
                        </div>

                        <ol className="divide-y divide-[#EBF0F6]">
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
                                      ? 'bg-[#EEF3F9]'
                                      : 'hover:bg-[#F8FAFD]'
                                  }`}
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <span
                                      className={`font-mono-num text-xs font-semibold pt-0.5 w-6 shrink-0 ${
                                        isSelected
                                          ? 'text-[#1D3B5E]'
                                          : 'text-[#8C99AC]'
                                      }`}
                                    >
                                      {numLabel}
                                    </span>
                                    <div className="min-w-0">
                                      <p
                                        className={`text-sm font-semibold leading-snug ${
                                          isSelected
                                            ? 'text-[#1D3B5E]'
                                            : 'text-[#1B2B40]'
                                        }`}
                                      >
                                        {point.title}
                                      </p>
                                      <p className="text-xs text-[#68778C] mt-0.5 line-clamp-1">
                                        {point.summary}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 text-xs text-[#68778C]">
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
                                          ? 'text-[#1D3B5E]'
                                          : 'text-[#99A5B7]'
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
                        className="scroll-mt-20 bg-white border-[1.5px] border-[#E5B347] outline-none"
                      >
                        <div className="bg-[#E5B347] text-white px-4 sm:px-5 py-2 flex items-center justify-between gap-3 text-xs font-semibold">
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
                            <h3 className="text-base sm:text-lg font-bold text-[#1B2B40]">
                              {point.title}
                            </h3>
                            {!hasSubPoints && (
                              <p className="text-xs font-mono-num text-[#1D3B5E] font-semibold mt-1">
                                Pola: {point.pattern}
                              </p>
                            )}
                            <p className="text-sm text-[#3B4B5E] mt-2 leading-relaxed">
                              {point.explanation}
                            </p>
                          </div>

                          {point.comparisonTip && (
                            <div className="pt-3 border-t border-[#EBF0F6] text-xs text-[#3B4B5E] leading-relaxed">
                              <strong className="text-[#1B2B40]">
                                Catatan perbedaan:{' '}
                              </strong>
                              {point.comparisonTip}
                            </div>
                          )}

                          {hasSubPoints && point.subPoints ? (
                            <div className="pt-3 border-t border-[#EBF0F6] space-y-4">
                              {/* Tab pemilih sub-poin A–H */}
                              <div className="flex flex-wrap items-center gap-1 p-1 rounded bg-[#F1F4F9]">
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
                                          ? 'bg-[#1D3B5E] text-white'
                                          : 'text-[#68778C] hover:text-[#1B2B40]'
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
                                        ? 'bg-[#1B2B40] text-white'
                                        : 'text-[#68778C] hover:text-[#1B2B40]'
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
                                    className="space-y-3 pb-4 border-b last:border-b-0 last:pb-0 border-[#EBF0F6]"
                                  >
                                    <div>
                                      <h4 className="text-sm font-bold text-[#1B2B40]">
                                        {sp.code}. {sp.title}
                                      </h4>
                                      <p className="text-xs font-mono-num text-[#1D3B5E] font-semibold mt-1">
                                        Pola: {sp.pattern}
                                      </p>
                                      <p className="text-xs sm:text-sm text-[#3B4B5E] mt-1.5 leading-relaxed whitespace-pre-line">
                                        {sp.explanation}
                                      </p>
                                    </div>

                                    {/* Contoh kalimat dengan penjelasan penggunaan partikel */}
                                    {sp.newExamples.length > 0 && (
                                      <div className="space-y-2">
                                        <p className="text-[11px] font-semibold text-[#1D3B5E]">
                                          Contoh Penggunaan Mudah Dipahami
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                          {sp.newExamples.map((ex, idx) => (
                                            <div
                                              key={idx}
                                              className="p-3 rounded bg-[#F8FAFD] border border-[#EBF0F6] space-y-1"
                                            >
                                              <p className="font-jp text-sm font-semibold text-[#1B2B40]">
                                                {ex.japanese}
                                              </p>
                                              {ex.reading &&
                                                ex.reading !== ex.japanese && (
                                                  <p className="font-jp text-[11px] text-[#68778C]">
                                                    {ex.reading}
                                                  </p>
                                                )}
                                              <p className="text-[11px] text-[#68778C] font-mono-num">
                                                {ex.romaji}
                                              </p>
                                              <p className="text-xs font-medium text-[#1B2B40]">
                                                {ex.indonesian}
                                              </p>
                                              {ex.note && (
                                                <p className="text-[11px] text-[#3B4B5E] leading-relaxed pt-1 border-t border-[#EBF0F6]">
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
                                        <p className="text-[11px] font-semibold text-[#68778C]">
                                          Contoh Kalimat Tambahan
                                        </p>
                                        <div className="divide-y divide-[#EBF0F6] border border-[#EBF0F6] rounded">
                                          {sp.pdfExamples.map((ex, idx) => (
                                            <div key={idx} className="px-3 py-2">
                                              <p className="font-jp text-xs sm:text-sm font-semibold text-[#1B2B40]">
                                                {ex.japanese}
                                              </p>
                                              <p className="text-[11px] text-[#68778C] font-mono-num">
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
                                  <div className="pt-3 border-t border-[#EBF0F6] space-y-2">
                                    <p className="text-xs font-bold text-[#1B2B40]">
                                      Tabel Perubahan Bentuk dengan Partikel わ
                                    </p>
                                    <div className="overflow-x-auto border border-[#EBF0F6]">
                                      <table className="w-full text-left text-xs">
                                        <thead className="bg-[#F8FAFD] border-b border-[#EBF0F6] text-[#68778C]">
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
                                        <tbody className="divide-y divide-[#EBF0F6]">
                                          {point.conjugationTable.map((row, rIdx) => (
                                            <tr key={rIdx}>
                                              <td className="py-2 px-3 text-[#3B4B5E]">
                                                {row.kategori}
                                              </td>
                                              <td className="py-2 px-3 font-jp text-[#1B2B40]">
                                                {row.bentukSopan}
                                              </td>
                                              <td className="py-2 px-3 font-jp font-semibold text-[#1D3B5E]">
                                                {row.bentukDenganWa}
                                              </td>
                                              <td className="py-2 px-3 font-mono-num text-[#68778C]">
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
                            <div className="pt-3 border-t border-[#EBF0F6] space-y-3">
                              <p className="text-xs font-semibold text-[#68778C]">
                                Contoh Penggunaan
                              </p>
                              {point.examples.map((ex, idx) => (
                                <div
                                  key={idx}
                                  className="pb-2.5 border-b last:border-b-0 last:pb-0 border-[#EBF0F6]"
                                >
                                  <p className="font-jp text-sm font-semibold text-[#1B2B40]">
                                    {ex.japanese}
                                  </p>
                                  <p className="text-[11px] text-[#68778C] font-mono-num">
                                    {ex.romaji}
                                  </p>
                                  <p className="text-xs text-[#3B4B5E] mt-0.5">
                                    {ex.indonesian}
                                  </p>
                                  {ex.note && (
                                    <p className="text-[11px] text-[#68778C] mt-1">
                                      {ex.note}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Navigasi antar materi & kembali ke daftar isi */}
                          <div className="pt-4 border-t border-[#EBF0F6] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!prevPoint}
                                onClick={() => {
                                  if (prevPoint) handleSelectGrammar(prevPoint.id);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#E2E7F0] text-xs font-semibold text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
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
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#E2E7F0] text-xs font-semibold text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                <span>Berikutnya</span>
                                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={handleCloseGrammar}
                              className="px-3 py-1.5 rounded bg-[#F1F4F9] hover:bg-[#E2E7F0] text-xs font-semibold text-[#1B2B40] whitespace-nowrap"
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
              <div className="bg-white border border-[#E2E7F0] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#1B2B40]">
                      Latihan Soal Partikel N5 ({N5_PARTICLE_PRACTICE.length} Soal)
                    </h3>
                    <p className="text-xs text-[#68778C] mt-0.5">
                      Uji pemahaman penggunaan partikel dengan pilihan jawaban dan pembahasan langsung.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowParticlePractice((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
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
                  <div className="pt-3 border-t border-[#EBF0F6] space-y-4">
                    {N5_PARTICLE_PRACTICE.map((q) => {
                      const picked = practiceAnswers[q.nomor];
                      const isCorrect = picked === q.jawabanBenar;
                      return (
                        <div
                          key={q.nomor}
                          className="p-4 rounded border border-[#E2E7F0] bg-[#F8FAFD] space-y-3"
                        >
                          <p className="font-jp text-sm font-semibold text-[#1B2B40]">
                            <span className="font-mono-num text-[#1D3B5E] mr-2">
                              {q.nomor}.
                            </span>
                            {q.soal}
                          </p>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {q.pilihan.map((opt) => {
                              const selected = picked === opt;
                              const rightOpt = opt === q.jawabanBenar;
                              let btnStyle =
                                'bg-white border-[#E2E7F0] text-[#1B2B40] hover:border-[#1D3B5E]';
                              if (picked) {
                                if (rightOpt) {
                                  btnStyle =
                                    'bg-[#EEF3F9] border-[#1D3B5E] text-[#1D3B5E] font-bold';
                                } else if (selected) {
                                  btnStyle =
                                    'bg-[#FDF1F1] border-[#E35B59] text-[#E35B59] font-semibold';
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
                            <div className="pt-2 border-t border-[#EBF0F6] space-y-1 text-xs">
                              <p
                                className={`font-semibold ${
                                  isCorrect ? 'text-[#1D3B5E]' : 'text-[#E35B59]'
                                }`}
                              >
                                {isCorrect
                                  ? 'Benar!'
                                  : `Kurang tepat — Jawaban benar: ${q.jawabanBenar}`}
                              </p>
                              <p className="font-jp font-semibold text-[#1B2B40]">
                                {q.kalimatLengkap}{' '}
                                <span className="font-normal font-mono-num text-[#68778C]">
                                  ({q.romaji})
                                </span>
                              </p>
                              <p className="text-[#3B4B5E]">
                                Arti: {q.terjemahan}
                              </p>
                              <p className="text-[#3B4B5E] leading-relaxed">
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
