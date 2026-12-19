import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';
import { AppRoute } from '../utils/router';
import { SiteFooter } from './SiteFooter';
import {
  formatCountdownMMSS,
  getLockoutRemainingSeconds,
  recordAdaptiveFailure,
  resetAdaptiveLockout,
  toSafeIndonesianError,
  validateDisplayName,
  validateEmailAddress,
  validatePasswordInput,
} from '../utils/security';

interface AuthGatePageProps {
  initialMode?: 'login' | 'register';
  noticeMessage?: string | null;
  onAuthSuccess?: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const CURRICULUM_HIGHLIGHTS = [
  {
    jp: 'あ・ア・漢字',
    title: 'Kursus Huruf & Kanji',
    description:
      'Hiragana, Katakana (termasuk Tenten & Maru), serta daftar Kanji terstruktur per level JLPT.',
    icon: BookOpen,
    accent: 'text-[#1D3B5E]',
  },
  {
    jp: '語彙・動詞',
    title: 'Catatan Kotoba & Kata Kerja',
    description:
      'Kosakata lengkap N5–N3 dan tabel 12 bentuk perubahan kata kerja Group 1, 2, dan 3.',
    icon: BookMarked,
    accent: 'text-[#2A7A6F]',
  },
  {
    jp: 'クイズ練習',
    title: 'Kuis Interaktif & Menulis',
    description:
      'Latihan arti, mendengar audio Jepang, perubahan kata kerja, dan menulis goresan Kanji.',
    icon: Award,
    accent: 'text-[#E35B59]',
  },
  {
    jp: '学習記録',
    title: 'Grafik Perkembangan & XP',
    description:
      'Riwayat skor kuis, target kelulusan level, serta progres belajar tersimpan aman di akun Anda.',
    icon: TrendingUp,
    accent: 'text-[#C58C1E]',
  },
];

export const AuthGatePage: React.FC<AuthGatePageProps> = ({
  initialMode = 'login',
  noticeMessage = null,
  onAuthSuccess,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() =>
    getLockoutRemainingSeconds(
      initialMode === 'login' ? 'auth:login' : 'auth:register'
    )
  );

  const actionKey = mode === 'login' ? 'auth:login' : 'auth:register';

  useEffect(() => {
    setMode(initialMode);
    const key = initialMode === 'login' ? 'auth:login' : 'auth:register';
    setCooldownSeconds(getLockoutRemainingSeconds(key));
  }, [initialMode]);

  useEffect(() => {
    setCooldownSeconds(getLockoutRemainingSeconds(actionKey));
  }, [actionKey]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds(getLockoutRemainingSeconds(actionKey));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds, actionKey]);

  const handleSwitchMode = (nextMode: 'login' | 'register') => {
    if (submitting) return;
    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    const nextKey = nextMode === 'login' ? 'auth:login' : 'auth:register';
    setCooldownSeconds(getLockoutRemainingSeconds(nextKey));
  };

  const handleDisplayNameChange = (value: string) => {
    const safeInput = value
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(
        /[^a-zA-Z0-9\u00C0-\u024F\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF ]/g,
        ''
      )
      .slice(0, 30);
    setDisplayName(safeInput);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const activeCooldown = getLockoutRemainingSeconds(actionKey);
    if (activeCooldown > 0) {
      setCooldownSeconds(activeCooldown);
      setErrorMessage(
        `Terlalu banyak percobaan gagal. Silakan tunggu ${formatCountdownMMSS(activeCooldown)} sebelum mencoba kembali.`
      );
      return;
    }

    if (mode === 'register') {
      const nameCheck = validateDisplayName(displayName);
      if (!nameCheck.valid) {
        setErrorMessage(nameCheck.error || 'Nama tampilan tidak valid.');
        return;
      }
    }

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.valid) {
      setErrorMessage(emailCheck.error || 'Alamat email tidak valid.');
      return;
    }

    const passwordCheck = validatePasswordInput(password);
    if (!passwordCheck.valid) {
      setErrorMessage(passwordCheck.error || 'Password tidak memenuhi syarat.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const cleanName = validateDisplayName(displayName).sanitized;
        const { data, error } = await supabase.auth.signUp({
          email: emailCheck.normalized,
          password,
          options: {
            data: {
              display_name: cleanName,
            },
          },
        });

        if (error) {
          const failureState = recordAdaptiveFailure(actionKey);
          setCooldownSeconds(failureState.cooldownSeconds);
          setErrorMessage(toSafeIndonesianError(error, 'auth'));
          return;
        }

        resetAdaptiveLockout(actionKey);
        setCooldownSeconds(0);

        if (data.session) {
          onAuthSuccess?.();
        } else {
          setSuccessMessage(
            'Pendaftaran berhasil! Silakan cek kotak masuk email Anda untuk konfirmasi akun sebelum masuk.'
          );
          setPassword('');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: emailCheck.normalized,
          password,
        });

        if (error) {
          const failureState = recordAdaptiveFailure(actionKey);
          setCooldownSeconds(failureState.cooldownSeconds);
          setErrorMessage(toSafeIndonesianError(error, 'auth'));
          return;
        }

        resetAdaptiveLockout(actionKey);
        setCooldownSeconds(0);
        onAuthSuccess?.();
      }
    } catch (err) {
      const failureState = recordAdaptiveFailure(actionKey);
      setCooldownSeconds(failureState.cooldownSeconds);
      setErrorMessage(toSafeIndonesianError(err, 'auth'));
    } finally {
      setSubmitting(false);
    }
  };

  const isLockedOut = cooldownSeconds > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FB] text-[#1B2B40]">
      {/* Header Seragam dengan TopBar Utama */}
      <header className="sticky top-0 z-30 bg-[#1D3B5E] text-white shadow-[0_2px_10px_rgba(29,59,94,0.16)] auth-header-enter">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-15 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 shadow-xs flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-300 hover:scale-105">
              <img
                src={retryNihongoLogo}
                alt="RETRY NIHONGO"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                RETRY NIHONGO
              </span>
              <span className="text-[10px] font-semibold text-[#FAF2E1]/90 mt-0.5 tracking-wide">
                リトライ · Ayo Belajar Bersama!
              </span>
            </span>
          </div>

          <span className="hidden sm:inline text-xs font-medium text-[#FAF2E1]/85">
            Portal Belajar Bahasa Jepang JLPT N5–N1
          </span>
        </div>
      </header>

      {/* Garis Aksen Emas Tipis di Bawah Header */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#E5B347] via-[#E35B59]/75 to-[#1D3B5E] auth-line-sweep" />

      {/* Konten Utama 2 Kolom */}
      <main className="relative flex-1 flex items-center overflow-hidden">
        {/* Dekorasi Latar Halus Bernuansa Washi */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#E5B347]/10 blur-3xl auth-ambient-float" />
          <div className="absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-[#1D3B5E]/8 blur-3xl auth-ambient-float" />
        </div>

        <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Kolom Kiri: Pengenalan & Ringkasan Materi */}
            <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
              <div className="space-y-3 auth-stagger-1">
                <p className="text-xs font-semibold text-[#1D3B5E] tracking-wide">
                  Selamat Datang di RETRY NIHONGO <span aria-hidden="true">·</span>{' '}
                  <span className="font-jp">一緒に日本語を学ぼう</span>
                </p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1B2B40] leading-tight text-balance">
                  Masuk untuk Melanjutkan Perjalanan Belajar Bahasa Jepang Anda
                </h1>
                <p className="text-sm sm:text-base text-[#53647B] leading-relaxed max-w-2xl">
                  Masuk ke akun Anda untuk membuka kursus huruf Kana, catatan
                  kosakata dan kanji JLPT, kuis interaktif, serta menyimpan grafik
                  perkembangan dan XP belajar secara otomatis.
                </p>
              </div>

              {/* Ringkasan Fitur Belajar (Garis Hairline Rapi Tanpa Tumpukan Kartu Berat) */}
              <div className="bg-white border border-[#E2E7F0] rounded-2xl shadow-[0_4px_20px_rgba(29,59,94,0.05)] overflow-hidden auth-stagger-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E7F0]">
                  <div className="divide-y divide-[#E2E7F0]">
                    {CURRICULUM_HIGHLIGHTS.slice(0, 2).map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.title}
                          className="group p-5 space-y-1.5 transition-colors hover:bg-[#FAFBFD]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1B2B40]">
                              <Icon
                                className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${item.accent}`}
                                aria-hidden="true"
                              />
                              {item.title}
                            </span>
                            <span className="font-jp text-xs font-semibold text-[#68778C]">
                              {item.jp}
                            </span>
                          </div>
                          <p className="text-xs text-[#53647B] leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="divide-y divide-[#E2E7F0]">
                    {CURRICULUM_HIGHLIGHTS.slice(2, 4).map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.title}
                          className="group p-5 space-y-1.5 transition-colors hover:bg-[#FAFBFD]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1B2B40]">
                              <Icon
                                className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${item.accent}`}
                                aria-hidden="true"
                              />
                              {item.title}
                            </span>
                            <span className="font-jp text-xs font-semibold text-[#68778C]">
                              {item.jp}
                            </span>
                          </div>
                          <p className="text-xs text-[#53647B] leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#68778C] pt-1 auth-stagger-3">
                <span className="font-jp font-semibold text-[#1D3B5E]">
                  継続は力なり
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Konsistensi adalah kunci — progres tersimpan otomatis setiap
                  sesi selesai.
                </span>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Form Sesi Login & Daftar */}
            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E7F0] shadow-[0_14px_40px_rgba(29,59,94,0.10)] overflow-hidden auth-card-enter">
                {/* Kepala Kartu Login */}
                <div className="bg-[#1D3B5E] text-white px-5 py-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={retryNihongoLogo}
                      alt="RETRY NIHONGO"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold leading-tight truncate">
                      {mode === 'login'
                        ? 'Masuk ke Akun Anda'
                        : 'Daftar Akun Baru'}
                    </h2>
                    <p className="text-[11px] text-[#FAF2E1]/85 truncate mt-0.5">
                      {mode === 'login'
                        ? 'Lanjutkan belajar & simpan progres Anda'
                        : 'Buat akun untuk mulai belajar bahasa Jepang'}
                    </p>
                  </div>
                </div>

                {/* Tab Masuk / Daftar */}
                <div className="px-5 pt-4">
                  <div
                    role="tablist"
                    aria-label="Pilihan autentikasi"
                    className="grid grid-cols-2 p-1 rounded-xl bg-[#F2F5FA] border border-[#E2E7F0]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'login'}
                      disabled={submitting}
                      onClick={() => handleSwitchMode('login')}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        mode === 'login'
                          ? 'bg-white text-[#1D3B5E] shadow-xs border border-[#E2E7F0]'
                          : 'text-[#68778C] hover:text-[#1B2B40]'
                      }`}
                    >
                      Masuk
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'register'}
                      disabled={submitting}
                      onClick={() => handleSwitchMode('register')}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        mode === 'register'
                          ? 'bg-white text-[#1D3B5E] shadow-xs border border-[#E2E7F0]'
                          : 'text-[#68778C] hover:text-[#1B2B40]'
                      }`}
                    >
                      Daftar Akun
                    </button>
                  </div>
                </div>

                {/* Form Login / Daftar */}
                <form
                  key={mode}
                  onSubmit={handleSubmit}
                  noValidate
                  className="p-5 space-y-4 auth-tab-swap"
                >
                  {noticeMessage && !errorMessage && !successMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[#FCF6E6] border border-[#E5B347]/45 px-3.5 py-2.5 text-xs text-[#6B4E12]">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#C58C1E]" />
                      <span>{noticeMessage}</span>
                    </div>
                  )}

                  {isLockedOut && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex items-start gap-2.5 rounded-xl bg-[#FCF6E6] border border-[#E5B347]/50 px-3.5 py-2.5 text-xs text-[#6B4E12]"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#C58C1E]" />
                      <span>
                        Batas percobaan terlampaui. Silakan tunggu{' '}
                        <strong className="font-mono-num">
                          {formatCountdownMMSS(cooldownSeconds)}
                        </strong>{' '}
                        sebelum mencoba lagi.
                      </span>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[#FDEEEE] border border-[#E35B59]/30 px-3.5 py-2.5 text-xs text-[#A32E2D]">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E35B59]" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {successMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[#EAF5F3] border border-[#2A7A6F]/30 px-3.5 py-2.5 text-xs text-[#1F5D54]">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2A7A6F]" />
                      <span>{successMessage}</span>
                    </div>
                  )}

                  {mode === 'register' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="gate-display-name"
                          className="block text-xs font-semibold text-[#1B2B40]"
                        >
                          Nama Tampilan
                        </label>
                        <span className="text-[11px] font-mono-num text-[#68778C]">
                          {displayName.length}/30
                        </span>
                      </div>
                      <div className="relative">
                        <UserIcon
                          className="w-4 h-4 text-[#68778C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="gate-display-name"
                          type="text"
                          required
                          maxLength={30}
                          value={displayName}
                          onChange={(e) =>
                            handleDisplayNameChange(e.target.value)
                          }
                          placeholder="Contoh: Sakura Tanaka"
                          disabled={submitting || isLockedOut}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
                        />
                      </div>
                      <p className="text-[11px] text-[#68778C] mt-1">
                        Maksimal 30 karakter (huruf, angka, dan spasi).
                      </p>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="gate-email"
                      className="block text-xs font-semibold text-[#1B2B40] mb-1.5"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#68778C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="gate-email"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        disabled={submitting || isLockedOut}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gate-password"
                      className="block text-xs font-semibold text-[#1B2B40] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 text-[#68778C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="gate-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        maxLength={128}
                        autoComplete={
                          mode === 'login'
                            ? 'current-password'
                            : 'new-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        disabled={submitting || isLockedOut}
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-[#D7DFEC] bg-[#F7F8FB] text-sm text-[#1B2B40] placeholder:text-[#9AA6B8] focus:bg-white focus:border-[#1D3B5E] focus:outline-none transition-colors disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? 'Sembunyikan password'
                            : 'Lihat password'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#68778C] hover:text-[#1B2B40] transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {mode === 'register' && (
                      <p className="text-[11px] text-[#68778C] mt-1">
                        Gunakan minimal 6 karakter untuk keamanan akun Anda.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || isLockedOut}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1D3B5E] hover:bg-[#162E4A] text-white text-sm font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <span>
                      {isLockedOut
                        ? `Tunggu ${formatCountdownMMSS(cooldownSeconds)}`
                        : submitting
                          ? mode === 'login'
                            ? 'Sedang Masuk...'
                            : 'Mendaftarkan Akun...'
                          : mode === 'login'
                            ? 'Masuk & Mulai Belajar'
                            : 'Daftar Akun Sekarang'}
                    </span>
                  </button>

                  <p className="text-center text-xs text-[#68778C] pt-1">
                    {mode === 'login' ? (
                      <>
                        Belum punya akun?{' '}
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleSwitchMode('register')}
                          className="font-semibold text-[#1D3B5E] hover:underline"
                        >
                          Daftar sekarang
                        </button>
                      </>
                    ) : (
                      <>
                        Sudah punya akun?{' '}
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleSwitchMode('login')}
                          className="font-semibold text-[#1D3B5E] hover:underline"
                        >
                          Masuk di sini
                        </button>
                      </>
                    )}
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Seragam dengan Aplikasi Utama */}
      <SiteFooter
        currentRoute="/"
        onNavigate={(route) => {
          if (onNavigate) {
            onNavigate(route);
          } else if (typeof window !== 'undefined') {
            window.location.assign(route);
          }
        }}
        subtitle="Masuk untuk mengakses materi dan progres JLPT N5 hingga N1"
      />
    </div>
  );
};
