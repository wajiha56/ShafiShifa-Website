import React from 'react';
import { NEON_SPECTRUM } from '../theme/useTheme';
import {
  VERSE_68,
  VERSE_69,
  VERSE_EN,
  BEE_LINKS,
  TIER_LABEL,
  HONEY_SAFETY,
  LIGHT_AND_DARK,
  ANGLES,
  ANGLE_CAVEAT,
  type Tier,
} from '../data/beeSign';

/**
 * The Hive Prism mark: a hexagon drawn from six triangles. White light enters one face and leaves through
 * the face set 60° away, the way six-sided ice crystals make the 22° halo, and splits into seven colours.
 * Pointy-top hexagon; light enters the left face and leaves the lower-right face.
 */
export const HivePrismMark: React.FC<{ size?: number; className?: string }> = ({ size = 120, className }) => {
  const c = 60;
  const r = 34;
  const pt = (deg: number, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return { x: c + rad * Math.cos(a), y: c + rad * Math.sin(a) };
  };
  const verts = [-90, -30, 30, 90, 150, 210].map((d) => pt(d));
  const apothem = r * Math.cos(Math.PI / 6);
  const inP = pt(180, apothem);
  const outP = pt(30 + 30, apothem); // midpoint of the lower-right face (between 30° and 90°)
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <line x1="0" y1={inP.y} x2={inP.x} y2={inP.y} stroke="#C5A059" strokeWidth="2" strokeLinecap="round" />
      <line x1={inP.x} y1={inP.y} x2={outP.x} y2={outP.y} stroke="#C5A059" strokeOpacity="0.55" strokeWidth="1.5" />
      {NEON_SPECTRUM.map((s, i) => {
        const a = ((40 + i * 6) * Math.PI) / 180;
        return (
          <line
            key={s.key}
            x1={outP.x}
            y1={outP.y}
            x2={outP.x + 34 * Math.cos(a)}
            y2={outP.y + 34 * Math.sin(a)}
            stroke={s.hex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        );
      })}
      {verts.map((v, i) => (
        <line key={i} x1={c} y1={c} x2={v.x} y2={v.y} stroke="#C5A059" strokeOpacity="0.35" strokeWidth="1" />
      ))}
      <polygon
        points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="#C5A059"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const TIER_STYLE: Record<Tier, string> = {
  T1: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  T2: 'bg-sky-100 text-sky-900 border-sky-300',
  T3: 'bg-stone-100 text-stone-700 border-stone-300',
};

/**
 * "The Sign of the Bee": An-Nahl 16:68–69 beside what science observes, with every link tiered,
 * a light-and-dark card, the two angles that tie comb to ice and diamond, and the honey safety note.
 */
export const BeeSign: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  return (
    <section id="bee-sign" className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-labelledby="bee-sign-title">
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm space-y-8" dir={ur ? 'rtl' : 'ltr'}>
        <header className="flex flex-col sm:flex-row sm:items-center gap-6">
          <HivePrismMark size={104} className="shrink-0" />
          <div className="space-y-2 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              {ur ? 'سورۃ النحل 16:68–69' : 'Surah An-Nahl 16:68–69'}
            </p>
            <h2 id="bee-sign-title" className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900 leading-tight${uf}`}>
              {ur ? 'شہد کی مکھی کی نشانی' : 'The Sign of the Bee'}
            </h2>
            <p className={`text-sm text-stone-600 leading-relaxed max-w-2xl${uf}`}>
              {ur
                ? 'آیات سادہ، دیکھی جا سکنے والی باتیں بیان کرتی ہیں اور غور کی دعوت دیتی ہیں۔ یہاں سائنس ان باتوں کی وضاحت کرتی ہے؛ ہم یہ دعویٰ نہیں کرتے کہ آیات سائنس کی پیش گوئی ہیں۔'
                : 'The verses describe plain, observable things and end by asking us to reflect. Here, science illustrates what the verses mention. We do not claim the verses predict science.'}
            </p>
          </div>
        </header>

        <figure className="rounded-xl bg-[#FAF7F0] border border-stone-200 p-5 space-y-3">
          <p dir="rtl" className="text-xl sm:text-2xl leading-loose text-emerald-900" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }}>
            {VERSE_68} ﴿٦٨﴾ {VERSE_69} ﴿٦٩﴾
          </p>
          <figcaption dir="ltr" className="text-sm text-stone-600 italic leading-relaxed">{VERSE_EN}</figcaption>
        </figure>

        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
            {(Object.keys(TIER_LABEL) as Tier[]).map((t) => (
              <span key={t} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${TIER_STYLE[t]}`}>
                {t} · <span className={uf}>{ur ? TIER_LABEL[t].ur : TIER_LABEL[t].en}</span>
              </span>
            ))}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="bee-links">
            {BEE_LINKS.map((l) => (
              <li key={l.translit} className="rounded-xl border border-stone-200 p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p dir="rtl" className="text-xl text-emerald-900" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }}>
                    {l.phrase}
                  </p>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${TIER_STYLE[l.tier]}`}>
                    {l.tier}
                    {l.tierNoteEn && !ur ? <span className="font-normal"> · {l.tierNoteEn}</span> : null}
                  </span>
                </div>
                <p dir="ltr" className="text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">{l.translit}</span> · {l.meaningEn}
                </p>
                <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? l.scienceUr : l.scienceEn}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl p-5 bg-amber-50 border border-amber-200">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800 mb-2">{ur ? 'باہر روشنی' : 'Light outside'}</p>
            <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? LIGHT_AND_DARK.outsideUr : LIGHT_AND_DARK.outsideEn}</p>
          </div>
          <div className="rounded-xl p-5 bg-stone-900 border border-stone-700">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300 mb-2">{ur ? 'اندر اندھیرا' : 'Darkness inside'}</p>
            <p className={`text-sm text-stone-100 leading-relaxed${uf}`}>{ur ? LIGHT_AND_DARK.insideUr : LIGHT_AND_DARK.insideEn}</p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {ur ? 'ایک زاویہ، دو مسئلے: چھتہ، برف اور ہیرا' : 'One angle, two problems: comb, ice and diamond'}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {ANGLES.map((a) => (
              <div key={a.deg} className="rounded-xl border border-stone-200 p-5 flex gap-4">
                <span className="font-courier text-2xl font-bold text-amber-800 shrink-0" dir="ltr">{a.deg}</span>
                <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? a.ur : a.en}</p>
              </div>
            ))}
          </div>
          <p className={`text-xs text-stone-500 leading-relaxed${uf}`}>{ur ? ANGLE_CAVEAT.ur : ANGLE_CAVEAT.en}</p>
        </div>

        <p role="note" className={`rounded-xl border-2 border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-900${uf}`}>
          {ur ? HONEY_SAFETY.ur : HONEY_SAFETY.en}
        </p>
      </div>
    </section>
  );
};
