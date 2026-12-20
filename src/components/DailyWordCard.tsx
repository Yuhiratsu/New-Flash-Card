import React, { useState } from 'react';
import { RefreshCw, RotateCw, Volume2 } from 'lucide-react';
import { KanjiItem } from '../types/flashcard';
import { speakJapanese } from '../utils/speech';

interface DailyWordCardProps {
  kanjiItem: KanjiItem;
  onCycleWord?: () => void;
  slowAudio?: boolean;
}

export const DailyWordCard: React.FC<DailyWordCardProps> = ({
  kanjiItem,
  onCycleWord,
  slowAudio = false,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const primaryReading =
    kanjiItem.kunyomi && kanjiItem.kunyomi !== '-'
      ? kanjiItem.kunyomi.replace(/[()]/g, '')
      : kanjiItem.onyomi;

  const toggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakJapanese(kanjiItem.exampleWord || kanjiItem.kanji, slowAudio);
  };

  const handleNextWord = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFlipped(false);
    onCycleWord?.();
  };

  return (
    <div className="bg-white dark:bg-[#1B2A4A] border border-[#E4DEC9] dark:border-[#2E416B] rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3 shadow-[0_2px_12px_rgba(27,42,74,0.04)] home-card-hover">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-[#1B2A4A] dark:text-white truncate">
            Kanji hari ini
          </h2>
          <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
            JLPT {kanjiItem.level} · {kanjiItem.strokes} goresan
          </p>
        </div>

        {onCycleWord && (
          <button
            type="button"
            onClick={handleNextWord}
            title="Ganti kartu kanji lainnya"
            aria-label="Ganti kartu kanji lainnya"
            className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E7F0] dark:border-[#2E416B] bg-[#FAF8F4] dark:bg-[#13203B] hover:bg-[#F1ECE1] dark:hover:bg-[#243760] text-[#1B2A4A] dark:text-[#F1F5F9] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>Ganti</span>
          </button>
        )}
      </div>

      {/* Interactive 3D Flip Card */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={`Kartu kanji hari ini: ${kanjiItem.kanji}, dibaca ${primaryReading}. Tekan Enter atau Spasi untuk membalik kartu melihat arti dan contoh kalimat.`}
        onClick={toggleFlip}
        onKeyDown={handleKeyDown}
        className="card-perspective w-full h-[158px] sm:h-[214px] cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F] select-none group"
      >
        <div className={`card-inner ${isFlipped ? 'is-flipped' : ''}`}>
          {/* FRONT FACE: Kanji + Furigana */}
          <div className="card-face rounded-xl bg-gradient-to-br from-[#FCF9F2] to-[#F5EFE3] dark:from-[#16233E] dark:to-[#1E2F54] border border-[#E4DEC9] dark:border-[#2E416B] p-3 sm:p-4 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
              <span className="font-mono-num font-semibold text-[#1B2A4A] dark:text-[#FAF2E1]">
                {kanjiItem.level}
              </span>
              <span className="inline-flex items-center gap-1 text-[#5B6577] dark:text-[#CBD5E1] group-hover:text-[#D8452F] transition-colors">
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span>Ketuk untuk balik</span>
              </span>
            </div>

            <div className="py-0.5 flex flex-col items-center justify-center">
              <ruby className="font-jp text-4xl sm:text-[54px] font-bold text-[#1B2A4A] dark:text-white leading-none">
                {kanjiItem.kanji}
                <rt className="text-[11px] sm:text-sm font-medium text-[#D8452F] dark:text-[#FF9B8B] mb-1">
                  {primaryReading}
                </rt>
              </ruby>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                {kanjiItem.onyomi !== '-' && (
                  <span>
                    On:{' '}
                    <strong className="font-jp text-[#1B2A4A] dark:text-white">
                      {kanjiItem.onyomi}
                    </strong>
                  </span>
                )}
                {kanjiItem.kunyomi !== '-' && (
                  <span>
                    Kun:{' '}
                    <strong className="font-jp text-[#1B2A4A] dark:text-white">
                      {kanjiItem.kunyomi}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1] truncate max-w-full">
              Ketuk kartu untuk lihat arti &amp; contoh
            </div>
          </div>

          {/* BACK FACE: Arti Indonesia + Contoh Kalimat + Audio ja-JP */}
          <div className="card-face card-face-back rounded-xl bg-[#1B2A4A] dark:bg-[#111C33] text-white border border-[#283B63] dark:border-[#334A78] p-3 sm:p-4 flex flex-col justify-between text-left">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] text-[#E5B347] font-semibold">
                  Arti Bahasa Indonesia
                </div>
                <div className="text-sm sm:text-lg font-extrabold text-white leading-snug truncate">
                  {kanjiItem.meaning}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSpeak}
                aria-label={`Putar pengucapan bahasa Jepang untuk ${kanjiItem.exampleWord}`}
                className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#D8452F] hover:bg-[#C13925] text-white text-xs font-semibold transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dengar</span>
              </button>
            </div>

            <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2 space-y-0.5">
              <div className="text-[11px] text-white/75">Contoh Kata</div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-jp text-base sm:text-lg font-bold text-white">
                  {kanjiItem.exampleWord}
                </span>
                <span className="font-jp text-xs text-[#FAF2E1]">
                  ({kanjiItem.exampleReading})
                </span>
              </div>
              <div className="text-xs text-white/90 leading-snug truncate">
                {kanjiItem.exampleMeaning}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/75">
              <span className="truncate pr-2">{kanjiItem.mnemonic}</span>
              <span className="inline-flex items-center gap-1 shrink-0 text-white/90">
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span>Balik</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
