import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  X,
} from 'lucide-react';
import {
  HIRAGANA_CHART,
  HIRAGANA_TENTEN_CHART,
  HIRAGANA_MARU_CHART,
  KATAKANA_CHART,
  KATAKANA_TENTEN_CHART,
  KATAKANA_MARU_CHART,
} from '../data/kanaChart';
import { KANA_STROKE_ORDER } from '../data/kanaStrokeOrder';
import { JLPT_KANJI_LIST } from '../data/kanjiData';
import { KANJI_STROKE_ORDER } from '../data/kanjiStrokeOrder';
import { JlptLevel, KanaItem, KanjiItem } from '../types/flashcard';
import { UnlockedLevelsMap } from '../utils/levelProgress';

const KANA_ROWS = ['Vokal', 'K', 'S', 'T', 'N', 'H', 'M', 'Y', 'R', 'W / N'];
const TENTEN_ROWS_HIRAGANA = ['K → G', 'S → Z', 'T → D', 'H → B'];
const TENTEN_ROWS_KATAKANA = ['K → G', 'S → Z', 'T → D', 'H → B', 'U → V'];
const MARU_ROWS = ['H → P'];
const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

const TENTEN_STROKES = [
  {
    d: 'M 84 11 L 89 21',
    label: 'Titik tenten pertama (miring ke kanan bawah di kanan atas huruf).',
  },
  {
    d: 'M 93 8 L 98 18',
    label: 'Titik tenten kedua sejajar di sebelah kanan atas.',
  },
];

const MARU_STROKES = [
  {
    d: 'M 91 9 C 95 9 98 12 98 16 C 98 20 95 23 91 23 C 87 23 84 20 84 16 C 84 12 87 9 91 9 Z',
    label: 'Lingkaran kecil maru (゜) searah jarum jam di kanan atas huruf.',
  },
];

type CourseTab = 'hiragana' | 'katakana' | 'kanji';
type KanaViewFilter = 'all' | 'basic' | 'tenten' | 'maru';

import {
  ACCESS_MESSAGES,
  AuthUserLike,
  canAccessLevel,
} from '../utils/accessControl';

interface KanaLabProps {
  unlockedLevels: UnlockedLevelsMap;
  authUser?: AuthUserLike | null;
  onRequireLogin?: (title: string, message: string) => void;
}

function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30A1-\u30F6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function getKanjiFurigana(item: KanjiItem): string {
  for (const raw of [item.kunyomi, item.onyomi]) {
    if (!raw || raw.trim() === '-') continue;
    for (const part of raw.split(/[・/,、\s]+/)) {
      const cleaned = part
        .replace(/^-/, '')
        .replace(/\([^)]*\)/g, '')
        .replace(/-$/, '')
        .trim();
      if (cleaned) return katakanaToHiragana(cleaned);
    }
  }
  return item.exampleReading?.split(/[・/,、\s]+/)[0] || '';
}

export const KanaLab: React.FC<KanaLabProps> = ({
  unlockedLevels,
  authUser = null,
  onRequireLogin,
}) => {
  const [courseTab, setCourseTab] = useState<CourseTab>('hiragana');
  const [kanaViewFilter, setKanaViewFilter] = useState<KanaViewFilter>('all');
  const [kanjiLevel, setKanjiLevel] = useState<JlptLevel>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');

  const kanaChart = courseTab === 'katakana' ? KATAKANA_CHART : HIRAGANA_CHART;
  const tentenChart =
    courseTab === 'katakana' ? KATAKANA_TENTEN_CHART : HIRAGANA_TENTEN_CHART;
  const maruChart =
    courseTab === 'katakana' ? KATAKANA_MARU_CHART : HIRAGANA_MARU_CHART;
  const tentenRows =
    courseTab === 'katakana' ? TENTEN_ROWS_KATAKANA : TENTEN_ROWS_HIRAGANA;
  const [selectedKana, setSelectedKana] = useState<KanaItem | null>(null);
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null);
  const [detailOpenNonce, setDetailOpenNonce] = useState(0);
  const [showTraceGuide, setShowTraceGuide] = useState(true);

  // State Animasi Urutan Goresan (untuk Hiragana, Katakana, dan Kanji)
  const [animState, setAnimState] = useState<{ idx: number; progress: number }>({
    idx: 0,
    progress: 1,
  });
  const [isPlayingAnim, setIsPlayingAnim] = useState(false);
  const [animRunId, setAnimRunId] = useState(0);
  const [slowAnim, setSlowAnim] = useState(false);
  const [showAllStrokeSteps, setShowAllStrokeSteps] = useState(false);

  const listPanelRef = useRef<HTMLDivElement | null>(null);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const activePathRef = useRef<SVGPathElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);

  const canAccessKanjiLevel = (lvl: JlptLevel) =>
    Boolean(unlockedLevels[lvl]) && canAccessLevel(authUser, lvl);

  const activeKanjiLevel: JlptLevel = canAccessKanjiLevel(kanjiLevel)
    ? kanjiLevel
    : 'N5';

  const filteredKanji = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    const seen = new Set<string>();
    return JLPT_KANJI_LIST.filter((item) => {
      if (!canAccessKanjiLevel(item.level)) return false;
      if (item.level !== activeKanjiLevel) return false;
      if (seen.has(item.kanji)) return false;
      seen.add(item.kanji);
      const furigana = getKanjiFurigana(item).toLowerCase();
      const matchesSearch =
        !q ||
        item.kanji.includes(q) ||
        furigana.includes(q) ||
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
      return matchesSearch;
    });
  }, [activeKanjiLevel, kanjiQuery, unlockedLevels, authUser]);

  const isDetailOpen =
    courseTab === 'kanji' ? selectedKanji !== null : selectedKana !== null;

  const { strokeGuide, baseStrokeCount } = useMemo(() => {
    if (courseTab === 'kanji') {
      return {
        strokeGuide: selectedKanji
          ? KANJI_STROKE_ORDER[selectedKanji.kanji] ?? null
          : null,
        baseStrokeCount: 0,
      };
    }
    if (!selectedKana) {
      return { strokeGuide: null, baseStrokeCount: 0 };
    }
    if (selectedKana.baseKana && selectedKana.diacritic) {
      const baseGuide = KANA_STROKE_ORDER[selectedKana.baseKana];
      if (!baseGuide) {
        return { strokeGuide: null, baseStrokeCount: 0 };
      }
      const extraStrokes =
        selectedKana.diacritic === 'tenten' ? TENTEN_STROKES : MARU_STROKES;
      const diacriticNote =
        selectedKana.diacritic === 'tenten'
          ? `Tulis huruf dasar ${selectedKana.baseKana} terlebih dahulu, lalu tambahkan dua goresan tenten (゛) di kanan atas.`
          : `Tulis huruf dasar ${selectedKana.baseKana} terlebih dahulu, lalu tambahkan satu lingkaran kecil maru (゜) di kanan atas.`;
      return {
        strokeGuide: {
          guideline: `${baseGuide.guideline} ${diacriticNote}`,
          strokes: [...baseGuide.strokes, ...extraStrokes],
        },
        baseStrokeCount: baseGuide.strokes.length,
      };
    }
    return {
      strokeGuide: KANA_STROKE_ORDER[selectedKana.kana] ?? null,
      baseStrokeCount: 0,
    };
  }, [courseTab, selectedKanji, selectedKana]);

  const totalGuidedStrokes = strokeGuide ? strokeGuide.strokes.length : 0;
  const activeStrokeIdx = Math.min(
    animState.idx,
    Math.max(0, totalGuidedStrokes - 1)
  );
  const strokeProgress = animState.progress;

  const clearCanvas = () => {
    historyRef.current = [];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Sembunyikan jendela detail setiap kali berpindah tab kursus
  useEffect(() => {
    setSelectedKana(null);
    setSelectedKanji(null);
    setIsPlayingAnim(false);
    clearCanvas();
  }, [courseTab]);

  // Sembunyikan jendela detail saat mengganti level JLPT kanji
  useEffect(() => {
    if (courseTab === 'kanji') {
      setSelectedKanji(null);
      setIsPlayingAnim(false);
      clearCanvas();
    }
  }, [kanjiLevel]);

  // Pindahkan tampilan otomatis ke jendela detail setiap kali huruf/kanji diklik
  useEffect(() => {
    if (detailOpenNonce === 0 || !isDetailOpen) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = detailPanelRef.current;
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
  }, [detailOpenNonce, isDetailOpen]);

  const handleCloseDetail = () => {
    setIsPlayingAnim(false);
    clearCanvas();
    if (courseTab === 'kanji') {
      setSelectedKanji(null);
    } else {
      setSelectedKana(null);
    }
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      listPanelRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  // Tutup jendela detail dengan tombol Escape
  useEffect(() => {
    if (!isDetailOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseDetail();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailOpen, courseTab]);

  // Reset animasi goresan tiap kali huruf dibuka/berubah
  useEffect(() => {
    if (!isDetailOpen || !strokeGuide || strokeGuide.strokes.length === 0) {
      setIsPlayingAnim(false);
      setAnimState({ idx: 0, progress: 1 });
      return;
    }
    setAnimState({ idx: 0, progress: 0 });
    setIsPlayingAnim(true);
    setShowAllStrokeSteps(false);
  }, [
    isDetailOpen,
    courseTab,
    selectedKanji?.kanji,
    selectedKana?.kana,
    strokeGuide,
    detailOpenNonce,
  ]);

  // Hentikan status putar otomatis saat goresan terakhir selesai digambar
  useEffect(() => {
    if (
      isPlayingAnim &&
      strokeGuide &&
      strokeGuide.strokes.length > 0 &&
      animState.idx >= strokeGuide.strokes.length - 1 &&
      animState.progress >= 1
    ) {
      setIsPlayingAnim(false);
    }
  }, [isPlayingAnim, animState.idx, animState.progress, strokeGuide]);

  // Loop animasi halus berbasis requestAnimationFrame dengan kecepatan proporsional panjang goresan
  useEffect(() => {
    if (!isPlayingAnim || !strokeGuide || strokeGuide.strokes.length === 0) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setAnimState({ idx: strokeGuide.strokes.length - 1, progress: 1 });
      setIsPlayingAnim(false);
      return;
    }

    const strokeCount = strokeGuide.strokes.length;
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

      const rawLength = activePathRef.current?.getTotalLength() || 70;
      const strokeDurationMs = slowAnim
        ? Math.max(820, Math.min(3200, (rawLength / 62) * 1000))
        : Math.max(420, Math.min(1850, (rawLength / 115) * 1000));

      setAnimState((prev) => {
        const nextProg = prev.progress + dt / strokeDurationMs;
        if (nextProg < 1) {
          return { idx: prev.idx, progress: nextProg };
        }
        if (prev.idx + 1 < strokeCount) {
          pauseUntil = now + (slowAnim ? 240 : 130);
          return { idx: prev.idx + 1, progress: 0 };
        }
        return { idx: prev.idx, progress: 1 };
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAnim, slowAnim, strokeGuide, detailOpenNonce, animRunId]);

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
    ctx.strokeStyle = '#1B2B40';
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
    setDetailOpenNonce((n) => n + 1);
    clearCanvas();
  };

  const handleSelectKanji = (item: KanjiItem) => {
    setSelectedKanji(item);
    setDetailOpenNonce((n) => n + 1);
    clearCanvas();
  };

  const handleTogglePlayAnim = () => {
    if (!strokeGuide) return;
    if (isPlayingAnim) {
      setIsPlayingAnim(false);
      return;
    }
    if (activeStrokeIdx >= strokeGuide.strokes.length - 1 && strokeProgress >= 0.99) {
      setAnimState({ idx: 0, progress: 0 });
      setAnimRunId((n) => n + 1);
    }
    setIsPlayingAnim(true);
  };

  const handleReplayAnim = () => {
    if (!strokeGuide) return;
    setAnimState({ idx: 0, progress: 0 });
    setAnimRunId((n) => n + 1);
    setIsPlayingAnim(true);
  };

  const handleSelectStrokeStep = (idx: number) => {
    if (!strokeGuide) return;
    const bounded = Math.max(0, Math.min(strokeGuide.strokes.length - 1, idx));
    setIsPlayingAnim(false);
    setAnimState({ idx: bounded, progress: 1 });
  };

  const activeTraceCharacter =
    courseTab === 'kanji'
      ? selectedKanji?.kanji ?? ''
      : selectedKana?.kana ?? '';
  const selectedKanjiFurigana = selectedKanji
    ? getKanjiFurigana(selectedKanji)
    : '';

  return (
    <div className="space-y-6">
      {/* Tabel Hiragana, Katakana, atau Daftar Kanji N5-N1 */}
      <div
        ref={listPanelRef}
        className="scroll-mt-20 bg-white border border-[#E2E7F0] p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#1B2B40]">
              {courseTab === 'hiragana' && 'Tabel Huruf Hiragana'}
              {courseTab === 'katakana' && 'Tabel Huruf Katakana'}
              {courseTab === 'kanji' && `Daftar Kanji JLPT ${activeKanjiLevel}`}
            </h2>
            <p className="text-xs text-[#68778C] mt-0.5">
              {courseTab === 'kanji'
                ? 'Ketuk kanji untuk melihat bacaan furigana, contoh penggunaan, dan animasi urutan goresan'
                : 'Ketuk huruf mana saja untuk melihat animasi goresan, panduan menulis, dan berlatih menulis'}
            </p>
          </div>

          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F4F9] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setCourseTab('hiragana')}
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                courseTab === 'hiragana'
                  ? 'bg-[#1D3B5E] text-white'
                  : 'text-[#68778C] hover:text-[#1B2B40]'
              }`}
            >
              Hiragana (あ)
            </button>
            <button
              type="button"
              onClick={() => setCourseTab('katakana')}
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                courseTab === 'katakana'
                  ? 'bg-[#1D3B5E] text-white'
                  : 'text-[#68778C] hover:text-[#1B2B40]'
              }`}
            >
              Katakana (ア)
            </button>
            <button
              type="button"
              onClick={() => setCourseTab('kanji')}
              className={`min-h-[38px] px-2 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                courseTab === 'kanji'
                  ? 'bg-[#1D3B5E] text-white'
                  : 'text-[#68778C] hover:text-[#1B2B40]'
              }`}
            >
              Kanji (漢)
            </button>
          </div>
        </div>

        {courseTab !== 'kanji' ? (
          <div className="space-y-6">
            {/* Filter bagian Huruf Dasar, Tenten, dan Maru */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F4F9] w-full sm:w-auto">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'basic', label: `Dasar (${kanaChart.length})` },
                    { id: 'tenten', label: `Tenten ゛ (${tentenChart.length})` },
                    { id: 'maru', label: `Maru ゜ (${maruChart.length})` },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setKanaViewFilter(opt.id)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      kanaViewFilter === opt.id
                        ? 'bg-[#E5B347] text-white'
                        : 'text-[#68778C] hover:text-[#1B2B40]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#68778C]">
                Tenten (゛) &amp; Maru (゜) mengubah bunyi konsonan huruf dasar
              </p>
            </div>

            {/* Bagian Huruf Dasar (Gojuon) */}
            {(kanaViewFilter === 'all' || kanaViewFilter === 'basic') && (
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between border-b border-[#EBF0F6] pb-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1D3B5E]">
                    Huruf Dasar (Gojūon)
                  </h3>
                  <span className="text-[11px] font-mono-num text-[#68778C]">
                    {kanaChart.length} huruf
                  </span>
                </div>
                <div className="space-y-2">
                  {KANA_ROWS.map((rowName) => {
                    const items = kanaChart.filter((c) => c.row === rowName);
                    return (
                      <div key={rowName} className="grid grid-cols-6 gap-1.5 sm:gap-2 items-center">
                        <span className="text-xs font-medium text-[#68778C]">{rowName}</span>
                        {items.map((item) => {
                          const isActive = selectedKana?.kana === item.kana;
                          return (
                            <button
                              key={item.kana}
                              type="button"
                              onClick={() => handleSelectKana(item)}
                              className={`flex flex-col items-center justify-center py-2 rounded border transition-colors ${
                                isActive
                                  ? 'bg-[#1D3B5E] text-white border-[#1D3B5E]'
                                  : 'bg-[#F8FAFD] border-[#E2E7F0] text-[#1B2B40] hover:border-[#E5B347]'
                              }`}
                            >
                              <span className="font-jp text-lg font-semibold leading-tight">
                                {item.kana}
                              </span>
                              <span
                                className={`text-[11px] font-mono-num ${
                                  isActive ? 'text-white/85' : 'text-[#68778C]'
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
              </div>
            )}

            {/* Bagian Perubahan Bentuk dengan Tenten (゛ / Dakuon) */}
            {(kanaViewFilter === 'all' || kanaViewFilter === 'tenten') && (
              <div className="space-y-2.5">
                <div className="border-b border-[#EBF0F6] pb-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#E35B59]">
                      Perubahan Bentuk dengan Tenten (゛ / Dakuon)
                    </h3>
                    <span className="text-[11px] font-mono-num text-[#68778C]">
                      {tentenChart.length} huruf
                    </span>
                  </div>
                  <p className="text-[11px] text-[#68778C] mt-0.5">
                    Menambahkan tanda kutip ganda (<span className="font-jp font-semibold text-[#1B2B40]">゛</span>) di kanan atas huruf mengubah bunyi{' '}
                    <span className="font-mono-num font-medium text-[#1B2B40]">
                      K→G · S→Z · T→D · H→B{courseTab === 'katakana' ? ' · U→V' : ''}
                    </span>
                    .
                  </p>
                </div>

                <div className="space-y-2">
                  {tentenRows.map((rowName) => {
                    const items = tentenChart.filter((c) => c.row === rowName);
                    return (
                      <div key={rowName} className="grid grid-cols-6 gap-1.5 sm:gap-2 items-center">
                        <span className="text-[11px] sm:text-xs font-semibold font-mono-num text-[#1D3B5E]">
                          {rowName}
                        </span>
                        {items.map((item) => {
                          const isActive = selectedKana?.kana === item.kana;
                          return (
                            <button
                              key={item.kana}
                              type="button"
                              onClick={() => handleSelectKana(item)}
                              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded border transition-colors ${
                                isActive
                                  ? 'bg-[#1D3B5E] text-white border-[#1D3B5E]'
                                  : 'bg-[#FAF2E1]/45 border-[#E5B347]/45 text-[#1B2B40] hover:border-[#E35B59]'
                              }`}
                            >
                              {item.baseKana && (
                                <span
                                  className={`font-jp text-[10px] leading-none mb-0.5 ${
                                    isActive ? 'text-white/75' : 'text-[#68778C]'
                                  }`}
                                >
                                  {item.baseKana}+゛
                                </span>
                              )}
                              <span className="font-jp text-lg font-semibold leading-tight">
                                {item.kana}
                              </span>
                              <span
                                className={`text-[11px] font-mono-num ${
                                  isActive ? 'text-white/85' : 'text-[#68778C]'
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
              </div>
            )}

            {/* Bagian Perubahan Bentuk dengan Maru (゜ / Handakuon) */}
            {(kanaViewFilter === 'all' || kanaViewFilter === 'maru') && (
              <div className="space-y-2.5">
                <div className="border-b border-[#EBF0F6] pb-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1D3B5E]">
                      Perubahan Bentuk dengan Maru (゜ / Handakuon)
                    </h3>
                    <span className="text-[11px] font-mono-num text-[#68778C]">
                      {maruChart.length} huruf
                    </span>
                  </div>
                  <p className="text-[11px] text-[#68778C] mt-0.5">
                    Menambahkan lingkaran kecil (<span className="font-jp font-semibold text-[#1B2B40]">゜</span>) di kanan atas baris{' '}
                    <span className="font-mono-num font-medium text-[#1B2B40]">H</span> mengubah bunyi menjadi{' '}
                    <span className="font-mono-num font-medium text-[#1B2B40]">P (H→P)</span>.
                  </p>
                </div>

                <div className="space-y-2">
                  {MARU_ROWS.map((rowName) => {
                    const items = maruChart.filter((c) => c.row === rowName);
                    return (
                      <div key={rowName} className="grid grid-cols-6 gap-1.5 sm:gap-2 items-center">
                        <span className="text-[11px] sm:text-xs font-semibold font-mono-num text-[#1D3B5E]">
                          {rowName}
                        </span>
                        {items.map((item) => {
                          const isActive = selectedKana?.kana === item.kana;
                          return (
                            <button
                              key={item.kana}
                              type="button"
                              onClick={() => handleSelectKana(item)}
                              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded border transition-colors ${
                                isActive
                                  ? 'bg-[#1D3B5E] text-white border-[#1D3B5E]'
                                  : 'bg-[#F8FAFD] border-[#E2E7F0] text-[#1B2B40] hover:border-[#E5B347]'
                              }`}
                            >
                              {item.baseKana && (
                                <span
                                  className={`font-jp text-[10px] leading-none mb-0.5 ${
                                    isActive ? 'text-white/75' : 'text-[#68778C]'
                                  }`}
                                >
                                  {item.baseKana}+゜
                                </span>
                              )}
                              <span className="font-jp text-lg font-semibold leading-tight">
                                {item.kana}
                              </span>
                              <span
                                className={`text-[11px] font-mono-num ${
                                  isActive ? 'text-white/85' : 'text-[#68778C]'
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
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Filter Level JLPT N5 - N1 & Pencarian */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-5 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F4F9] w-full sm:w-auto">
                {JLPT_LEVELS.map((lvl) => {
                  const count = JLPT_KANJI_LIST.filter((k) => k.level === lvl).length;
                  const isLocked = !canAccessKanjiLevel(lvl);
                  const requiresLogin = !authUser && !canAccessLevel(null, lvl);
                  const isActive = activeKanjiLevel === lvl;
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
                        if (!isLocked) setKanjiLevel(lvl);
                      }}
                      className={`min-h-[36px] inline-flex items-center justify-center gap-1 px-1.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors font-mono-num whitespace-nowrap ${
                        isLocked
                          ? requiresLogin
                            ? 'text-[#7B899D] hover:text-[#1D3B5E] hover:bg-white/70 cursor-pointer'
                            : 'text-[#A0A7B3] cursor-not-allowed opacity-70'
                          : isActive
                            ? 'bg-[#E5B347] text-white'
                            : 'text-[#68778C] hover:text-[#1B2B40]'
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
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#68778C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={kanjiQuery}
                  onChange={(e) => setKanjiQuery(e.target.value)}
                  placeholder="Cari kanji, bacaan, atau contoh kata..."
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-[#E2E7F0] bg-[#F8FAFD] text-xs text-[#1B2B40] placeholder-[#68778C] focus:outline-none focus:border-[#1D3B5E]"
                />
              </div>
            </div>

            {filteredKanji.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#68778C] border border-[#EBF0F6] rounded">
                Kanji tidak ditemukan untuk kata kunci tersebut.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
                {filteredKanji.map((item) => {
                  const isActive = selectedKanji?.kanji === item.kanji;
                  const furigana = getKanjiFurigana(item);
                  return (
                    <button
                      key={`${item.level}-${item.kanji}`}
                      type="button"
                      onClick={() => handleSelectKanji(item)}
                      className={`relative flex flex-col items-center justify-between p-2.5 rounded border transition-colors text-center ${
                        isActive
                          ? 'bg-[#1D3B5E] text-white border-[#1D3B5E]'
                          : 'bg-[#F8FAFD] border-[#E2E7F0] text-[#1B2B40] hover:border-[#E5B347]'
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

                      <ruby className="font-jp text-2xl font-semibold leading-tight mt-0.5">
                        {item.kanji}
                        <rt
                          className={`text-[11px] font-normal ${
                            isActive ? 'text-[#FAF2E1]' : 'text-[#E35B59]'
                          }`}
                        >
                          {furigana}
                        </rt>
                      </ruby>

                      <div className="w-full mt-2 space-y-0.5 text-[10px] leading-tight text-left">
                        <p
                          className={`truncate ${
                            isActive ? 'text-white/95' : 'text-[#1B2B40]'
                          }`}
                        >
                          <span
                            className={
                              isActive ? 'text-white/75' : 'text-[#8C94A0]'
                            }
                          >
                            Contoh:{' '}
                          </span>
                          <span className="font-jp font-semibold">
                            {item.exampleWord}
                          </span>
                        </p>
                        <p
                          className={`truncate ${
                            isActive ? 'text-white/90' : 'text-[#68778C]'
                          }`}
                        >
                          <span className="font-jp">{item.exampleReading}</span>
                          {' · '}
                          <span>{item.exampleMeaning}</span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Jendela Detail (Tersembunyi hingga huruf/kanji diklik) */}
      {isDetailOpen && (
        <div
          ref={detailPanelRef}
          tabIndex={-1}
          className="scroll-mt-20 bg-white border-[1.5px] border-[#E5B347] outline-none"
        >
          <div className="bg-[#E5B347] text-white text-xs font-semibold py-2 px-4 flex items-center justify-between gap-3 tracking-wide">
            <span className="truncate">
              {courseTab === 'kanji' && selectedKanji
                ? `Detail Kanji · JLPT ${selectedKanji.level}${
                    selectedKanji.rank ? ` · Peringkat #${selectedKanji.rank}` : ''
                  }`
                : selectedKana
                  ? `Detail ${courseTab === 'katakana' ? 'Katakana' : 'Hiragana'} · ${selectedKana.kana} (${selectedKana.romaji})${
                      selectedKana.diacritic === 'tenten'
                        ? ' · Tenten (゛)'
                        : selectedKana.diacritic === 'maru'
                          ? ' · Maru (゜)'
                          : ''
                    }`
                  : ''}
            </span>
            <button
              type="button"
              onClick={handleCloseDetail}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              aria-label="Tutup jendela detail"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tutup</span>
            </button>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              {courseTab === 'kanji' && selectedKanji ? (
                <div className="flex items-center gap-4 min-w-0">
                  <ruby className="font-jp text-5xl font-bold text-[#1B2B40] leading-tight shrink-0">
                    {selectedKanji.kanji}
                    <rt className="text-sm font-semibold text-[#E35B59]">
                      {selectedKanjiFurigana}
                    </rt>
                  </ruby>
                  <div className="min-w-0 space-y-1">
                    <p className="text-base sm:text-lg font-bold text-[#1D3B5E] font-jp leading-snug">
                      {selectedKanjiFurigana}
                      <span className="ml-2 text-xs font-semibold text-[#68778C] font-sans">
                        ({selectedKanji.meaning})
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#3B4B5E]">
                      <span>
                        <span className="text-[#68778C]">On:</span>{' '}
                        <span className="font-jp font-semibold text-[#1B2B40]">
                          {selectedKanji.onyomi}
                        </span>
                      </span>
                      <span>
                        <span className="text-[#68778C]">Kun:</span>{' '}
                        <span className="font-jp font-semibold text-[#1B2B40]">
                          {selectedKanji.kunyomi}
                        </span>
                      </span>
                    </div>
                    <div className="text-xs text-[#3B4B5E] space-y-0.5">
                      <p className="truncate">
                        <span className="text-[#68778C]">Contoh:</span>{' '}
                        <span className="font-jp font-semibold text-[#1B2B40]">
                          {selectedKanji.exampleWord}
                        </span>{' '}
                        <span className="font-jp text-[#68778C]">
                          ({selectedKanji.exampleReading})
                        </span>
                      </p>
                      <p className="truncate">
                        <span className="text-[#68778C]">Arti:</span>{' '}
                        <span className="font-medium text-[#1B2B40]">
                          {selectedKanji.exampleMeaning}
                        </span>
                      </p>
                    </div>
                    <p className="text-[11px] text-[#68778C] font-mono-num">
                      {selectedKanji.strokes} guratan · Level {selectedKanji.level}
                    </p>
                  </div>
                </div>
              ) : selectedKana ? (
                <div className="flex items-center gap-4">
                  <span className="font-jp text-5xl font-bold text-[#1B2B40]">
                    {selectedKana.kana}
                  </span>
                  <div>
                    <p className="text-xl font-bold text-[#1D3B5E] font-mono-num">
                      {selectedKana.romaji}
                    </p>
                    {selectedKana.soundRule && (
                      <p className="text-xs font-semibold text-[#E35B59] font-jp mt-0.5">
                        Perubahan: {selectedKana.soundRule}
                      </p>
                    )}
                    <p className="text-xs text-[#68778C] mt-0.5 font-mono-num">
                      {selectedKana.strokes} guratan · Baris {selectedKana.row}
                    </p>
                  </div>
                </div>
              ) : null}

          {/* Animasi Urutan Goresan & Panduan Menulis (Hiragana, Katakana, dan Kanji) */}
          {strokeGuide && (
            <div className="pt-4 border-t border-[#EBF0F6] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#1B2B40]">
                    Animasi & Urutan Goresan
                  </p>
                  <p className="text-[11px] text-[#68778C] font-mono-num">
                    Goresan {activeStrokeIdx + 1} dari {totalGuidedStrokes}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSlowAnim((v) => !v)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    slowAnim
                      ? 'bg-[#E5B347] text-white'
                      : 'bg-[#F1F4F9] text-[#68778C] hover:text-[#1B2B40]'
                  }`}
                  title="Ubah kecepatan animasi"
                >
                  Kecepatan: {slowAnim ? 'Pelan' : 'Normal'}
                </button>
              </div>

              {/* Stage SVG Animasi Menulis (tanpa angka di atas goresan) */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-44 h-44 shrink-0 border border-[#E2E7F0] bg-[#F8FAFD]">
                  <svg
                    viewBox="0 0 109 109"
                    className="w-full h-full"
                    role="img"
                    aria-label={`Animasi urutan goresan ${activeTraceCharacter}`}
                  >
                    {/* Garis bantu 4 kuadran */}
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

                    {/* Siluet semua goresan */}
                    {strokeGuide.strokes.map((st, idx) => {
                      const isBaseDiacritic =
                        Boolean(selectedKana?.diacritic) && idx < baseStrokeCount;
                      return (
                        <path
                          key={`ghost-${idx}`}
                          d={st.d}
                          transform={
                            isBaseDiacritic ? 'translate(-5, 4) scale(0.92)' : undefined
                          }
                          fill="none"
                          stroke="#E3E8F0"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}

                    {/* Goresan yang sudah selesai */}
                    {strokeGuide.strokes.map((st, idx) => {
                      if (idx >= activeStrokeIdx) return null;
                      const isBaseDiacritic =
                        Boolean(selectedKana?.diacritic) && idx < baseStrokeCount;
                      return (
                        <path
                          key={`done-${idx}`}
                          d={st.d}
                          transform={
                            isBaseDiacritic ? 'translate(-5, 4) scale(0.92)' : undefined
                          }
                          fill="none"
                          stroke="#1B2B40"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}

                    {/* Goresan aktif yang sedang dianimasikan */}
                    {strokeGuide.strokes[activeStrokeIdx] && (
                      <path
                        ref={activePathRef}
                        d={strokeGuide.strokes[activeStrokeIdx].d}
                        transform={
                          Boolean(selectedKana?.diacritic) &&
                          activeStrokeIdx < baseStrokeCount
                            ? 'translate(-5, 4) scale(0.92)'
                            : undefined
                        }
                        fill="none"
                        stroke="#E35B59"
                        strokeWidth="6.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        pathLength={100}
                        strokeDasharray="100 105"
                        strokeDashoffset={Math.max(0, 100 * (1 - strokeProgress))}
                      />
                    )}
                  </svg>
                </div>

                {/* Kontrol Pemutaran & Pemilih Langkah */}
                <div className="flex-1 w-full space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleTogglePlayAnim}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-semibold transition-colors"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E2E7F0] text-xs font-medium text-[#1B2B40] hover:bg-[#F1F4F9]"
                      title="Ulangi dari goresan pertama"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ulangi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectStrokeStep(activeStrokeIdx - 1)}
                      disabled={activeStrokeIdx === 0}
                      className="p-1.5 rounded border border-[#E2E7F0] text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40"
                      aria-label="Goresan sebelumnya"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectStrokeStep(activeStrokeIdx + 1)}
                      disabled={activeStrokeIdx >= totalGuidedStrokes - 1}
                      className="p-1.5 rounded border border-[#E2E7F0] text-[#1B2B40] hover:bg-[#F1F4F9] disabled:opacity-40"
                      aria-label="Goresan berikutnya"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Keterangan langkah aktif */}
                  <div className="p-2.5 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs text-[#1B2B40]">
                    <span className="font-semibold text-[#1D3B5E]">
                      Goresan {activeStrokeIdx + 1}:{' '}
                    </span>
                    <span>{strokeGuide.strokes[activeStrokeIdx]?.label}</span>
                  </div>
                </div>
              </div>

              {/* Panduan Menulis & Daftar Lengkap Langkah */}
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded bg-[#FAF2E1]/70 border border-[#E5B347]/45 text-[#3B4B5E] leading-relaxed">
                  <strong className="text-[#1B2B40]">Panduan Menulis: </strong>
                  {strokeGuide.guideline}
                </div>

                {totalGuidedStrokes > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowAllStrokeSteps((v) => !v)}
                      className="text-xs font-semibold text-[#1D3B5E] hover:underline"
                    >
                      {showAllStrokeSteps
                        ? 'Sembunyikan daftar urutan goresan'
                        : `Lihat semua ${totalGuidedStrokes} langkah urutan goresan`}
                    </button>

                    {showAllStrokeSteps && (
                      <ol className="space-y-1 max-h-40 overflow-y-auto pr-1 text-xs text-[#3B4B5E]">
                        {strokeGuide.strokes.map((st, idx) => (
                          <li key={`step-item-${idx}`}>
                            <button
                              type="button"
                              onClick={() => handleSelectStrokeStep(idx)}
                              className={`w-full text-left px-2.5 py-1.5 rounded transition-colors ${
                                idx === activeStrokeIdx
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
                        ))}
                      </ol>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Penjelasan & Kosakata */}
          {courseTab === 'kanji' && selectedKanji ? (
            <div className="pt-3 border-t border-[#EBF0F6] space-y-2">
              {selectedKanji.mnemonic && (
                <>
                  <p className="text-xs text-[#68778C]">Penjelasan & Cara Mengingat</p>
                  <p className="text-sm text-[#1B2B40] leading-relaxed">
                    {selectedKanji.mnemonic}
                  </p>
                </>
              )}

              {selectedKanji.commonVocab && selectedKanji.commonVocab.length > 0 ? (
                <div className="pt-2 space-y-1.5">
                  <p className="text-xs font-semibold text-[#68778C]">
                    Kosakata Umum
                  </p>
                  <div className="divide-y divide-[#F1F4F9] border border-[#EBF0F6] rounded">
                    {selectedKanji.commonVocab.map((v, idx) => (
                      <div key={idx} className="px-3 py-2 text-xs">
                        <span className="font-jp font-semibold text-[#1B2B40]">
                          {v.word}
                        </span>{' '}
                        <span className="text-[#68778C]">({v.reading})</span>
                        <span className="text-[#3B4B5E]"> — {v.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="pt-1 text-xs text-[#68778C]">
                  <span>
                    Contoh kata:{' '}
                    <strong className="font-jp text-[#1B2B40]">
                      {selectedKanji.exampleWord}
                    </strong>{' '}
                    ({selectedKanji.exampleReading}) — {selectedKanji.exampleMeaning}
                  </span>
                </div>
              )}

              {selectedKanji.exampleSentences &&
                selectedKanji.exampleSentences.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-semibold text-[#68778C]">
                      Contoh Kalimat
                    </p>
                    <div className="space-y-2">
                      {selectedKanji.exampleSentences.map((ex, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded bg-[#F8FAFD] border border-[#EBF0F6] text-xs space-y-0.5"
                        >
                          <p className="font-jp font-semibold text-[#1B2B40]">
                            {ex.japanese}
                          </p>
                          <p className="text-[11px] text-[#68778C] font-mono-num">
                            {ex.romaji}
                          </p>
                          <p className="text-[#3B4B5E]">{ex.indonesian}</p>
                          {ex.note && (
                            <p className="text-[11px] text-[#68778C] pt-0.5">
                              {ex.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          ) : selectedKana ? (
            <div className="pt-4 border-t border-[#EBF0F6] space-y-2">
              <p className="text-xs text-[#68778C]">Tips mengingat bentuk</p>
              <p className="text-sm text-[#1B2B40] leading-relaxed">
                {selectedKana.mnemonic}
              </p>
              <div className="pt-1 text-xs text-[#68778C]">
                <span>
                  Contoh:{' '}
                  <strong className="font-jp text-[#1B2B40]">
                    {selectedKana.exampleWord}
                  </strong>{' '}
                  ({selectedKana.exampleReading}) — {selectedKana.exampleMeaning}
                </span>
              </div>
            </div>
          ) : null}
            </div>

            {/* Papan Latihan Menulis */}
            <div className="lg:col-span-5 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#EBF0F6] lg:pl-6 lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#1B2B40]">
                  Papan Latihan Menulis
                </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTraceGuide((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#68778C] hover:text-[#1B2B40] hover:bg-[#F1F4F9]"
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
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#68778C] hover:text-[#1B2B40] hover:bg-[#F1F4F9]"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Urungkan</span>
                </button>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-[#68778C] hover:text-[#1B2B40] hover:bg-[#F1F4F9]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>

            <div className="relative w-full aspect-square max-w-[260px] mx-auto border border-[#E2E7F0] bg-[#F8FAFD] overflow-hidden touch-none">
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none text-[#DCE3ED]"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
              </svg>

              {showTraceGuide && (
                strokeGuide ? (
                  <svg
                    viewBox="0 0 109 109"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    {strokeGuide.strokes.map((st, idx) => {
                      const isBaseDiacritic =
                        Boolean(selectedKana?.diacritic) && idx < baseStrokeCount;
                      return (
                        <path
                          key={`trace-${idx}`}
                          d={st.d}
                          transform={
                            isBaseDiacritic ? 'translate(-5, 4) scale(0.92)' : undefined
                          }
                          fill="none"
                          stroke="rgba(27, 43, 64, 0.14)"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}
                  </svg>
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center pointer-events-none select-none font-jp text-[150px] text-[#1B2B40]/10 leading-none"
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
      )}
    </div>
  );
};
