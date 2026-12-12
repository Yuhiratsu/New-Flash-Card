import React, { useEffect, useRef, useState } from 'react';
import { Home, BookOpen, BookMarked, Award } from 'lucide-react';
import { AppView } from '../types/flashcard';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isLocked?: boolean;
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
      <header className="sticky top-0 z-30 bg-[#1C9FAF] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onSelectView('study')}
            title={
              isLocked
                ? 'Selesaikan atau hentikan kuis terlebih dahulu'
                : undefined
            }
            className={`text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              isLocked ? 'cursor-not-allowed opacity-75' : ''
            }`}
          >
            Kotonoha
          </button>

          <nav
            ref={navRef}
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7 relative"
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
                  className={`relative py-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'text-white'
                      : isLocked
                        ? 'text-white/45 cursor-not-allowed'
                        : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Gliding Amber Underline */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 h-[3px] bg-[#F4B41A] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                left: `${indicatorStyle.left}px`,
                width: `${indicatorStyle.width}px`,
              }}
            />
          </nav>

          <span className="hidden md:inline-block text-xs text-white/85 whitespace-nowrap shrink-0">
            {isLocked ? 'Sesi Kuis Berlangsung' : 'Belajar Bahasa Jepang'}
          </span>
        </div>
      </header>

      {/* Bar Navigasi Bawah Mobile */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1C9FAF] text-white border-t border-white/15"
      >
        <div className="relative grid grid-cols-4 h-14">
          <span
            aria-hidden="true"
            className="absolute top-0 h-[3px] w-1/4 bg-[#F4B41A] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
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
