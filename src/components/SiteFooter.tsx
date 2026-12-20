import React from 'react';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';
import { AppRoute, TRUST_NAV_LINKS } from '../utils/router';

interface SiteFooterProps {
  currentRoute?: AppRoute;
  onNavigate: (route: AppRoute) => void;
  disabled?: boolean;
  subtitle?: string;
  hideOnMobile?: boolean;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  currentRoute = '/',
  onNavigate,
  disabled = false,
  subtitle = 'Platform belajar bahasa Jepang mandiri untuk pembelajar JLPT N5 hingga N1',
  hideOnMobile = false,
}) => {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    if (disabled) return;
    onNavigate(route);
  };

  return (
    <footer
      className={`${
        hideOnMobile ? 'hidden md:block ' : ''
      }border-t border-[#E2E7F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] text-xs text-[#5B6577] dark:text-[#CBD5E1]`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2.5 self-start hover:opacity-90 transition-opacity"
          >
            <img
              src={retryNihongoLogo}
              alt="RETRY NIHONGO"
              className="w-6 h-6 rounded object-contain shrink-0"
            />
            <span className="font-bold text-[#1B2A4A] dark:text-white tracking-tight">
              RETRY NIHONGO
            </span>
          </a>
          <span
            className="hidden sm:inline text-[#CBD5E1] dark:text-[#475569]"
            aria-hidden="true"
          >
            ·
          </span>
          <span className="text-[#5B6577] dark:text-[#CBD5E1]">{subtitle}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5">
          <nav
            aria-label="Navigasi Kebijakan dan Informasi"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
          >
            {TRUST_NAV_LINKS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={disabled ? 'true' : undefined}
                  className={`py-1 font-medium transition-colors ${
                    disabled
                      ? 'opacity-50 cursor-not-allowed text-[#5B6577] dark:text-[#64748B]'
                      : isActive
                        ? 'text-[#1B2A4A] dark:text-white font-semibold underline underline-offset-4 decoration-[#E5B347] decoration-2'
                        : 'text-[#5B6577] dark:text-[#CBD5E1] hover:text-[#1B2A4A] dark:hover:text-white hover:underline underline-offset-4'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <span className="text-[11px] font-medium text-[#5B6577] dark:text-[#94A3B8] sm:border-l sm:border-[#E2E7F0] dark:sm:border-[#1E293B] sm:pl-4">
            © 2026 RETRY NIHONGO
          </span>
        </div>
      </div>
    </footer>
  );
};
