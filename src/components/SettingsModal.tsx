import React, { useEffect, useRef } from 'react';
import { Moon, Settings, Volume2, X } from 'lucide-react';
import { StudySettings } from '../types/flashcard';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: StudySettings;
  onUpdateSettings: (next: StudySettings) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  darkMode,
  onToggleDarkMode,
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

  if (!isOpen) return null;

  const toggleField = (key: keyof StudySettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const studyToggles: Array<{
    key: keyof StudySettings;
    label: string;
    description: string;
  }> = [
    {
      key: 'slowAudio',
      label: 'Audio pelafalan lambat',
      description: 'Putar suara bahasa Jepang dengan tempo lebih pelan dan jelas.',
    },
    {
      key: 'soundEffects',
      label: 'Efek suara kuis',
      description: 'Bunyi umpan balik saat jawaban benar atau salah.',
    },
    {
      key: 'showFurigana',
      label: 'Tampilkan furigana',
      description: 'Munculkan bacaan hiragana di atas kanji pada kartu belajar.',
    },
    {
      key: 'showRomaji',
      label: 'Tampilkan romaji',
      description: 'Sertakan pelafalan huruf Latin untuk membantu pembacaan awal.',
    },
    {
      key: 'showPitchAccent',
      label: 'Pola aksen nada',
      description: 'Tampilkan garis intonasi tinggi-rendah kosakata.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1B2A4A] text-[#1B2A4A] dark:text-[#F1F5F9] border border-[#E4DEC9] dark:border-[#2E416B] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#EFEAE0] dark:border-[#2E416B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F5EFE3] dark:bg-[#243760] text-[#D8452F] flex items-center justify-center shrink-0">
              <Settings className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-modal-title"
                className="text-base font-bold text-[#1B2A4A] dark:text-white"
              >
                Pengaturan Belajar
              </h2>
              <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1]">
                Preferensi tampilan, audio, dan kartu latihan
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#5B6577] dark:text-[#CBD5E1] hover:bg-[#F5EFE3] dark:hover:bg-[#243760] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
          {/* Dark Mode Row */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#13203B] border border-[#EAE4D7] dark:border-[#2C3E66]">
            <div className="flex items-start gap-3 min-w-0">
              <Moon
                className="w-4.5 h-4.5 text-[#1B2A4A] dark:text-[#E5B347] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-semibold text-[#1B2A4A] dark:text-white">
                  Mode gelap
                </div>
                <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1] mt-0.5">
                  Tampilan malam bernuansa biru tua agar nyaman di mata.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              aria-label="Aktifkan mode gelap"
              onClick={onToggleDarkMode}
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

          <div className="pt-1 flex items-center gap-1.5 text-[11px] font-bold text-[#5B6577] dark:text-[#CBD5E1]">
            <Volume2 className="w-3.5 h-3.5 text-[#D8452F]" aria-hidden="true" />
            <span>Audio &amp; Kartu Belajar</span>
          </div>

          <div className="divide-y divide-[#EFEAE0] dark:divide-[#2C3E66] rounded-xl border border-[#EAE4D7] dark:border-[#2C3E66] bg-white dark:bg-[#13203B] overflow-hidden">
            {studyToggles.map((item) => {
              const checked = settings[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1B2A4A] dark:text-white">
                      {item.label}
                    </div>
                    <p className="text-[11px] text-[#5B6577] dark:text-[#CBD5E1] mt-0.5 leading-snug">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.label}
                    onClick={() => toggleField(item.key)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8452F] ${
                      checked
                        ? 'bg-[#1D9E75]'
                        : 'bg-[#DDD6C6] dark:bg-[#334155]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#EFEAE0] dark:border-[#2E416B] bg-[#FAF8F4] dark:bg-[#13203B] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1B2A4A] dark:bg-[#D8452F] hover:opacity-95 text-white text-xs font-bold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
