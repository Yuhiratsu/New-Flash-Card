export type AppRoute =
  | '/'
  | '/login'
  | '/about'
  | '/contact'
  | '/privacy-policy'
  | '/terms';

export const PUBLIC_TRUST_ROUTES: ReadonlySet<AppRoute> = new Set<AppRoute>([
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
]);

export const TRUST_NAV_LINKS: ReadonlyArray<{
  route: Exclude<AppRoute, '/' | '/login'>;
  label: string;
}> = [
  { route: '/about', label: 'Tentang Kami' },
  { route: '/contact', label: 'Kontak' },
  { route: '/privacy-policy', label: 'Kebijakan Privasi' },
  { route: '/terms', label: 'Ketentuan Layanan' },
];

export interface RouteSeoMeta {
  title: string;
  description: string;
}

export const ROUTE_SEO: Record<AppRoute, RouteSeoMeta> = {
  '/': {
    title: 'RETRY NIHONGO — Ayo Belajar Bersama!',
    description:
      'RETRY NIHONGO — Platform belajar bahasa Jepang mandiri dan interaktif untuk persiapan JLPT N5 hingga N1 dengan kartu flash, kanji, kosakata, konjugasi kata kerja, audio pelafalan, dan pelacakan progres.',
  },
  '/login': {
    title: 'Masuk atau Daftar Akun — RETRY NIHONGO',
    description:
      'Masuk ke akun RETRY NIHONGO Anda untuk membuka materi dan kuis JLPT N3 hingga N1, melanjutkan kuis tingkat lanjutan, serta menyimpan progres belajar dan XP.',
  },
  '/about': {
    title: 'Tentang Kami — RETRY NIHONGO',
    description:
      'Kenali misi, pengembang, metodologi belajar mandiri, dan cakupan materi JLPT N5 hingga N1 di platform pembelajaran bahasa Jepang RETRY NIHONGO.',
  },
  '/contact': {
    title: 'Kontak — RETRY NIHONGO',
    description:
      'Hubungi pengelola RETRY NIHONGO untuk pertanyaan materi JLPT, laporan bug, koreksi kosakata atau kanji, maupun masukan pengembangan platform.',
  },
  '/privacy-policy': {
    title: 'Kebijakan Privasi — RETRY NIHONGO',
    description:
      'Kebijakan Privasi resmi RETRY NIHONGO mengenai pengelolaan data akun, progres belajar, penggunaan cookie, Google AdSense, serta hak privasi pengguna.',
  },
  '/terms': {
    title: 'Ketentuan Layanan & Penyangkalan — RETRY NIHONGO',
    description:
      'Ketentuan Layanan, batasan hak cipta, aturan penggunaan yang wajar, dan penyangkalan resmi atas materi pembelajaran JLPT di RETRY NIHONGO.',
  },
};

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (
    cleaned === '/login' ||
    cleaned === '/about' ||
    cleaned === '/contact' ||
    cleaned === '/privacy-policy' ||
    cleaned === '/terms'
  ) {
    return cleaned;
  }
  return '/';
}

export function isPublicTrustRoute(route: AppRoute): boolean {
  return PUBLIC_TRUST_ROUTES.has(route);
}

function updateMetaTag(selector: string, content: string): void {
  if (typeof document === 'undefined') return;
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export function applyRouteSeo(route: AppRoute): void {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_SEO[route] ?? ROUTE_SEO['/'];
  document.title = meta.title;
  updateMetaTag('meta[name="description"]', meta.description);
  updateMetaTag('meta[property="og:title"]', meta.title);
  updateMetaTag('meta[property="og:description"]', meta.description);
}

export function syncTrailingSlashUrl(): AppRoute {
  if (typeof window === 'undefined') return '/';
  const normalized = normalizeRoute(window.location.pathname);
  if (window.location.pathname !== normalized && window.location.pathname !== '/') {
    try {
      window.history.replaceState(
        { route: normalized },
        '',
        `${normalized}${window.location.search}${window.location.hash}`
      );
    } catch {
      // Abaikan jika browser membatasi replaceState
    }
  }
  return normalized;
}
