import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  Undo2,
  Eye,
  EyeOff,
  Search,
  Lock,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Hash,
} from 'lucide-react';
import { HIRAGANA_CHART, KATAKANA_CHART } from '../data/kanaChart';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { N5_KANJI_CATEGORIES } from '../data/kanjiN5Data';
import {
  KANJI_STROKE_ORDER,
  getStrokeStartPoint,
} from '../data/kanjiStrokeOrder';
import { JlptLevel, KanaItem, KanjiItem } from '../types/flashcard';
import { speakJapanese } from '../utils/speech';
import { UnlockedLevelsMap } from '../utils/levelProgress';

const KANA_ROWS = ['Vokal', 'K', 'S', 'T', 'N', 'H', 'M', 'Y', 'R', 'W / N'];
const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

type CourseTab = 'hiragana' | 'katakana' | 'kanji';

interface KanaLabProps {
  unlockedLevels: UnlockedLevelsMap;
}

export const KanaLab: React.FC<KanaLabProps> = ({ unlockedLevels }) => {
  const [courseTab, setCourseTab] = useState<CourseTab>('hiragana');
  const [kanjiLevel, setKanjiLevel] = useState<JlptLevel>('N5');
  const [kanjiCategoryFilter, setKanjiCategoryFilter] = useState<string>('Semua');
  const [kanjiQuery, setKanjiQuery] = useState('');

  const kanaChart = courseTab === 'katakana' ? KATAKANA_CHART : HIRAGANA_CHART;
  const [selectedKana, setSelectedKana] = useState<KanaItem>(HIRAGANA_CHART[0]);
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem>(JLPT_KANJI_LIST[0]);
  const [showTraceGuide, setShowTraceGuide] = useState(true);

  // State Animasi Urutan Goresan Kanji
  const [activeStrokeIdx, setActiveStrokeIdx] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState(1); // 0..1 untuk goresan aktif
  const [isPlayingAnim, setIsPlayingAnim] = useState(false);
  const [slowAnim, setSlowAnim] = useState(false);
  const [showStrokeNumbers, setShowStrokeNumbers] = useState(true);
  const [showAllStrokeSteps, setShowAllStrokeSteps] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);

  const activeKanjiLevel: JlptLevel = unlockedLevels[kanjiLevel] ? kanjiLevel : 'N5';

  const n5CategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    JLPT_KANJI_LIST.filter((k) => k.level === 'N5').forEach((k) => {
      if (k.category) {
        counts[k.category] = (counts[k.category] || 0) + 1;
      }
    });
    return counts;
  }, []);

  const filteredKanji = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    return JLPT_KANJI_LIST.filter((item) => {
      if (!unlockedLevels[item.level]) return false;
      const matchesLevel = item.level === activeKanjiLevel;
      const matchesCategory =
        activeKanjiLevel !== 'N5' ||
        kanjiCategoryFilter === 'Semua' ||
        item.category === kanjiCategoryFilter;
      const matchesSearch =
        !q ||
        item.kanji.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q) ||
        item.exampleWord.includes(q) ||
        item.exampleReading.includes(q) ||
        Boolean(
          item.commonVocab?.some(
            (v) =>
              v.word.includes(q) ||
              v.reading.includes(q) ||
              v.meaning.toLowerCase().includes(q)
          )
        );
      return matchesLevel && matchesCategory && matchesSearch;
    });
  }, [activeKanjiLevel, kanjiCategoryFilter, kanjiQuery, unlockedLevels]);

  const strokeGuide = useMemo(() => {
    return KANJI_STROKE_ORDER[selectedKanji.kanji] ?? null;
  }, [selectedKanji.kanji]);

  const totalGuidedStrokes = strokeGuide ? strokeGuide.strokes.length : 0;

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

  // Reset animasi goresan tiap kali kanji berganti
  useEffect(() => {
    if (!strokeGuide) {
      setIsPlayingAnim(false);
      setActiveStrokeIdx(0);
      setStrokeProgress(1);
      return;
    }
    setActiveStrokeIdx(0);
    setStrokeProgress(0);
    setIsPlayingAnim(true);
    setShowAllStrokeSteps(false);
  }, [selectedKanji.kanji, strokeGuide]);

  // Loop animasi halus berbasis requestAnimationFrame
  useEffect(() => {
    if (!isPlayingAnim || !strokeGuide || strokeGuide.strokes.length === 0) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setActiveStrokeIdx(strokeGuide.strokes.length - 1);
      setStrokeProgress(1);
      setIsPlayingAnim(false);
      return;
    }

    const durationMs = slowAnim ? 1150 : 620;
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

      setStrokeProgress((prev) => {
        const next = prev + dt / durationMs;
        if (next < 1) return next;

        // Selesai 1 goresan: lanjut ke goresan berikut atau hentikan animasi
        setActiveStrokeIdx((currIdx) => {
          if (currIdx + 1 < strokeGuide.strokes.length) {
            pauseUntil = now + (slowAnim ? 220 : 110);
            return currIdx + 1;
          }
          setIsPlayingAnim(false);
          return currIdx;
        });

        return activeStrokeIdx + 1 < strokeGuide.strokes.length ? 0 : 1;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAnim, slowAnim, strokeGuide, activeStrokeIdx]);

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

  const handleTogglePlayAnim = () => {
    if (!strokeGuide) return;
    if (isPlayingAnim) {
      setIsPlayingAnim(false);
      return;
    }
    if (activeStrokeIdx >= strokeGuide.strokes.length - 1 && strokeProgress >= 0.99) {
      setActiveStrokeIdx(0);
      setStrokeProgress(0);
    }
    setIsPlayingAnim(true);
  };

  const handleReplayAnim = () => {
    if (!strokeGuide) return;
    setActiveStrokeIdx(0);
    setStrokeProgress(0);
    setIsPlayingAnim(true);
  };

  const handleSelectStrokeStep = (idx: number) => {
    if (!strokeGuide) return;
    const bounded = Math.max(0, Math.min(strokeGuide.strokes.length - 1, idx));
    setIsPlayingAnim(false);
    setActiveStrokeIdx(bounded);
    setStrokeProgress(1);
  };

  const activeTraceCharacter =
    courseTab === 'kanji' ? selectedKanji.kanji : selectedKana.kana;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Kiri: Tabel Hiragana, Katakana, atau Daftar Kanji N5-N1 */}
      <div className="lg:col-span-7 bg-white border border-[#E5E8EC] p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#333740]">
              {courseTab === 'hiragana' && 'Tabel Huruf Hiragana'}
              {courseTab === 'katakana' && 'Tabel Huruf Katakana'}
              {courseTab === 'kanji' && `Daftar Kanji JLPT ${activeKanjiLevel}`}
            </h2>
            <p className="text-xs text-[#7B828E] mt-0.5">
              {courseTab === 'kanji'
                ? 'Ketuk kanji untuk melihat animasi urutan goresan, panduan menulis, dan kosakata'
                : 'Ketuk huruf mana saja untuk mendengar pelafalan dan berlatih menulis'}
            </p>
          </div>

          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#F3F6F8] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setCourseTab('hiragana')}
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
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
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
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
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                courseTab === 'kanji'
                  ? 'bg-[#1C9FAF] text-white'
                  : 'text-[#7B828E] hover:text-[#333740]'
              }`}
            >
              Kanji (漢)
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
              <div className="grid grid-cols-5 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#F3F6F8] w-full sm:w-auto">
                {JLPT_LEVELS.map((lvl) => {
                  const count = JLPT_KANJI_LIST.filter((k) => k.level === lvl).length;
                  const isLocked = !unlockedLevels[lvl];
                  const isActive = activeKanjiLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) setKanjiLevel(lvl);
                      }}
                      className={`min-h-[36px] inline-flex items-center justify-center gap-1 px-1.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors font-mono-num whitespace-nowrap ${
                        isLocked
                          ? 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                          : isActive
                            ? 'bg-[#F4B41A] text-white'
                            : 'text-[#7B828E] hover:text-[#333740]'
                      }`}
                    >
                      {isLocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                      <span>{lvl}</span>
                      {!isLocked && (
                        <span className="hidden sm:inline">({count})</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 sm:max-w-[230px]">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7B828E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={kanjiQuery}
                  onChange={(e) => setKanjiQuery(e.target.value)}
                  placeholder="Cari kanji, arti, atau kata..."
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-[#E5E8EC] bg-[#FAFBFD] text-xs text-[#333740] placeholder-[#7B828E] focus:outline-none focus:border-[#1C9FAF]"
                />
              </div>
            </div>

            {/* Filter Kategori Tematik untuk 103 Kanji N5 */}
            {activeKanjiLevel === 'N5' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#7B828E]">
                  <span>Kelompok Tema Kanji N5 (diurutkan berdasarkan frekuensi)</span>
                  <span className="font-mono-num">
                    {filteredKanji.length} kanji
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-1.5 rounded-lg bg-[#F3F6F8]">
                  <button
                    type="button"
                    onClick={() => setKanjiCategoryFilter('Semua')}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      kanjiCategoryFilter === 'Semua'
                        ? 'bg-[#1C9FAF] text-white'
                        : 'text-[#7B828E] hover:text-[#333740]'
                    }`}
                  >
                    Semua (103)
                  </button>
                  {N5_KANJI_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setKanjiCategoryFilter(cat)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        kanjiCategoryFilter === cat
                          ? 'bg-[#1C9FAF] text-white'
                          : 'text-[#7B828E] hover:text-[#333740]'
                      }`}
                    >
                      {cat} ({n5CategoryCounts[cat] || 0})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {filteredKanji.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#7B828E] border border-[#ECEEF2] rounded">
                Kanji tidak ditemukan untuk kata kunci tersebut.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
                {filteredKanji.map((item) => {
                  const isActive = selectedKanji.kanji === item.kanji;
                  return (
                    <button
                      key={`${item.level}-${item.kanji}`}
                      type="button"
                      onClick={() => handleSelectKanji(item)}
                      className={`relative flex flex-col items-center justify-center p-2.5 rounded border transition-colors text-center ${
                        isActive
                          ? 'bg-[#1C9FAF] text-white border-[#1C9FAF]'
                          : 'bg-[#FAFBFD] border-[#E5E8EC] text-[#333740] hover:border-[#F4B41A]'
                      }`}
                    >
                      {item.rank !== undefined && (
                        <span
                          className={`self-start text-[10px] font-mono-num leading-none mb-0.5 ${
                            isActive ? 'text-white/80' : 'text-[#9AA1AE]'
                          }`}
                        >
                          #{item.rank}
                        </span>
                      )}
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

      {/* Kanan: Detail Huruf, Animasi Urutan Goresan & Papan Latihan Menulis */}
      <div className="lg:col-span-5 bg-white border-[1.5px] border-[#F4B41A] flex flex-col justify-between">
        <div className="bg-[#F4B41A] text-white text-xs font-semibold py-2 px-4 text-center tracking-wide">
          {courseTab === 'kanji'
            ? `Detail Kanji · JLPT ${selectedKanji.level}${
                selectedKanji.rank ? ` · Peringkat #${selectedKanji.rank}` : ''
              }`
            : 'Latihan Karakter'}
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {courseTab === 'kanji' ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-jp text-5xl font-bold text-[#333740]">
                    {selectedKanji.kanji}
                  </span>
                  <div>
                    <p className="text-lg font-bold text-[#1C9FAF] leading-snug">
                      {selectedKanji.meaning}
                    </p>
                    <p className="text-xs text-[#7B828E] mt-0.5 font-mono-num">
                      {selectedKanji.strokes} guratan · Level {selectedKanji.level}
                      {selectedKanji.category ? ` · ${selectedKanji.category}` : ''}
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

              {/* Animasi Urutan Goresan & Panduan Menulis */}
              {strokeGuide && (
                <div className="pt-4 border-t border-[#ECEEF2] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#333740]">
                        Animasi & Urutan Goresan
                      </p>
                      <p className="text-[11px] text-[#7B828E] font-mono-num">
                        Goresan {activeStrokeIdx + 1} dari {totalGuidedStrokes}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSlowAnim((v) => !v)}
                        className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                          slowAnim
                            ? 'bg-[#F4B41A] text-white'
                            : 'bg-[#F3F6F8] text-[#7B828E] hover:text-[#333740]'
                        }`}
                        title="Ubah kecepatan animasi"
                      >
                        {slowAnim ? 'Pelan' : 'Normal'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowStrokeNumbers((v) => !v)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                          showStrokeNumbers
                            ? 'bg-[#1C9FAF] text-white'
                            : 'bg-[#F3F6F8] text-[#7B828E] hover:text-[#333740]'
                        }`}
                        title="Tampilkan angka urutan goresan"
                      >
                        <Hash className="w-3 h-3" aria-hidden="true" />
                        <span>Nomor</span>
                      </button>
                    </div>
                  </div>

                  {/* Stage SVG Animasi Menulis */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative w-44 h-44 shrink-0 border border-[#E5E8EC] bg-[#FAFBFD]">
                      <svg
                        viewBox="0 0 109 109"
                        className="w-full h-full"
                        role="img"
                        aria-label={`Animasi urutan goresan kanji ${selectedKanji.kanji}`}
                      >
                        {/* Garis bantu 4 kuadran */}
                        <line
                          x1="54.5"
                          y1="0"
                          x2="54.5"
                          y2="109"
                          stroke="#DCE1E8"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1="0"
                          y1="54.5"
                          x2="109"
                          y2="54.5"
                          stroke="#DCE1E8"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />

                        {/* Siluet semua goresan */}
                        {strokeGuide.strokes.map((st, idx) => (
                          <path
                            key={`ghost-${idx}`}
                            d={st.d}
                            fill="none"
                            stroke="#E5E9F0"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}

                        {/* Goresan yang sudah selesai */}
                        {strokeGuide.strokes.map((st, idx) => {
                          if (idx >= activeStrokeIdx) return null;
                          return (
                            <path
                              key={`done-${idx}`}
                              d={st.d}
                              fill="none"
                              stroke="#333740"
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          );
                        })}

                        {/* Goresan aktif yang sedang dianimasikan */}
                        {strokeGuide.strokes[activeStrokeIdx] && (
                          <path
                            d={strokeGuide.strokes[activeStrokeIdx].d}
                            fill="none"
                            stroke="#1C9FAF"
                            strokeWidth="6.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={100}
                            strokeDasharray={100}
                            strokeDashoffset={Math.max(0, 100 * (1 - strokeProgress))}
                          />
                        )}

                        {/* Nomor urutan awal goresan */}
                        {showStrokeNumbers &&
                          strokeGuide.strokes.map((st, idx) => {
                            const pt = getStrokeStartPoint(st.d);
                            const isCurrent = idx === activeStrokeIdx;
                            const isPast = idx < activeStrokeIdx;
                            return (
                              <g key={`num-${idx}`}>
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={isCurrent ? 6.2 : 5.2}
                                  fill={
                                    isCurrent
                                      ? '#E84E40'
                                      : isPast
                                        ? '#1C9FAF'
                                        : '#9AA1AE'
                                  }
                                />
                                <text
                                  x={pt.x}
                                  y={pt.y + 0.5}
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fontSize="6.5"
                                  fontWeight="700"
                                  fill="#FFFFFF"
                                >
                                  {idx + 1}
                                </text>
                              </g>
                            );
                          })}
                      </svg>
                    </div>

                    {/* Kontrol Pemutaran & Pemilih Langkah */}
                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleTogglePlayAnim}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1C9FAF] hover:bg-[#178998] text-white text-xs font-semibold transition-colors"
                        >
                          {isPlayingAnim ? (
                            <>
                              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Jeda</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Putar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleReplayAnim}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E5E8EC] text-xs font-medium text-[#333740] hover:bg-[#F3F6F8]"
                          title="Ulangi dari goresan pertama"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Ulangi</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectStrokeStep(activeStrokeIdx - 1)}
                          disabled={activeStrokeIdx === 0}
                          className="p-1.5 rounded border border-[#E5E8EC] text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40"
                          aria-label="Goresan sebelumnya"
                        >
                          <SkipBack className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectStrokeStep(activeStrokeIdx + 1)}
                          disabled={activeStrokeIdx >= totalGuidedStrokes - 1}
                          className="p-1.5 rounded border border-[#E5E8EC] text-[#333740] hover:bg-[#F3F6F8] disabled:opacity-40"
                          aria-label="Goresan berikutnya"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Tombol angka langkah goresan */}
                      <div className="flex flex-wrap gap-1">
                        {strokeGuide.strokes.map((_, idx) => {
                          const isCurrent = idx === activeStrokeIdx;
                          return (
                            <button
                              key={`step-btn-${idx}`}
                              type="button"
                              onClick={() => handleSelectStrokeStep(idx)}
                              className={`w-7 h-7 rounded text-[11px] font-mono-num font-bold transition-colors ${
                                isCurrent
                                  ? 'bg-[#1C9FAF] text-white'
                                  : idx < activeStrokeIdx
                                    ? 'bg-[#E8F7F9] text-[#1C9FAF] hover:bg-[#D4F0F4]'
                                    : 'bg-[#F3F6F8] text-[#7B828E] hover:text-[#333740]'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      {/* Keterangan langkah aktif */}
                      <div className="p-2.5 rounded bg-[#FAFBFD] border border-[#ECEEF2] text-xs text-[#333740]">
                        <span className="font-semibold text-[#1C9FAF]">
                          Langkah {activeStrokeIdx + 1}:{' '}
                        </span>
                        <span>{strokeGuide.strokes[activeStrokeIdx]?.label}</span>
                      </div>
                    </div>
                  </div>

                  {/* Panduan Menulis & Daftar Lengkap Langkah */}
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded bg-[#FFFBF2] border border-[#F4B41A]/35 text-[#4A505C] leading-relaxed">
                      <strong className="text-[#333740]">Panduan Menulis: </strong>
                      {strokeGuide.guideline}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAllStrokeSteps((v) => !v)}
                      className="text-xs font-semibold text-[#1C9FAF] hover:underline"
                    >
                      {showAllStrokeSteps
                        ? 'Sembunyikan daftar urutan goresan'
                        : `Lihat semua ${totalGuidedStrokes} langkah urutan goresan`}
                    </button>

                    {showAllStrokeSteps && (
                      <ol className="space-y-1 max-h-40 overflow-y-auto pr-1 text-xs text-[#4A505C]">
                        {strokeGuide.strokes.map((st, idx) => (
                          <li key={`step-item-${idx}`}>
                            <button
                              type="button"
                              onClick={() => handleSelectStrokeStep(idx)}
                              className={`w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                                idx === activeStrokeIdx
                                  ? 'bg-[#E8F7F9] text-[#333740] font-semibold'
                                  : 'hover:bg-[#F3F6F8]'
                              }`}
                            >
                              <span className="font-mono-num text-[#1C9FAF] mr-1.5">
                                {idx + 1}.
                              </span>
                              {st.label}
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              )}

              {/* Penjelasan & Kosakata Umum */}
              <div className="pt-3 border-t border-[#ECEEF2] space-y-2">
                <p className="text-xs text-[#7B828E]">Penjelasan & Cara Mengingat</p>
                <p className="text-sm text-[#333740] leading-relaxed">
                  {selectedKanji.mnemonic}
                </p>

                {selectedKanji.commonVocab && selectedKanji.commonVocab.length > 0 ? (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-xs font-semibold text-[#7B828E]">
                      Kosakata Umum
                    </p>
                    <div className="divide-y divide-[#F1F3F6] border border-[#ECEEF2] rounded">
                      {selectedKanji.commonVocab.map((v, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-jp font-semibold text-[#333740]">
                              {v.word}
                            </span>{' '}
                            <span className="text-[#7B828E]">({v.reading})</span>
                            <span className="text-[#4A505C]"> — {v.meaning}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakJapanese(v.reading || v.word)}
                            className="text-[#1C9FAF] hover:text-[#178998] shrink-0 p-1"
                            aria-label={`Dengarkan ${v.word}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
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
                )}

                {selectedKanji.exampleSentences &&
                  selectedKanji.exampleSentences.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-semibold text-[#7B828E]">
                        Contoh Kalimat
                      </p>
                      <div className="space-y-2">
                        {selectedKanji.exampleSentences.map((ex, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded bg-[#FAFBFD] border border-[#ECEEF2] flex items-start justify-between gap-2 text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-jp font-semibold text-[#333740]">
                                {ex.japanese}
                              </p>
                              <p className="text-[11px] text-[#7B828E] font-mono-num">
                                {ex.romaji}
                              </p>
                              <p className="text-[#4A505C]">{ex.indonesian}</p>
                              {ex.note && (
                                <p className="text-[11px] text-[#7B828E] pt-0.5">
                                  {ex.note}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => speakJapanese(ex.reading || ex.japanese)}
                              className="w-7 h-7 rounded-full bg-[#1C9FAF] hover:bg-[#178998] text-white flex items-center justify-center shrink-0"
                              aria-label="Dengarkan contoh kalimat"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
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
                courseTab === 'kanji' && strokeGuide ? (
                  <svg
                    viewBox="0 0 109 109"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    {strokeGuide.strokes.map((st, idx) => (
                      <path
                        key={`trace-${idx}`}
                        d={st.d}
                        fill="none"
                        stroke="rgba(51, 55, 64, 0.14)"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                    {strokeGuide.strokes.map((st, idx) => {
                      const pt = getStrokeStartPoint(st.d);
                      return (
                        <g key={`trace-num-${idx}`}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.6"
                            fill="rgba(28, 159, 175, 0.25)"
                          />
                          <text
                            x={pt.x}
                            y={pt.y + 0.4}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="5.8"
                            fontWeight="700"
                            fill="rgba(28, 159, 175, 0.85)"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center pointer-events-none select-none font-jp text-[150px] text-[#333740]/10 leading-none"
                  >
                    {activeTraceCharacter}
                  </div>
                )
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
