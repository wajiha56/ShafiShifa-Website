import React, { useState } from 'react';
import { NINE_DIMENSIONS, AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';
import { PrismOfShifa } from './PrismOfShifa';

interface Props {
  lang: 'en' | 'ur';
  onExplore: (gatewayTarget: string) => void;
}

// Pointy-top hexagons in a 3-3-3 offset honeycomb (middle row shifted half a cell).
const R = 46;
const W = Math.sqrt(3) * R;
const PAD = 6;

function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

function cellCenter(index: number) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const offset = row === 1 ? W / 2 : 0;
  return { x: PAD + W / 2 + col * W + offset, y: PAD + R + row * 1.5 * R };
}

const VIEW_W = PAD * 2 + W * 3.5;
const VIEW_H = PAD * 2 + R * 2 + 1.5 * R * 2;

export const NineDimensionsHoneycomb: React.FC<Props> = ({ lang, onExplore }) => {
  // Views: Prism of Shifa (default) · Honeycomb · Classic 9 Pillars. None is discarded.
  const [view, setView] = useState<'prism' | 'honeycomb' | 'legacy'>('prism');
  const [active, setActive] = useState(0);
  const dim = NINE_DIMENSIONS[active];
  const legacy = NINE_PILLARS.find((p) => p.id === dim.legacyPillarId);

  return (
    <div className="w-full flex flex-col items-center space-y-4">
      <div className="text-center space-y-1">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Honeybee Framework · Surah An-Nahl
        </div>
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {lang === 'ur' ? 'صحت کی 9 جہتیں' : '9 Dimensions of Health'}
        </h2>
        {view !== 'prism' && (
          <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
            {AN_NAHL.keyPhrase}
            <span className="text-xs text-stone-500 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
          </p>
        )}
      </div>

      {/* View toggle: honeycomb (new) and the classic 9 Pillars wheel (kept, never discarded) */}
      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['prism', 'honeycomb', 'legacy'] as const).map((v) => (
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
            {v === 'prism'
              ? lang === 'ur' ? 'منشورِ شفا' : 'Prism of Shifa'
              : v === 'honeycomb'
                ? lang === 'ur' ? 'شہد کا چھتا' : 'Honeycomb'
                : lang === 'ur' ? 'کلاسک 9 ستون' : 'Classic 9 Pillars'}
          </button>
        ))}
      </div>

      {view === 'prism' ? (
        <PrismOfShifa
          lang={lang}
          activeId={dim.id}
          onSelect={(id) => setActive(Math.max(0, NINE_DIMENSIONS.findIndex((d) => d.id === id)))}
        />
      ) : view === 'honeycomb' ? (
        <svg
          viewBox={`0 0 ${VIEW_W.toFixed(1)} ${VIEW_H.toFixed(1)}`}
          className="w-full max-w-[340px] h-auto select-none"
          role="group"
          aria-label="9 Dimensions of Health honeycomb"
        >
          {NINE_DIMENSIONS.map((d, i) => {
            const { x, y } = cellCenter(i);
            const isActive = i === active;
            return (
              <g
                key={d.id}
                role="button"
                tabIndex={0}
                aria-label={`${d.titleEn} / ${d.titleUr}`}
                aria-pressed={isActive}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActive(i);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <polygon
                  points={hexPoints(x, y, R - 2)}
                  fill={isActive ? d.color : '#FAF7F0'}
                  stroke={isActive ? '#996515' : '#C5A059'}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <text x={x} y={y - 8} textAnchor="middle" className="font-courier" fontSize="12" fontWeight="700" fill={isActive ? '#FFFFFF' : '#14532D'}>
                  {String(d.id).padStart(2, '0')}
                </text>
                <text
                  x={x}
                  y={y + 10}
                  textAnchor="middle"
                  fontSize={lang === 'ur' ? 11 : 9.5}
                  fontWeight="600"
                  fill={isActive ? '#FFFFFF' : '#292524'}
                  style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu', serif" } : undefined}
                >
                  {lang === 'ur' ? d.shortUr : d.shortEn}
                </text>
              </g>
            );
          })}
        </svg>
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

      {/* Active dimension: wisdom layer + clinical layer */}
      <div className="w-full gold-card p-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-courier font-bold text-emerald-900">
            Dimension {String(dim.id).padStart(2, '0')} of 09
          </span>
          <button
            type="button"
            onClick={() => onExplore(dim.gatewayTarget)}
            className="text-xs font-semibold text-amber-800 hover:underline"
          >
            Explore Service →
          </button>
        </div>
        <div className="font-gazette font-bold text-base text-stone-900">{dim.titleEn}</div>
        <div className="font-urdu text-sm text-emerald-900" dir="rtl">{dim.titleUr}</div>
        <p className="text-xs text-stone-700 leading-relaxed">
          <span className="font-semibold text-amber-900">Wisdom: </span>
          {dim.wisdomEn}
        </p>
        <p className="text-xs text-stone-600 leading-relaxed">
          <span className="font-semibold text-emerald-900">Clinical: </span>
          {dim.clinicalEn}
        </p>
        {legacy && (
          <p className="text-[11px] text-stone-500">
            Formerly Pillar {String(legacy.id).padStart(2, '0')}: {legacy.titleEn}
          </p>
        )}
        <p className="text-[10px] text-stone-500 italic pt-1 border-t border-stone-200">{TRADITIONAL_WISDOM_NOTE}</p>
      </div>
    </div>
  );
};
