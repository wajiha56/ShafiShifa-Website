import React from 'react';
import { pickVisitFacts, type VisitFacts } from '../shared/doctorFields';

const L = {
  en: {
    fee: (n: number) => `Fee: Rs. ${n.toLocaleString('en-PK')}`,
    femaleDoctor: 'Female doctor',
    femaleStaff: 'Female staff available',
    access: 'Ground floor / wheelchair',
    walkIn: 'Walk-in OPD',
    token: 'Token system',
    wait: (m: number) => `Usual wait about ${m} min`,
  },
  ur: {
    fee: (n: number) => `فیس: ${n.toLocaleString('en-PK')} روپے`,
    femaleDoctor: 'خاتون ڈاکٹر',
    femaleStaff: 'خواتین عملہ موجود',
    access: 'گراؤنڈ فلور / وہیل چیئر',
    walkIn: 'بغیر وقت او پی ڈی',
    token: 'ٹوکن سسٹم',
    wait: (m: number) => `عموماً تقریباً ${m} منٹ انتظار`,
  },
};

/** The pills in order. Only facts the clinic gave appear: nothing is shown as a default. */
export function visitPills(facts: VisitFacts, lang: 'en' | 'ur'): string[] {
  const t = L[lang];
  const out: string[] = [];
  if (facts.feePkr !== undefined) out.push(t.fee(facts.feePkr));
  if (facts.isFemaleDoctor === true) out.push(t.femaleDoctor);
  else if (facts.femaleStaffAvailable === true) out.push(t.femaleStaff);
  if (facts.groundFloorAccessible === true) out.push(t.access);
  if (facts.queueMode === 'walk_in') out.push(t.walkIn);
  if (facts.queueMode === 'token') out.push(t.token);
  if (facts.avgWaitMinutes !== undefined) out.push(t.wait(facts.avgWaitMinutes));
  return out;
}

/** Fee, female doctor or staff, access and queue, from a doctor and/or clinic record. Renders nothing if none is known. */
export function PreVisitPredictabilityBadges({
  doctor,
  facility,
  lang = 'en',
}: {
  doctor?: Record<string, unknown> | object | null;
  facility?: Record<string, unknown> | object | null;
  lang?: 'en' | 'ur';
}) {
  const facts = { ...pickVisitFacts(facility as Record<string, unknown>), ...pickVisitFacts(doctor as Record<string, unknown>) };
  const pills = visitPills(facts, lang);
  if (pills.length === 0) return null;
  return (
    <ul className="ss-visit-pills" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', listStyle: 'none', padding: 0, margin: 0 }}>
      {pills.map((p) => (
        <li
          key={p}
          lang={lang}
          style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            borderRadius: 999,
            padding: '0.1em 0.6em',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-primary)',
            background: 'var(--bg-surface-alt)',
          }}
        >
          {p}
        </li>
      ))}
    </ul>
  );
}
