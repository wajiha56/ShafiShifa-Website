import React, { useEffect, useRef, useState } from 'react';

/**
 * "Rooted here": the spread between the 1970s and Today. Four sourced numbers show 170 years of care in
 * Gujranwala, then ask the visitor (patient or clinic) to take their place in the next edition.
 * Sources: Gujranwala District Gazetteer 1893–94; Punjab District Gazetteer, Gujranwala 1935; Dawn 2022.
 */
export const ROOTS = [
  {
    year: '1854',
    value: 18,
    unit: { en: 'beds', ur: 'بستر' },
    line: { en: 'in the first government dispensary', ur: 'پہلی سرکاری ڈسپنسری میں' },
  },
  {
    year: '1893',
    value: 12,
    unit: { en: 'hakims', ur: 'حکیم' },
    line: { en: 'paid by the District Board beside its doctors', ur: 'ڈسٹرکٹ بورڈ کے تنخواہ دار، ڈاکٹروں کے ساتھ' },
  },
  {
    year: '1934',
    value: 25334,
    unit: { en: 'patients', ur: 'مریض' },
    line: { en: 'treated by the Women’s Hospital, staffed by women', ur: 'خواتین عملے والے زنانہ ہسپتال میں' },
  },
  {
    year: '2022',
    value: 502,
    unit: { en: 'beds', ur: 'بستر' },
    line: { en: 'in the new GMC Teaching Hospital', ur: 'نئے جی ایم سی ٹیچنگ ہسپتال میں' },
  },
] as const;

function useInView<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return { ref, seen };
}

const Counter: React.FC<{ to: number; run: boolean; locale: string }> = ({ to, run, locale }) => {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [v, setV] = useState(reduced ? to : 0);
  useEffect(() => {
    if (!run || reduced || typeof window.requestAnimationFrame !== 'function') {
      setV(to);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 1400);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [run, to, reduced]);
  return <>{v.toLocaleString(locale)}</>;
};

export const RootsSpread: React.FC<{
  lang: 'en' | 'ur';
  onFindDoctor: () => void;
  onJoinAsDoctor: () => void;
}> = ({ lang, onFindDoctor, onJoinAsDoctor }) => {
  const ur = lang === 'ur';
  const { ref, seen } = useInView<HTMLElement>();
  return (
    <section ref={ref} id="roots" className="roots-spread" aria-labelledby="roots-title" dir={ur ? 'rtl' : 'ltr'}>
      <div className="roots-inner">
        <p className="roots-kicker">{ur ? 'یہیں جڑیں ہیں' : 'Rooted here'}</p>
        <h2 id="roots-title" className={`roots-title${ur ? ' font-urdu' : ''}`}>
          {ur ? (
            'یہ شہر 172 برس سے نگہداشت تعمیر کر رہا ہے۔'
          ) : (
            <>
              This city has been building care for <em>172 years.</em>
            </>
          )}
        </h2>

        <ol className="roots-ledger">
          {ROOTS.map((r) => (
            <li key={r.year} className="roots-item">
              <span className="roots-year">{r.year}</span>
              <span className="roots-value tabular-nums">
                <Counter to={r.value} run={seen} locale={ur ? 'ur-PK' : 'en-US'} />
              </span>
              <span className={`roots-unit${ur ? ' font-urdu' : ''}`}>{ur ? r.unit.ur : r.unit.en}</span>
              <span className={`roots-line${ur ? ' font-urdu' : ''}`}>{ur ? r.line.ur : r.line.en}</span>
            </li>
          ))}
        </ol>

        <p className={`roots-turn${ur ? ' font-urdu' : ''}`}>
          {ur
            ? 'ہر ڈسپنسری، ہر حکیم، ہر ہسپتال نے اگلے کے لیے راستہ بنایا۔ شافی شفا اس کہانی کا اگلا ایڈیشن ہے، اور اس میں آپ کا نام بھی ہے۔'
            : 'Every dispensary, every hakim, every hospital made room for the next. Shafi Shifa is the next edition of that story, and your name belongs in it.'}
        </p>

        <div className="roots-actions">
          <button type="button" className="roots-btn is-primary" onClick={onFindDoctor}>
            {ur ? 'اپنا ڈاکٹر تلاش کریں' : 'Find your doctor'}
          </button>
          <button type="button" className="roots-btn" onClick={onJoinAsDoctor}>
            {ur ? 'اپنا کلینک اس کہانی میں شامل کریں' : 'Put your clinic in the story'}
          </button>
        </div>

        <p className="roots-source">
          {ur
            ? 'ماخذ: گوجرانوالہ ڈسٹرکٹ گزٹیئر (1893-94ء)، پنجاب ڈسٹرکٹ گزٹیئر گوجرانوالہ (1935ء)، ڈان (2022ء)۔'
            : 'Sources: Gujranwala District Gazetteer (1893–94); Punjab District Gazetteer, Gujranwala (1935); Dawn (2022).'}
        </p>
      </div>
    </section>
  );
};
