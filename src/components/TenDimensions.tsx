import React, { useState } from 'react';
import { AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { TEN_DIMENSIONS } from '../data/tenDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';
import { PrismHive } from './PrismHive';

interface Props {
  lang: 'en' | 'ur';
  onExplore: (gatewayTarget: string) => void;
}

const ROLE_LABEL = {
  beam: { en: 'The white light', ur: 'سفید روشنی' },
  prism: { en: 'The prism', ur: 'منشور' },
  frame: { en: 'The hive frame', ur: 'چھتے کا فریم' },
  cell: { en: 'A cell of the hive', ur: 'چھتے کا ایک خانہ' },
} as const;

/**
 * The 10 Dimensions of Health: Prism & Hive (default), with the Classic 9 Pillars kept behind a tab.
 * Replaces the earlier "9 Dimensions" panel (NineDimensionsHoneycomb.tsx is kept in the repo, unused).
 */
export const TenDimensions: React.FC<Props> = ({ lang, onExplore }) => {
  const ur = lang === 'ur';
  const [view, setView] = useState<'prism' | 'legacy'>('prism');
  const [activeId, setActiveId] = useState(4); // start with the light
  const dim = TEN_DIMENSIONS.find((d) => d.id === activeId)!;

  return (
    <div className="w-full min-w-0 flex flex-col items-center space-y-4">
      <div className="text-center space-y-1">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          {ur ? 'منشور اور چھتا · سورۃ النحل' : 'Prism & Hive · Surah An-Nahl'}
        </div>
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {ur ? <span className="font-urdu">صحت کی 10 جہتیں</span> : '10 Dimensions of Health'}
        </h2>
        <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
          {AN_NAHL.keyPhrase}
          <span className="text-xs text-stone-500 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['prism', 'legacy'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              view === v ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {v === 'prism' ? (ur ? 'منشور اور چھتا' : 'Prism & Hive') : ur ? 'کلاسک 9 ستون' : 'Classic 9 Pillars'}
          </button>
        ))}
      </div>

      {view === 'prism' ? (
        <>
          <PrismHive lang={lang} activeId={activeId} onSelect={setActiveId} />
          {/* The same ten as large tap targets: a swipe strip on phones, a grid on laptops */}
          <div
            className="w-full flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible"
            role="group"
            aria-label={ur ? 'جہت منتخب کریں' : 'Choose a dimension'}
            data-testid="dimension-strip"
            dir={ur ? 'rtl' : 'ltr'}
          >
            {TEN_DIMENSIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveId(d.id)}
                aria-pressed={activeId === d.id}
                className={`snap-start shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 min-h-11 min-w-0 text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeId === d.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-800 border-stone-300 hover:border-stone-500'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full border border-stone-400 shrink-0" style={{ background: d.color }} aria-hidden="true" />
                <span className="font-courier">{String(d.id).padStart(2, '0')}</span>
                <span className={ur ? 'font-urdu' : ''}>{ur ? d.shortUr : d.shortEn}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <ol className="w-full max-w-[340px] grid grid-cols-1 gap-1.5 text-xs">
          {NINE_PILLARS.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] px-3 py-2">
              <span className="font-courier font-bold text-emerald-900">{String(p.id).padStart(2, '0')}</span>
              <span className="font-semibold text-stone-900">{p.titleEn}</span>
              <span className="font-urdu text-emerald-900 ms-auto" dir="rtl">{p.titleUr}</span>
            </li>
          ))}
        </ol>
      )}

      {/* The chosen dimension: where it sits, wisdom layer, clinical layer */}
      <div className="w-full gold-card p-4 space-y-1.5" aria-live="polite">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-courier font-bold text-emerald-900">
            {ur ? 'جہت' : 'Dimension'} {String(dim.id).padStart(2, '0')} {ur ? 'از' : 'of'} 10 · {ur ? ROLE_LABEL[dim.role].ur : ROLE_LABEL[dim.role].en}
          </span>
          <button
            type="button"
            onClick={() => onExplore(dim.gatewayTarget)}
            className="text-xs font-semibold text-amber-800 hover:underline"
          >
            {ur ? 'سروس دیکھیں ←' : 'Explore Service →'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block w-3 h-3 rounded-full border border-stone-400" style={{ backgroundColor: dim.color }} />
          <span className="font-gazette font-bold text-base text-stone-900">{dim.titleEn}</span>
        </div>
        <div className="font-urdu text-sm text-emerald-900" dir="rtl">{dim.titleUr}</div>
        <p className="text-xs text-stone-700 leading-relaxed">
          <span className="font-semibold text-amber-900">Wisdom: </span>
          {dim.wisdomEn}
        </p>
        <p className="text-xs text-stone-600 leading-relaxed">
          <span className="font-semibold text-emerald-900">Clinical: </span>
          {dim.clinicalEn}
        </p>
        <p className="text-[10px] text-stone-500 italic pt-1 border-t border-stone-200">{TRADITIONAL_WISDOM_NOTE}</p>
      </div>
    </div>
  );
};
