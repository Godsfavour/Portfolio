import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import type { ProjectGalleryItem } from '../../types/portfolio';

interface GalleryLightboxProps {
  items: ProjectGalleryItem[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const current = items[activeIndex];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  if (!current) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) onChangeIndex((activeIndex + 1) % items.length);
      else onChangeIndex((activeIndex - 1 + items.length) % items.length);
    }
    touchStartX.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project gallery viewer"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#040F1C]/96 p-5 backdrop-blur-xl sm:p-8"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tabular-nums text-[#A9B8CC]">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative my-6 flex flex-1 items-center justify-center">
        {items.length > 1 ? (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous image"
            className="absolute left-0 z-10 inline-flex h-12 w-12 items-center justify-center border border-white/15 bg-[#040F1C]/80 text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <img
          src={current.image_url}
          alt={current.caption || 'Project visual'}
          referrerPolicy="no-referrer"
          className="max-h-[72vh] max-w-[90vw] border border-white/10 object-contain"
        />

        {items.length > 1 ? (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
            aria-label="Next image"
            className="absolute right-0 z-10 inline-flex h-12 w-12 items-center justify-center border border-white/15 bg-[#040F1C]/80 text-white transition-colors hover:border-[#FFA619] hover:text-[#FFC766]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm text-[#A9B8CC]">{current.caption}</p>
      </div>
    </div>
  );
}
