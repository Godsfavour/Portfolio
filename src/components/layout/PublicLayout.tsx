import { RefreshCw } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';

export function PublicLayout() {
  const { pathname } = useLocation();
  const { dataSource, outageMessage, retryFetch } = usePortfolio();
  const { theme } = useTheme();
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !spotlightRef.current) return;
    spotlightRef.current.style.setProperty('--mx', `${e.clientX}px`);
    spotlightRef.current.style.setProperty('--my', `${e.clientY}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className="relative min-h-screen bg-canvas text-ink transition-colors duration-200"
    >
      {/* Subtle film grain overlay */}
      <div
        aria-hidden="true"
        className="editorial-grain pointer-events-none fixed inset-0 z-10"
      />

      {/* Lightweight desktop radial spotlight tuned per theme */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden opacity-70 lg:block"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(620px circle at var(--mx, 50%) var(--my, 20%), rgba(15, 59, 107, 0.24), rgba(255, 166, 25, 0.03) 38%, transparent 72%)'
              : 'radial-gradient(620px circle at var(--mx, 50%) var(--my, 20%), rgba(7, 41, 77, 0.06), rgba(255, 166, 25, 0.05) 38%, transparent 72%)',
        }}
      />

      <Navbar />

      {/* Graceful degradation notice only during an actual live Supabase outage */}
      {dataSource === 'fallback-outage' ? (
        <div
          role="status"
          className="relative z-30 border-b border-[#FFA619]/35 bg-surface-alt px-5 pt-20 pb-3 text-xs text-accent sm:px-8 lg:pt-24"
        >
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3">
            <p>
              {outageMessage ||
                'Live portfolio content is temporarily unreachable. Showing essential portfolio overview.'}
            </p>
            <button
              type="button"
              onClick={() => void retryFetch()}
              className="inline-flex items-center gap-1.5 border border-[#FFA619]/50 px-3 py-1 text-xs font-medium text-ink hover:bg-[#FFA619]/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : null}

      <main id="main-content" className="relative z-20">
        <Outlet />
      </main>

      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}
