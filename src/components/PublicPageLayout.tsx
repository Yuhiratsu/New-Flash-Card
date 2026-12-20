import React from 'react';
import { ArrowLeft } from 'lucide-react';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';
import { AppRoute, TRUST_NAV_LINKS } from '../utils/router';
import { SiteFooter } from './SiteFooter';

interface PublicPageLayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  eyebrow: string;
  title: string;
  subtitle?: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export const PublicPageLayout: React.FC<PublicPageLayoutProps> = ({
  currentRoute,
  onNavigate,
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  children,
}) => {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FB] text-[#1B2B40]">
      {/* Header Seragam dengan TopBar & AuthGatePage */}
      <header className="sticky top-0 z-30 w-full overflow-x-clip bg-[#1D3B5E] text-white shadow-[0_2px_10px_rgba(29,59,94,0.16)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 md:h-15 flex items-center justify-between gap-2 sm:gap-3">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 hover:opacity-95 transition-opacity"
          >
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 shadow-xs flex items-center justify-center shrink-0 overflow-hidden">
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
          </a>

          <nav
            aria-label="Halaman Informasi Publik"
            className="hidden md:flex items-center gap-1"
          >
            {TRUST_NAV_LINKS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#FAF2E1] ring-1 ring-[#E5B347]/60'
                      : 'text-[#FAF2E1]/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white text-[#1D3B5E] hover:bg-[#FAF2E1] text-xs font-bold shadow-xs transition-colors shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Beranda</span>
            <span className="hidden sm:inline">Kembali ke Beranda</span>
          </a>
        </div>

        {/* Navigasi cepat responsif untuk layar kecil */}
        <div className="md:hidden border-t border-white/10 bg-[#17314F]">
          <nav
            aria-label="Navigasi Halaman Informasi Mobile"
            className="max-w-6xl mx-auto px-4 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar"
          >
            {TRUST_NAV_LINKS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#FAF2E1] ring-1 ring-[#E5B347]/60'
                      : 'text-[#FAF2E1]/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Garis Aksen Emas Tipis di Bawah Header */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#E5B347] via-[#E35B59]/75 to-[#1D3B5E]" />

      {/* Konten Artikel Terpusat (max-width: 768px) */}
      <main className="flex-1 w-full">
        <div className="max-w-[768px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <article className="bg-white border border-[#E2E7F0] rounded-2xl shadow-[0_8px_30px_rgba(29,59,94,0.06)] overflow-hidden">
            <div className="px-6 sm:px-10 pt-7 sm:pt-9 pb-6 border-b border-[#E2E7F0] bg-[#FAFBFD]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C58C1E] mb-2">
                {eyebrow}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D3B5E] leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2.5 text-sm sm:text-base text-[#53647B] leading-relaxed">
                  {subtitle}
                </p>
              )}
              {lastUpdated && (
                <p className="mt-3 text-xs font-medium text-[#68778C]">
                  Terakhir diperbarui: <span className="text-[#1B2B40] font-semibold">{lastUpdated}</span>
                </p>
              )}
            </div>

            <div className="px-6 sm:px-10 py-7 sm:py-9 space-y-7 text-[15px] leading-relaxed text-[#2C3E55]">
              {children}
            </div>
          </article>

          <div className="mt-6 flex items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3B5E] hover:bg-[#162E4A] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </a>

            <span className="text-xs text-[#68778C] hidden sm:inline">
              RETRY NIHONGO · <span className="font-jp">継続は力なり</span>
            </span>
          </div>
        </div>
      </main>

      <SiteFooter currentRoute={currentRoute} onNavigate={onNavigate} />
    </div>
  );
};
