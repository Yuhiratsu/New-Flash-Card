import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  BookOpen,
  BookMarked,
  Award,
  LogIn,
  LogOut,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { AppView } from '../types/flashcard';
import { UserProfile } from '../services/supabaseProgress';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isLocked?: boolean;
  userProfile?: UserProfile | null;
  authLoading?: boolean;
  onOpenAuthModal?: (mode?: 'login' | 'register') => void;
  onLogout?: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'study', label: 'Beranda', icon: Home },
  { id: 'courses', label: 'Kursus', icon: BookOpen },
  { id: 'notebook', label: 'Catatan', icon: BookMarked },
  { id: 'quiz', label: 'Kuis', icon: Award },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  isLocked = false,
  userProfile = null,
  authLoading = false,
  onOpenAuthModal,
  onLogout,
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
  }>({ left: 0, width: 0 });

  useEffect(() => {
    const updateIndicator = () => {
      const btn = buttonRefs.current[activeView];
      if (btn) {
        setIndicatorStyle({
          left: btn.offsetLeft,
          width: btn.offsetWidth,
        });
      }
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeView]);

  const activeMobileIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeView)
  );

  return (
    <>
      <header className="sticky top-0 z-30 w-full overflow-x-clip bg-[#1D3B5E] text-white shadow-[0_2px_10px_rgba(29,59,94,0.16)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 md:h-15 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onSelectView('study')}
            title={
              isLocked
                ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                : 'RETRY NIHONGO — Ayo Belajar Bersama!'
            }
            className={`inline-flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              isLocked ? 'cursor-not-allowed opacity-75' : 'group'
            }`}
          >
            <span className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 shadow-xs flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-150 group-hover:scale-[1.03]">
              <img
                src={retryNihongoLogo}
                alt="RETRY NIHONGO"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-xs sm:text-base font-extrabold tracking-tight text-white">
                RETRY NIHONGO
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-[#FAF2E1]/90 mt-0.5 tracking-wide">
                リトライ · Ayo Belajar Bersama!
              </span>
            </span>
          </button>

          <nav
            ref={navRef}
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-4 lg:gap-7 relative shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    buttonRefs.current[item.id] = el;
                  }}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onSelectView(item.id)}
                  title={
                    isLocked && !isActive
                      ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                      : undefined
                  }
                  className={`relative py-4.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'text-white font-semibold'
                      : isLocked
                        ? 'text-white/45 cursor-not-allowed'
                        : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Gliding Sparkle Gold Underline */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 h-[3px] bg-[#E5B347] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                left: `${indicatorStyle.left}px`,
                width: `${indicatorStyle.width}px`,
              }}
            />
          </nav>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0 flex-1 md:flex-initial">
            {authLoading ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-[11px] sm:text-xs text-white/80 whitespace-nowrap">
                Memuat...
              </span>
            ) : userProfile ? (
              <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0 max-w-full">
                <div
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] sm:text-xs min-w-0 max-w-full overflow-hidden"
                  title={`${userProfile.display_name} · JLPT ${userProfile.current_jlpt} · ${userProfile.xp} XP`}
                >
                  <UserIcon
                    className="w-3.5 h-3.5 text-[#E5B347] shrink-0 hidden lg:inline"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-white min-w-0 max-w-[74px] sm:max-w-[110px] lg:max-w-[135px] truncate">
                    {userProfile.display_name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#E5B347] text-[#1D3B5E] text-[10px] font-extrabold leading-none shrink-0">
                    {userProfile.current_jlpt}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#FAF2E1] font-mono-num font-semibold shrink-0 whitespace-nowrap">
                    <Sparkles
                      className="w-3 h-3 text-[#E5B347] shrink-0"
                      aria-hidden="true"
                    />
                    {userProfile.xp} XP
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={onLogout}
                  aria-label="Keluar dari akun"
                  title={
                    isLocked
                      ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                      : 'Keluar dari akun'
                  }
                  className="inline-flex items-center justify-center gap-1 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/10 hover:bg-[#E35B59]/85 border border-white/15 text-xs font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">Keluar</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onOpenAuthModal?.('login')}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onOpenAuthModal?.('register')}
                  className="inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#E5B347] hover:bg-[#d8a53a] text-[#1D3B5E] text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Daftar
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Bar Navigasi Bawah Mobile */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1D3B5E] text-white border-t border-white/15 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="relative grid grid-cols-4 h-14">
          <span
            aria-hidden="true"
            className="absolute top-0 h-[3px] w-1/4 bg-[#E5B347] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${activeMobileIndex * 100}%)` }}
          />
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectView(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white opacity-100 -translate-y-0.5'
                    : isLocked
                      ? 'text-white/40 opacity-60 cursor-not-allowed'
                      : 'text-white/75 opacity-85'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
