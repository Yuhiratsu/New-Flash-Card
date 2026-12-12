import React, { useMemo, useState } from 'react';
import { Volume2, Check, X, Star, ArrowRight } from 'lucide-react';
import { Flashcard } from '../types/flashcard';
import { playTone, speakJapanese } from '../utils/speech';

interface QuizModeProps {
  cards: Flashcard[];
  decks: string[];
  slowAudio: boolean;
  soundEffects: boolean;
  onOpenVocabularyList: () => void;
  onEarnStars: (stars: number) => void;
}

type QuizType = 'meaning' | 'listening';

export const QuizMode: React.FC<QuizModeProps> = ({
  cards,
  decks,
  slowAudio,
  soundEffects,
  onOpenVocabularyList,
  onEarnStars,
}) => {
  const [quizType, setQuizType] = useState<QuizType>('meaning');
  const [deckFilter, setDeckFilter] = useState<string>('All');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [seed, setSeed] = useState(1);
  const [isFinished, setIsFinished] = useState(false);

  const pool = useMemo(() => {
    return deckFilter === 'All'
      ? cards
      : cards.filter((c) => c.deck === deckFilter);
  }, [cards, deckFilter]);

  const totalQuestions = Math.min(10, pool.length);

  const currentQuestion = useMemo(() => {
    if (pool.length < 4 || totalQuestions === 0) return null;
    const promptCard = pool[(questionIndex + seed) % pool.length];
    const distractors = pool
      .filter((c) => c.id !== promptCard.id)
      .sort((a, b) => {
        const hashA =
          (a.id.charCodeAt(a.id.length - 1) + questionIndex * 7 + seed) % 19;
        const hashB =
          (b.id.charCodeAt(b.id.length - 1) + questionIndex * 7 + seed) % 19;
        return hashA - hashB;
      })
      .slice(0, 3);

    const choices = [promptCard, ...distractors].sort((a, b) => {
      return a.id.localeCompare(b.id) + ((questionIndex + seed) % 2 === 0 ? 1 : -1);
    });

    return { promptCard, choices };
  }, [pool, questionIndex, seed, totalQuestions]);

  const pointsPerQuestion = totalQuestions > 0 ? Math.round(100 / totalQuestions) : 10;
  const totalScore = Math.min(100, correctCount * pointsPerQuestion);
  const starsEarned = correctCount;

  const handleAnswer = (choiceId: string) => {
    if (selectedId || !currentQuestion) return;
    setSelectedId(choiceId);

    if (choiceId === currentQuestion.promptCard.id) {
      setCorrectCount((c) => c + 1);
      onEarnStars(1);
      playTone('good', soundEffects);
    } else {
      playTone('flip', soundEffects);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= totalQuestions) {
      setIsFinished(true);
      return;
    }
    const nextIdx = questionIndex + 1;
    setSelectedId(null);
    setQuestionIndex(nextIdx);
    if (quizType === 'listening' && pool.length >= 4) {
      const nextCard = pool[(nextIdx + seed) % pool.length];
      speakJapanese(nextCard.reading || nextCard.japanese, slowAudio);
    }
  };

  const handleRestart = () => {
    setSelectedId(null);
    setCorrectCount(0);
    setQuestionIndex(0);
    setIsFinished(false);
    setSeed((s) => s + 3);
  };

  if (!currentQuestion) {
    return (
      <div className="bg-white border-[1.5px] border-[#F4B41A] p-10 text-center max-w-md mx-auto">
        <p className="text-base font-semibold text-[#333740]">
          Butuh minimal 4 kartu di dek ini untuk memulai kuis
        </p>
        <p className="text-sm text-[#7B828E] mt-1">
          Pilih &ldquo;Semua Dek&rdquo; untuk menggabungkan seluruh kosakata.
        </p>
      </div>
    );
  }

  /* LAYAR HASIL KUIS */
  if (isFinished) {
    return (
      <section className="max-w-md mx-auto space-y-6">
        <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex items-center justify-between text-xs font-mono-num text-[#333740]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
            <span>Skor : {totalScore} / 100</span>
          </span>
          <span>
            {totalQuestions}/{totalQuestions}
          </span>
        </div>

        <div className="py-4 text-center space-y-6">
          <h2 className="text-2xl font-medium text-[#333740]">Selamat!</h2>

          <div className="bg-[#1C9FAF] text-white px-6 py-8 rounded-xs shadow-sm space-y-4 text-left max-w-xs mx-auto">
            <p className="text-sm font-medium font-mono-num">
              Skor Anda : {totalScore} / 100
            </p>
            <p className="text-sm font-medium font-mono-num">
              Menyelesaikan {totalQuestions} soal
            </p>
            <p className="text-sm font-medium font-mono-num">
              Bintang Diperoleh : {starsEarned}
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={onOpenVocabularyList}
              className="px-4 py-2 rounded-xs bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold transition-colors"
            >
              Daftar Kosakata
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2 rounded-xs bg-[#B4BBC4] hover:bg-[#9CA4AF] text-white text-xs font-semibold transition-colors"
            >
              Uji Lagi
            </button>
          </div>
        </div>
      </section>
    );
  }

  const { promptCard, choices } = currentQuestion;
  const progressPct = ((questionIndex + 1) / totalQuestions) * 100;

  /* LAYAR MENGERJAKAN KUIS */
  return (
    <section className="max-w-lg mx-auto space-y-4">
      <div className="bg-white border border-[#E5E8EC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono-num text-[#333740] font-semibold">
          <Star className="w-4 h-4 fill-[#333740] text-[#333740]" aria-hidden="true" />
          <span>Skor : {totalScore} / 100</span>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Pilih dek kuis"
            value={deckFilter}
            onChange={(e) => {
              setDeckFilter(e.target.value);
              setSelectedId(null);
              setQuestionIndex(0);
              setCorrectCount(0);
            }}
            className="px-2 py-1 border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] rounded"
          >
            <option value="All">Semua Dek</option>
            {decks.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const nextMode = quizType === 'meaning' ? 'listening' : 'meaning';
              setQuizType(nextMode);
              setSelectedId(null);
              if (nextMode === 'listening') {
                speakJapanese(promptCard.reading || promptCard.japanese, slowAudio);
              }
            }}
            className="px-2.5 py-1 rounded border border-[#1C9FAF] text-[#1C9FAF] text-xs font-semibold hover:bg-[#E8F7F9]"
          >
            {quizType === 'meaning' ? 'Mode Mendengar' : 'Mode Membaca'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="w-7 h-7 rounded-full bg-[#E84E40] hover:bg-[#D54033] text-white flex items-center justify-center"
            title="Mulai ulang kuis"
            aria-label="Mulai ulang kuis"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Kartu Kuis Amber */}
      <div className="bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
        <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide">
          Depan
        </div>

        <div className="p-6 space-y-5">
          {quizType === 'meaning' ? (
            <div className="text-center space-y-2">
              <h2 className="font-jp text-3xl sm:text-4xl font-normal text-[#333740]">
                {promptCard.japanese}
              </h2>
              <div className="flex items-center justify-center gap-2 text-xs text-[#7B828E] font-mono-num">
                <span>
                  {promptCard.reading !== promptCard.japanese
                    ? `${promptCard.reading} · `
                    : ''}
                  {promptCard.romaji}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(promptCard.reading || promptCard.japanese, slowAudio)
                  }
                  className="w-6 h-6 rounded-full bg-[#1C9FAF] text-white inline-flex items-center justify-center"
                  title="Dengar pelafalan"
                  aria-label="Dengar pelafalan"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-2 space-y-2">
              <button
                type="button"
                onClick={() =>
                  speakJapanese(promptCard.reading || promptCard.japanese, slowAudio)
                }
                className="w-14 h-14 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white inline-flex items-center justify-center"
                title="Putar audio"
                aria-label="Putar audio bahasa Jepang"
              >
                <Volume2 className="w-6 h-6" />
              </button>
              <p className="text-xs text-[#7B828E]">
                {selectedId
                  ? `${promptCard.japanese} (${promptCard.romaji})`
                  : 'Dengarkan dan pilih frasa yang tepat'}
              </p>
            </div>
          )}

          {/* 4 Pilihan Jawaban */}
          <div className="space-y-3">
            {choices.map((choice) => {
              const isSelected = selectedId === choice.id;
              const isCorrect = choice.id === promptCard.id;
              const showOutcome = selectedId !== null;

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={showOutcome}
                  onClick={() => handleAnswer(choice.id)}
                  className="w-full flex items-start gap-3 text-left py-1.5 group disabled:cursor-default"
                >
                  <span className="mt-0.5 shrink-0">
                    {showOutcome && isCorrect ? (
                      <span className="w-5 h-5 rounded-full bg-[#1C9FAF] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : showOutcome && isSelected && !isCorrect ? (
                      <span className="w-5 h-5 rounded-full bg-[#E84E40] text-white flex items-center justify-center">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="w-5 h-5 rounded-full border border-[#9AA1AC] group-hover:border-[#1C9FAF] block" />
                    )}
                  </span>

                  <span
                    className={`text-sm leading-snug ${
                      showOutcome && isCorrect
                        ? 'font-semibold text-[#1C9FAF]'
                        : showOutcome && isSelected && !isCorrect
                          ? 'text-[#E84E40]'
                          : 'text-[#4A505C] group-hover:text-[#333740]'
                    }`}
                  >
                    {quizType === 'meaning' ? (
                      choice.meaning
                    ) : (
                      <>
                        <span className="font-jp font-semibold text-[#333740]">
                          {choice.japanese}
                        </span>{' '}
                        <span className="text-xs text-[#7B828E]">— {choice.meaning}</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Umpan Balik Jawaban */}
          {selectedId && (
            <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
              {selectedId === promptCard.id ? (
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#333740]">
                  <span>Benar! +{pointsPerQuestion}</span>
                  <span className="w-6 h-6 rounded-full bg-[#F4B41A] text-white inline-flex items-center justify-center">
                    <Star className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
                  </span>
                </div>
              ) : (
                <span className="text-xs font-medium text-[#E84E40]">
                  Jawaban benar: {promptCard.meaning}
                </span>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold"
              >
                <span>
                  {questionIndex + 1 >= totalQuestions ? 'Selesai' : 'Lanjut'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={selectedId ? handleNext : undefined}
          className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide"
        >
          {selectedId
            ? questionIndex + 1 >= totalQuestions
              ? 'Lihat Hasil'
              : 'Soal Berikutnya'
            : 'Pilih jawaban'}
        </button>
      </div>

      {/* Progress Track */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between text-xs font-mono-num text-[#7B828E]">
          <span>
            {questionIndex + 1}/{totalQuestions}
          </span>
        </div>
        <div className="relative h-1.5 bg-[#E2E6EB] rounded-full">
          <div
            className="h-full bg-[#1C9FAF] rounded-full transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E84E40]"
            style={{ left: `${progressPct}%` }}
          />
        </div>
      </div>
    </section>
  );
};
