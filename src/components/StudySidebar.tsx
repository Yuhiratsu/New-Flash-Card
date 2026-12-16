import React from 'react';
import { Lock, Volume2 } from 'lucide-react';
import { Flashcard, StudySettings } from '../types/flashcard';
import { splitIntoMorae } from '../utils/mora';
import { speakJapanese } from '../utils/speech';
import { isCardLevelUnlocked, UnlockedLevelsMap } from '../utils/levelProgress';

interface StudySidebarProps {
  decks: string[];
  activeDeck: string;
  onSelectDeck: (deck: string) => void;
  allCards: Flashcard[];
  unlockedLevels: UnlockedLevelsMap;
  currentCard: Flashcard | null;
  settings: StudySettings;
  onToggleSetting: (key: keyof StudySettings) => void;
}

export const StudySidebar: React.FC<StudySidebarProps> = ({
  decks,
  activeDeck,
  onSelectDeck,
  allCards,
  unlockedLevels,
  currentCard,
  settings,
  onToggleSetting,
}) => {
  const morae = currentCard
    ? splitIntoMorae(currentCard.reading.split('/')[0].split('・')[0].trim())
    : [];

  const getDeckStats = (deckName: string) => {
    const rawSubset =
      deckName === 'All'
        ? allCards
        : allCards.filter((c) => c.deck === deckName);
    const unlockedSubset = rawSubset.filter((c) =>
      isCardLevelUnlocked(c.level, unlockedLevels)
    );
    const isLocked =
      deckName !== 'All' && rawSubset.length > 0 && unlockedSubset.length === 0;
    const mastered = unlockedSubset.filter((c) => c.mastery === 'mastered').length;
    return { total: unlockedSubset.length, mastered, isLocked };
  };

  return (
    <aside className="bg-white border border-[#E2E7F0] p-5 space-y-6">
      {/* Pilihan Dek */}
      <div>
        <h3 className="text-sm font-semibold text-[#1B2B40] mb-3">
          Dek Belajar
        </h3>
        <div className="space-y-1">
          {['All', ...decks].map((deckName) => {
            const isSelected = activeDeck === deckName;
            const stats = getDeckStats(deckName);
            return (
              <button
                key={deckName}
                type="button"
                disabled={stats.isLocked}
                onClick={() => {
                  if (!stats.isLocked) onSelectDeck(deckName);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded text-left text-sm transition-colors ${
                  stats.isLocked
                    ? 'text-[#A0A7B3] bg-[#F8FAFD] cursor-not-allowed opacity-75'
                    : isSelected
                      ? 'bg-[#1D3B5E] text-white'
                      : 'text-[#3B4B5E] hover:bg-[#F1F4F9]'
                }`}
              >
                <span className="truncate font-medium">
                  {deckName === 'All' ? 'Semua Kartu' : deckName}
                </span>
                {stats.isLocked ? (
                  <Lock className="w-3.5 h-3.5 shrink-0 text-[#9AA1AC]" aria-hidden="true" />
                ) : (
                  <span
                    className={`text-xs font-mono-num shrink-0 ${
                      isSelected ? 'text-white/85' : 'text-[#68778C]'
                    }`}
                  >
                    {stats.mastered}/{stats.total}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rincian Suku Kata Interaktif */}
      {morae.length > 0 && (
        <div className="pt-5 border-t border-[#EBF0F6]">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-semibold text-[#1B2B40]">
              Pemecah Suku Kata
            </h3>
            <span className="text-xs text-[#68778C]">Ketuk untuk dengar</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {morae.map((tile, idx) => (
              <button
                key={`${tile.kana}-${idx}`}
                type="button"
                onClick={() => speakJapanese(tile.kana, settings.slowAudio)}
                className="flex flex-col items-center justify-center min-w-[42px] px-2 py-1.5 rounded border border-[#E2E7F0] hover:border-[#1D3B5E] bg-[#F8FAFD] transition-colors"
                title={`Dengarkan "${tile.romaji}"`}
              >
                <span className="font-jp text-base font-semibold text-[#1B2B40]">
                  {tile.kana}
                </span>
                <span className="text-[11px] font-mono-num text-[#68778C]">
                  {tile.romaji}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pengaturan Bantuan Baca */}
      <div className="pt-5 border-t border-[#EBF0F6]">
        <h3 className="text-sm font-semibold text-[#1B2B40] mb-3">
          Bantuan Membaca
        </h3>

        <div className="space-y-2.5">
          {(
            [
              { key: 'showFurigana', label: 'Furigana di atas Kanji' },
              { key: 'showRomaji', label: 'Cara baca Romaji' },
              { key: 'showPitchAccent', label: 'Grafik intonasi nada' },
              { key: 'slowAudio', label: 'Suara lambat (0.65x)' },
              { key: 'soundEffects', label: 'Efek suara balik kartu' },
            ] as Array<{ key: keyof StudySettings; label: string }>
          ).map((item) => {
            const active = settings[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 cursor-pointer text-sm text-[#3B4B5E]"
              >
                <span className="flex items-center gap-2">
                  {item.key === 'slowAudio' && (
                    <Volume2 className="w-3.5 h-3.5 text-[#1D3B5E]" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => onToggleSetting(item.key)}
                  className={`relative w-10 h-5.5 rounded-full transition-colors duration-150 shrink-0 ${
                    active ? 'bg-[#1D3B5E]' : 'bg-[#D7DCE2]'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform duration-150 ${
                      active ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
