import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  ChevronRight,
  Clock,
  Flame,
  History,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Settings,
  Sparkles,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AppView } from '../types/flashcard';
import { UserProfile } from '../services/supabaseProgress';
import { AppRoute } from '../utils/router';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';

export type MobileMenuShortcut =
  | 'sprint5'
  | 'review-wrong'
  | 'notebook'
  | 'courses'
  | 'history'
  | 'progress';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isLocked?: boolean;
  userProfile?: UserProfile | null;
  authLoading?: boolean;
  streakDays?: number;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenSettings?: () => void;
  onOpenProfile?: () => void;
  onMenuShortcut?: (shortcut: MobileMenuShortcut) => void;
  onNavigateRoute?: (route: AppRoute) => void;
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
  streakDays = 0,
  darkMode = false,
  onToggleDarkMode,
  onOpenSettings,
  onOpenProfile,
  onMenuShortcut,
  onNavigateRoute,
  onOpenAuthModal,
  onLogout,
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hamburgerBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const wasMenuOpenRef = useRef(false);

  const [menuOpen, setMenuOpen] = useState(false);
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

  // Close mobile menu when quiz session locks or viewport becomes desktop (>=768px)
  useEffect(() => {
    if (isLocked && menuOpen) {
      setMenuOpen(false);
    }
  }, [isLocked, menuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Manage keyboard Escape + focus into/out of mobile slide-down menu
  useEffect(() => {
    if (menuOpen) {
      wasMenuOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        const firstFocusable = drawerPanelRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), a[href]'
        );
        firstFocusable?.focus();
      }, 40);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMenuOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      hamburgerBtnRef.current?.focus();
    }
  }, [menuOpen]);

  const activeMobileIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeView)
  );

  const closeMenu = () => setMenuOpen(false);

  const handleShortcutClick = (shortcut: MobileMenuShortcut) => {
    closeMenu();
    if (isLocked) return;
    onMenuShortcut?.(shortcut);
  };

  const handleTrustRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    closeMenu();
    if (isLocked) return;
    onNavigateRoute?.(route);
  };

  const shortcutItems: Array<{
    id: MobileMenuShortcut;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'sprint5', label: 'Kuis 5 menit', icon: Clock },
    { id: 'review-wrong', label: 'Ulangi salah', icon: RotateCcw },
    { id: 'notebook', label: 'Catatan', icon: BookMarked },
    { id: 'courses', label: 'Kursus', icon: BookOpen },
    { id: 'history', label: 'Riwayat', icon: History },
    { id: 'progress', label: 'Progres', icon: TrendingUp },
  ];

  return (
    <>
      <header className="sticky top-0 z-35 w-full bg-[#1B2A4A] text-white shadow-[0_2px_10px_rgba(27,42,74,0.22)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 md:h-15 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => {
              closeMenu();
              onSelectView('study');
            }}
            title={
              isLocked
                ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                : 'RETRY NIHONGO — Ayo Belajar Bersama!'
            }
            className={`inline-flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              isLocked ? 'cursor-not-allowed opacity-75' : 'group'
            }`}
          >
            <span className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full sm:rounded-xl bg-[#F5EFE3] sm:bg-white p-0.5 ring-1 ring-[#E5B347]/80 shadow-xs flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-150 group-hover:scale-[1.03]">
              <img
                src={retryNihongoLogo}
                alt="RETRY NIHONGO"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[13px] sm:text-base font-extrabold tracking-tight text-white">
                RETRY NIHONGO
              </span>
              <span className="hidden sm:block text-[11px] font-semibold text-[#FAF2E1]/90 mt-0.5 tracking-wide">
                リトライ · Ayo Belajar Bersama!
              </span>
            </span>
          </button>

          {/* Desktop Navigation (unchanged) */}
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

          {/* Desktop Right Zone */}
          <div className="hidden md:flex items-center justify-end gap-2 shrink-0">
            {authLoading ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white/80 whitespace-nowrap">
                Memuat...
              </span>
            ) : userProfile ? (
              <div className="flex items-center justify-end gap-2 min-w-0 max-w-full">
                <button
                  type="button"
                  onClick={() => onOpenProfile?.()}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs min-w-0 max-w-full overflow-hidden transition-colors"
                  title={`${userProfile.display_name} · JLPT ${userProfile.current_jlpt} · ${userProfile.xp} XP`}
                >
                  <UserIcon
                    className="w-3.5 h-3.5 text-[#E5B347] shrink-0 hidden lg:inline"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-white min-w-0 max-w-[110px] lg:max-w-[135px] truncate">
                    {userProfile.display_name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#E5B347] text-[#1B2A4A] text-[11px] font-extrabold leading-none shrink-0">
                    {userProfile.current_jlpt}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#FAF2E1] font-mono-num font-semibold shrink-0 whitespace-nowrap">
                    <Sparkles
                      className="w-3 h-3 text-[#E5B347] shrink-0"
                      aria-hidden="true"
                    />
                    {userProfile.xp} XP
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSettings?.()}
                  aria-label="Pengaturan"
                  title="Pengaturan belajar & mode gelap"
                  className="inline-flex items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors shrink-0"
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                </button>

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
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#D8452F] border border-white/15 text-xs font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">Keluar</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenSettings?.()}
                  aria-label="Pengaturan"
                  title="Pengaturan belajar & mode gelap"
                  className="inline-flex items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors shrink-0"
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onOpenAuthModal?.('login')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onOpenAuthModal?.('register')}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#D8452F] hover:bg-[#C13925] text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Daftar
                </button>
              </div>
            )}
          </div>

          {/* Mobile Right Zone: Streak Chip + Hamburger (32px visual inside >=44px tap target) */}
          <div className="flex md:hidden items-center justify-end gap-1.5 shrink-0">
            <div
              aria-label={`Streak belajar ${streakDays} hari`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 border border-white/15 text-xs font-mono-num font-bold text-white whitespace-nowrap"
            >
              <Flame
                className={`w-3.5 h-3.5 shrink-0 ${
                  streakDays > 0 ? 'text-[#FF8A75]' : 'text-[#F6A698]'
                }`}
                aria-hidden="true"
              />
              <span>{streakDays}</span>
            </div>

            <button
              ref={hamburgerBtnRef}
              type="button"
              disabled={isLocked}
              aria-expanded={menuOpen}
              aria-controls="mobile-slide-menu"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="min-w-[44px] min-h-[44px] -mr-1.5 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span
                className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
                  menuOpen
                    ? 'bg-white/18 border-white/30 text-white'
                    : 'bg-white/10 border-white/20 text-white'
                }`}
              >
                {menuOpen ? (
                  <X className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Hamburger Menu + Scrim */}
      <div
        aria-hidden={!menuOpen}
        onClick={closeMenu}
        className={`md:hidden fixed inset-x-0 top-14 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 bg-[#0F172A]/45 backdrop-blur-[1px] mobile-drawer-scrim ${
          menuOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
      />

      <div
        id="mobile-slide-menu"
        ref={drawerPanelRef}
        role="menu"
        aria-label="Menu navigasi dan akun"
        aria-hidden={!menuOpen}
        className={`md:hidden fixed inset-x-0 top-14 z-34 rounded-b-3xl bg-white dark:bg-[#1B2A4A] text-[#1B2A4A] dark:text-[#F1F5F9] border-b border-[#E4DEC9] dark:border-[#2E416B] shadow-[0_20px_48px_rgba(15,23,42,0.28)] max-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom))] overflow-y-auto mobile-drawer-panel ${
          menuOpen
            ? 'translate-y-0 opacity-100 visible pointer-events-auto'
            : '-translate-y-4 opacity-0 invisible pointer-events-none'
        }`}
      >
        <div className="px-4 pt-4 pb-5 space-y-4">
          {/* a. Profil akun */}
          {userProfile ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-[#1B2A4A] dark:bg-[#243760] text-white flex items-center justify-center shrink-0 font-bold text-base">
                  {userProfile.display_name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-base font-bold text-[#1B2A4A] dark:text-white truncate">
                    {userProfile.display_name}
                  </div>
                  <div className="text-xs text-[#5B6577] dark:text-[#CBD5E1] flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-num font-semibold text-[#D8452F] dark:text-[#FF9B8B]">
                      JLPT {userProfile.current_jlpt}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{streakDays} hari streak</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  closeMenu();
                  onOpenProfile?.();
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1B2A4A]/25 dark:border-white/25 text-xs font-bold text-[#1B2A4A] dark:text-white hover:bg-[#F5EFE3] dark:hover:bg-[#243760] transition-colors whitespace-nowrap shrink-0"
              >
                Lihat profil
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#1B2A4A] dark:bg-[#243760] text-white flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-base font-bold text-[#1B2A4A] dark:text-white">
                    Halo, Tamu
                  </div>
                  <p className="text-xs text-[#5B6577] dark:text-[#CBD5E1]">
                    Masuk agar progres tersimpan
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    closeMenu();
                    onOpenAuthModal?.('register');
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#D8452F] hover:bg-[#C13925] text-white text-sm font-bold transition-colors"
                >
                  Daftar
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    closeMenu();
                    onOpenAuthModal?.('login');
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#1B2A4A] dark:border-white/35 text-[#1B2A4A] dark:text-white hover:bg-[#F5EFE3] dark:hover:bg-[#243760] text-sm font-bold transition-colors"
                >
                  Masuk
                </button>
              </div>
            </div>
          )}

          {/* b. Pintasan (3 kolom x 2 baris) */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#5B6577] dark:text-[#CBD5E1]">
              Pintasan
            </div>
            <div className="grid grid-cols-3 gap-2">
              {shortcutItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleShortcutClick(item.id)}
                    className="min-h-[70px] rounded-xl bg-[#F5EFE3] dark:bg-[#13203B] hover:bg-[#ECE2CE] dark:hover:bg-[#243760] border border-[#E9E0CE] dark:border-[#2C3E66] px-2 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F]"
                  >
                    <Icon
                      className="w-4.5 h-4.5 text-[#D8452F]"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-semibold text-[#1B2A4A] dark:text-[#F1F5F9] leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* c. Mode gelap & Pengaturan */}
          <div className="border-t border-[#EFEAE0] dark:border-[#2C3E66] divide-y divide-[#EFEAE0] dark:divide-[#2C3E66]">
            <div className="min-h-[48px] py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Moon
                  className="w-4 h-4 text-[#1B2A4A] dark:text-[#E5B347]"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-[#1B2A4A] dark:text-white">
                  Mode gelap
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Mode gelap"
                onClick={() => onToggleDarkMode?.()}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F] ${
                  darkMode
                    ? 'bg-[#D8452F]'
                    : 'bg-[#DDD6C6] dark:bg-[#334155]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeMenu();
                onOpenSettings?.();
              }}
              className="w-full min-h-[48px] py-2 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#13203B] rounded-lg transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Settings
                  className="w-4 h-4 text-[#1B2A4A] dark:text-[#CBD5E1]"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-[#1B2A4A] dark:text-white">
                  Pengaturan
                </span>
              </span>
              <ChevronRight
                className="w-4 h-4 text-[#5B6577] dark:text-[#CBD5E1]"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* d. Tautan kecil */}
          <div className="border-t border-[#EFEAE0] dark:border-[#2C3E66] pt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5B6577] dark:text-[#CBD5E1]">
            <a
              href="/about"
              onClick={(e) => handleTrustRouteClick(e, '/about')}
              className="py-1 hover:text-[#1B2A4A] dark:hover:text-white transition-colors"
            >
              Tentang kami
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/contact"
              onClick={(e) => handleTrustRouteClick(e, '/contact')}
              className="py-1 hover:text-[#1B2A4A] dark:hover:text-white transition-colors"
            >
              Kontak
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/privacy-policy"
              onClick={(e) => handleTrustRouteClick(e, '/privacy-policy')}
              className="py-1 hover:text-[#1B2A4A] dark:hover:text-white transition-colors"
            >
              Kebijakan privasi
            </a>
          </div>

          {/* Keluar untuk pengguna login */}
          {userProfile && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeMenu();
                onLogout?.();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8452F]/40 text-[#D8452F] hover:bg-[#D8452F]/10 text-xs font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </div>

      {/* Bar Navigasi Bawah Mobile */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1B2A4A] text-white border-t border-white/15 pb-[env(safe-area-inset-bottom)]"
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
                onClick={() => {
                  closeMenu();
                  onSelectView(item.id);
                }}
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
