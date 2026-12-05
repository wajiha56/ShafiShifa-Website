import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { registerSheet } from '../lib/sheetHistory';
import { useDialogFocus } from '../lib/useDialogFocus';

/**
 * One pop-up for the whole site. On phones it slides up from the bottom as a sheet with a grab bar;
 * on larger screens it is a centred card. Esc, the backdrop, Android back, or dragging the grab bar or title down closes it, the page behind does not scroll,
 * and the form's main (submit) button stays pinned in view while the sheet scrolls (see .ss-sheet in index.css).
 * It is portalled to <body> so era print filters can never trap it.
 */
export const Sheet: React.FC<{
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  /** Accessible name when the title is not plain text. */
  label?: string;
  size?: 'md' | 'lg';
}> = ({ title, onClose, children, label, size = 'lg' }) => {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Drag to close on phones: only from the grab bar and title row, so scrolling the form never closes it.
  const dragStart = useRef<number | null>(null);
  const [drag, setDrag] = useState(0);
  const dragHandlers = {
    onTouchStart: (e: React.TouchEvent) => {
      // Only when the sheet is scrolled to the top, like a native bottom sheet.
      dragStart.current = (panel.current?.scrollTop ?? 0) <= 0 ? e.touches[0].clientY : null;
    },
    onTouchMove: (e: React.TouchEvent) => {
      if (dragStart.current === null) return;
      setDrag(Math.max(0, e.touches[0].clientY - dragStart.current));
    },
    onTouchEnd: () => {
      const closeIt = drag > 96;
      dragStart.current = null;
      setDrag(0);
      if (closeIt) onClose();
    },
  };

  // Android back closes this sheet. Kept in a ref so a new onClose each render doesn't re-register.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => registerSheet(() => closeRef.current()), []);
  // Focus in, Tab stays inside, focus back to the opener on close (GAP-16).
  useDialogFocus(panel);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="ss-sheet-scrim fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={label ? undefined : titleId}
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={
          drag > 0
            ? { transform: `translateY(${drag}px)`, transition: 'none' }
            : { transform: 'translateY(0px)', transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)' }
        }
        className={`ss-sheet ss-surface w-full ${size === 'md' ? 'sm:max-w-md' : 'sm:max-w-lg'} max-h-[92dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y will-change-transform rounded-t-2xl sm:rounded-2xl border px-4 sm:px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:py-6 space-y-5 focus:outline-none`}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 touch-none" aria-hidden="true" {...dragHandlers}>
          <span className="block w-10 h-1.5 rounded-full bg-[var(--border-hairline)]" />
        </div>
        <div className="ss-sheet-head sticky top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)]" {...dragHandlers}>
          <h3 id={titleId} className="font-gazette text-xl font-bold ss-text">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-w-11 min-h-11 flex items-center justify-center rounded-lg border border-[var(--border-subtle)] ss-text-muted"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
};
