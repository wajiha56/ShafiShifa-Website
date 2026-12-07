import React, { useEffect, useRef, useState } from 'react';
import { EDITIONS, editionAnchor, type EditionId } from './eras';
import { turnToEdition } from '../gazette/YearStrip';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/**
 * Watches which edition is on screen.
 * - Sets <html data-era="..."> so the sidebar can print in ink while a vintage edition is showing.
 * - Sets --bloom (1 = black and white, 0 = full colour) on Today's edition as it scrolls in: the final fold.
 */
export function useEditionScroll(enabled: boolean): EditionId {
  const [current, setCurrent] = useState<EditionId>('1854');

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      delete root.dataset.era;
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight || 800;
      // The edition whose top has passed 40% of the screen is the one being read.
      let active: EditionId = EDITIONS[0].id;
      for (const e of EDITIONS) {
        const el = document.getElementById(editionAnchor(e.id));
        // Editions in the hidden page view have no box; skip them.
        if (el && el.getClientRects().length > 0 && el.getBoundingClientRect().top <= vh * 0.4) active = e.id;
      }
      setCurrent(active);
      root.dataset.era = active;

      const today = document.getElementById(editionAnchor('today'));
      if (today) {
        const top = today.getBoundingClientRect().top;
        // Grey while its top is below the fold; full colour once its top reaches 20% of the screen.
        const bloom = Math.min(1, Math.max(0, (top - vh * 0.2) / (vh * 0.8)));
        today.style.setProperty('--bloom', bloom.toFixed(3));
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      delete root.dataset.era;
    };
  }, [enabled]);

  return current;
}

/** Counts the printed year up or down like a press counter (instant when reduced motion is on). */
function useCountTo(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') {
      setShown(target);
      from.current = target;
      return;
    }
    const start = performance.now();
    const begin = from.current;
    const dur = 650;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = Math.round(begin + (target - begin) * eased);
      setShown(v);
      from.current = v;
      if (k < 1) raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/** The small edition dial in the corner: today's printed year, and a jump list of every edition. */
export const EditionDial: React.FC<{ current: EditionId; lang: 'en' | 'ur' }> = ({ current, lang }) => {
  const ur = lang === 'ur';
  const [open, setOpen] = useState(false);
  const edition = EDITIONS.find((e) => e.id === current) ?? EDITIONS[0];
  const year = useCountTo(edition.year);

  const jump = (id: EditionId) => {
    setOpen(false);
    // Editions in the other page view are hidden; revealSection switches view first.
    turnToEdition(id);
  };

  return (
    <nav className="edition-dial" data-current={current} aria-label={ur ? 'ایڈیشن' : 'Editions'}>
      {open && (
        <ol className="edition-dial-list">
          {EDITIONS.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => jump(e.id)} aria-current={e.id === current ? 'true' : undefined}>
                <span className="tabular-nums">{e.id === 'today' ? (ur ? 'آج' : 'Today') : e.year}</span>
                <span className={ur ? 'font-urdu' : undefined}>{ur ? e.name.ur : e.name.en}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        className="edition-dial-face"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title={ur ? 'ایڈیشن بدلیں' : 'Jump to an edition'}
      >
        <span className={`edition-dial-label${ur ? ' font-urdu' : ''}`}>
          {ur ? 'ایڈیشن' : 'Edition'} {edition.numeral}
        </span>
        <span className="edition-dial-year tabular-nums">
          {current === 'today' ? (ur ? 'آج' : 'Today') : year}
        </span>
      </button>
    </nav>
  );
};
