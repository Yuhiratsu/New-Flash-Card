import { KanjiItem } from '../types/flashcard';

export interface StrokePoint {
  x: number;
  y: number;
}

export interface KanjiCheckResult {
  isMatch: boolean;
  similarity: number; // 0..100
  feedback: string;
}

const GRID_SIZE = 48;
const DRAW_BOX = 38; // Area isi di dalam grid 48x48 (padding 5px di tiap sisi)
const RASTER_SIZE = 160;
const TOLERANCE_RADIUS = 3.3;

interface RasterFeatures {
  mask: Uint8Array; // 1 = tinta, 0 = kosong
  inkCount: number;
  zones: Float32Array; // 4x4 = 16 blok densitas ternormalisasi
}

function getStrokeLength(strokes: StrokePoint[][]): number {
  let total = 0;
  for (const stroke of strokes) {
    for (let i = 1; i < stroke.length; i++) {
      const dx = stroke[i].x - stroke[i - 1].x;
      const dy = stroke[i].y - stroke[i - 1].y;
      total += Math.hypot(dx, dy);
    }
  }
  return total;
}

function findBoundingBox(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  alphaThreshold = 50
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const alpha = data[rowOffset + x * 4 + 3];
      if (alpha >= alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}

function normalizeCanvasToFeatures(
  sourceCanvas: HTMLCanvasElement
): RasterFeatures | null {
  const srcCtx = sourceCanvas.getContext('2d');
  if (!srcCtx) return null;

  const { width, height } = sourceCanvas;
  const imgData = srcCtx.getImageData(0, 0, width, height);
  const bbox = findBoundingBox(imgData.data, width, height, 48);
  if (!bbox) return null;

  const bw = Math.max(1, bbox.maxX - bbox.minX + 1);
  const bh = Math.max(1, bbox.maxY - bbox.minY + 1);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = GRID_SIZE;
  normCanvas.height = GRID_SIZE;
  const normCtx = normCanvas.getContext('2d');
  if (!normCtx) return null;

  const scale = DRAW_BOX / Math.max(bw, bh);
  const destW = bw * scale;
  const destH = bh * scale;
  const destX = (GRID_SIZE - destW) / 2;
  const destY = (GRID_SIZE - destH) / 2;

  normCtx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
  normCtx.imageSmoothingEnabled = true;
  normCtx.drawImage(
    sourceCanvas,
    bbox.minX,
    bbox.minY,
    bw,
    bh,
    destX,
    destY,
    destW,
    destH
  );

  const normData = normCtx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const mask = new Uint8Array(GRID_SIZE * GRID_SIZE);
  const zones = new Float32Array(16);
  let inkCount = 0;

  for (let y = 0; y < GRID_SIZE; y++) {
    const zy = Math.min(3, Math.floor((y * 4) / GRID_SIZE));
    for (let x = 0; x < GRID_SIZE; x++) {
      const idx = y * GRID_SIZE + x;
      const alpha = normData[idx * 4 + 3];
      if (alpha >= 45) {
        mask[idx] = 1;
        inkCount++;
        const zx = Math.min(3, Math.floor((x * 4) / GRID_SIZE));
        zones[zy * 4 + zx] += 1;
      }
    }
  }

  if (inkCount === 0) return null;

  let zoneNorm = 0;
  for (let i = 0; i < 16; i++) {
    zoneNorm += zones[i] * zones[i];
  }
  const denom = Math.sqrt(zoneNorm) || 1;
  for (let i = 0; i < 16; i++) {
    zones[i] /= denom;
  }

  return { mask, inkCount, zones };
}

function rasterizeUserStrokes(
  strokes: StrokePoint[][],
  canvasWidth: number,
  canvasHeight: number
): RasterFeatures | null {
  const canvas = document.createElement('canvas');
  canvas.width = RASTER_SIZE;
  canvas.height = RASTER_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const sx = RASTER_SIZE / canvasWidth;
  const sy = RASTER_SIZE / canvasHeight;

  ctx.clearRect(0, 0, RASTER_SIZE, RASTER_SIZE);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const pts of strokes) {
    if (pts.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(pts[0].x * sx, pts[0].y * sy);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x * sx, pts[i].y * sy);
    }
    ctx.stroke();
  }

  return normalizeCanvasToFeatures(canvas);
}

const refFeatureCache = new Map<string, RasterFeatures>();

function rasterizeReferenceKanji(kanji: string): RasterFeatures | null {
  const cached = refFeatureCache.get(kanji);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = RASTER_SIZE;
  canvas.height = RASTER_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, RASTER_SIZE, RASTER_SIZE);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 112px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
  ctx.fillText(kanji, RASTER_SIZE / 2, RASTER_SIZE / 2);

  const features = normalizeCanvasToFeatures(canvas);
  if (features) {
    refFeatureCache.set(kanji, features);
  }
  return features;
}

// Chamfer distance transform dua-arah cepat pada grid 48x48
function computeDistanceMap(mask: Uint8Array): Float32Array {
  const INF = 1e6;
  const dist = new Float32Array(GRID_SIZE * GRID_SIZE);

  for (let i = 0; i < dist.length; i++) {
    dist[i] = mask[i] ? 0 : INF;
  }

  // Pass maju (kiri-atas ke kanan-bawah)
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const idx = y * GRID_SIZE + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[idx - 1] + 1);
      if (y > 0) d = Math.min(d, dist[idx - GRID_SIZE] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[idx - GRID_SIZE - 1] + 1.414);
      if (x < GRID_SIZE - 1 && y > 0) d = Math.min(d, dist[idx - GRID_SIZE + 1] + 1.414);
      dist[idx] = d;
    }
  }

  // Pass mundur (kanan-bawah ke kiri-atas)
  for (let y = GRID_SIZE - 1; y >= 0; y--) {
    for (let x = GRID_SIZE - 1; x >= 0; x--) {
      const idx = y * GRID_SIZE + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x < GRID_SIZE - 1) d = Math.min(d, dist[idx + 1] + 1);
      if (y < GRID_SIZE - 1) d = Math.min(d, dist[idx + GRID_SIZE] + 1);
      if (x < GRID_SIZE - 1 && y < GRID_SIZE - 1) {
        d = Math.min(d, dist[idx + GRID_SIZE + 1] + 1.414);
      }
      if (x > 0 && y < GRID_SIZE - 1) {
        d = Math.min(d, dist[idx + GRID_SIZE - 1] + 1.414);
      }
      dist[idx] = d;
    }
  }

  return dist;
}

function scoreFeatures(
  user: RasterFeatures,
  userDistMap: Float32Array,
  ref: RasterFeatures
): {
  shapeScore: number;
  precision: number;
  recall: number;
} {
  const refDistMap = computeDistanceMap(ref.mask);

  let userHits = 0;
  let userDistSum = 0;
  for (let i = 0; i < user.mask.length; i++) {
    if (user.mask[i]) {
      const d = refDistMap[i];
      userDistSum += d;
      if (d <= TOLERANCE_RADIUS) userHits++;
    }
  }

  let refHits = 0;
  let refDistSum = 0;
  for (let i = 0; i < ref.mask.length; i++) {
    if (ref.mask[i]) {
      const d = userDistMap[i];
      refDistSum += d;
      if (d <= TOLERANCE_RADIUS) refHits++;
    }
  }

  const precision = userHits / Math.max(1, user.inkCount);
  const recall = refHits / Math.max(1, ref.inkCount);
  const softF1 = (2 * precision * recall) / Math.max(1e-6, precision + recall);

  const meanDist =
    (userDistSum / Math.max(1, user.inkCount) +
      refDistSum / Math.max(1, ref.inkCount)) *
    0.5;
  const chamferScore = Math.exp(-meanDist / 3.2);

  let zoneCosine = 0;
  for (let i = 0; i < 16; i++) {
    zoneCosine += user.zones[i] * ref.zones[i];
  }

  const shapeScore = 0.45 * softF1 + 0.35 * chamferScore + 0.2 * zoneCosine;
  return { shapeScore, precision, recall };
}

export function evaluateKanjiDrawing({
  strokes,
  canvasWidth,
  canvasHeight,
  target,
  candidatePool = [],
}: {
  strokes: StrokePoint[][];
  canvasWidth: number;
  canvasHeight: number;
  target: KanjiItem;
  candidatePool?: KanjiItem[];
}): KanjiCheckResult {
  const strokeLength = getStrokeLength(strokes);
  if (strokes.length === 0 || strokeLength < 20) {
    return {
      isMatch: false,
      similarity: 0,
      feedback: 'Tulisan terlalu pendek atau belum jelas.',
    };
  }

  const uStrokes = strokes.length;
  const tStrokes = target.strokes;

  if (tStrokes === 1 && uStrokes > 2) {
    return {
      isMatch: false,
      similarity: 20,
      feedback: `Jumlah goresan tidak sesuai (${uStrokes} goresan, seharusnya 1 goresan).`,
    };
  }

  if (tStrokes >= 3) {
    const minStrokes = Math.max(2, Math.floor(tStrokes * 0.45));
    const maxStrokes = Math.ceil(tStrokes * 1.75) + 2;
    if (uStrokes < minStrokes || uStrokes > maxStrokes) {
      return {
        isMatch: false,
        similarity: 25,
        feedback: `Jumlah goresan belum sesuai (${uStrokes} dari ${tStrokes} goresan).`,
      };
    }
  } else if (tStrokes === 2 && uStrokes > 4) {
    return {
      isMatch: false,
      similarity: 25,
      feedback: `Jumlah goresan terlalu banyak (${uStrokes} dari ${tStrokes} goresan).`,
    };
  }

  const userFeatures = rasterizeUserStrokes(strokes, canvasWidth, canvasHeight);
  const targetFeatures = rasterizeReferenceKanji(target.kanji);

  if (!userFeatures || !targetFeatures) {
    return {
      isMatch: false,
      similarity: 0,
      feedback: 'Gagal memproses gambar kanji.',
    };
  }

  const userDistMap = computeDistanceMap(userFeatures.mask);
  const targetMetrics = scoreFeatures(userFeatures, userDistMap, targetFeatures);

  const strokeDiffRatio = Math.abs(uStrokes - tStrokes) / Math.max(1, tStrokes);
  const strokeFactor =
    strokeDiffRatio <= 0.35
      ? 1.0
      : Math.max(0.75, 1.0 - (strokeDiffRatio - 0.35) * 0.4);

  const finalScore = targetMetrics.shapeScore * strokeFactor;
  const similarity = Math.round(Math.min(100, Math.max(0, finalScore * 100)));

  // Cek apakah tulisan lebih mirip dengan kanji lain di level ini
  let bestOther: { kanji: string; score: number } | null = null;
  for (const candidate of candidatePool) {
    if (candidate.kanji === target.kanji) continue;
    if (Math.abs(candidate.strokes - uStrokes) > 4) continue;
    const refFeat = rasterizeReferenceKanji(candidate.kanji);
    if (!refFeat) continue;
    const otherMetrics = scoreFeatures(userFeatures, userDistMap, refFeat);
    const otherStrokeDiff =
      Math.abs(uStrokes - candidate.strokes) / Math.max(1, candidate.strokes);
    const otherStrokeFactor =
      otherStrokeDiff <= 0.35
        ? 1.0
        : Math.max(0.75, 1.0 - (otherStrokeDiff - 0.35) * 0.4);
    const otherScore = otherMetrics.shapeScore * otherStrokeFactor;
    if (!bestOther || otherScore > bestOther.score) {
      bestOther = { kanji: candidate.kanji, score: otherScore };
    }
  }

  if (bestOther && bestOther.score > finalScore + 0.08 && bestOther.score >= 0.58) {
    return {
      isMatch: false,
      similarity,
      feedback: `Tulisan lebih menyerupai kanji "${bestOther.kanji}" daripada "${target.kanji}".`,
    };
  }

  const passed =
    finalScore >= 0.56 &&
    targetMetrics.precision >= 0.5 &&
    targetMetrics.recall >= 0.5;

  if (passed) {
    return {
      isMatch: true,
      similarity,
      feedback: `Cocok dengan kanji "${target.kanji}" (${similarity}% kemiripan).`,
    };
  }

  return {
    isMatch: false,
    similarity,
    feedback:
      targetMetrics.recall < 0.5
        ? `Bentuk kanji "${target.kanji}" belum lengkap (${similarity}% kemiripan).`
        : `Bentuk tulisan belum sesuai dengan kanji "${target.kanji}" (${similarity}% kemiripan).`,
  };
}
