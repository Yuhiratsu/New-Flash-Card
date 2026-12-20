import { JlptLevel } from '../types/flashcard';
import { UnlockedLevelsMap } from './levelProgress';

export type AccessRole = 'guest' | 'user' | 'admin';

export interface AuthUserLike {
  id?: string | null;
  email?: string | null;
}

const FALLBACK_ADMIN_EMAIL = 'yuhirakumamoto@gmail.com';

export const GUEST_FREE_LEVELS: ReadonlySet<JlptLevel> = new Set<JlptLevel>([
  'N5',
  'N4',
]);

export const LOGIN_REQUIRED_LEVELS: ReadonlySet<JlptLevel> = new Set<JlptLevel>([
  'N3',
  'N2',
  'N1',
]);

export const ACCESS_MESSAGES = {
  levelN3ToN1:
    'Silakan login terlebih dahulu untuk mengakses materi dan kuis level N3–N1.',
  quizTier2Plus:
    'Silakan login terlebih dahulu untuk melanjutkan kuis ke Tingkat 2 dan seterusnya.',
  soalJlptComingSoon:
    'Fitur Soal JLPT sedang dalam proses penambahan soal. Coming Soon!',
} as const;

export function getAdminEmail(): string {
  const envEmail =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_ADMIN_EMAIL
      : undefined;
  if (typeof envEmail === 'string' && envEmail.trim().length > 0) {
    return envEmail.trim().toLowerCase();
  }
  return FALLBACK_ADMIN_EMAIL;
}

export function isAdminUser(user: AuthUserLike | null | undefined): boolean {
  if (!user?.email) return false;
  return user.email.trim().toLowerCase() === getAdminEmail();
}

export function getUserRole(user: AuthUserLike | null | undefined): AccessRole {
  if (!user) return 'guest';
  return isAdminUser(user) ? 'admin' : 'user';
}

export function isLoginRequiredLevel(level: JlptLevel): boolean {
  return LOGIN_REQUIRED_LEVELS.has(level);
}

/**
 * Pemeriksaan hak akses terpusat untuk level JLPT (dan tingkat kuis opsional).
 * - Admin: selalu diizinkan untuk semua level (N5-N1) dan semua tingkat (1-5).
 * - Guest: hanya boleh mengakses N5 & N4 untuk materi dasar (tier undefined) dan Kuis Tingkat 1.
 *          N3, N2, N1 (semua materi/kuis) serta N5/N4 Tingkat 2+ terkunci untuk Guest.
 * - User: boleh mengakses materi dan kuis N5-N1 (progres buka tingkat 2-5 tetap mengikuti aturan skor).
 */
export function canAccessLevel(
  user: AuthUserLike | null | undefined,
  level: JlptLevel,
  tier?: number
): boolean {
  if (isAdminUser(user)) {
    return true;
  }

  const isLoggedIn = Boolean(user);

  if (!isLoggedIn) {
    if (!GUEST_FREE_LEVELS.has(level)) {
      return false;
    }
    if (tier !== undefined && tier > 1) {
      return false;
    }
    return true;
  }

  // Pengguna terdaftar (User) melewati gerbang login untuk semua level N5-N1
  return true;
}

/**
 * Hak akses khusus bagian "Soal JLPT" (Simulasi/Latihan Soal JLPT).
 * - Guest & User biasa: DIKUNCI (Coming Soon).
 * - Admin: TERBUKA PENUH (Admin Preview / bypass).
 */
export function canAccessJlptExam(
  user: AuthUserLike | null | undefined
): boolean {
  return isAdminUser(user);
}

/**
 * Peta level JLPT yang dapat diakses pada materi & pemilih level.
 * - Guest: N5 & N4 terbuka, N3-N1 terkunci (wajib login).
 * - User & Admin: N5-N1 terbuka.
 */
export function getAccessibleLevelsMap(
  user: AuthUserLike | null | undefined
): UnlockedLevelsMap {
  return {
    N5: canAccessLevel(user, 'N5'),
    N4: canAccessLevel(user, 'N4'),
    N3: canAccessLevel(user, 'N3'),
    N2: canAccessLevel(user, 'N2'),
    N1: canAccessLevel(user, 'N1'),
  };
}

/**
 * Menghitung tingkat (tier) maksimal yang bisa dibuka pengguna untuk kategori kuis tertentu.
 * - Admin: semua tingkat 1-5 terbuka penuh.
 * - Guest: dibatasi maksimal Tingkat 1 (hanya untuk N5 & N4; 0 untuk N3-N1).
 * - User: mengikuti progres skor (unlockedTier 1..5).
 */
export function getEffectiveUnlockedTier(
  user: AuthUserLike | null | undefined,
  level: JlptLevel,
  progressUnlockedTier: number
): number {
  if (isAdminUser(user)) {
    return 5;
  }
  if (!user) {
    return GUEST_FREE_LEVELS.has(level) ? 1 : 0;
  }
  return Math.max(1, Math.min(5, progressUnlockedTier || 1));
}
