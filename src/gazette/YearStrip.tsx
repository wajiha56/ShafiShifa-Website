import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { EDITIONS, editionAnchor, type EditionId } from '../eras/eras';
import { revealSection, motionOff } from '../lib/pageView';

const MOTION_KEY = 'ss_motion';

function readMotion(): boolean {
  try {
    return localStorage.getItem(MOTION_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** Turn the page to an edition: reveal it (switching view if needed), then a short page-turn on arrival. */
export function turnToEdition(id: EditionId) {
  const anchor = editionAnchor(id);
  if (!revealSection(anchor)) return;
  if (motionOff()) return;
  window.setTimeout(() => {
    const el = document.getElementById(anchor);
    if (!el) return;
    el.classList.remove('page-turn');
    void el.offsetWidth; // restart the animation
    el.classList.add('page-turn');
    window.setTimeout(() => el.classList.remove('page-turn'), 700);
  }, 120);
}

/**
 * "Tap a year": the site's own six sourced editions, 1854 to today, as one strip.
 * Includes the page-turn motion switch and a Print button (the print stylesheet makes it clean black on white).
 */
export const YearStrip: React.FC<{ lang: 'en' | 'ur'; current: EditionId }> = ({ lang, current }) => {
  const ur = lang === 'ur';
  const [motion, setMotion] = useState(readMotion);
  useEffect(() => {
    if (motion) delete document.documentElement.dataset.motion;
    else document.documentElement.dataset.motion = 'off';
    try {
      localStorage.setItem(MOTION_KEY, motion ? 'on' : 'off');
    } catch {
      /* ignore */
    }
  }, [motion]);

  const idx = Math.max(0, EDITIONS.findIndex((e) => e.id === current));
  const go = (i: number) => {
    const e = EDITIONS[i];
    if (e) turnToEdition(e.id);
  };

  return (
    <nav
      className="year-strip max-w-[1280px] mx-auto px-4 sm:px-8"
      aria-label={ur ? 'سال چنیں' : 'Tap a year'}
      data-no-print
    >
      <div className="flex items-center gap-2 border-y-2 border-stone-900 py-2">
        <button
          type="button"
          onClick={() => go(idx - 1)}
          disabled={idx === 0}
          className="shrink-0 p-2 min-h-11 min-w-11 inline-flex items-center justify-center border border-stone-400 disabled:opacity-30"
          aria-label={ur ? 'پچھلا ایڈیشن' : 'Previous edition'}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <ol className="flex-1 flex gap-1.5 overflow-x-auto snap-x">
          {EDITIONS.map((e, i) => (
            <li key={e.id} className="snap-start shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={e.id === current ? 'true' : undefined}
                className={`year-chip min-h-11 px-3 py-1 text-start border ${e.id === current ? 'is-on' : ''}`}
              >
                <span className="block font-bold tabular-nums leading-none">{e.id === 'today' ? (ur ? 'آج' : 'Today') : e.year}</span>
                <span className={`block text-[10px] uppercase tracking-wider opacity-75${ur ? ' font-urdu normal-case tracking-normal' : ''}`}>
                  {ur ? e.name.ur : e.name.en}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => go(idx + 1)}
          disabled={idx === EDITIONS.length - 1}
          className="shrink-0 p-2 min-h-11 min-w-11 inline-flex items-center justify-center border border-stone-400 disabled:opacity-30"
          aria-label={ur ? 'اگلا ایڈیشن' : 'Next edition'}
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 text-xs">
        <label className="inline-flex items-center gap-2 min-h-11 cursor-pointer">
          <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} className="w-5 h-5" />
          <span className={ur ? 'font-urdu' : ''}>{ur ? 'صفحہ پلٹنے کا اثر' : 'Page-turn effect'}</span>
        </label>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 min-h-11 px-3 border border-stone-400 font-semibold"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          <span className={ur ? 'font-urdu' : ''}>{ur ? 'یہ صفحہ پرنٹ کریں' : 'Print this page'}</span>
        </button>
      </div>
    </nav>
  );
};
