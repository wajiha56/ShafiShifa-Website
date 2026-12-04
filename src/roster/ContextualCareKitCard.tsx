import React from 'react';
import { buildFollowUpIcs, kitForSpecialty } from '../data/specialtyKitBridge';

/** Saves the follow-up reminder as a .ics file the phone's calendar opens. */
export function downloadFollowUpIcs(doctorName: string, facilityName?: string): void {
  const blob = new Blob([buildFollowUpIcs({ doctorName, facilityName })], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'shafi-shifa-follow-up.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Home kit for this department, plus a one-tap 7-day follow-up reminder. */
export function ContextualCareKitCard({
  specialty,
  doctorName,
  facilityName,
  lang = 'en',
}: {
  specialty: string;
  doctorName: string;
  facilityName?: string;
  lang?: 'en' | 'ur';
}) {
  const kit = kitForSpecialty(specialty);
  const ur = lang === 'ur';
  return (
    <div
      data-testid="care-kit-card"
      dir={ur ? 'rtl' : 'ltr'}
      style={{ display: 'grid', gap: '0.6rem', border: '1px solid var(--border-hairline)', borderRadius: 14, padding: '0.8rem' }}
    >
      {kit && (
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <img src={kit.image} alt="" width={64} height={64} loading="lazy" style={{ borderRadius: 10, objectFit: 'cover' }} />
          <div>
            <p style={{ margin: 0, fontWeight: 700 }} lang={lang}>{ur ? kit.nameUr : kit.nameEn}</p>
            <p style={{ margin: 0, fontSize: '0.8rem' }} lang={lang}>
              {ur ? 'گھر پر مدد کے لیے۔ لینے سے پہلے ڈاکٹر سے پوچھ لیں۔' : 'Can help at home. Ask the doctor before you buy.'}
            </p>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => downloadFollowUpIcs(doctorName, facilityName)}
        style={{ minHeight: 44, borderRadius: 10, border: '1.5px solid var(--text-primary)', background: 'transparent', fontWeight: 700 }}
      >
        {ur ? 'ایک ہفتے بعد یاد دہانی کیلنڈر میں ڈالیں' : 'Add a 7-day follow-up reminder'}
      </button>
    </div>
  );
}
