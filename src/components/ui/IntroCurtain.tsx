import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';

const INTRO_SEEN_KEY = 'gi_intro_seen_v1';

export function IntroCurtain() {
  const [show, setShow] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    try {
      return !window.sessionStorage.getItem(INTRO_SEEN_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => {
      setShow(false);
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {
        // Ignore sessionStorage errors
      }
    }, 680);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="intro-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040F1C]"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <div className="font-editorial text-4xl font-medium tracking-[0.14em] text-white">
              G<span className="text-[#FFA619]">I</span>
            </div>
            <div className="h-[1px] w-32 overflow-hidden bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-[#FFA619]"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
