import React, { useEffect, useRef } from 'react';
import { Award, Flame, LogOut, Sparkles, User as UserIcon, X } from 'lucide-react';
import { UserProfile } from '../services/supabaseProgress';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  email?: string | null;
  streakDays: number;
  todayQuizzes: number;
  dailyTarget: number;
  onLogout: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  email,
  streakDays,
  todayQuizzes,
  dailyTarget,
  onLogout,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !userProfile) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1B2A4A] text-[#1B2A4A] dark:text-[#F1F5F9] border border-[#E4DEC9] dark:border-[#2E416B] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#1B2A4A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#2A3E68] border border-white/20 flex items-center justify-center shrink-0">
              <UserIcon className="w-5 h-5 text-[#FAF2E1]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-base font-bold text-white truncate"
              >
                {userProfile.display_name}
              </h2>
              <p className="text-[11px] text-[#CBD5E1] truncate">
                {email || `Level aktif JLPT ${userProfile.current_jlpt}`}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup profil"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-white/80 hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3 text-center">
              <Award
                className="w-4 h-4 text-[#D8452F] mx-auto mb-1"
                aria-hidden="true"
              />
              <div className="text-sm font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {userProfile.current_jlpt}
              </div>
              <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                Level
              </div>
            </div>

            <div className="rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3 text-center">
              <Flame
                className="w-4 h-4 text-[#D8452F] mx-auto mb-1"
                aria-hidden="true"
              />
              <div className="text-sm font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {streakDays} hari
              </div>
              <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                Streak
              </div>
            </div>

            <div className="rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] p-3 text-center">
              <Sparkles
                className="w-4 h-4 text-[#E5B347] mx-auto mb-1"
                aria-hidden="true"
              />
              <div className="text-sm font-extrabold font-mono-num text-[#1B2A4A] dark:text-white">
                {userProfile.xp}
              </div>
              <div className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                XP
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66] px-3.5 py-3 flex items-center justify-between text-xs">
            <span className="text-[#5B6577] dark:text-[#CBD5E1]">
              Target kuis hari ini
            </span>
            <span className="font-mono-num font-bold text-[#1B2A4A] dark:text-white">
              {todayQuizzes}/{dailyTarget} selesai
            </span>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1B2A4A] dark:bg-[#243760] hover:opacity-95 text-white text-xs font-bold transition-opacity"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D8452F]/40 text-[#D8452F] hover:bg-[#D8452F]/10 text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
