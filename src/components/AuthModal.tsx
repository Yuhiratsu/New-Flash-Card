import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';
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

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  noticeMessage?: string | null;
  onClose: () => void;
  onAuthSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  noticeMessage = null,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  const actionKey = mode === 'login' ? 'auth:login' : 'auth:register';

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage(null);
      setSuccessMessage(null);
      const key = initialMode === 'login' ? 'auth:login' : 'auth:register';
      setCooldownSeconds(getLockoutRemainingSeconds(key));
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    setCooldownSeconds(getLockoutRemainingSeconds(actionKey));
  }, [isOpen, actionKey]);

  useEffect(() => {
    if (!isOpen || cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = getLockoutRemainingSeconds(actionKey);
      setCooldownSeconds(remaining);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, cooldownSeconds, actionKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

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
      .replace(/[^a-zA-Z0-9\u00C0-\u024F\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF ]/g, '')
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
          onClose();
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
        onClose();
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2B40]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E2E7F0] shadow-[0_20px_50px_rgba(27,43,64,0.24)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="bg-[#1D3B5E] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={retryNihongoLogo}
                alt="RETRY NIHONGO"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2
                id="auth-modal-title"
                className="text-base font-bold leading-tight truncate"
              >
                {mode === 'login'
                  ? 'Masuk ke RETRY NIHONGO'
                  : 'Daftar Akun Baru'}
              </h2>
              <p className="text-[11px] text-[#FAF2E1]/85 truncate mt-0.5">
                Simpan progres belajar, XP, dan skor kuis Anda
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tab Masuk / Daftar */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F2F5FA] border border-[#E2E7F0]">
            <button
              type="button"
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

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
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
                  htmlFor="auth-display-name"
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
                  id="auth-display-name"
                  type="text"
                  required
                  maxLength={30}
                  value={displayName}
                  onChange={(e) => handleDisplayNameChange(e.target.value)}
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
              htmlFor="auth-email"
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
                id="auth-email"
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
              htmlFor="auth-password"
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
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                maxLength={128}
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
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
                  showPassword ? 'Sembunyikan password' : 'Lihat password'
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
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {isLockedOut
                ? `Tunggu ${formatCountdownMMSS(cooldownSeconds)}`
                : submitting
                  ? mode === 'login'
                    ? 'Sedang Masuk...'
                    : 'Mendaftarkan Akun...'
                  : mode === 'login'
                    ? 'Masuk'
                    : 'Daftar Sekarang'}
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
  );
};
