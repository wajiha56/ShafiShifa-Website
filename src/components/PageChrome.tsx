import React, { useEffect, useRef } from 'react';
import { PhoneCall } from 'lucide-react';

/** A thin gold line at the top of the page that grows as the reader scrolls. Updates via a CSS variable, no re-render. */
export const ReadingLine: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      ref.current?.style.setProperty('--read', p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={ref} className="reading-line" aria-hidden="true" data-testid="reading-line" />;
};

/** Rescue 1122 within thumb reach on phones. Never hidden behind a filter or a menu. */
export const RescueFab: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => (
  <a
    href="tel:1122"
    className="rescue-fab lg:hidden fixed bottom-4 start-4 z-40 inline-flex items-center gap-2 min-h-12 rounded-full bg-[#B91C1C] px-4 text-sm font-bold text-white shadow-lg shadow-red-900/30 ring-2 ring-white"
    style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    aria-label={lang === 'ur' ? 'ریسکیو 1122 پر کال کریں' : 'Call Rescue 1122'}
  >
    <PhoneCall className="w-4 h-4" aria-hidden="true" />
    <span className="tabular-nums">1122</span>
  </a>
);
