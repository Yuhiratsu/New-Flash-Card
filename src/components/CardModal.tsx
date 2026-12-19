import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Flashcard } from '../types/flashcard';
import { isCardLevelUnlocked, UnlockedLevelsMap } from '../utils/levelProgress';
import { sanitizePlainText } from '../utils/security';

interface CardModalProps {
  isOpen: boolean;
  editingCard: Flashcard | null;
  decks: string[];
  defaultLevel?: string;
  unlockedLevels: UnlockedLevelsMap;
  onClose: () => void;
  onSave: (card: Flashcard) => void;
}

const LEVEL_OPTIONS = [
  'JLPT N5',
  'JLPT N4',
  'JLPT N3',
  'JLPT N2',
  'JLPT N1',
  'Pemula',
  'Kustom',
];

export const CardModal: React.FC<CardModalProps> = ({
  isOpen,
  editingCard,
  decks,
  defaultLevel = 'JLPT N5',
  unlockedLevels,
  onClose,
  onSave,
}) => {
  const [japanese, setJapanese] = useState('');
  const [reading, setReading] = useState('');
  const [romaji, setRomaji] = useState('');
  const [meaning, setMeaning] = useState('');
  const [deck, setDeck] = useState(decks[0] || 'Kata Sehari-hari');
  const [level, setLevel] = useState(defaultLevel);
  const [mnemonic, setMnemonic] = useState('');
  const [exampleJp, setExampleJp] = useState('');
  const [exampleId, setExampleId] = useState('');

  useEffect(() => {
    if (editingCard) {
      setJapanese(editingCard.japanese);
      setReading(editingCard.reading);
      setRomaji(editingCard.romaji);
      setMeaning(editingCard.meaning);
      setDeck(editingCard.deck);
      setLevel(
        isCardLevelUnlocked(editingCard.level, unlockedLevels)
          ? editingCard.level
          : 'JLPT N5'
      );
      setMnemonic(editingCard.mnemonic);
      setExampleJp(editingCard.example.japanese);
      setExampleId(editingCard.example.indonesian);
    } else {
      setJapanese('');
      setReading('');
      setRomaji('');
      setMeaning('');
      setDeck(decks[0] || 'Kata Sehari-hari');
      setLevel(
        defaultLevel && isCardLevelUnlocked(defaultLevel, unlockedLevels)
          ? defaultLevel
          : 'JLPT N5'
      );
      setMnemonic('');
      setExampleJp('');
      setExampleId('');
    }
  }, [editingCard, isOpen, decks, defaultLevel, unlockedLevels]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeJapanese = sanitizePlainText(japanese, 80);
    const safeMeaning = sanitizePlainText(meaning, 120);
    if (!safeJapanese || !safeMeaning) return;

    const cleanReading = sanitizePlainText(reading, 80) || safeJapanese;
    const cleanRomaji = sanitizePlainText(romaji, 80) || cleanReading;
    const cleanDeck = sanitizePlainText(deck, 40) || 'Kustom';
    const cleanLevel = sanitizePlainText(level, 20) || 'Kustom';
    const cleanMnemonic =
      sanitizePlainText(mnemonic, 240) ||
      'Ucapkan frasa ini dengan lantang sambil membayangkan situasinya.';
    const cleanExampleJp = sanitizePlainText(exampleJp, 160) || safeJapanese;
    const cleanExampleId = sanitizePlainText(exampleId, 180) || safeMeaning;

    const saved: Flashcard = {
      id: editingCard?.id || `jp-${Date.now()}`,
      deck: cleanDeck,
      level: cleanLevel,
      partOfSpeech: editingCard?.partOfSpeech,
      japanese: safeJapanese,
      reading: cleanReading,
      romaji: cleanRomaji,
      meaning: safeMeaning,
      segments: editingCard?.segments,
      pitchPattern: editingCard?.pitchPattern,
      breakdown: editingCard?.breakdown,
      mnemonic: cleanMnemonic,
      example: {
        japanese: cleanExampleJp,
        reading: sanitizePlainText(exampleJp, 160)
          ? cleanExampleJp
          : cleanReading,
        romaji: cleanRomaji,
        indonesian: cleanExampleId,
      },
      mastery: editingCard?.mastery || 'new',
      reviewCount: editingCard?.reviewCount || 0,
      favorite: editingCard?.favorite || false,
      pronunciationScore: editingCard?.pronunciationScore,
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-heading"
    >
      <div className="bg-white border-[1.5px] border-[#E5B347] w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="bg-[#1D3B5E] text-white flex items-center justify-between px-6 py-3.5">
          <h2 id="card-modal-heading" className="text-base font-bold">
            {editingCard ? 'Ubah Kartu' : 'Tambah Kosakata Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-white/85 hover:text-white"
            aria-label="Tutup jendela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Bahasa Jepang (Kanji atau Kana)
              </label>
              <input
                type="text"
                required
                value={japanese}
                onChange={(e) => setJapanese(e.target.value)}
                placeholder="Contoh: ありがとう"
                className="font-jp w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Cara Baca Kana (Hiragana)
              </label>
              <input
                type="text"
                value={reading}
                onChange={(e) => setReading(e.target.value)}
                placeholder="Contoh: ありがとう"
                className="font-jp w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Romaji
              </label>
              <input
                type="text"
                value={romaji}
                onChange={(e) => setRomaji(e.target.value)}
                placeholder="Contoh: arigatō"
                className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Arti Bahasa Indonesia
              </label>
              <input
                type="text"
                required
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="Contoh: Terima kasih"
                className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Dek
              </label>
              <input
                type="text"
                list="deck-suggestions"
                value={deck}
                onChange={(e) => setDeck(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              />
              <datalist id="deck-suggestions">
                {decks.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
              >
                {!LEVEL_OPTIONS.includes(level) && level && (
                  <option value={level}>{level}</option>
                )}
                {LEVEL_OPTIONS.map((opt) => {
                  const locked = !isCardLevelUnlocked(opt, unlockedLevels);
                  return (
                    <option key={opt} value={opt} disabled={locked}>
                      {opt}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
              Contoh Kalimat (Bahasa Jepang)
            </label>
            <input
              type="text"
              value={exampleJp}
              onChange={(e) => setExampleJp(e.target.value)}
              placeholder="Contoh kalimat bahasa Jepang (opsional)"
              className="font-jp w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
              Terjemahan Contoh (Bahasa Indonesia)
            </label>
            <input
              type="text"
              value={exampleId}
              onChange={(e) => setExampleId(e.target.value)}
              placeholder="Terjemahan kalimat dalam bahasa Indonesia (opsional)"
              className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B40] mb-1">
              Tips Mengingat
            </label>
            <textarea
              rows={2}
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="Catatan atau trik menghafal..."
              className="w-full px-3 py-2 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-sm text-[#1B2B40] focus:outline-none focus:border-[#1D3B5E] resize-none"
            />
          </div>

          <div className="pt-3 border-t border-[#EBF0F6] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-[#E2E7F0] text-xs font-semibold text-[#68778C] hover:bg-[#F1F4F9]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold"
            >
              {editingCard ? 'Simpan Perubahan' : 'Tambah Kosakata'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
