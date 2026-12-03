import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hoverInteractive, setHoverInteractive] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let rafId = 0;
    const animate = () => {
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      if (cursorEl) {
        setLabel(cursorEl.getAttribute('data-cursor'));
        setHoverInteractive(true);
        return;
      }
      const interactive = target?.closest('a, button, input, textarea, select, [role="button"]');
      setLabel(null);
      setHoverInteractive(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 rounded-full bg-[#FFA619] transition-[width,height,opacity] duration-150 ${
          label ? 'h-0 w-0 opacity-0' : 'h-1.5 w-1.5 opacity-95'
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 ease-out ${
          label
            ? 'h-16 w-16 border-[#FFA619]/80 bg-[#040F1C]/85 backdrop-blur-sm'
            : hoverInteractive
              ? 'h-10 w-10 border-[#FFA619]/70 bg-[#FFA619]/8'
              : 'h-7 w-7 border-white/25 bg-transparent'
        }`}
      >
        {label ? (
          <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#FFC766]">
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
