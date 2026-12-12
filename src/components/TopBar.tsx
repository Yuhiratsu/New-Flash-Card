import React from 'react';
import { Home, BookOpen, BookMarked, Award } from 'lucide-react';
import { AppView } from '../types/flashcard';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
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
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 bg-[#1C9FAF] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectView('study')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Kotonoha
          </button>

          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`relative py-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive ? 'text-white' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F4B41A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <span className="hidden md:inline-block text-xs text-white/85 whitespace-nowrap shrink-0">
            Belajar Bahasa Jepang
          </span>
        </div>
      </header>

      {/* Bar Navigasi Bawah Mobile */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1C9FAF] text-white border-t border-white/15"
      >
        <div className="grid grid-cols-4 h-14">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-opacity ${
                  isActive ? 'text-white opacity-100' : 'text-white/75 opacity-85'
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
