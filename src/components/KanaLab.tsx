import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, RotateCcw, Undo2, Eye, EyeOff, Search } from 'lucide-react';
import { HIRAGANA_CHART, KATAKANA_CHART } from '../data/kanaChart';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { JlptLevel, KanaItem, KanjiItem } from '../types/flashcard';
import { speakJapanese } from '../utils/speech';

const KANA_ROWS = ['Vokal', 'K', 'S', 'T', 'N', 'H', 'M', 'Y', 'R', 'W / N'];
const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

type CourseTab = 'hiragana' | 'katakana' | 'kanji';

export const KanaLab: React.FC = () => {
  const [courseTab, setCourseTab] = useState<CourseTab>('hiragana');
  const [kanjiLevel, setKanjiLevel] = useState<JlptLevel>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');

  const kanaChart = courseTab === 'katakana' ? KATAKANA_CHART : HIRAGANA_CHART;
  const [selectedKana, setSelectedKana] = useState<KanaItem>(HIRAGANA_CHART[0]);
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem>(JLPT_KANJI_LIST[0]);
  const [showTraceGuide, setShowTraceGuide] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);

  const filteredKanji = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    return JLPT_KANJI_LIST.filter((item) => {
      const matchesLevel = item.level === kanjiLevel;
      const matchesSearch =
        !q ||
        item.kanji.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q) ||
        item.exampleWord.includes(q) ||
        item.exampleReading.includes(q);
      return matchesLevel && matchesSearch;
    });
  }, [kanjiLevel, kanjiQuery]);

  useEffect(() => {
    if (courseTab === 'hiragana') {
      setSelectedKana(HIRAGANA_CHART[0]);
    } else if (courseTab === 'katakana') {
      setSelectedKana(KATAKANA_CHART[0]);
    } else if (filteredKanji.length > 0) {
      setSelectedKanji(filteredKanji[0]);
    }
    clearCanvas();
  }, [courseTab]);

  useEffect(() => {
    if (courseTab === 'kanji' && filteredKanji.length > 0) {
      setSelectedKanji(filteredKanji[0]);
      clearCanvas();
    }
  }, [kanjiLevel]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
  };

  const undoCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.pop();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const prev = historyRef.current[historyRef.current.length - 1];
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    isDrawingRef.current = true;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#333740';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  };

  const handleSelectKana = (item: KanaItem) => {
    setSelectedKana(item);
    clearCanvas();
    speakJapanese(item.kana);
  };

  const handleSelectKanji = (item: KanjiItem) => {
    setSelectedKanji(item);
    clearCanvas();
    speakJapanese(item.exampleReading || item.kanji);
  };

  const activeTraceCharacter =
    courseTab === 'kanji' ? selectedKanji.kanji : selectedKana.kana;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Kiri: Tabel Hiragana, Katakana, atau Daftar Kanji N5-N1 */}
      <div className="lg:col-span-7 bg-white border border-[#E5E8EC] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#333740]">
              {courseTab === 'hiragana' && 'Tabel Huruf Hiragana'}
              {courseTab === 'katakana' && 'Tabel Huruf Katakana'}
              {courseTab === 'kanji' && `Daftar Kanji JLPT ${kanjiLevel}`}
            </h2>
            <p className="text-xs text-[#7B828E] mt-0.5">
              {courseTab === 'kanji'
                ? 'Pilih level N5 hingga N1, lalu ketuk kanji untuk mendengar cara baca dan berlatih menulis'
                : 'Ketuk huruf mana saja untuk mendengar pelafalan dan berlatih menulis'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8]">
            <button
              type="button"
              onClick={() => setCourseTab('hiragana')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                courseTab === 'hiragana'
                  ? 'bg-[#1C9FAF] text-white'
                  : 'text-[#7B828E] hover:text-[#333740]'
              }`}
            >
              Hiragana (あ)
            </button>
            <button
              type="button"
              onClick={() => setCourseTab('katakana')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                courseTab === 'katakana'
                  ? 'bg-[#1C9FAF] text-white'
                  : 'text-[#7B828E] hover:text-[#333740]'
              }`}
            >
              Katakana (ア)
            </button>
            <button
              type="button"
              onClick={() => setCourseTab('kanji')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                courseTab === 'kanji'
                  ? 'bg-[#1C9FAF] text-white'
                  : 'text-[#7B828E] hover:text-[#333740]'
              }`}
            >
              Kanji N5–N1 (漢)
            </button>
          </div>
        </div>

        {courseTab !== 'kanji' ? (
          <div className="space-y-2">
            {KANA_ROWS.map((rowName) => {
              const items = kanaChart.filter((c) => c.row === rowName);
              return (
                <div key={rowName} className="grid grid-cols-6 gap-2 items-center">
                  <span className="text-xs font-medium text-[#7B828E]">{rowName}</span>
                  {items.map((item) => {
                    const isActive = selectedKana.kana === item.kana;
                    return (
                      <button
                        key={item.kana}
                        type="button"
                        onClick={() => handleSelectKana(item)}
                        className={`flex flex-col items-center justify-center py-2 rounded border transition-colors ${
                          isActive
                            ? 'bg-[#1C9FAF] text-white border-[#1C9FAF]'
                            : 'bg-[#FAFBFD] border-[#E5E8EC] text-[#333740] hover:border-[#F4B41A]'
                        }`}
                      >
                        <span className="font-jp text-lg font-semibold leading-tight">
                          {item.kana}
                        </span>
                        <span
                          className={`text-[11px] font-mono-num ${
                            isActive ? 'text-white/85' : 'text-[#7B828E]'
                          }`}
                        >
                          {item.romaji}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Filter Level JLPT N5 - N1 & Pencarian */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded bg-[#F3F6F8]">
                {JLPT_LEVELS.map((lvl) => {
                  const count = JLPT_KANJI_LIST.filter((k) => k.level === lvl).length;
                  const isActive = kanjiLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setKanjiLevel(lvl)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors font-mono-num ${
                        isActive
                          ? 'bg-[#F4B41A] text-white'
                          : 'text-[#7B828E] hover:text-[#333740]'
                      }`}
                    >
                      {lvl} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 sm:max-w-[220px]">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7B828E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={kanjiQuery}
                  onChange={(e) => setKanjiQuery(e.target.value)}
                  placeholder="Cari kanji atau arti..."
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>
            </div>

            {filteredKanji.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#7B828E] border border-[#ECEEF2] rounded">
                Kanji tidak ditemukan untuk kata kunci tersebut.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {filteredKanji.map((item) => {
                  const isActive = selectedKanji.kanji === item.kanji;
                  return (
                    <button
                      key={`${item.level}-${item.kanji}`}
                      type="button"
                      onClick={() => handleSelectKanji(item)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded border transition-colors text-center ${
                        isActive
                          ? 'bg-[#1C9FAF] text-white border-[#1C9FAF]'
                          : 'bg-[#FAFBFD] border-[#E5E8EC] text-[#333740] hover:border-[#F4B41A]'
                      }`}
                    >
                      <span className="font-jp text-2xl font-semibold leading-tight">
                        {item.kanji}
                      </span>
                      <span
                        className={`text-[11px] mt-1 line-clamp-1 ${
                          isActive ? 'text-white/90' : 'text-[#7B828E]'
                        }`}
                      >
                        {item.meaning}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Kanan: Detail Huruf & Papan Latihan Menulis */}
      <div className="lg:col-span-5 bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
        <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 text-center tracking-wide">
          {courseTab === 'kanji'
            ? `Detail Kanji · JLPT ${selectedKanji.level}`
            : 'Latihan Karakter'}
        </div>

        <div className="p-5 space-y-5">
          {courseTab === 'kanji' ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-jp text-5xl font-bold text-[#333740]">
                    {selectedKanji.kanji}
                  </span>
                  <div>
                    <p className="text-lg font-bold text-[#1C9FAF]">
                      {selectedKanji.meaning}
                    </p>
                    <p className="text-xs text-[#7B828E] mt-0.5 font-mono-num">
                      {selectedKanji.strokes} guratan · Level {selectedKanji.level}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(selectedKanji.exampleReading || selectedKanji.kanji)
                  }
                  className="w-11 h-11 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                  title="Dengarkan bacaan"
                  aria-label={`Dengarkan ${selectedKanji.kanji}`}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#ECEEF2] text-xs">
                <div>
                  <p className="text-[#7B828E]">Onyomi (Bacaan Tionghoa)</p>
                  <p className="font-jp font-semibold text-[#333740] mt-0.5">
                    {selectedKanji.onyomi}
                  </p>
                </div>
                <div>
                  <p className="text-[#7B828E]">Kunyomi (Bacaan Jepang)</p>
                  <p className="font-jp font-semibold text-[#333740] mt-0.5">
                    {selectedKanji.kunyomi}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEEF2] space-y-2">
                <p className="text-xs text-[#7B828E]">Tips mengingat</p>
                <p className="text-sm text-[#333740] leading-relaxed">
                  {selectedKanji.mnemonic}
                </p>
                <div className="flex items-center justify-between pt-1 text-xs text-[#7B828E]">
                  <span>
                    Contoh kata:{' '}
                    <strong className="font-jp text-[#333740]">
                      {selectedKanji.exampleWord}
                    </strong>{' '}
                    ({selectedKanji.exampleReading}) — {selectedKanji.exampleMeaning}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakJapanese(selectedKanji.exampleReading)}
                    className="text-[#1C9FAF] font-semibold hover:underline shrink-0 ml-2"
                  >
                    Dengar
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-jp text-5xl font-bold text-[#333740]">
                    {selectedKana.kana}
                  </span>
                  <div>
                    <p className="text-xl font-bold text-[#1C9FAF] font-mono-num">
                      {selectedKana.romaji}
                    </p>
                    <p className="text-xs text-[#7B828E] mt-0.5 font-mono-num">
                      {selectedKana.strokes} guratan · Baris {selectedKana.row}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => speakJapanese(selectedKana.kana)}
                  className="w-11 h-11 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                  title="Dengarkan pelafalan"
                  aria-label={`Dengarkan ${selectedKana.kana}`}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              <div className="pt-4 border-t border-[#ECEEF2] space-y-2">
                <p className="text-xs text-[#7B828E]">Tips mengingat bentuk</p>
                <p className="text-sm text-[#333740] leading-relaxed">
                  {selectedKana.mnemonic}
                </p>
                <div className="flex items-center justify-between pt-1 text-xs text-[#7B828E]">
                  <span>
                    Contoh:{' '}
                    <strong className="font-jp text-[#333740]">
                      {selectedKana.exampleWord}
                    </strong>{' '}
                    ({selectedKana.exampleReading}) — {selectedKana.exampleMeaning}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakJapanese(selectedKana.exampleWord)}
                    className="text-[#1C9FAF] font-semibold hover:underline shrink-0 ml-2"
                  >
                    Dengar kata
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Papan Latihan Menulis */}
          <div className="pt-4 border-t border-[#ECEEF2]">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-[#333740]">
                Papan Latihan Menulis
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTraceGuide((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8]"
                >
                  {showTraceGuide ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tutup panduan</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tampilkan panduan</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={undoCanvas}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8]"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Urungkan</span>
                </button>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#7B828E] hover:text-[#333740] hover:bg-[#F3F6F8]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>

            <div className="relative w-full aspect-square max-w-[260px] mx-auto border border-[#E5E8EC] bg-[#FAFBFD] overflow-hidden touch-none">
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none text-[#DCE1E8]"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
              </svg>

              {showTraceGuide && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none font-jp text-[150px] text-[#333740]/10 leading-none"
                >
                  {activeTraceCharacter}
                </div>
              )}

              <canvas
                ref={canvasRef}
                width={260}
                height={260}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="relative z-10 w-full h-full cursor-crosshair"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
