import React, { useEffect } from 'react';
import { Clock, Lock, LogIn, Sparkles, UserPlus, X } from 'lucide-react';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';

export type AccessPromptKind = 'login-required' | 'coming-soon';

interface AccessPromptModalProps {
  isOpen: boolean;
  kind: AccessPromptKind;
  title: string;
  message: string;
  onClose: () => void;
  onOpenLogin?: (mode?: 'login' | 'register') => void;
}

export const AccessPromptModal: React.FC<AccessPromptModalProps> = ({
  isOpen,
  kind,
  title,
  message,
  onClose,
  onOpenLogin,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isLoginPrompt = kind === 'login-required';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2B40]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-prompt-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E2E7F0] shadow-[0_20px_50px_rgba(27,43,64,0.24)] overflow-hidden auth-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Seragam */}
        <div className="bg-[#1D3B5E] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={retryNihongoLogo}
                alt="RETRY NIHONGO"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#FAF2E1]/85 truncate">
                {isLoginPrompt ? 'Akses Member RETRY NIHONGO' : 'Status Fitur'}
              </p>
              <h2
                id="access-prompt-title"
                className="text-sm sm:text-base font-bold leading-tight truncate"
              >
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemberitahuan"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Isi Pesan */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isLoginPrompt
                  ? 'bg-[#EEF3F9] text-[#1D3B5E] border border-[#D4DCE8]'
                  : 'bg-[#FCF6E6] text-[#B4831D] border border-[#E5B347]/50'
              }`}
            >
              {isLoginPrompt ? (
                <Lock className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Clock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1.5 min-w-0">
              {!isLoginPrompt && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FCF6E6] border border-[#E5B347]/60 text-[#8F6510] text-[11px] font-bold uppercase tracking-wide">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  Coming Soon
                </span>
              )}
              <p className="text-sm text-[#2C3E55] leading-relaxed">{message}</p>
              {isLoginPrompt && (
                <p className="text-xs text-[#68778C] leading-relaxed">
                  Gratis membuat akun — progres belajar, riwayat skor kuis, dan XP
                  Anda akan tersimpan otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Tombol Aksi */}
          {isLoginPrompt ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#D7DFEC] bg-white hover:bg-[#F7F8FB] text-[#53647B] text-xs font-semibold transition-colors"
              >
                Nanti Saja
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin?.('register');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#FAF2E1] hover:bg-[#F4E6C6] border border-[#E5B347]/60 text-[#1D3B5E] text-xs font-bold transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Daftar Akun</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin?.('login');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Masuk / Login</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-[#1D3B5E] hover:bg-[#152C48] text-white text-xs font-bold shadow-xs transition-colors"
              >
                Mengerti
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
