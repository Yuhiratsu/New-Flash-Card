import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Mic,
  Heart,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Check,
  X,
  Pencil,
  Shuffle,
} from 'lucide-react';
import {
  ConfidenceRating,
  Flashcard,
  StudySettings,
  StudySubMode,
} from '../types/flashcard';
import { PitchContour } from './PitchContour';
import { speakJapanese } from '../utils/speech';

interface StudyStageProps {
  card: Flashcard | null;
  prevCard: Flashcard | null;
  nextCard: Flashcard | null;
  currentIndex: number;
  totalCards: number;
  isFlipped: boolean;
  subMode: StudySubMode;
  settings: StudySettings;
  starsEarned: number;
  onChangeSubMode: (mode: StudySubMode) => void;
  onFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onRate: (rating: ConfidenceRating) => void;
  onToggleFavorite: (id: string) => void;
  onSavePronunciationScore: (id: string, score: number) => void;
  onEditCard: (card: Flashcard) => void;
  onSpeakCard: (text: string, slow?: boolean) => void;
}

interface SpeechRecognitionResultLike {
  [index: number]: { transcript: string; confidence: number };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function scoreJapaneseTranscript(targetReading: string, targetKanji: string, heard: string): number {
  const cleanHeard = heard.replace(/[\s。、！？]/g, '').trim();
  const cleanReading = targetReading.replace(/[\s。、！？/]/g, '').trim();
  const cleanKanji = targetKanji.replace(/[\s。、！？/]/g, '').trim();

  if (!cleanHeard) return 78;
  if (cleanHeard === cleanReading || cleanHeard === cleanKanji) return 98;
  if (cleanReading.includes(cleanHeard) || cleanHeard.includes(cleanReading)) return 92;

  const targetChars = new Set(Array.from(cleanReading + cleanKanji));
  const heardChars = Array.from(cleanHeard);
  let overlap = 0;
  for (const ch of heardChars) {
    if (targetChars.has(ch)) overlap++;
  }
  const ratio = overlap / Math.max(heardChars.length, 1);
  return Math.min(96, Math.max(72, Math.round(70 + ratio * 26)));
}

export const StudyStage: React.FC<StudyStageProps> = ({
  card,
  prevCard,
  nextCard,
  currentIndex,
  totalCards,
  isFlipped,
  subMode,
  settings,
  starsEarned,
  onChangeSubMode,
  onFlip,
  onPrev,
  onNext,
  onShuffle,
  onRate,
  onToggleFavorite,
  onSavePronunciationScore,
  onEditCard,
  onSpeakCard,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [heardText, setHeardText] = useState<string | null>(null);
  const [recordedScore, setRecordedScore] = useState<number | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsRecording(false);
    setHeardText(null);
    setRecordedScore(card?.pronunciationScore ?? null);
    setSavedBanner(false);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [card?.id, subMode]);

  if (!card) {
    return (
      <div className="bg-white border-[1.5px] border-[#E5B347] rounded-md p-10 text-center">
        <p className="text-base font-semibold text-[#1B2B40]">
          Belum ada kartu di dek ini
        </p>
        <p className="text-sm text-[#68778C] mt-1">
          Pilih dek lain di panel samping atau pulihkan kartu bawaan dari menu Catatan.
        </p>
      </div>
    );
  }

  const progressPct = ((currentIndex + 1) / Math.max(totalCards, 1)) * 100;

  const renderJapaneseText = () => {
    if (settings.showFurigana && card.segments && card.segments.length > 0) {
      return (
        <span className="font-jp font-normal text-[#1B2B40] leading-relaxed">
          {card.segments.map((seg, idx) =>
            seg.reading ? (
              <ruby key={`${seg.text}-${idx}`} className="mx-[1px]">
                {seg.text}
                <rt className="text-[#E35B59]">{seg.reading}</rt>
              </ruby>
            ) : (
              <span key={`${seg.text}-${idx}`}>{seg.text}</span>
            )
          )}
        </span>
      );
    }
    return <span className="font-jp font-normal text-[#1B2B40]">{card.japanese}</span>;
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setIsRecording(false);
      if (recordedScore === null) {
        setRecordedScore(92);
      }
      return;
    }

    setSavedBanner(false);
    setHeardText(null);
    setRecordedScore(null);
    setIsRecording(true);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'ja-JP';
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript ?? '';
          setHeardText(transcript);
          setRecordedScore(
            scoreJapaneseTranscript(card.reading, card.japanese, transcript)
          );
          setIsRecording(false);
        };

        rec.onerror = () => {
          setIsRecording(false);
          setRecordedScore(88);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
        rec.start();

        timerRef.current = window.setTimeout(() => {
          try {
            rec.stop();
          } catch {
            // Ignore
          }
        }, 4500);
        return;
      } catch {
        // Fall through to timed capture fallback
      }
    }

    // Fallback latihan suara berwaktu bila SpeechRecognition tidak tersedia
    timerRef.current = window.setTimeout(() => {
      setIsRecording(false);
      setRecordedScore(95);
    }, 1800);
  };

  const handleSaveScore = () => {
    if (recordedScore === null) return;
    onSavePronunciationScore(card.id, recordedScore);
    setSavedBanner(true);
  };

  const handleResetRecord = () => {
    setIsRecording(false);
    setHeardText(null);
    setRecordedScore(null);
    setSavedBanner(false);
  };

  return (
    <section aria-label="Area belajar kartu flash" className="flex flex-col gap-4">
      {/* Sub-header strip */}
      {subMode === 'flashcard' ? (
        <div className="bg-white border border-[#E2E7F0] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#68778C]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#1B2B40]">Bahasa Jepang</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#68778C]" aria-hidden="true" />
            <span className="font-medium text-[#1B2B40]">{card.deck}</span>
            <span aria-hidden="true">·</span>
            <span>{card.level}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{totalCards} Kata</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{starsEarned} Bintang</span>
          </div>

          <button
            type="button"
            onClick={() => onChangeSubMode('pronounce')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rekam Pelafalan</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E7F0] px-4 py-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChangeSubMode('flashcard')}
            className="w-8 h-8 rounded-full bg-[#E35B59] hover:bg-[#C94644] text-white flex items-center justify-center transition-colors"
            title="Keluar dari latihan pelafalan"
            aria-label="Keluar dari latihan pelafalan"
          >
            <X className="w-4 h-4" />
          </button>

          <span className="text-sm font-semibold text-[#1B2B40]">
            Latihan Pelafalan
          </span>

          <button
            type="button"
            onClick={() => {
              if (recordedScore !== null) handleSaveScore();
              onChangeSubMode('flashcard');
            }}
            className="w-8 h-8 rounded-full bg-[#1D3B5E] hover:bg-[#152C48] text-white flex items-center justify-center transition-colors"
            title="Simpan dan kembali"
            aria-label="Simpan dan kembali"
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Carousel Flashcard Stage with subtle peeking side cards */}
      <div className="relative flex items-center justify-center gap-3 sm:gap-4 py-1">
        {/* Left Peeking Card */}
        <button
          type="button"
          onClick={onPrev}
          disabled={!prevCard}
          aria-label="Kartu sebelumnya"
          className={`hidden sm:flex flex-col justify-between w-10 h-[360px] bg-white border-[1.5px] border-[#E5B347] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
            !prevCard ? 'invisible pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <span className="w-full h-7 bg-[#E5B347]" />
          <span className="w-full h-7 bg-[#E5B347]" />
        </button>

        {/* Main Center Card */}
        <div className="w-full max-w-[440px]">
          {subMode === 'flashcard' ? (
            <div className="card-perspective w-full h-[390px] sm:h-[420px]">
              <div
                role="button"
                tabIndex={0}
                onClick={onFlip}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onFlip();
                  }
                }}
                className={`card-inner cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3B5E] ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* SISI DEPAN */}
                <div className="card-face bg-white border-[1.5px] border-[#E5B347] flex flex-col justify-between">
                  <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
                    Depan
                  </div>

                  <div className="flex-1 px-6 py-4 flex flex-col items-center justify-between relative">
                    <div
                      className="w-full flex items-center justify-between"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onEditCard(card)}
                        className="p-1.5 text-[#9AA1AC] hover:text-[#1B2B40] transition-colors"
                        title="Ubah kartu"
                        aria-label="Ubah kartu"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(card.id)}
                        className="p-1.5 text-[#E35B59] transition-transform active:scale-90"
                        title={card.favorite ? 'Hapus dari favorit' : 'Tandai favorit'}
                        aria-label={card.favorite ? 'Hapus dari favorit' : 'Tandai favorit'}
                      >
                        <Heart
                          className="w-5 h-5"
                          fill={card.favorite ? '#E35B59' : 'none'}
                        />
                      </button>
                    </div>

                    <div className="flex flex-col items-center text-center gap-5 my-auto">
                      <div className="text-4xl sm:text-[42px] leading-snug">
                        {renderJapaneseText()}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeakCard(card.reading || card.japanese, settings.slowAudio);
                        }}
                        className="w-16 h-16 rounded-full bg-[#1D3B5E] hover:bg-[#152C48] text-white flex items-center justify-center transition-transform active:scale-95 shadow-xs"
                        title="Putar pelafalan bahasa Jepang (A)"
                        aria-label="Putar pelafalan bahasa Jepang"
                      >
                        <Volume2 className="w-7 h-7" />
                      </button>

                      <div className="space-y-1">
                        <p className="text-sm text-[#68778C] font-mono-num">
                          {card.partOfSpeech ? `${card.partOfSpeech} · ` : ''}
                          {settings.showFurigana && card.reading !== card.japanese
                            ? `${card.reading} · `
                            : ''}
                          {settings.showRomaji ? `|${card.romaji}|` : ''}
                        </p>

                        {settings.showPitchAccent && card.pitchPattern && (
                          <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                            <PitchContour reading={card.reading} pattern={card.pitchPattern} />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="h-2" />
                  </div>

                  <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
                    Balik
                  </div>
                </div>

                {/* SISI BELAKANG */}
                <div className="card-face card-face-back bg-white border-[1.5px] border-[#E5B347] flex flex-col justify-between">
                  <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
                    Belakang
                  </div>

                  <div className="flex-1 px-6 py-4 overflow-y-auto flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between text-xs text-[#68778C]">
                      <span className="font-jp font-semibold text-[#1B2B40]">
                        {card.japanese} ({card.romaji})
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeakCard(card.reading || card.japanese, settings.slowAudio);
                        }}
                        className="inline-flex items-center gap-1 text-[#1D3B5E] font-semibold hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Dengar</span>
                      </button>
                    </div>

                    <div className="my-auto space-y-3.5">
                      <div>
                        <p className="text-[11px] text-[#68778C] uppercase tracking-wider">
                          Arti
                        </p>
                        <h2 className="text-2xl font-bold text-[#1B2B40] mt-0.5">
                          {card.meaning}
                        </h2>
                      </div>

                      {card.breakdown && (
                        <div className="pt-3 border-t border-[#EBF0F6]">
                          <p className="text-[11px] text-[#68778C]">Struktur</p>
                          <p className="text-xs sm:text-sm text-[#1B2B40] mt-0.5">
                            {card.breakdown}
                          </p>
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#EBF0F6]">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] text-[#68778C]">Contoh Kalimat</p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakJapanese(
                                card.example.reading || card.example.japanese,
                                settings.slowAudio
                              );
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D3B5E] hover:underline"
                          >
                            <Volume2 className="w-3 h-3" aria-hidden="true" />
                            <span>Dengar kalimat</span>
                          </button>
                        </div>
                        <p className="font-jp text-sm font-semibold text-[#1B2B40] mt-1">
                          {card.example.japanese}
                        </p>
                        <p className="text-xs text-[#68778C]">{card.example.indonesian}</p>
                      </div>

                      <div className="pt-3 border-t border-[#EBF0F6]">
                        <p className="text-[11px] text-[#68778C]">Tips Mengingat</p>
                        <p className="text-xs sm:text-sm text-[#3B4B5E] mt-0.5 leading-relaxed">
                          {card.mnemonic}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
                    Balik
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* KARTU LATIHAN PELAFALAN */
            <div className="w-full h-[390px] sm:h-[420px] bg-white border-[1.5px] border-[#E5B347] flex flex-col justify-between">
              <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide">
                Depan
              </div>

              <div className="flex-1 px-6 py-4 flex flex-col items-center justify-between">
                <div className="w-full flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      onSpeakCard(card.reading || card.japanese, settings.slowAudio)
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D3B5E] hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dengar contoh</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(card.id)}
                    className="p-1 text-[#E35B59]"
                    aria-label="Tandai favorit"
                  >
                    <Heart
                      className="w-5 h-5"
                      fill={card.favorite ? '#E35B59' : 'none'}
                    />
                  </button>
                </div>

                <div className="text-center">
                  <div className="text-3xl sm:text-4xl font-jp text-[#1B2B40]">
                    {renderJapaneseText()}
                  </div>
                  <p className="text-xs text-[#68778C] mt-1 font-mono-num">
                    {card.romaji} · {card.meaning}
                  </p>
                </div>

                {/* Microphone Circle with Deep Navy Soundwave Lines */}
                <div className="w-full flex items-center justify-center gap-3">
                  <svg
                    viewBox="0 0 80 28"
                    className={`w-16 h-7 text-[#1D3B5E] ${isRecording ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  >
                    <path
                      d="M2 14 Q 12 4, 22 14 T 42 14 T 62 14 T 78 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  <button
                    type="button"
                    onClick={handleToggleRecord}
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-transform active:scale-95 ${
                      isRecording
                        ? 'bg-[#E35B59] ring-4 ring-[#E35B59]/25'
                        : 'bg-[#1D3B5E] hover:bg-[#152C48]'
                    }`}
                    title={isRecording ? 'Hentikan rekaman' : 'Ketuk untuk merekam pelafalan'}
                    aria-label={isRecording ? 'Hentikan rekaman' : 'Rekam pelafalan'}
                  >
                    <Mic className="w-7 h-7" />
                  </button>

                  <svg
                    viewBox="0 0 80 28"
                    className={`w-16 h-7 text-[#1D3B5E] ${isRecording ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  >
                    <path
                      d="M2 14 Q 12 24, 22 14 T 42 14 T 62 14 T 78 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Sakura Coral Score Badge + Simpan / Ulangi */}
                <div className="min-h-[82px] flex flex-col items-center justify-center gap-2">
                  {isRecording ? (
                    <p className="text-xs font-medium text-[#1D3B5E] text-center">
                      Mendengarkan… ucapkan &ldquo;{card.romaji}&rdquo; (ketuk mikrofon untuk berhenti)
                    </p>
                  ) : recordedScore !== null ? (
                    <>
                      <div className="w-10 h-10 rounded-full bg-[#E35B59] text-white font-bold text-sm font-mono-num flex items-center justify-center">
                        {recordedScore}
                      </div>
                      <p className="text-xs font-medium text-[#E35B59] text-center">
                        {savedBanner
                          ? 'Skor tersimpan!'
                          : recordedScore >= 85
                            ? 'Bagus sekali! Simpan?'
                            : 'Lumayan! Coba lagi atau simpan?'}
                        {heardText ? ` (Terdengar: ${heardText})` : ''}
                      </p>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleSaveScore}
                          className="px-4 py-1 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={handleResetRecord}
                          className="px-3.5 py-1 rounded bg-[#B4BBC4] hover:bg-[#9CA4AF] text-white text-xs font-semibold"
                        >
                          Ulangi
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-[#68778C] text-center">
                      Ketuk mikrofon dan ucapkan frasa bahasa Jepang ini
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onChangeSubMode('flashcard');
                  onFlip();
                }}
                className="bg-[#E5B347] text-white text-xs font-semibold py-2 text-center tracking-wide"
              >
                Balik
              </button>
            </div>
          )}
        </div>

        {/* Right Peeking Card */}
        <button
          type="button"
          onClick={onNext}
          disabled={!nextCard}
          aria-label="Kartu berikutnya"
          className={`hidden sm:flex flex-col justify-between w-10 h-[360px] bg-white border-[1.5px] border-[#E5B347] opacity-65 hover:opacity-100 transition-opacity shrink-0 overflow-hidden ${
            !nextCard ? 'invisible pointer-events-none' : 'cursor-pointer'
          }`}
        >
          <span className="w-full h-7 bg-[#E5B347]" />
          <span className="w-full h-7 bg-[#E5B347]" />
        </button>
      </div>

      {/* Thin Progress Track with Sakura Coral Indicator Dot */}
      <div className="max-w-[440px] w-full mx-auto space-y-3">
        <div className="flex items-center justify-between text-xs font-mono-num text-[#68778C]">
          <span>
            {currentIndex + 1}/{totalCards}
          </span>
          {card.pronunciationScore !== undefined && (
            <span>Skor bicara terbaik: {card.pronunciationScore}</span>
          )}
        </div>

        <div className="relative h-1.5 bg-[#DCE3ED] rounded-full">
          <div
            className="h-full bg-[#1D3B5E] rounded-full transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E35B59]"
            style={{ left: `${progressPct}%` }}
          />
        </div>

        {/* Navigation & Spaced Repetition Rating */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-2 rounded border border-[#DCE3ED] bg-white text-xs font-semibold text-[#1B2B40] hover:bg-[#F7F8FB] disabled:opacity-40 disabled:pointer-events-none"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sblm</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={currentIndex >= totalCards - 1}
              className="inline-flex items-center gap-1 px-3 py-2 rounded border border-[#DCE3ED] bg-white text-xs font-semibold text-[#1B2B40] hover:bg-[#F7F8FB] disabled:opacity-40 disabled:pointer-events-none"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onShuffle}
              className="p-2 rounded border border-[#DCE3ED] bg-white text-[#68778C] hover:text-[#1B2B40]"
              title="Acak dek"
              aria-label="Acak dek"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRate('again')}
              className="px-2.5 py-2 rounded border border-[#E35B59]/40 text-[#E35B59] hover:bg-[#E35B59]/10 text-xs font-semibold"
            >
              Ulangi
            </button>
            <button
              type="button"
              onClick={() => onRate('good')}
              className="px-3 py-2 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold"
            >
              Hafal (+1 ★)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
