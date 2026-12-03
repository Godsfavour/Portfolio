import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  cursorLabel?: string;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className,
  to,
  href,
  target,
  rel,
  onClick,
  type = 'button',
  disabled,
  cursorLabel,
  ariaLabel,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (typeof window !== 'undefined') {
      if (!window.matchMedia('(pointer: fine)').matches) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({
      x: Math.max(-5, Math.min(5, relX * 5)),
      y: Math.max(-5, Math.min(5, relY * 5)),
    });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
  };

  const sharedClass = cn(
    'inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 transition-colors duration-200',
    className
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className="inline-block"
    >
      {to ? (
        <Link to={to} className={sharedClass} data-cursor={cursorLabel} aria-label={ariaLabel}>
          {children}
        </Link>
      ) : href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          className={sharedClass}
          data-cursor={cursorLabel}
          aria-label={ariaLabel}
        >
          {children}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={sharedClass}
          data-cursor={cursorLabel}
          aria-label={ariaLabel}
        >
          {children}
        </button>
      )}
    </div>
  );
}
