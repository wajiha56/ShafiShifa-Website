import React from 'react';
import { NINE_DIMENSIONS, PRISM_LAYOUT, SOURCE_VERSE } from '../data/nineDimensions';
import { NEON_SPECTRUM } from '../theme/useTheme';
import { ShafiShifaCrest } from './ShafiShifaCrest';

/**
 * Prism of Shifa: light descends from the Source, passes through the prism (the body)
 * and breaks into 7 neon rays, one per dimension. 9 dimensions = beam + prism + 7 rays.
 * Pure SVG + CSS animation; static when the user prefers reduced motion.
 */

const W = 360;
const H = 440;
const APEX = { x: 180, y: 140 };
const BASE_L = { x: 120, y: 246 };
const BASE_R = { x: 240, y: 246 };
const RAY_EXIT_Y = 246;

const NODES = PRISM_LAYOUT.rays.map((_, i) => ({
  x: 30 + i * 50,
  y: 392 - (i - 3) * (i - 3) * 6,
  exitX: 147 + i * 11,
}));

const dim = (id: number) => NINE_DIMENSIONS.find((d) => d.id === id)!;

interface Props {
  lang: 'en' | 'ur';
  activeId: number;
  onSelect: (dimensionId: number) => void;
}

export const PrismOfShifa: React.FC<Props> = ({ lang, activeId, onSelect }) => {
  const keySelect = (id: number) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(id);
    }
  };
  const label = (id: number) => (lang === 'ur' ? dim(id).shortUr : dim(id).shortEn);
  const beamActive = activeId === PRISM_LAYOUT.beam;
  const prismActive = activeId === PRISM_LAYOUT.prism;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="prism-of-shifa w-full max-w-[380px] h-auto select-none" role="group" aria-label="Prism of Shifa: 9 Dimensions of Health">
      <style>{`
        .prism-of-shifa .beam-flow { stroke-dasharray: 6 9; animation: pos-beam 1.6s linear infinite; }
        .prism-of-shifa .ray { stroke-dasharray: 1; stroke-dashoffset: 1; animation: pos-ray 0.9s ease-out forwards; }
        .prism-of-shifa .ray-pulse { animation: pos-pulse 3.2s ease-in-out infinite; }
        .prism-of-shifa .hit { cursor: pointer; outline: none; }
        .prism-of-shifa .hit:focus-visible .focus-ring { stroke: currentColor; stroke-width: 2; }
        @keyframes pos-beam { to { stroke-dashoffset: -30; } }
        @keyframes pos-ray { to { stroke-dashoffset: 0; } }
        @keyframes pos-pulse { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        [data-theme='neon'] .prism-of-shifa .glow { filter: url(#pos-glow); }
        @media (prefers-reduced-motion: reduce) {
          .prism-of-shifa .beam-flow, .prism-of-shifa .ray, .prism-of-shifa .ray-pulse { animation: none; stroke-dashoffset: 0; opacity: 1; }
        }
      `}</style>
      <defs>
        <filter id="pos-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="pos-beam-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--pos-light, #C5A059)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--pos-light, #C5A059)" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="pos-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--pos-glass-hi, 0.55)' }} />
          <stop offset="1" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--pos-glass-lo, 0.08)' }} />
        </linearGradient>
      </defs>

      {/* Source: verse, not an image */}
      <text x={W / 2} y="24" textAnchor="middle" fontSize="19" fill="var(--pos-text, #14532D)" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }} direction="rtl">
        {SOURCE_VERSE.text}
      </text>
      <text x={W / 2} y="41" textAnchor="middle" fontSize="9" fill="var(--pos-muted, #57534E)" className="font-courier">
        {SOURCE_VERSE.ref}
      </text>
      <text x={W / 2} y="55" textAnchor="middle" fontSize={lang === 'ur' ? 11 : 9.5} fill="var(--pos-muted, #57534E)" style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu',serif" } : undefined}>
        {lang === 'ur' ? SOURCE_VERSE.captionUr : SOURCE_VERSE.captionEn}
      </text>

      {/* Descending light = Spiritual dimension */}
      <g className="hit" role="button" tabIndex={0} aria-pressed={beamActive} aria-label={`${dim(PRISM_LAYOUT.beam).titleEn} / ${dim(PRISM_LAYOUT.beam).titleUr}`} onClick={() => onSelect(PRISM_LAYOUT.beam)} onKeyDown={keySelect(PRISM_LAYOUT.beam)}>
        <rect x={APEX.x - 22} y="62" width="44" height={APEX.y - 62} fill="transparent" />
        <line x1={APEX.x} y1="64" x2={APEX.x} y2={APEX.y + 4} stroke="url(#pos-beam-grad)" strokeWidth={beamActive ? 9 : 6} strokeLinecap="round" className="glow" />
        <line x1={APEX.x} y1="64" x2={APEX.x} y2={APEX.y + 4} stroke="var(--pos-light, #C5A059)" strokeWidth="2" className="beam-flow" />
        <text x={APEX.x + 16} y="104" fontSize="10" fontWeight="700" fill="var(--pos-text, #14532D)">
          04 · {label(PRISM_LAYOUT.beam)}
        </text>
      </g>

      {/* Rays (drawn before the prism so they appear to leave its base) */}
      {PRISM_LAYOUT.rays.map((id, i) => {
        const n = NODES[i];
        const color = NEON_SPECTRUM[i].hex;
        const on = activeId === id;
        return (
          <g key={`ray-${id}`}>
            <line
              x1={n.exitX}
              y1={RAY_EXIT_Y - 6}
              x2={n.x}
              y2={n.y}
              pathLength={1}
              stroke={color}
              strokeWidth={on ? 4.5 : 2.6}
              strokeLinecap="round"
              className="ray glow"
              style={{ animationDelay: `${0.25 + i * 0.12}s` }}
            />
            <line x1={n.exitX} y1={RAY_EXIT_Y - 6} x2={n.x} y2={n.y} stroke={color} strokeWidth="7" strokeOpacity="0.12" className="ray-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        );
      })}

      {/* Prism = the body = Physical dimension, holding the Shifa crest */}
      <g className="hit" role="button" tabIndex={0} aria-pressed={prismActive} aria-label={`${dim(PRISM_LAYOUT.prism).titleEn} / ${dim(PRISM_LAYOUT.prism).titleUr}`} onClick={() => onSelect(PRISM_LAYOUT.prism)} onKeyDown={keySelect(PRISM_LAYOUT.prism)}>
        <polygon
          points={`${APEX.x},${APEX.y} ${BASE_R.x},${BASE_R.y} ${BASE_L.x},${BASE_L.y}`}
          fill="url(#pos-glass)"
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={prismActive ? 3.5 : 2}
          strokeLinejoin="round"
          className="glow focus-ring"
        />
        <g transform={`translate(${APEX.x - 24} ${BASE_L.y - 66})`}>
          <ShafiShifaCrest size={48} title="Shafi Shifa" />
        </g>
        <text x={BASE_L.x - 6} y={BASE_L.y - 30} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--pos-text, #14532D)">
          01 · {label(PRISM_LAYOUT.prism)}
        </text>
      </g>

      {/* 7 ray nodes */}
      {PRISM_LAYOUT.rays.map((id, i) => {
        const n = NODES[i];
        const color = NEON_SPECTRUM[i].hex;
        const on = activeId === id;
        return (
          <g key={`node-${id}`} className="hit" role="button" tabIndex={0} aria-pressed={on} aria-label={`${dim(id).titleEn} / ${dim(id).titleUr}`} onClick={() => onSelect(id)} onKeyDown={keySelect(id)}>
            <circle cx={n.x} cy={n.y} r={on ? 19 : 16} fill={on ? color : 'var(--pos-node, #FAF7F0)'} stroke={color} strokeWidth="2.5" className="glow focus-ring" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" className="font-courier" fill={on ? '#000000' : 'var(--pos-text, #14532D)'}>
              {String(id).padStart(2, '0')}
            </text>
            <text x={n.x} y={n.y + 33} textAnchor="middle" fontSize={lang === 'ur' ? 11 : 8.8} fontWeight="600" fill="var(--pos-text-2, #292524)" style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu',serif" } : undefined}>
              {label(id)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
