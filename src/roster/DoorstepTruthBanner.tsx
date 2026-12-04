import React, { useCallback, useEffect, useState } from 'react';
import {
  answerDoorstepIntent,
  flushDoorstepOutbox,
  pendingDoorstepPrompt,
  type DoorstepIntent,
  type DoorstepOutcome,
} from '../lib/doorstepTruth';

/** Asks once, 25 minutes after a Call or Directions tap: was the doctor there? */
export function DoorstepTruthBanner({ lang = 'en', checkEveryMs = 60_000 }: { lang?: 'en' | 'ur'; checkEveryMs?: number }) {
  const [intent, setIntent] = useState<DoorstepIntent | null>(() => pendingDoorstepPrompt());
  const [thanks, setThanks] = useState(false);
  const ur = lang === 'ur';

  useEffect(() => {
    void flushDoorstepOutbox();
    const tick = () => setIntent((cur) => cur ?? pendingDoorstepPrompt());
    const id = window.setInterval(tick, checkEveryMs);
    const online = () => void flushDoorstepOutbox();
    window.addEventListener('online', online);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('online', online);
    };
  }, [checkEveryMs]);

  const answer = useCallback(
    (outcome: DoorstepOutcome | 'dismissed') => {
      if (!intent) return;
      answerDoorstepIntent(intent.intentId, outcome);
      setIntent(null);
      if (outcome !== 'dismissed') {
        setThanks(true);
        void flushDoorstepOutbox();
      }
    },
    [intent]
  );

  if (thanks && !intent)
    return (
      <p role="status" className="ss-doorstep-thanks" lang={lang}>
        {ur ? 'شکریہ۔ آپ کے جواب سے اگلے مریض کو درست معلومات ملیں گی۔' : 'Thank you. Your answer helps the next patient.'}
      </p>
    );
  if (!intent) return null;

  const btn: React.CSSProperties = { minHeight: 44, borderRadius: 10, padding: '0.5rem 0.9rem', fontWeight: 700, border: '1.5px solid currentColor', background: 'transparent' };
  return (
    <div role="dialog" aria-label={ur ? 'کیا ڈاکٹر موجود تھے؟' : 'Was the doctor available?'} data-testid="doorstep-truth" dir={ur ? 'rtl' : 'ltr'}
      style={{ border: '1.5px solid var(--border-hairline)', borderRadius: 14, padding: '0.9rem', display: 'grid', gap: '0.6rem', background: 'var(--bg-surface)' }}>
      <p style={{ margin: 0, fontWeight: 700 }} lang={lang}>
        {ur ? `کیا ${intent.doctorName} موجود تھے؟` : `Was ${intent.doctorName} available?`}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="button" style={btn} onClick={() => answer('open_confirmed')}>{ur ? 'ہاں، موجود تھے' : 'Yes, they were there'}</button>
        <button type="button" style={btn} onClick={() => answer('closed_mismatch')}>{ur ? 'نہیں، موجود نہیں تھے' : 'No, not there'}</button>
        <button type="button" style={{ ...btn, border: 'none', textDecoration: 'underline' }} onClick={() => answer('dismissed')}>{ur ? 'معلوم نہیں' : "Don't know"}</button>
      </div>
    </div>
  );
}
