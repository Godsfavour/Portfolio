import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Ventures', to: '/ventures' },
  { label: 'Expertise', to: '/expertise' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'border-b border-white/8 bg-[#040F1C]/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8 lg:h-20 lg:px-12">
          {/* Zone 1: Single-line editorial wordmark */}
          <Link
            to="/"
            className="font-editorial text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 transition-colors hover:text-[#FFC766] sm:text-2xl"
          >
            Godsfavour Innocent
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200',
                    isActive
                      ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-[1px] after:bg-[#FFA619]'
                      : 'text-[#A9B8CC] hover:text-white'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Primary Contact action + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              data-cursor="OPEN"
              className="hidden items-center gap-2 border border-[#FFA619]/60 bg-[#FFA619]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#FFC766] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#FFA619] hover:text-[#040F1C] lg:inline-flex"
            >
              <span>Let&apos;s Connect</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-editorial-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center border border-white/12 text-white transition-colors hover:border-[#FFA619]/60 hover:text-[#FFC766] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Editorial Mobile Overlay Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-editorial-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#040F1C]/98 px-6 pb-10 pt-24 backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col border-t border-white/10">
              {[...NAV_ITEMS, { label: 'Contact', to: '/contact' }].map((item, idx) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-baseline justify-between border-b border-white/10 py-4 transition-colors',
                      isActive ? 'text-[#FFC766]' : 'text-white hover:text-[#FFC766]'
                    )
                  }
                >
                  <span className="font-editorial text-3xl font-medium">{item.label}</span>
                  <span className="font-mono text-xs tabular-nums text-[#A9B8CC]">
                    0{idx + 1}
                  </span>
                </NavLink>
              ))}
            </nav>

            <div className="space-y-2 text-sm text-[#A9B8CC]">
              <p className="text-white">Godsfavour Innocent</p>
              <p>Nigeria · godsfavourinnocent@gmail.com</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
