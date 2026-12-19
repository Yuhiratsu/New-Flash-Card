import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import retryNihongoLogo from '../assets/retry-nihongo-logo.png';

interface ErrorBoundaryState {
  hasError: boolean;
  recoveryAttempts: number;
}

const CORRUPTIBLE_LOCAL_KEYS = [
  'kotonoha_cards_id_v1',
  'kotonoha_custom_kanji_v1',
  'kotonoha_settings_v2',
  'kotonoha_stars_v1',
  'kotonoha_quiz_tier_progress_v1',
  'kotonoha_quiz_single_scores_v1',
  'kotonoha_unlocked_levels_v1',
  'kotonoha_quiz_history_v1',
  'kotonoha_adaptive_lockout_v1',
];

function purgeCorruptLocalCache(): void {
  try {
    for (const key of CORRUPTIBLE_LOCAL_KEYS) {
      localStorage.removeItem(key);
    }
    sessionStorage.clear();
  } catch {
    // Abaikan jika penyimpanan dibatasi
  }
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  private autoRecoverTimer: number | null = null;

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      recoveryAttempts: 0,
    };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Pemulihan otomatis satu kali bila terjadi state lokal korup saat render
    if (this.state.recoveryAttempts === 0) {
      purgeCorruptLocalCache();
      this.autoRecoverTimer = window.setTimeout(() => {
        this.setState((prev) => ({
          hasError: false,
          recoveryAttempts: prev.recoveryAttempts + 1,
        }));
      }, 150);
    }
  }

  componentWillUnmount(): void {
    if (this.autoRecoverTimer !== null) {
      window.clearTimeout(this.autoRecoverTimer);
    }
  }

  private handleSafeSessionRecovery = (): void => {
    purgeCorruptLocalCache();
    this.setState({
      hasError: false,
      recoveryAttempts: 0,
    });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8FB] text-[#1B2B40] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#E2E7F0] rounded-2xl shadow-[0_14px_40px_rgba(29,59,94,0.12)] overflow-hidden">
            <div className="bg-[#1D3B5E] text-white px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white p-0.5 ring-1 ring-[#E5B347]/80 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={retryNihongoLogo}
                  alt="RETRY NIHONGO"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">
                  Pemulihan Sesi Aman
                </h1>
                <p className="text-[11px] text-[#FAF2E1]/85 mt-0.5">
                  RETRY NIHONGO · Perlindungan Otomatis
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-[#EEF3F9] border border-[#1D3B5E]/15 p-3.5 text-xs text-[#1D3B5E]">
                <ShieldCheck className="w-4.5 h-4.5 shrink-0 mt-0.5 text-[#1D3B5E]" />
                <p className="leading-relaxed">
                  Terjadi gangguan sementara pada tampilan atau data lokal. Akun
                  dan progres Anda di server tetap aman. Klik tombol di bawah
                  untuk memulihkan sesi dengan bersih.
                </p>
              </div>

              <button
                type="button"
                onClick={this.handleSafeSessionRecovery}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1D3B5E] hover:bg-[#162E4A] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Pulihkan Sesi Aman</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
