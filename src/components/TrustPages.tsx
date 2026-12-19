import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { AppRoute } from '../utils/router';
import {
  formatCountdownMMSS,
  getConfiguredContactEmail,
  toSafeIndonesianError,
  validateContactFormPayload,
} from '../utils/security';
import { PublicPageLayout } from './PublicPageLayout';

const POLICY_EFFECTIVE_DATE = '20 Desember 2026';
const CONTACT_COOLDOWN_STORAGE_KEY = 'kotonoha_contact_cooldown_v1';
const CONTACT_COOLDOWN_SECONDS = 60;

function readContactCooldownRemaining(): number {
  try {
    const raw = localStorage.getItem(CONTACT_COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const lockedUntil = Number(raw);
    if (!Number.isFinite(lockedUntil)) {
      localStorage.removeItem(CONTACT_COOLDOWN_STORAGE_KEY);
      return 0;
    }
    const diff = lockedUntil - Date.now();
    if (diff <= 0) {
      localStorage.removeItem(CONTACT_COOLDOWN_STORAGE_KEY);
      return 0;
    }
    return Math.min(CONTACT_COOLDOWN_SECONDS, Math.ceil(diff / 1000));
  } catch {
    return 0;
  }
}

function saveContactCooldown(seconds: number): void {
  try {
    localStorage.setItem(
      CONTACT_COOLDOWN_STORAGE_KEY,
      String(Date.now() + seconds * 1000)
    );
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser
  }
}

interface TrustPageProps {
  onNavigate: (route: AppRoute) => void;
}

function InlineRouteLink({
  route,
  label,
  onNavigate,
}: {
  route: AppRoute;
  label: string;
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <a
      href={route}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onNavigate(route);
      }}
      className="font-semibold text-[#1D3B5E] underline underline-offset-4 decoration-[#E5B347] hover:text-[#142942]"
    >
      {label}
    </a>
  );
}

function ExternalPolicyLink({ href, label }: { href: string; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-medium text-[#1D3B5E] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#1D3B5E] break-all"
    >
      <span>{label || href}</span>
      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

/* ============================================================================
 * 1. HALAMAN TENTANG KAMI (/about)
 * ==========================================================================*/
export const AboutPage: React.FC<TrustPageProps> = ({ onNavigate }) => {
  return (
    <PublicPageLayout
      currentRoute="/about"
      onNavigate={onNavigate}
      eyebrow="Tentang Platform"
      title="Tentang RETRY NIHONGO"
      subtitle="Platform belajar bahasa Jepang mandiri berbahasa Indonesia yang dirancang terstruktur untuk persiapan JLPT N5 hingga N1."
    >
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          Misi dan Tujuan Kami
        </h2>
        <p>
          <strong>RETRY NIHONGO</strong> (diakses melalui{' '}
          <span className="font-medium text-[#1D3B5E]">
            https://retry-nihongo.pages.dev
          </span>
          ) hadir untuk membantu pembelajar bahasa Jepang di Indonesia agar
          dapat berlatih secara mandiri, konsisten, dan terukur dari tingkat
          dasar hingga tingkat lanjut. Kami percaya bahwa penguasaan bahasa
          Jepang bukan soal hafalan sesaat, melainkan hasil dari pengulangan
          bertahap, pemahaman pola perubahan kata, dan evaluasi diri yang rutin.
        </p>
        <p>
          Nama <em>&ldquo;RETRY&rdquo;</em> (<span className="font-jp">リトライ</span>)
          mencerminkan semangat mencoba kembali setiap kali menemui kesulitan
          saat menghafal Kanji, memahami partikel, atau membedakan konjugasi kata
          kerja.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          Pengembang dan Pengelola Independen
        </h2>
        <p>
          RETRY NIHONGO dikembangkan, dikelola, dan dipelihara secara independen
          oleh <strong>Yuhiratsu</strong> sebagai proyek edukasi web berbahasa
          Indonesia. Seluruh pembaruan materi kosakata, penyesuaian kuis, dan
          peningkatan fitur teknis dikerjakan secara langsung untuk memastikan
          kualitas materi tetap rapi, akurat, dan bebas dari gangguan antarmuka
          yang membingungkan.
        </p>
        <div className="rounded-xl bg-[#FAFBFD] border border-[#E2E7F0] p-4 text-sm text-[#43556D]">
          <p className="font-semibold text-[#1D3B5E] mb-1">
            Catatan Independensi (Non-Afiliasi Resmi)
          </p>
          <p>
            RETRY NIHONGO adalah platform pembelajaran independen dan{' '}
            <strong>
              tidak berafiliasi, tidak disponsori, dan tidak mewakili
            </strong>{' '}
            <em>The Japan Foundation</em>,{' '}
            <em>Japan Educational Exchanges and Services (JEES)</em>, maupun
            penyelenggara resmi ujian JLPT (<em>Japanese-Language Proficiency Test</em>).
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          Cakupan Materi dan Fitur Belajar
        </h2>
        <p>
          Materi di dalam platform disusun berdasarkan kelompok level JLPT
          (N5, N4, N3, N2, hingga N1) agar pengguna dapat belajar sesuai level
          kemampuannya masing-masing:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-[#2C3E55]">
          <li>
            <strong>Kursus Huruf Kana &amp; Kanji:</strong> Panduan lengkap huruf
            Hiragana dan Katakana (termasuk bunyi turunan{' '}
            <em>tenten</em>, <em>maru</em>, serta kombinasi) bersama daftar
            Kanji beserta bacaan <em>On&apos;yomi</em>, <em>Kun&apos;yomi</em>,
            jumlah goresan, dan arti bahasa Indonesia.
          </li>
          <li>
            <strong>Kartu Flash Interaktif &amp; Audio Pelafalan:</strong>{' '}
            Dilengkapi bacaan <em>furigana</em>, <em>romaji</em>, indikator
            intonasi nada (<em>pitch accent</em>), contoh kalimat kontekstual,
            serta pelafalan audio bahasa Jepang.
          </li>
          <li>
            <strong>Catatan Kotoba &amp; 12 Bentuk Kata Kerja:</strong> Koleksi
            kosakata terstruktur per kelompok kata benda, kata sifat-i, kata
            sifat-na, serta kata kerja Group 1, Group 2, dan Group 3 lengkap
            dengan tabel konjugasi 12 bentuk perubahan.
          </li>
          <li>
            <strong>Kuis Evaluasi &amp; Pelacakan Progres Akun:</strong> Mode
            kuis arti kata, kuis mendengar audio, kuis perubahan kata kerja, dan
            latihan menulis goresan Kanji dengan syarat kelulusan bertahap,
            perolehan XP, serta sinkronisasi progres ke akun pengguna.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          Metodologi Belajar Mandiri
        </h2>
        <p>
          Untuk menjaga pemahaman jangka panjang, RETRY NIHONGO menerapkan pola
          pembelajaran bertingkat: pengguna diajak mempelajari huruf dan
          kosakata inti terlebih dahulu di catatan belajar, menguji daya ingat
          lewat kuis bertier (syarat lulus minimal 85%), lalu memantau grafik
          perkembangan skor agar topik yang masih lemah dapat diulang kembali
          secara terarah.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          Masukan dan Koreksi Materi
        </h2>
        <p>
          Apabila Anda menemukan kekeliruan penulisan Kana, arti kosakata,
          bacaan Kanji, atau kendala teknis saat menggunakan situs, silakan
          hubungi kami melalui halaman{' '}
          <InlineRouteLink
            route="/contact"
            label="Kontak Resmi RETRY NIHONGO"
            onNavigate={onNavigate}
          />
          . Setiap masukan sangat membantu pengembangan kualitas belajar bagi
          sesama pembelajar bahasa Jepang.
        </p>
      </section>
    </PublicPageLayout>
  );
};

/* ============================================================================
 * 2. HALAMAN KONTAK (/contact)
 * ==========================================================================*/
export const ContactPage: React.FC<TrustPageProps> = ({ onNavigate }) => {
  const configuredEmail = getConfiguredContactEmail();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() =>
    readContactCooldownRemaining()
  );

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds(readContactCooldownRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const remaining = readContactCooldownRemaining();
    if (remaining > 0) {
      setCooldownSeconds(remaining);
      setErrorMessage(
        `Mohon tunggu ${formatCountdownMMSS(remaining)} sebelum mengirim pesan berikutnya.`
      );
      return;
    }

    const validation = validateContactFormPayload({
      name,
      email,
      subject,
      message,
    });
    if (!validation.valid || !validation.sanitized) {
      setErrorMessage(
        validation.error || 'Mohon periksa kembali isian formulir kontak Anda.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: validation.sanitized.name,
        email: validation.sanitized.email,
        subject: validation.sanitized.subject,
        message: validation.sanitized.message,
      });

      if (error) {
        setErrorMessage(toSafeIndonesianError(error, 'contact'));
        return;
      }

      saveContactCooldown(CONTACT_COOLDOWN_SECONDS);
      setCooldownSeconds(CONTACT_COOLDOWN_SECONDS);
      setSuccessMessage(
        'Terima kasih! Pesan Anda telah berhasil dikirim dan tersimpan untuk ditinjau oleh pengelola RETRY NIHONGO.'
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMessage(toSafeIndonesianError(err, 'contact'));
    } finally {
      setSubmitting(false);
    }
  };

  const isCoolingDown = cooldownSeconds > 0;

  return (
    <PublicPageLayout
      currentRoute="/contact"
      onNavigate={onNavigate}
      eyebrow="Hubungi Pengelola"
      title="Kontak RETRY NIHONGO"
      subtitle="Sampaikan pertanyaan materi JLPT, laporan kendala teknis, koreksi kosakata atau Kanji, maupun saran pengembangan platform."
    >
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E2E7F0] bg-[#FAFBFD] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D3B5E]">
            <BookOpen className="w-4 h-4 text-[#C58C1E]" aria-hidden="true" />
            <span>Topik yang Dapat Dikirim</span>
          </div>
          <ul className="text-xs sm:text-sm text-[#43556D] space-y-1 list-disc pl-4">
            <li>Koreksi arti kotoba, furigana, atau Kanji JLPT</li>
            <li>Laporan bug atau error halaman</li>
            <li>Pertanyaan terkait akun &amp; kebijakan privasi</li>
            <li>Saran fitur belajar baru</li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#E2E7F0] bg-[#FAFBFD] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D3B5E]">
            <Clock className="w-4 h-4 text-[#2A7A6F]" aria-hidden="true" />
            <span>Saluran &amp; Estimasi Respons</span>
          </div>
          <p className="text-xs sm:text-sm text-[#43556D] leading-relaxed">
            Pesan yang masuk melalui formulir di halaman ini ditinjau langsung
            oleh pengelola independen (Yuhiratsu) dan umumnya dibalas dalam{' '}
            <strong>2–3 hari kerja</strong> melalui email pengirim yang Anda
            cantumkan.
          </p>
          {configuredEmail && (
            <p className="text-xs text-[#1D3B5E] pt-1">
              Email resmi:{' '}
              <a
                href={`mailto:${configuredEmail}`}
                className="font-semibold underline underline-offset-4 hover:text-[#142942]"
              >
                {configuredEmail}
              </a>
            </p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
            Kirim Pesan Langsung
          </h2>
          <p className="text-sm text-[#53647B] mt-1">
            Silakan isi data di bawah ini dengan lengkap agar kami dapat
            menindaklanjuti pesan Anda dengan tepat. Untuk informasi pengelolaan
            data formulir, baca{' '}
            <InlineRouteLink
              route="/privacy-policy"
              label="Kebijakan Privasi"
              onNavigate={onNavigate}
            />
            .
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-[#FDEEEE] border border-[#E35B59]/30 px-4 py-3 text-xs sm:text-sm text-[#A32E2D]"
          >
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5 text-[#E35B59]"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-[#EAF5F3] border border-[#2A7A6F]/30 px-4 py-3 text-xs sm:text-sm text-[#1F5D54]"
          >
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5 text-[#2A7A6F]"
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        {isCoolingDown && !successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-[#FCF6E6] border border-[#E5B347]/45 px-4 py-3 text-xs sm:text-sm text-[#6B4E12]"
          >
            <ShieldCheck
              className="w-4 h-4 shrink-0 mt-0.5 text-[#C58C1E]"
              aria-hidden="true"
            />
            <span>
              Untuk mencegah spam, pengiriman pesan berikutnya tersedia dalam{' '}
              <strong className="font-mono-num">
                {formatCountdownMMSS(cooldownSeconds)}
              </strong>
              .
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-[#1B2B40] mb-1.5"
              >
                Nama Lengkap / Panggilan
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                disabled={submitting}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold text-[#1B2B40] mb-1.5"
              >
                Alamat Email Aktif
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#68778C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  disabled={submitting}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block text-xs font-semibold text-[#1B2B40] mb-1.5"
            >
              Subjek Pesan
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Koreksi bacaan Kanji N4 atau laporan kendala login"
              disabled={submitting}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#1B2B40]"
              >
                Isi Pesan
              </label>
              <span className="text-[11px] font-mono-num text-[#68778C]">
                {message.length}/2000
              </span>
            </div>
            <textarea
              id="contact-message"
              required
              rows={5}
              minLength={10}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan pertanyaan, detail halaman/materi yang dimaksud, atau masukan Anda..."
              disabled={submitting}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors resize-y disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || isCoolingDown}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D3B5E] hover:bg-[#162E4A] text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {isCoolingDown
                ? `Tunggu ${formatCountdownMMSS(cooldownSeconds)}`
                : submitting
                  ? 'Mengirim Pesan...'
                  : 'Kirim Pesan'}
            </span>
          </button>
        </form>
      </section>
    </PublicPageLayout>
  );
};

/* ============================================================================
 * 3. HALAMAN KEBIJAKAN PRIVASI (/privacy-policy)
 * ==========================================================================*/
const PRIVACY_TOC: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'pendahuluan', label: '1. Pendahuluan' },
  { id: 'data-dikumpulkan', label: '2. Data yang Kami Kumpulkan' },
  { id: 'penggunaan-data', label: '3. Cara Penggunaan Data' },
  {
    id: 'penyimpanan-lokal',
    label: '4. Cookie & Penyimpanan Lokal (LocalStorage)',
  },
  { id: 'google-adsense', label: '5. Iklan Pihak Ketiga & Google AdSense' },
  { id: 'layanan-pihak-ketiga', label: '6. Layanan Pihak Ketiga' },
  { id: 'hak-privasi', label: '7. Hak Privasi Pengguna' },
  { id: 'privasi-anak', label: '8. Privasi Anak-Anak & Kontak' },
];

export const PrivacyPolicyPage: React.FC<TrustPageProps> = ({ onNavigate }) => {
  const configuredEmail = getConfiguredContactEmail();

  return (
    <PublicPageLayout
      currentRoute="/privacy-policy"
      onNavigate={onNavigate}
      eyebrow="Dokumen Resmi"
      title="Kebijakan Privasi"
      subtitle="Penjelasan transparan mengenai pengumpulan, penyimpanan, dan perlindungan informasi pengguna di RETRY NIHONGO."
      lastUpdated={POLICY_EFFECTIVE_DATE}
    >
      {/* Daftar Isi */}
      <nav
        aria-label="Daftar Isi Kebijakan Privasi"
        className="rounded-xl border border-[#E2E7F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-2.5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D3B5E]">
          Daftar Isi
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
          {PRIVACY_TOC.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-[#1D3B5E] hover:underline underline-offset-4 font-medium"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="pendahuluan" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          1. Pendahuluan
        </h2>
        <p>
          Kebijakan Privasi ini berlaku untuk platform pembelajaran bahasa
          Jepang <strong>RETRY NIHONGO</strong> di alamat{' '}
          <span className="font-medium text-[#1D3B5E]">
            https://retry-nihongo.pages.dev
          </span>{' '}
          yang dikelola secara independen oleh <strong>Yuhiratsu</strong>. Dengan
          mengakses situs ini, membuat akun, atau mengirimkan pesan melalui
          formulir kontak, Anda memahami praktik pengelolaan data yang
          dijelaskan dalam dokumen ini.
        </p>
      </section>

      <section id="data-dikumpulkan" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          2. Data yang Kami Kumpulkan
        </h2>
        <p>
          Kami hanya mengumpulkan data yang relevan untuk mendukung fungsi
          pembelajaran dan keamanan layanan:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Informasi Akun:</strong> Nama tampilan (<em>display name</em>
            ), alamat email, serta kredensial login terenkripsi yang dikelola
            melalui sistem autentikasi Supabase saat Anda mendaftar atau masuk.
          </li>
          <li>
            <strong>Data Progres Belajar &amp; Kuis:</strong> Level JLPT aktif,
            perolehan poin pengalaman (XP), jumlah hari belajar beruntun, modul
            yang terbuka atau selesai, skor terbaik tiap kategori, serta riwayat
            pengerjaan kuis.
          </li>
          <li>
            <strong>Data Formulir Kontak:</strong> Nama, alamat email, subjek,
            dan isi pesan yang Anda kirimkan secara sukarela melalui halaman{' '}
            <InlineRouteLink
              route="/contact"
              label="Kontak"
              onNavigate={onNavigate}
            />
            .
          </li>
          <li>
            <strong>Informasi Teknis Otomatis:</strong> Informasi standar seperti
            jenis peramban, sistem operasi, ukuran layar, serta log koneksi
            server yang wajar diperlukan agar situs dapat diakses dengan aman.
          </li>
        </ul>
      </section>

      <section id="penggunaan-data" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          3. Cara Penggunaan Data
        </h2>
        <p>Informasi yang terkumpul digunakan semata-mata untuk:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Mengautentikasi akun dan menyinkronkan progres belajar JLPT Anda
            antar sesi dan perangkat.
          </li>
          <li>
            Melindungi layanan dari penyalahgunaan, percobaan masuk berulang
            (<em>brute-force</em>), manipulasi skor, serta spam formulir kontak.
          </li>
          <li>
            Meninjau dan membalas pertanyaan, laporan kendala, atau koreksi
            materi yang Anda kirimkan.
          </li>
          <li>
            Memelihara stabilitas teknis dan meningkatkan pengalaman belajar di
            desktop maupun perangkat seluler.
          </li>
        </ul>
        <p>
          Kami <strong>tidak pernah menjual</strong> data pribadi pengguna
          kepada pihak ketiga mana pun.
        </p>
      </section>

      <section id="penyimpanan-lokal" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          4. Cookie dan Penyimpanan Lokal (LocalStorage)
        </h2>
        <p>
          RETRY NIHONGO memanfaatkan teknologi penyimpanan sisi peramban seperti{' '}
          <code>localStorage</code> serta cookie teknis apabila diperlukan oleh
          penyedia infrastruktur atau mitra periklanan:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Penyimpanan Fungsional Aplikasi:</strong> Menyimpan token
            sesi masuk Supabase, preferensi tampilan belajar, salinan lokal
            kartu flash atau progres kuis untuk validasi integritas, serta jeda
            keamanan anti-spam.
          </li>
          <li>
            <strong>Kontrol Peramban:</strong> Anda dapat menghapus atau
            memblokir cookie dan <code>localStorage</code> kapan saja melalui
            pengaturan privasi peramban Anda. Namun, menonaktifkan penyimpanan
            fungsional dapat membuat sesi login keluar secara otomatis.
          </li>
        </ul>
      </section>

      <section id="google-adsense" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          5. Iklan Pihak Ketiga &amp; Kebijakan Google AdSense
        </h2>
        <p>
          Untuk mendukung biaya operasional dan pengembangan platform edukasi
          ini, RETRY NIHONGO dapat menayangkan iklan melalui layanan periklanan
          pihak ketiga seperti <strong>Google AdSense</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Vendor pihak ketiga, termasuk Google, menggunakan cookie (termasuk
            cookie periklanan Google) untuk menayangkan iklan berdasarkan
            kunjungan pengguna sebelumnya ke situs web ini maupun situs web
            lainnya di internet.
          </li>
          <li>
            Penggunaan cookie periklanan memungkinkan Google dan mitranya
            menampilkan iklan yang lebih relevan kepada pengguna berdasarkan
            riwayat kunjungan mereka di internet.
          </li>
          <li>
            Pengguna di wilayah{' '}
            <strong>
              Wilayah Ekonomi Eropa (EEA), Inggris Raya (UK), dan Swiss
            </strong>{' '}
            akan memperoleh opsi persetujuan cookie iklan melalui{' '}
            <em>Consent Management Platform</em> (CMP) yang tersertifikasi oleh
            Google sesuai standar IAB TCF apabila fitur periklanan aktif untuk
            wilayah tersebut.
          </li>
        </ul>

        <div className="rounded-xl border border-[#E2E7F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-2.5 text-sm">
          <p className="font-bold text-[#1D3B5E]">
            Pilihan Pengaturan dan Penolakan (Opt-Out) Iklan Terpersonalisasi
          </p>
          <p className="text-[#43556D]">
            Anda dapat mempelajari cara Google menggunakan cookie iklan serta
            menolak penayangan iklan terpersonalisasi melalui tautan resmi
            berikut:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>
              Kebijakan Teknologi Periklanan Google:{' '}
              <ExternalPolicyLink href="https://policies.google.com/technologies/ads" />
            </li>
            <li>
              Pusat Iklan Saya Google (My Ad Center):{' '}
              <ExternalPolicyLink href="https://myadcenter.google.com/" />
            </li>
            <li>
              Pengaturan Iklan Google (Ads Settings):{' '}
              <ExternalPolicyLink href="https://adssettings.google.com/" />
            </li>
            <li>
              Kebijakan Privasi Umum Google:{' '}
              <ExternalPolicyLink href="https://policies.google.com/privacy" />
            </li>
            <li>
              Penolakan Iklan Digital Advertising Alliance (DAA):{' '}
              <ExternalPolicyLink href="https://optout.aboutads.info/" />
            </li>
            <li>
              Penolakan Iklan Network Advertising Initiative (NAI):{' '}
              <ExternalPolicyLink href="https://optout.networkadvertising.org/" />
            </li>
          </ul>
        </div>
      </section>

      <section id="layanan-pihak-ketiga" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          6. Layanan Pihak Ketiga &amp; Infrastruktur
        </h2>
        <p>
          Dalam menjalankan fitur situs secara aman, kami menggunakan layanan
          pihak ketiga berikut:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Supabase:</strong> Autentikasi pengguna dan penyimpanan
            basis data terenkripsi untuk profil, progres belajar, riwayat kuis,
            dan pesan kontak.
          </li>
          <li>
            <strong>Cloudflare Pages:</strong> Pengiriman aset statis aplikasi
            web dengan proteksi HTTPS.
          </li>
          <li>
            <strong>Google Fonts:</strong> Pemuatan jenis huruf antarmuka dan
            karakter bahasa Jepang (<em>Noto Sans JP</em>,{' '}
            <em>Plus Jakarta Sans</em>, dan <em>IBM Plex Mono</em>).
          </li>
          <li>
            <strong>Web Speech API (Bawaan Peramban):</strong> Pemutaran audio
            pelafalan bahasa Jepang secara langsung di perangkat pengguna tanpa
            merekam suara pengguna.
          </li>
        </ul>
      </section>

      <section id="hak-privasi" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          7. Hak Privasi Pengguna
        </h2>
        <p>
          Mengacu pada prinsip perlindungan data pribadi yang berlaku umum,
          termasuk <strong>UU PDP Indonesia (UU No. 27 Tahun 2022)</strong>,{' '}
          <strong>GDPR</strong> (Uni Eropa/Inggris), dan{' '}
          <strong>CCPA/CPRA</strong> (California), Anda berhak untuk:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Meminta informasi mengenai data pribadi yang tersimpan pada akun
            Anda.
          </li>
          <li>
            Meminta pembaruan atau perbaikan apabila terdapat data profil yang
            tidak akurat.
          </li>
          <li>
            Meminta penghapusan akun beserta catatan progres belajar atau pesan
            kontak terkait, kecuali data yang wajib dipertahankan sementara demi
            keamanan atau kepatuhan hukum.
          </li>
          <li>
            Mengelola atau menarik persetujuan atas cookie iklan
            terpersonalisasi melalui tautan pengaturan iklan pada Bagian 5 di
            atas.
          </li>
        </ul>
        <p>
          Untuk mengajukan permintaan terkait hak privasi atau penghapusan
          akun, silakan hubungi kami melalui halaman{' '}
          <InlineRouteLink
            route="/contact"
            label="Kontak"
            onNavigate={onNavigate}
          />
          {configuredEmail ? (
            <>
              {' '}
              atau kirim email ke{' '}
              <a
                href={`mailto:${configuredEmail}`}
                className="font-semibold text-[#1D3B5E] underline underline-offset-4"
              >
                {configuredEmail}
              </a>
            </>
          ) : null}
          .
        </p>
      </section>

      <section id="privasi-anak" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          8. Privasi Anak-Anak &amp; Perubahan Kebijakan
        </h2>
        <p>
          RETRY NIHONGO tidak ditujukan untuk mengumpulkan data pribadi secara
          sadar dari anak di bawah usia 13 tahun (atau batas usia persetujuan
          digital di wilayah hukum setempat) tanpa pengawasan orang tua atau
          wali yang sah. Jika orang tua atau wali mengetahui bahwa anak di bawah
          batas usia tersebut telah mendaftarkan data pribadi tanpa izin, mohon
          hubungi kami agar data tersebut dapat segera dihapus.
        </p>
        <p>
          Kami dapat memperbarui Kebijakan Privasi ini sewaktu-waktu seiring
          penambahan fitur atau penyesuaian regulasi. Tanggal pembaruan terbaru
          akan selalu tercantum di bagian atas halaman ini.
        </p>
      </section>
    </PublicPageLayout>
  );
};

/* ============================================================================
 * 4. HALAMAN KETENTUAN LAYANAN & PENYANGKALAN (/terms)
 * ==========================================================================*/
const TERMS_TOC: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'penerimaan', label: '1. Penerimaan Ketentuan' },
  {
    id: 'layanan-edukasi',
    label: '2. Sifat Edukasi & Penyangkalan JLPT',
  },
  { id: 'akun-keamanan', label: '3. Akun Pengguna & Keamanan' },
  { id: 'penggunaan-wajar', label: '4. Aturan Penggunaan yang Wajar' },
  { id: 'hak-cipta', label: '5. Hak Kekayaan Intelektual' },
  { id: 'ketersediaan', label: '6. Ketersediaan & Pembaruan' },
  { id: 'batasan-tanggung-jawab', label: '7. Batasan Tanggung Jawab' },
  { id: 'hukum-kontak', label: '8. Hukum Berlaku & Kontak' },
];

export const TermsPage: React.FC<TrustPageProps> = ({ onNavigate }) => {
  return (
    <PublicPageLayout
      currentRoute="/terms"
      onNavigate={onNavigate}
      eyebrow="Dokumen Resmi"
      title="Ketentuan Layanan & Penyangkalan"
      subtitle="Aturan penggunaan, hak kekayaan intelektual, dan penyangkalan resmi atas materi pembelajaran di RETRY NIHONGO."
      lastUpdated={POLICY_EFFECTIVE_DATE}
    >
      {/* Daftar Isi */}
      <nav
        aria-label="Daftar Isi Ketentuan Layanan"
        className="rounded-xl border border-[#E2E7F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-2.5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D3B5E]">
          Daftar Isi
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
          {TERMS_TOC.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-[#1D3B5E] hover:underline underline-offset-4 font-medium"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="penerimaan" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          1. Penerimaan Ketentuan
        </h2>
        <p>
          Dengan mengakses atau menggunakan situs web{' '}
          <strong>RETRY NIHONGO</strong> (
          <span className="font-medium text-[#1D3B5E]">
            https://retry-nihongo.pages.dev
          </span>
          ), Anda menyetujui untuk mematuhi seluruh Ketentuan Layanan ini serta{' '}
          <InlineRouteLink
            route="/privacy-policy"
            label="Kebijakan Privasi"
            onNavigate={onNavigate}
          />{' '}
          yang berlaku. Apabila Anda tidak menyetujui bagian mana pun dari
          ketentuan ini, harap hentikan penggunaan layanan.
        </p>
      </section>

      <section id="layanan-edukasi" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          2. Sifat Materi Edukasi &amp; Penyangkalan Resmi JLPT
        </h2>
        <p>
          Seluruh konten pembelajaran—termasuk kosakata, Kanji, tabel
          perubahan kata kerja, contoh kalimat, audio pelafalan, dan soal kuis—
          disediakan semata-mata untuk tujuan{' '}
          <strong>pembelajaran mandiri dan latihan edukasi</strong>.
        </p>
        <div className="rounded-xl bg-[#FAFBFD] border border-[#E2E7F0] p-4 text-sm text-[#43556D] space-y-2">
          <p className="font-bold text-[#1D3B5E]">Penyangkalan Afiliasi JLPT</p>
          <p>
            RETRY NIHONGO dikelola secara independen oleh Yuhiratsu dan{' '}
            <strong>
              tidak berafiliasi, tidak bermitra, tidak disahkan, dan tidak
              diakui secara resmi
            </strong>{' '}
            oleh <em>The Japan Foundation</em>,{' '}
            <em>Japan Educational Exchanges and Services (JEES)</em>, maupun
            badan penyelenggara resmi ujian{' '}
            <em>Japanese-Language Proficiency Test (JLPT)</em>. Kelulusan kuis
            di dalam situs ini tidak menjamin hasil kelulusan ujian JLPT resmi.
          </p>
        </div>
      </section>

      <section id="akun-keamanan" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          3. Akun Pengguna dan Keamanan
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Anda bertanggung jawab menjaga kerahasiaan alamat email dan kata
            sandi yang digunakan untuk mengakses akun RETRY NIHONGO.
          </li>
          <li>
            Mohon gunakan nama tampilan yang sopan dan tidak menyesatkan.
          </li>
          <li>
            Pengelola berhak membatasi, menangguhkan, atau menonaktifkan akses
            akun yang terbukti melakukan penyalahgunaan sistem, manipulasi
            data kuis, atau aktivitas berbahaya lainnya.
          </li>
        </ul>
      </section>

      <section id="penggunaan-wajar" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          4. Aturan Penggunaan yang Wajar
        </h2>
        <p>Saat menggunakan situs ini, pengguna dilarang keras untuk:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Melakukan pengambilan data otomatis (<em>scraping</em>,{' '}
            <em>crawling</em> agresif) terhadap seluruh bank data kosakata dan
            Kanji di luar ketentuan <code>robots.txt</code>.
          </li>
          <li>
            Mencoba menembus sistem autentikasi (<em>brute-force</em>),
            memanipulasi skor kuis sisi klien, atau mengganggu kinerja server
            serta layanan basis data.
          </li>
          <li>
            Mengirimkan spam, konten promosi tidak sah, atau materi berbahaya
            melalui formulir kontak maupun kolom input pengguna.
          </li>
        </ul>
      </section>

      <section id="hak-cipta" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          5. Hak Kekayaan Intelektual
        </h2>
        <p>
          Desain antarmuka, kode sumber aplikasi, struktur pengelompokan materi,
          logo, serta penyusunan soal kuis pada RETRY NIHONGO dilindungi oleh
          ketentuan hak cipta yang berlaku. Anda diberikan izin penggunaan
          terbatas untuk keperluan belajar pribadi non-komersial dan tidak
          diperkenankan memperbanyak, menjual kembali, atau mendistribusikan
          ulang keseluruhan materi situs tanpa izin tertulis dari pengelola.
        </p>
      </section>

      <section id="ketersediaan" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          6. Ketersediaan dan Pembaruan Layanan
        </h2>
        <p>
          Kami berupaya menjaga platform dapat diakses secara stabil setiap
          waktu, namun kami tidak menjamin layanan akan selalu bebas dari
          pemeliharaan terjadwal, pembaruan materi, atau gangguan jaringan di
          luar kendali kami. Materi pembelajaran maupun fitur situs dapat
          disempurnakan atau diubah sewaktu-waktu demi akurasi edukasi.
        </p>
      </section>

      <section id="batasan-tanggung-jawab" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          7. Pembatasan Tanggung Jawab
        </h2>
        <p>
          Layanan RETRY NIHONGO disediakan sebagaimana adanya (<em>as is</em>).
          Sejauh diizinkan oleh hukum yang berlaku, pengelola tidak bertanggung
          jawab atas kerugian tidak langsung, kehilangan data akibat gangguan
          perangkat pengguna, atau keputusan pribadi/akademis yang diambil
          semata-mata berdasarkan latihan di platform ini.
        </p>
      </section>

      <section id="hukum-kontak" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D3B5E]">
          8. Hukum yang Berlaku &amp; Hubungi Kami
        </h2>
        <p>
          Ketentuan Layanan ini ditafsirkan berdasarkan ketentuan hukum yang
          berlaku di Republik Indonesia. Apabila Anda memiliki pertanyaan
          mengenai ketentuan ini atau ingin melaporkan pelanggaran, silakan
          hubungi pengelola melalui halaman{' '}
          <InlineRouteLink
            route="/contact"
            label="Kontak RETRY NIHONGO"
            onNavigate={onNavigate}
          />
          .
        </p>
      </section>
    </PublicPageLayout>
  );
};
