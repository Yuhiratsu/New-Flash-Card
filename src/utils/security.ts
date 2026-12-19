import { Flashcard, JlptLevel, KanjiItem, StudySettings } from '../types/flashcard';
import {
  computeUnlockedLevels,
  DEFAULT_UNLOCKED_LEVELS,
  JLPT_LEVELS_ORDERED,
  QuizHistoryCategory,
  QuizHistoryEntry,
  SingleQuizScoresMap,
  TierProgressMap,
  UnlockedLevelsMap,
} from './levelProgress';

const LOCKOUT_STORAGE_KEY = 'kotonoha_adaptive_lockout_v1';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const OWNER_ACCOUNT_EMAIL = 'yuhirakumamoto@gmail.com';

export const ALL_JLPT_LEVELS_UNLOCKED: UnlockedLevelsMap = {
  N5: true,
  N4: true,
  N3: true,
  N2: true,
  N1: true,
};

export function isOwnerAccount(
  user: { email?: string | null } | null | undefined
): boolean {
  if (!user?.email) return false;
  return user.email.trim().toLowerCase() === OWNER_ACCOUNT_EMAIL;
}

export interface ValidationResult<T> {
  valid: boolean;
  value: T;
  corrupted: boolean;
}

export interface LockoutState {
  failures: number;
  lockedUntil: number;
}

type LockoutRecordMap = Record<string, LockoutState>;

function hasPrototypePollutionKeys(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => hasPrototypePollutionKeys(item));
  }
  const record = obj as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasPrototypePollutionKeys(record[key])) return true;
  }
  return false;
}

export function safeJsonParse<T>(raw: string | null): { ok: true; data: T } | { ok: false } {
  if (!raw || typeof raw !== 'string' || raw.length > 2_000_000) {
    return { ok: false };
  }
  try {
    const parsed = JSON.parse(raw) as T;
    if (hasPrototypePollutionKeys(parsed)) {
      return { ok: false };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false };
  }
}

export function sanitizePlainText(raw: string, maxLength = 200): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(raw: string, maxLength = 2000): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>`]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

export function validateContactFormPayload(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): {
  valid: boolean;
  sanitized?: { name: string; email: string; subject: string; message: string };
  error?: string;
} {
  const name = sanitizePlainText(input.name, 60);
  if (name.length < 2 || name.length > 60) {
    return {
      valid: false,
      error: 'Nama pengirim harus terdiri dari 2 hingga 60 karakter.',
    };
  }

  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return {
      valid: false,
      error: emailCheck.error || 'Format alamat email tidak valid.',
    };
  }

  const subject = sanitizePlainText(input.subject, 100);
  if (subject.length < 3 || subject.length > 100) {
    return {
      valid: false,
      error: 'Subjek pesan harus terdiri dari 3 hingga 100 karakter.',
    };
  }

  const message = sanitizeMultilineText(input.message, 2000);
  if (message.length < 10 || message.length > 2000) {
    return {
      valid: false,
      error: 'Isi pesan harus terdiri dari 10 hingga 2000 karakter.',
    };
  }

  return {
    valid: true,
    sanitized: {
      name,
      email: emailCheck.normalized,
      subject,
      message,
    },
  };
}

export function getConfiguredContactEmail(): string | null {
  const raw = import.meta.env.VITE_CONTACT_EMAIL;
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const check = validateEmailAddress(raw);
  return check.valid ? check.normalized : null;
}

export function sanitizeDisplayName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[^a-zA-Z0-9\u00C0-\u024F\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30);
}

export function validateDisplayName(raw: string): {
  valid: boolean;
  sanitized: string;
  error?: string;
} {
  const cleaned = sanitizeDisplayName(raw);
  if (cleaned.length < 2) {
    return {
      valid: false,
      sanitized: cleaned,
      error: 'Nama tampilan minimal 2 karakter (hanya huruf, angka, dan spasi).',
    };
  }
  if (cleaned.length > 30) {
    return {
      valid: false,
      sanitized: cleaned.slice(0, 30),
      error: 'Nama tampilan maksimal 30 karakter.',
    };
  }
  return { valid: true, sanitized: cleaned };
}

export function validateEmailAddress(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().toLowerCase();
  if (!normalized) {
    return { valid: false, normalized, error: 'Alamat email wajib diisi.' };
  }
  if (normalized.length > 254) {
    return { valid: false, normalized, error: 'Alamat email terlalu panjang.' };
  }
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  if (!emailRegex.test(normalized)) {
    return { valid: false, normalized, error: 'Format alamat email tidak valid.' };
  }
  return { valid: true, normalized };
}

export function validatePasswordInput(raw: string): {
  valid: boolean;
  error?: string;
} {
  if (raw.length < 6) {
    return { valid: false, error: 'Password minimal 6 karakter.' };
  }
  if (raw.length > 128) {
    return { valid: false, error: 'Password maksimal 128 karakter.' };
  }
  return { valid: true };
}

// ==================== ADAPTIVE LOCKOUT / EXPONENTIAL BACKOFF ====================

function getBackoffSeconds(failures: number): number {
  if (failures < 3) return 0;
  if (failures === 3) return 15;
  if (failures === 4) return 30;
  if (failures === 5) return 60;
  if (failures === 6) return 120;
  return 300; // 7x+ gagal = 5 menit
}

function readLockoutMap(): LockoutRecordMap {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = safeJsonParse<unknown>(raw);
    if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null || Array.isArray(parsed.data)) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return {};
    }
    const clean: LockoutRecordMap = {};
    const now = Date.now();
    for (const [k, v] of Object.entries(parsed.data as Record<string, unknown>)) {
      if (typeof k !== 'string' || k.length > 48 || !v || typeof v !== 'object') continue;
      const item = v as Record<string, unknown>;
      const failures = Number(item.failures);
      const lockedUntil = Number(item.lockedUntil);
      if (
        Number.isInteger(failures) &&
        failures >= 0 &&
        failures <= 100 &&
        Number.isFinite(lockedUntil) &&
        lockedUntil >= 0 &&
        lockedUntil <= now + 3_600_000
      ) {
        clean[k] = { failures, lockedUntil };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeLockoutMap(map: LockoutRecordMap): void {
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Abaikan jika penyimpanan dibatasi browser
  }
}

export function getLockoutRemainingSeconds(actionKey: string): number {
  const map = readLockoutMap();
  const state = map[actionKey];
  if (!state) return 0;
  const remainingMs = state.lockedUntil - Date.now();
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

export function recordAdaptiveFailure(actionKey: string): {
  failures: number;
  cooldownSeconds: number;
} {
  const map = readLockoutMap();
  const prev = map[actionKey]?.failures ?? 0;
  const nextFailures = Math.min(100, prev + 1);
  const cooldownSeconds = getBackoffSeconds(nextFailures);
  map[actionKey] = {
    failures: nextFailures,
    lockedUntil: cooldownSeconds > 0 ? Date.now() + cooldownSeconds * 1000 : 0,
  };
  writeLockoutMap(map);
  return { failures: nextFailures, cooldownSeconds };
}

export function resetAdaptiveLockout(actionKey: string): void {
  const map = readLockoutMap();
  if (actionKey in map) {
    delete map[actionKey];
    writeLockoutMap(map);
  }
}

export function formatCountdownMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ==================== VALIDASI INTEGRITAS PENYIMPANAN LOKAL ====================

const VALID_JLPT_SET = new Set<string>(JLPT_LEVELS_ORDERED);
const VALID_CATEGORIES = new Set<string>(['kanji', 'vocab', 'listening', 'verb']);

export function validateTierProgressStorage(raw: string | null): ValidationResult<TierProgressMap> {
  if (!raw) return { valid: true, value: {}, corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null || Array.isArray(parsed.data)) {
    return { valid: false, value: {}, corrupted: true };
  }

  const out: TierProgressMap = {};
  for (const [key, entry] of Object.entries(parsed.data as Record<string, unknown>)) {
    if (!/^(kanji|vocab|verb):(N5|N4|N3|N2|N1)$/.test(key)) {
      return { valid: false, value: {}, corrupted: true };
    }
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return { valid: false, value: {}, corrupted: true };
    }
    const obj = entry as Record<string, unknown>;
    const unlockedTier = Number(obj.unlockedTier);
    if (!Number.isInteger(unlockedTier) || unlockedTier < 1 || unlockedTier > 5) {
      return { valid: false, value: {}, corrupted: true };
    }
    if (!obj.bestScores || typeof obj.bestScores !== 'object' || Array.isArray(obj.bestScores)) {
      return { valid: false, value: {}, corrupted: true };
    }
    const cleanScores: Record<number, number> = {};
    for (const [tierStr, scoreVal] of Object.entries(obj.bestScores as Record<string, unknown>)) {
      const tierNum = Number(tierStr);
      const score = Number(scoreVal);
      if (
        !Number.isInteger(tierNum) ||
        tierNum < 1 ||
        tierNum > 5 ||
        !Number.isFinite(score) ||
        score < 0 ||
        score > 100
      ) {
        return { valid: false, value: {}, corrupted: true };
      }
      cleanScores[tierNum] = Math.round(score);
    }

    // Pastikan unlockedTier konsisten dengan skor lulus (>= 85)
    let expectedMaxUnlocked = 1;
    for (let t = 1; t < 5; t++) {
      if ((cleanScores[t] ?? 0) >= 85) {
        expectedMaxUnlocked = t + 1;
      } else {
        break;
      }
    }
    if (unlockedTier > expectedMaxUnlocked) {
      return { valid: false, value: {}, corrupted: true };
    }

    out[key] = {
      unlockedTier,
      bestScores: cleanScores,
    };
  }

  return { valid: true, value: out, corrupted: false };
}

export function validateSingleQuizScoresStorage(raw: string | null): ValidationResult<SingleQuizScoresMap> {
  if (!raw) return { valid: true, value: {}, corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null || Array.isArray(parsed.data)) {
    return { valid: false, value: {}, corrupted: true };
  }

  const out: SingleQuizScoresMap = {};
  for (const [key, val] of Object.entries(parsed.data as Record<string, unknown>)) {
    if (!/^(listening|verb):(N5|N4|N3|N2|N1)$/.test(key)) {
      return { valid: false, value: {}, corrupted: true };
    }
    const score = Number(val);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return { valid: false, value: {}, corrupted: true };
    }
    out[key] = Math.round(score);
  }

  return { valid: true, value: out, corrupted: false };
}

export function validateUnlockedLevelsStorage(
  raw: string | null,
  tierProgress: TierProgressMap,
  singleScores: SingleQuizScoresMap
): ValidationResult<UnlockedLevelsMap> {
  const computed = computeUnlockedLevels(tierProgress, singleScores, DEFAULT_UNLOCKED_LEVELS);
  if (!raw) return { valid: true, value: computed, corrupted: false };

  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null || Array.isArray(parsed.data)) {
    return { valid: false, value: computed, corrupted: true };
  }

  const obj = parsed.data as Record<string, unknown>;
  for (const lvl of JLPT_LEVELS_ORDERED) {
    if (typeof obj[lvl] !== 'boolean') {
      return { valid: false, value: computed, corrupted: true };
    }
    // Deteksi manipulasi jika level lebih tinggi terbuka tanpa memenuhi syarat skor
    if (obj[lvl] === true && !computed[lvl]) {
      return { valid: false, value: computed, corrupted: true };
    }
  }

  return { valid: true, value: computed, corrupted: false };
}

export function validateQuizHistoryStorage(raw: string | null): ValidationResult<QuizHistoryEntry[]> {
  if (!raw) return { valid: true, value: [], corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || !Array.isArray(parsed.data)) {
    return { valid: false, value: [], corrupted: true };
  }

  const now = Date.now();
  const out: QuizHistoryEntry[] = [];
  for (const item of parsed.data.slice(-100)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, value: [], corrupted: true };
    }
    const row = item as Record<string, unknown>;
    const id = typeof row.id === 'string' ? sanitizePlainText(row.id, 64) : '';
    const timestamp = Number(row.timestamp);
    const category = String(row.category || '');
    const level = String(row.level || '');
    const totalQuestions = Number(row.totalQuestions);
    const correctCount = Number(row.correctCount);
    const scorePercent = Number(row.scorePercent);
    const passed = row.passed;

    if (
      !id ||
      !Number.isFinite(timestamp) ||
      timestamp <= 0 ||
      timestamp > now + 120_000 ||
      !VALID_CATEGORIES.has(category) ||
      !VALID_JLPT_SET.has(level) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions < 1 ||
      totalQuestions > 500 ||
      !Number.isInteger(correctCount) ||
      correctCount < 0 ||
      correctCount > totalQuestions ||
      !Number.isFinite(scorePercent) ||
      scorePercent < 0 ||
      scorePercent > 100 ||
      typeof passed !== 'boolean'
    ) {
      return { valid: false, value: [], corrupted: true };
    }

    const expectedPercent = Math.floor((correctCount * 100) / totalQuestions);
    if (Math.abs(scorePercent - expectedPercent) > 1) {
      return { valid: false, value: [], corrupted: true };
    }

    let tier: number | undefined;
    if (row.tier !== undefined) {
      const t = Number(row.tier);
      if (!Number.isInteger(t) || t < 1 || t > 5) {
        return { valid: false, value: [], corrupted: true };
      }
      tier = t;
    }

    out.push({
      id,
      timestamp,
      category: category as QuizHistoryCategory,
      level: level as JlptLevel,
      tier,
      scorePercent,
      correctCount,
      totalQuestions,
      passed,
    });
  }

  return { valid: true, value: out, corrupted: false };
}

export function validateStarsStorage(raw: string | null): ValidationResult<number> {
  if (!raw) return { valid: true, value: 0, corrupted: false };
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0 || num > 1_000_000) {
    return { valid: false, value: 0, corrupted: true };
  }
  return { valid: true, value: num, corrupted: false };
}

export function validateSettingsStorage(
  raw: string | null,
  defaults: StudySettings
): ValidationResult<StudySettings> {
  if (!raw) return { valid: true, value: defaults, corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null || Array.isArray(parsed.data)) {
    return { valid: false, value: defaults, corrupted: true };
  }
  const obj = parsed.data as Record<string, unknown>;
  const keys: Array<keyof StudySettings> = [
    'showFurigana',
    'showRomaji',
    'showPitchAccent',
    'slowAudio',
    'soundEffects',
  ];
  const merged: StudySettings = { ...defaults };
  for (const key of keys) {
    if (key in obj) {
      if (typeof obj[key] !== 'boolean') {
        return { valid: false, value: defaults, corrupted: true };
      }
      merged[key] = obj[key] as boolean;
    }
  }
  return { valid: true, value: merged, corrupted: false };
}

export function validateCustomKanjiStorage(raw: string | null): ValidationResult<KanjiItem[]> {
  if (!raw) return { valid: true, value: [], corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || !Array.isArray(parsed.data)) {
    return { valid: false, value: [], corrupted: true };
  }
  const out: KanjiItem[] = [];
  for (const item of parsed.data.slice(0, 500)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, value: [], corrupted: true };
    }
    const k = item as Record<string, unknown>;
    if (
      typeof k.kanji !== 'string' ||
      !VALID_JLPT_SET.has(String(k.level || '')) ||
      typeof k.meaning !== 'string' ||
      typeof k.strokes !== 'number'
    ) {
      return { valid: false, value: [], corrupted: true };
    }
    out.push({
      ...(item as KanjiItem),
      kanji: sanitizePlainText(k.kanji, 8),
      meaning: sanitizePlainText(k.meaning, 120),
    });
  }
  return { valid: true, value: out, corrupted: false };
}

export function validateFlashcardsStorage(
  raw: string | null,
  initialDecks: Flashcard[]
): ValidationResult<Flashcard[]> {
  if (!raw) return { valid: true, value: initialDecks, corrupted: false };
  const parsed = safeJsonParse<unknown>(raw);
  if (!parsed.ok || !Array.isArray(parsed.data) || parsed.data.length === 0) {
    return { valid: false, value: initialDecks, corrupted: true };
  }
  const clean: Flashcard[] = [];
  for (const item of parsed.data) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, value: initialDecks, corrupted: true };
    }
    const c = item as Record<string, unknown>;
    if (
      typeof c.id !== 'string' ||
      typeof c.japanese !== 'string' ||
      typeof c.meaning !== 'string' ||
      !c.example ||
      typeof c.example !== 'object'
    ) {
      return { valid: false, value: initialDecks, corrupted: true };
    }
    const card = item as Flashcard;
    clean.push(
      card.id === 'jp-33' && card.level === 'JLPT N5'
        ? { ...card, level: 'JLPT N4' }
        : card
    );
  }
  const existingIds = new Set(clean.map((c) => c.id));
  const missing = initialDecks.filter((c) => !existingIds.has(c.id));
  return {
    valid: true,
    value: missing.length > 0 ? [...clean, ...missing] : clean,
    corrupted: false,
  };
}

// ==================== VALIDASI PENGIRIMAN SKOR KUIS ====================

export interface QuizSubmissionPayload {
  category: QuizHistoryCategory;
  level: JlptLevel;
  tier?: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
}

export function validateQuizSubmission(payload: QuizSubmissionPayload): {
  valid: boolean;
  sanitized?: QuizSubmissionPayload & { scorePercent: number };
} {
  if (!VALID_CATEGORIES.has(payload.category) || !VALID_JLPT_SET.has(payload.level)) {
    return { valid: false };
  }

  const totalQuestions = Math.floor(Number(payload.totalQuestions));
  const correctCount = Math.floor(Number(payload.correctCount));
  const durationSeconds = Math.round(Number(payload.durationSeconds));

  if (
    !Number.isInteger(totalQuestions) ||
    totalQuestions < 1 ||
    totalQuestions > 500 ||
    !Number.isInteger(correctCount) ||
    correctCount < 0 ||
    correctCount > totalQuestions
  ) {
    return { valid: false };
  }

  // Durasi wajar: minimal 1 detik, maksimal 2 jam (7200 detik)
  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 1 ||
    durationSeconds > 7200
  ) {
    return { valid: false };
  }

  if (payload.tier !== undefined) {
    const tier = Math.floor(Number(payload.tier));
    if (!Number.isInteger(tier) || tier < 1 || tier > 5) {
      return { valid: false };
    }
  }

  const scorePercent = Math.max(
    0,
    Math.min(100, Math.floor((correctCount * 100) / totalQuestions))
  );

  return {
    valid: true,
    sanitized: {
      ...payload,
      correctCount,
      totalQuestions,
      durationSeconds,
      scorePercent,
    },
  };
}

// ==================== PESAN ERROR AMAN & DETEKSI SESI RUSAK ====================

export function isAuthSessionInvalidError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as Record<string, unknown>;
  const status = Number(record.status ?? record.code);
  const message = String(record.message ?? '').toLowerCase();

  if (status === 401 || status === 403) return true;
  if (
    message.includes('jwt expired') ||
    message.includes('invalid jwt') ||
    message.includes('token has expired') ||
    message.includes('refresh_token_not_found') ||
    message.includes('invalid refresh token') ||
    message.includes('session_not_found') ||
    message.includes('user from sub claim in jwt does not exist')
  ) {
    return true;
  }
  return false;
}

export function toSafeIndonesianError(
  err: unknown,
  context: 'auth' | 'sync' | 'contact' = 'auth'
): string {
  const rawMessage =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '')
      : typeof err === 'string'
        ? err
        : '';

  const lower = rawMessage.toLowerCase();

  if (context === 'contact') {
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'Terlalu banyak pengiriman pesan. Silakan tunggu sebentar sebelum mencoba lagi.';
    }
    if (
      lower.includes('network') ||
      lower.includes('failed to fetch') ||
      lower.includes('fetch')
    ) {
      return 'Gagal terhubung ke server. Periksa koneksi internet Anda lalu coba kirim kembali.';
    }
    return 'Pesan belum dapat dikirim saat ini. Silakan periksa isian Anda dan coba beberapa saat lagi.';
  }

  if (context === 'auth') {
    if (lower.includes('invalid login credentials')) {
      return 'Email atau password salah. Silakan periksa kembali.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Email belum dikonfirmasi. Silakan cek kotak masuk email Anda terlebih dahulu.';
    }
    if (
      lower.includes('user already registered') ||
      lower.includes('already been registered')
    ) {
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.';
    }
    if (lower.includes('password should be at least 6')) {
      return 'Password minimal harus terdiri dari 6 karakter.';
    }
    if (
      lower.includes('unable to validate email') ||
      lower.includes('invalid email')
    ) {
      return 'Format alamat email tidak valid.';
    }
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat lalu coba lagi.';
    }
    if (
      lower.includes('network') ||
      lower.includes('failed to fetch') ||
      lower.includes('fetch')
    ) {
      return 'Gagal terhubung ke server autentikasi. Periksa koneksi internet Anda.';
    }
    return 'Permintaan akun tidak dapat diproses saat ini. Silakan coba lagi.';
  }

  if (isAuthSessionInvalidError(err)) {
    return 'Sesi akun Anda telah berakhir. Silakan masuk kembali.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Koneksi ke server sedang terganggu. Progres akan disinkronkan saat koneksi pulih.';
  }
  return 'Gagal menyinkronkan data belajar. Silakan coba beberapa saat lagi.';
}
