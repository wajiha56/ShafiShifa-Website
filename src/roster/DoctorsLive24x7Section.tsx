import React, { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { DoctorProfile, FacilityLocation, LiveStatusOverride, ShiftRule } from './evaluateHourlyRoster';
import { buildMandatoryRelays, type CoverSegment, type DepartmentRelay } from './coverage24x7';
import { MANDATORY_24X7_DEPARTMENTS, medicalLabel, specialtyLabel, type RosterLang } from './specialtyLabels';
import { SpecialtyIcon } from './specialtyIcons';
import { useLiveGujranwalaRoster } from './useLiveGujranwalaRoster';

/**
 * Home-page section "Doctors live 24/7": for each mandatory department, the consultant
 * covering right now (and at which hospital), and who takes over next. Gaps are shown
 * plainly, never hidden, and always point to 1122.
 */

const T = {
  en: {
    title: 'Doctors live 24/7',
    sub: 'Eight departments stay covered day and night: consultants at different Gujranwala hospitals take turns.',
    live: 'LIVE',
    now: 'Now',
    next: 'Next',
    until: (t: string) => `until ${t}`,
    from: (t: string) => `from ${t}`,
    gap: 'No consultant listed',
    gapAll: 'No consultant listed for the next 24 hours',
    call: 'Call',
    seeAll: 'See every doctor sitting right now',
    emergency: 'Emergency? Call 1122',
    loading: 'Loading the live roster…',
    offline: 'Showing the last update. The live roster could not be reached.',
    soonTitle: 'Live roster starting soon',
    soon: 'These eight departments will show the consultant on duty at every hour. Until then, in an emergency call 1122.',
  },
  ur: {
    title: 'ڈاکٹر لائیو · 24/7',
    sub: 'یہ آٹھ شعبے دن رات کھلے رہتے ہیں: گوجرانوالہ کے مختلف ہسپتالوں کے کنسلٹنٹ باری باری ڈیوٹی دیتے ہیں۔',
    live: 'لائیو',
    now: 'ابھی',
    next: 'اس کے بعد',
    until: (t: string) => `${t} تک`,
    from: (t: string) => `${t} سے`,
    gap: 'کوئی کنسلٹنٹ درج نہیں',
    gapAll: 'اگلے چوبیس گھنٹوں کے لیے کوئی کنسلٹنٹ درج نہیں',
    call: 'کال',
    seeAll: 'اس وقت بیٹھے تمام ڈاکٹر دیکھیں',
    emergency: 'ایمرجنسی؟ 1122 پر کال کریں',
    loading: 'لائیو روسٹر لوڈ ہو رہا ہے…',
    offline: 'آخری معلومات دکھائی جا رہی ہیں۔ لائیو روسٹر سے رابطہ نہیں ہو سکا۔',
    soonTitle: 'لائیو روسٹر جلد شروع ہو رہا ہے',
    soon: 'ان آٹھ شعبوں میں ہر گھنٹے ڈیوٹی والے کنسلٹنٹ نظر آئیں گے۔ تب تک ایمرجنسی میں 1122 پر کال کریں۔',
  },
};

type Strings = (typeof T)['en'];

const pkt = (ms: number) =>
  new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true })
    .format(new Date(ms))
    .toUpperCase();

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

function Slot({ seg, label, isNow, t, ur }: { seg: CoverSegment | null; label: string; isNow: boolean; t: Strings; ur: boolean }) {
  const uf = ur ? ' font-urdu' : '';
  if (!seg || !seg.doctor) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
        <p className={`text-[11px] font-bold uppercase tracking-wider text-red-800${uf}`}>{label}</p>
        <p className={`text-sm font-semibold text-red-800${uf}`}>{seg ? t.gap : t.gapAll}</p>
        {seg && <p className="text-xs font-semibold text-red-700">{isNow ? t.until(pkt(seg.endMs)) : t.from(pkt(seg.startMs))}</p>}
      </div>
    );
  }
  return (
    <div className="rounded-lg bg-[#FAF7F0] border border-stone-200 px-3 py-2 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className={`text-[11px] font-bold uppercase tracking-wider text-stone-500${uf}`}>{label}</p>
        <p className="text-sm font-bold text-stone-900 truncate">{seg.doctor.full_name}</p>
        {seg.facility && (
          <p className="text-xs text-stone-600 truncate">
            {seg.facility.facility_name} · {seg.facility.area_or_uc}
          </p>
        )}
        <p className={`text-xs font-semibold text-stone-800${uf}`}>{isNow ? t.until(pkt(seg.endMs)) : t.from(pkt(seg.startMs))}</p>
      </div>
      {isNow && (
        <a
          href={tel(seg.doctor.phone_public)}
          className="shrink-0 inline-flex items-center justify-center min-h-11 min-w-14 px-3 rounded-lg bg-emerald-800 text-white text-sm font-bold hover:bg-emerald-900"
        >
          {t.call}
        </a>
      )}
    </div>
  );
}

function DepartmentCard({ specialty: key, relay, lang, t }: { specialty: string; relay: DepartmentRelay | null; lang: RosterLang; t: Strings }) {
  const ur = lang === 'ur';
  return (
    <li className="rounded-xl border border-stone-300 bg-white p-3.5 space-y-2.5">
      <div className="flex items-center gap-3">
        <SpecialtyIcon specialty={key} className="w-11 h-11 rounded-lg shrink-0 object-cover" />
        <div className="min-w-0">
          <p className={`font-bold text-stone-900 leading-tight${ur ? ' font-urdu' : ''}`}>{specialtyLabel(key, lang)}</p>
          <p className="text-xs text-stone-500">{medicalLabel(key, lang)}</p>
        </div>
      </div>
      {relay && relay.segments.length === 1 && !relay.now.doctor ? (
        // Nobody at any hour in the next 24: one plain line, not a misleading "until".
        <Slot seg={null} label={t.now} isNow t={t} ur={ur} />
      ) : (
        relay && (
          <>
            <Slot seg={relay.now} label={t.now} isNow t={t} ur={ur} />
            <Slot seg={relay.next} label={t.next} isNow={false} t={t} ur={ur} />
          </>
        )
      )}
    </li>
  );
}

export interface DoctorsLive24x7ViewProps {
  lang: RosterLang;
  now: Date;
  /** null = the live roster is not switched on yet. */
  data: { doctors: DoctorProfile[]; facilities: FacilityLocation[]; shifts: ShiftRule[]; overrides: LiveStatusOverride[] } | null;
  loading?: boolean;
  error?: string | null;
}

/** Pure view (tests, previews). */
export function DoctorsLive24x7View({ lang, now, data, loading, error }: DoctorsLive24x7ViewProps) {
  const t = T[lang];
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const relays = useMemo(() => (data && data.shifts.length ? buildMandatoryRelays(now, data) : null), [now, data]);
  // Not switched on, or switched on but no shifts entered yet: say so instead of showing empty boxes.
  const notLive = !data || (!loading && data.shifts.length === 0);

  return (
    <section id="doctors-live-24x7" aria-labelledby="doctors-live-24x7-title" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'}>
      <div className="rounded-2xl border-2 border-stone-900 bg-[#FAF7F0] p-5 sm:p-7 space-y-5">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 id="doctors-live-24x7-title" className={`font-gazette text-2xl sm:text-3xl font-bold text-stone-900${uf}`}>
                {t.title}
              </h2>
              {notLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-bold tracking-wide text-amber-900">
                  {lang === 'ur' ? 'جلد شروع' : 'STARTING SOON'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C] px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-white">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse motion-reduce:animate-none" aria-hidden="true" />
                  {t.live}
                </span>
              )}
            </div>
            <p className={`text-sm text-stone-700 max-w-2xl${uf}`}>{t.sub}</p>
          </div>
          <a href="tel:1122" className={`shrink-0 inline-flex items-center min-h-11 px-4 rounded-lg bg-[#B91C1C] text-white text-sm font-bold hover:bg-red-800${uf}`}>
            {t.emergency}
          </a>
        </header>

        {notLive && (
          <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <p className={`font-bold text-amber-900${uf}`}>{t.soonTitle}</p>
            <p className={`text-sm text-amber-900${uf}`}>{t.soon}</p>
          </div>
        )}
        {data && loading && !relays && <p role="status" className={`text-sm text-stone-600${uf}`}>{t.loading}</p>}
        {error && <p role="status" className={`text-sm font-semibold text-amber-800${uf}`}>{t.offline}</p>}

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relays
            ? relays.map((r) => <DepartmentCard key={r.specialty} specialty={r.specialty} relay={r} lang={lang} t={t} />)
            : MANDATORY_24X7_DEPARTMENTS.map((k) => (
                <DepartmentCard key={k} specialty={k} relay={null} lang={lang} t={t} />
              ))}
        </ul>

        {!notLive && (
          <a href="/live-gujranwala" data-route="" className={`inline-flex items-center min-h-11 font-bold text-emerald-900 underline underline-offset-4${uf}`}>
            {t.seeAll} {ur ? '←' : '→'}
          </a>
        )}
      </div>
    </section>
  );
}

/** Live section: polls Supabase (anon key) and re-checks the clock every 30 seconds. */
export function DoctorsLive24x7Section({ lang, supabase }: { lang: RosterLang; supabase: SupabaseClient | null }) {
  if (!supabase) return <DoctorsLive24x7View lang={lang} now={new Date()} data={null} />;
  return <LiveInner lang={lang} supabase={supabase} />;
}

function LiveInner({ lang, supabase }: { lang: RosterLang; supabase: SupabaseClient }) {
  const live = useLiveGujranwalaRoster({ supabase });
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const data = useMemo(
    () => ({ doctors: live.doctors, facilities: live.facilities, shifts: live.shifts, overrides: live.overrides }),
    [live.doctors, live.facilities, live.shifts, live.overrides]
  );
  return <DoctorsLive24x7View lang={lang} now={now} data={data} loading={live.loading} error={live.error} />;
}
