import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Volume2,
  Pencil,
  Trash2,
  Download,
  Upload,
  Check,
  RotateCcw,
  Heart,
  Plus,
  X,
} from 'lucide-react';
import { Flashcard, JlptLevel, KanjiItem, MasteryStatus } from '../types/flashcard';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { speakJapanese } from '../utils/speech';

interface DecksLibraryProps {
  cards: Flashcard[];
  customKanji: KanjiItem[];
  decks: string[];
  slowAudio: boolean;
  onAddCard: (defaultLevel?: string) => void;
  onEditCard: (card: Flashcard) => void;
  onDeleteCard: (id: string) => void;
  onAddKanji: (item: KanjiItem) => void;
  onDeleteCustomKanji: (kanjiChar: string, level: JlptLevel) => void;
  onToggleMastery: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onStudyDeck: (deck: string) => void;
  onImportCards: (incoming: Flashcard[]) => void;
  onResetDefaults: () => void;
}

type NotebookSection = 'vocab' | 'kanji' | JlptLevel;
type GrammarFilter = 'Semua' | 'Partikel' | 'Pola Kalimat';
type LevelFilter = 'Semua' | JlptLevel;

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
  decks,
  slowAudio,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onAddKanji,
  onDeleteCustomKanji,
  onToggleMastery,
  onToggleFavorite,
  onStudyDeck,
  onImportCards,
  onResetDefaults,
}) => {
  const [section, setSection] = useState<NotebookSection>('vocab');

  // Kosakata state
  const [query, setQuery] = useState('');
  const [deckFilter, setDeckFilter] = useState('Semua');
  const [vocabLevelFilter, setVocabLevelFilter] = useState<LevelFilter>('Semua');
  const [statusFilter, setStatusFilter] = useState<'all' | 'favorites' | MasteryStatus>('all');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Kanji Notes state
  const [kanjiLevelFilter, setKanjiLevelFilter] = useState<JlptLevel>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [kanjiModalOpen, setKanjiModalOpen] = useState(false);
  const [newKanjiChar, setNewKanjiChar] = useState('');
  const [newKanjiLevel, setNewKanjiLevel] = useState<JlptLevel>('N5');
  const [newKanjiMeaning, setNewKanjiMeaning] = useState('');
  const [newKanjiOnyomi, setNewKanjiOnyomi] = useState('');
  const [newKanjiKunyomi, setNewKanjiKunyomi] = useState('');
  const [newKanjiStrokes, setNewKanjiStrokes] = useState('5');
  const [newKanjiExampleWord, setNewKanjiExampleWord] = useState('');
  const [newKanjiExampleReading, setNewKanjiExampleReading] = useState('');
  const [newKanjiExampleMeaning, setNewKanjiExampleMeaning] = useState('');

  // Tata Bahasa state
  const [grammarFilter, setGrammarFilter] = useState<GrammarFilter>('Semua');
  const [grammarQuery, setGrammarQuery] = useState('');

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

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      const matchesDeck = deckFilter === 'Semua' || card.deck === deckFilter;
      const matchesLevel =
        vocabLevelFilter === 'Semua' || matchesJlptLevel(card.level, vocabLevelFilter);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'favorites' ? Boolean(card.favorite) : card.mastery === statusFilter);
      const matchesQuery =
        !q ||
        card.japanese.toLowerCase().includes(q) ||
        card.reading.toLowerCase().includes(q) ||
        card.romaji.toLowerCase().includes(q) ||
        card.meaning.toLowerCase().includes(q) ||
        card.deck.toLowerCase().includes(q);
      return matchesDeck && matchesLevel && matchesStatus && matchesQuery;
    });
  }, [cards, deckFilter, vocabLevelFilter, statusFilter, query]);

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
    return merged;
  }, [customKanji]);

  const filteredKanjiNotes = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    return allKanjiNotes.filter((item) => {
      const matchesLevel = item.level === kanjiLevelFilter;
      const matchesQuery =
        !q ||
        item.kanji.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q) ||
        item.exampleWord.includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [allKanjiNotes, kanjiLevelFilter, kanjiQuery]);

  const handleOpenKanjiModal = () => {
    setNewKanjiChar('');
    setNewKanjiLevel(kanjiLevelFilter);
    setNewKanjiMeaning('');
    setNewKanjiOnyomi('');
    setNewKanjiKunyomi('');
    setNewKanjiStrokes('5');
    setNewKanjiExampleWord('');
    setNewKanjiExampleReading('');
    setNewKanjiExampleMeaning('');
    setKanjiModalOpen(true);
  };

  const handleSubmitKanji = (e: React.FormEvent) => {
    e.preventDefault();
    const char = Array.from(newKanjiChar.trim())[0];
    const meaning = newKanjiMeaning.trim();
    if (!char || !meaning) return;

    const onyomi = newKanjiOnyomi.trim() || '-';
    const kunyomi = newKanjiKunyomi.trim() || '-';
    const exWord = newKanjiExampleWord.trim() || char;
    const exReading =
      newKanjiExampleReading.trim() ||
      (kunyomi !== '-' ? kunyomi : onyomi !== '-' ? onyomi : char);
    const exMeaning = newKanjiExampleMeaning.trim() || meaning;
    const strokes = Math.max(1, Math.min(35, Number(newKanjiStrokes) || 4));

    onAddKanji({
      kanji: char,
      level: newKanjiLevel,
      onyomi,
      kunyomi,
      meaning,
      strokes,
      mnemonic: `Catatan kanji ${newKanjiLevel} untuk "${meaning}".`,
      exampleWord: exWord,
      exampleReading: exReading,
      exampleMeaning: exMeaning,
    });
    setKanjiLevelFilter(newKanjiLevel);
    setKanjiModalOpen(false);
  };

  const filteredGrammar = useMemo(() => {
    if (section === 'vocab' || section === 'kanji') return [];
    const q = grammarQuery.trim().toLowerCase();
    return JAPANESE_GRAMMAR_LIST.filter((item) => {
      const matchesLevel = item.level === section;
      const matchesCategory =
        grammarFilter === 'Semua' || item.category === grammarFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q);
      return matchesLevel && matchesCategory && matchesQuery;
    });
  }, [section, grammarFilter, grammarQuery]);

  const handleSelectSection = (next: NotebookSection) => {
    setSection(next);
    setGrammarQuery('');
    setGrammarFilter('Semua');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(cards, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kotonoha-kosakata-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportFeedback('Format berkas tidak valid: harus berupa array JSON.');
          return;
        }
        const valid: Flashcard[] = parsed
          .filter((item) => item && item.japanese && (item.meaning || item.english))
          .map((item, idx) => ({
            id: item.id || `imp-${Date.now()}-${idx}`,
            deck: item.deck || 'Impor',
            level: item.level || 'Kustom',
            japanese: String(item.japanese),
            reading: String(item.reading || item.japanese),
            romaji: String(item.romaji || ''),
            meaning: String(item.meaning || item.english),
            segments: Array.isArray(item.segments) ? item.segments : undefined,
            pitchPattern: Array.isArray(item.pitchPattern) ? item.pitchPattern : undefined,
            breakdown: item.breakdown ? String(item.breakdown) : undefined,
            mnemonic: String(item.mnemonic || 'Catatan belajar kustom.'),
            example:
              item.example && item.example.japanese
                ? {
                    japanese: String(item.example.japanese),
                    reading: String(item.example.reading || item.example.japanese),
                    romaji: String(item.example.romaji || ''),
                    indonesian: String(item.example.indonesian || item.example.english || ''),
                  }
                : {
                    japanese: String(item.japanese),
                    reading: String(item.reading || item.japanese),
                    romaji: String(item.romaji || ''),
                    indonesian: String(item.meaning || item.english),
                  },
            mastery:
              item.mastery === 'mastered' || item.mastery === 'learning'
                ? item.mastery
                : 'new',
            reviewCount: Number(item.reviewCount) || 0,
            favorite: Boolean(item.favorite),
            pronunciationScore:
              typeof item.pronunciationScore === 'number'
                ? item.pronunciationScore
                : undefined,
          }));

        if (valid.length === 0) {
          setImportFeedback('Tidak ada kartu valid di dalam berkas JSON tersebut.');
          return;
        }
        onImportCards(valid);
        setImportFeedback(`Berhasil mengimpor ${valid.length} kartu ke catatan Anda.`);
      } catch {
        setImportFeedback('Gagal membaca berkas JSON.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="space-y-6">
      {/* Sub-menu Catatan: Kosakata, Kanji N5-N1, & Tata Bahasa N5-N1 */}
      <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#333740]">
              {section === 'kanji'
                ? 'Catatan Kanji JLPT N5–N1'
                : activeGrammarMeta
                  ? activeGrammarMeta.label
                  : 'Daftar Kosakata'}
            </h2>
            <p className="text-xs text-[#7B828E] mt-0.5">
              {section === 'kanji'
                ? 'Ringkasan kanji N5–N1 yang juga digunakan sebagai bahan soal Kuis Kanji'
                : activeGrammarMeta
                  ? activeGrammarMeta.description
                  : 'Cari kosakata berdasarkan dek atau level JLPT N5–N1 sebagai sumber Kuis Kosakata'}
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
            Kosakata ({cards.length})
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
            Kanji N5–N1 ({allKanjiNotes.length})
          </button>

          {GRAMMAR_LEVELS.map(({ level, label }) => {
            const isSelected = section === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => handleSelectSection(level)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#1C9FAF] text-white'
                    : 'text-[#7B828E] hover:text-[#333740]'
                }`}
              >
                {label} ({grammarCountsByLevel[level]})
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
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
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

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAddCard(
                        vocabLevelFilter !== 'Semua'
                          ? `JLPT ${vocabLevelFilter}`
                          : 'JLPT N5'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tambah Kosakata</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#E5E8EC] text-xs font-medium text-[#333740] hover:bg-[#F3F6F8]"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Impor JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#E5E8EC] text-xs font-medium text-[#333740] hover:bg-[#F3F6F8]"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ekspor JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={onResetDefaults}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#E5E8EC] text-xs font-medium text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Atur Ulang Dek</span>
                  </button>
                </div>
              </div>

              {/* Filter Level JLPT N5-N1 + Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF2]">
                <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8] overflow-x-auto">
                  {(['Semua', 'N5', 'N4', 'N3', 'N2', 'N1'] as LevelFilter[]).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setVocabLevelFilter(lvl)}
                        className={`px-3 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                          vocabLevelFilter === lvl
                            ? 'bg-[#F4B41A] text-white'
                            : 'text-[#7B828E] hover:text-[#333740]'
                        }`}
                      >
                        {lvl === 'Semua' ? 'Semua Level' : `JLPT ${lvl}`}
                      </button>
                    )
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
                      onStudyDeck(deckFilter === 'Semua' ? 'All' : deckFilter)
                    }
                    className="px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Pelajari Pilihan ({filteredCards.length})
                  </button>
                </div>
              </div>

              {/* Filter Dek */}
              <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8] overflow-x-auto">
                {['Semua', ...decks].map((deckName) => (
                  <button
                    key={deckName}
                    type="button"
                    onClick={() => setDeckFilter(deckName)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      deckFilter === deckName
                        ? 'bg-[#1C9FAF] text-white'
                        : 'text-[#7B828E] hover:text-[#333740]'
                    }`}
                  >
                    {deckName}
                  </button>
                ))}
              </div>

              {importFeedback && (
                <p className="text-xs text-[#1C9FAF] pt-1">{importFeedback}</p>
              )}
            </div>

            {/* Grid Kosakata */}
            {filteredCards.length === 0 ? (
              <div className="bg-white border border-[#E5E8EC] p-10 text-center">
                <p className="text-sm font-semibold text-[#333740]">
                  Tidak ada kosakata yang cocok dengan pencarian Anda
                </p>
                <p className="text-xs text-[#7B828E] mt-1">
                  Coba hapus kata kunci pencarian atau pilih level/dek lain.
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

                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-jp text-2xl font-normal text-[#333740] leading-snug">
                              {card.japanese}
                            </h3>
                            <p className="text-xs text-[#7B828E] mt-0.5 font-mono-num">
                              {card.reading !== card.japanese ? `${card.reading} · ` : ''}
                              {card.romaji}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              speakJapanese(card.reading || card.japanese, slowAudio)
                            }
                            className="w-9 h-9 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                            title="Dengarkan pelafalan"
                            aria-label={`Dengarkan ${card.japanese}`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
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
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setKanjiLevelFilter(lvl)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                      kanjiLevelFilter === lvl
                        ? 'bg-[#F4B41A] text-white'
                        : 'text-[#7B828E] hover:text-[#333740]'
                    }`}
                  >
                    JLPT {lvl}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 lg:justify-end">
                <div className="relative flex-1 sm:max-w-xs min-w-[180px]">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7B828E]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={kanjiQuery}
                    onChange={(e) => setKanjiQuery(e.target.value)}
                    placeholder={`Cari kanji ${kanjiLevelFilter}, arti, atau bacaan...`}
                    className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleOpenKanjiModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Kanji</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredKanjiNotes.map((item) => (
                <article
                  key={`${item.level}-${item.kanji}`}
                  className="bg-white border border-[#E5E8EC] hover:border-[#F4B41A] transition-colors flex flex-col justify-between"
                >
                  <div className="h-1.5 bg-[#F4B41A]" />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-jp text-4xl text-[#333740] leading-none">
                          {item.kanji}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#333740]">{item.meaning}</p>
                          <p className="text-[11px] text-[#7B828E] font-mono-num">
                            JLPT {item.level} · {item.strokes} goresan
                            {item.isCustom ? ' · Tambahan' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomKanji(item.kanji, item.level)}
                            className="w-8 h-8 rounded-full text-[#7B828E] hover:text-[#E84E40] hover:bg-[#E84E40]/10 flex items-center justify-center"
                            title="Hapus kanji tambahan"
                            aria-label={`Hapus ${item.kanji}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => speakJapanese(item.exampleReading, slowAudio)}
                          className="w-8 h-8 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                          title="Dengarkan contoh kata"
                          aria-label={`Dengarkan ${item.kanji}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-[#4A505C] space-y-1 pt-2 border-t border-[#ECEEF2]">
                      <p>
                        <span className="text-[#7B828E]">Onyomi:</span> {item.onyomi} ·{' '}
                        <span className="text-[#7B828E]">Kunyomi:</span> {item.kunyomi}
                      </p>
                      <p>
                        <span className="text-[#7B828E]">Contoh:</span>{' '}
                        <span className="font-jp font-semibold text-[#333740]">
                          {item.exampleWord}
                        </span>{' '}
                        ({item.exampleReading}) — {item.exampleMeaning}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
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
                      onClick={() => setGrammarFilter(cat)}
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredGrammar.map((point) => (
                  <article
                    key={point.id}
                    className="bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between"
                  >
                    <div className="bg-[#F4B41A] text-white px-5 py-2 flex items-center justify-between text-xs font-semibold">
                      <span>{point.category}</span>
                      <span>JLPT {point.level}</span>
                    </div>

                    <div className="p-5 space-y-4">
                      <div>
                        <h3 className="text-base font-bold text-[#333740]">
                          {point.title}
                        </h3>
                        <p className="text-xs font-mono-num text-[#1C9FAF] font-semibold mt-1">
                          Pola: {point.pattern}
                        </p>
                        <p className="text-sm text-[#4A505C] mt-2 leading-relaxed">
                          {point.explanation}
                        </p>
                      </div>

                      {point.comparisonTip && (
                        <div className="pt-3 border-t border-[#ECEEF2] text-xs text-[#4A505C] leading-relaxed">
                          <strong className="text-[#333740]">Catatan perbedaan: </strong>
                          {point.comparisonTip}
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#ECEEF2] space-y-3">
                        <p className="text-xs font-semibold text-[#7B828E]">
                          Contoh Penggunaan
                        </p>
                        {point.examples.map((ex, idx) => (
                          <div
                            key={idx}
                            className="flex items-start justify-between gap-3 pb-2.5 border-b last:border-b-0 last:pb-0 border-[#F1F3F6]"
                          >
                            <div>
                              <p className="font-jp text-sm font-semibold text-[#333740]">
                                {ex.japanese}
                              </p>
                              <p className="text-[11px] text-[#7B828E] font-mono-num">
                                {ex.romaji}
                              </p>
                              <p className="text-xs text-[#4A505C] mt-0.5">
                                {ex.indonesian}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                speakJapanese(ex.reading || ex.japanese, slowAudio)
                              }
                              className="w-8 h-8 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                              title="Dengarkan contoh kalimat"
                              aria-label="Dengarkan contoh kalimat"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Tambah Kanji ke Catatan */}
      {kanjiModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kanji-modal-heading"
        >
          <div className="bg-white border-[1.5px] border-[#F4B41A] w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-[#1C9FAF] text-white flex items-center justify-between px-6 py-3.5">
              <h2 id="kanji-modal-heading" className="text-base font-bold">
                Tambah Kanji Baru
              </h2>
              <button
                type="button"
                onClick={() => setKanjiModalOpen(false)}
                className="p-1 text-white/85 hover:text-white"
                aria-label="Tutup jendela"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitKanji} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Huruf Kanji
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={newKanjiChar}
                    onChange={(e) => setNewKanjiChar(e.target.value)}
                    placeholder="Contoh: 花"
                    className="font-jp w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Level JLPT
                  </label>
                  <select
                    value={newKanjiLevel}
                    onChange={(e) => setNewKanjiLevel(e.target.value as JlptLevel)}
                    className="w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  >
                    {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        JLPT {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Jumlah Goresan
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={35}
                    value={newKanjiStrokes}
                    onChange={(e) => setNewKanjiStrokes(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333740] mb-1">
                  Arti Bahasa Indonesia
                </label>
                <input
                  type="text"
                  required
                  value={newKanjiMeaning}
                  onChange={(e) => setNewKanjiMeaning(e.target.value)}
                  placeholder="Contoh: Bunga"
                  className="w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Onyomi (opsional)
                  </label>
                  <input
                    type="text"
                    value={newKanjiOnyomi}
                    onChange={(e) => setNewKanjiOnyomi(e.target.value)}
                    placeholder="Contoh: カ"
                    className="font-jp w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Kunyomi (opsional)
                  </label>
                  <input
                    type="text"
                    value={newKanjiKunyomi}
                    onChange={(e) => setNewKanjiKunyomi(e.target.value)}
                    placeholder="Contoh: はな"
                    className="font-jp w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Contoh Kata
                  </label>
                  <input
                    type="text"
                    value={newKanjiExampleWord}
                    onChange={(e) => setNewKanjiExampleWord(e.target.value)}
                    placeholder="花見"
                    className="font-jp w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Cara Baca
                  </label>
                  <input
                    type="text"
                    value={newKanjiExampleReading}
                    onChange={(e) => setNewKanjiExampleReading(e.target.value)}
                    placeholder="はなみ"
                    className="font-jp w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333740] mb-1">
                    Arti Contoh
                  </label>
                  <input
                    type="text"
                    value={newKanjiExampleMeaning}
                    onChange={(e) => setNewKanjiExampleMeaning(e.target.value)}
                    placeholder="Melihat bunga"
                    className="w-full px-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-sm text-[#333740] focus:outline-none focus:border-[#1C9FAF]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setKanjiModalOpen(false)}
                  className="px-4 py-2 rounded border border-[#E5E8EC] text-xs font-semibold text-[#7B828E] hover:bg-[#F3F6F8]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
                >
                  Tambah Kanji
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
