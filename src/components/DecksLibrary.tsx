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
} from 'lucide-react';
import { Flashcard, MasteryStatus } from '../types/flashcard';
import { JAPANESE_GRAMMAR_LIST } from '../data/grammarData';
import { speakJapanese } from '../utils/speech';

interface DecksLibraryProps {
  cards: Flashcard[];
  decks: string[];
  slowAudio: boolean;
  onEditCard: (card: Flashcard) => void;
  onDeleteCard: (id: string) => void;
  onToggleMastery: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onStudyDeck: (deck: string) => void;
  onImportCards: (incoming: Flashcard[]) => void;
  onResetDefaults: () => void;
}

type NotebookSection = 'vocab' | 'grammar';
type GrammarFilter = 'Semua' | 'Partikel' | 'Pola Kalimat';

export const DecksLibrary: React.FC<DecksLibraryProps> = ({
  cards,
  decks,
  slowAudio,
  onEditCard,
  onDeleteCard,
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
  const [statusFilter, setStatusFilter] = useState<'all' | 'favorites' | MasteryStatus>('all');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Tata Bahasa state
  const [grammarFilter, setGrammarFilter] = useState<GrammarFilter>('Semua');
  const [grammarQuery, setGrammarQuery] = useState('');

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      const matchesDeck = deckFilter === 'Semua' || card.deck === deckFilter;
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
      return matchesDeck && matchesStatus && matchesQuery;
    });
  }, [cards, deckFilter, statusFilter, query]);

  const filteredGrammar = useMemo(() => {
    const q = grammarQuery.trim().toLowerCase();
    return JAPANESE_GRAMMAR_LIST.filter((item) => {
      const matchesCategory =
        grammarFilter === 'Semua' || item.category === grammarFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [grammarFilter, grammarQuery]);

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
      {/* Sub-menu Catatan: Daftar Kosakata & Materi Tata Bahasa */}
      <div className="bg-white border border-[#E5E8EC] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#333740]">
            {section === 'vocab' ? 'Daftar Kosakata' : 'Materi Tata Bahasa & Partikel'}
          </h2>
          <p className="text-xs text-[#7B828E] mt-0.5">
            {section === 'vocab'
              ? 'Cari kosakata, tandai favorit, atau ekspor catatan belajar Anda'
              : 'Pelajari penggunaan partikel penting dan pola kalimat dasar bahasa Jepang'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8]">
          <button
            type="button"
            onClick={() => setSection('vocab')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              section === 'vocab'
                ? 'bg-[#1C9FAF] text-white'
                : 'text-[#7B828E] hover:text-[#333740]'
            }`}
          >
            Daftar Kosakata ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('grammar')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              section === 'grammar'
                ? 'bg-[#1C9FAF] text-white'
                : 'text-[#7B828E] hover:text-[#333740]'
            }`}
          >
            Tata Bahasa & Partikel ({JAPANESE_GRAMMAR_LIST.length})
          </button>
        </div>
      </div>

      {section === 'vocab' ? (
        <>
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#ECEEF2]">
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
                Coba hapus kata kunci pencarian atau pilih dek lain.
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
        </>
      ) : (
        /* MATERI TATA BAHASA & PARTIKEL */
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
                placeholder="Cari partikel (は, が, に) atau pola..."
                className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
              />
            </div>
          </div>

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
        </div>
      )}
    </section>
  );
};
