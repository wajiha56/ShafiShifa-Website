import React, { useId } from 'react';
import { SOURCE_VERSE } from '../data/nineDimensions';
import { TEN_DIMENSIONS, SPECTRUM_CELLS, byRole, bySlot, type CellSlot } from '../data/tenDimensions';

/**
 * Prism & Hive: the 10 Dimensions of Health as one picture.
 * White light (Spiritual) falls on the hexagonal prism (Physical) and splits into the 7 colours of the spectrum,
 * which pour into the 7 cells of one piece of comb (a green centre and a ring of 6), held by the
 * hive frame (Environmental). 1 + 1 + 1 + 7 = 10. Static when the user prefers reduced motion.
 */

const W = 360;
const H = 500;
/** The prism is a regular hexagon of six triangles (Option B, 2026-12-02). Light enters the upper-left face and
 * leaves through the bottom face, 60° away, the way six-sided ice crystals make the 22° halo. */
const PRISM = { x: 180, y: 160, r: 50 };
const PRISM_H = PRISM.r * 0.866;
const ENTRY = { x: PRISM.x - PRISM.r * 0.75, y: PRISM.y - PRISM_H / 2 }; // midpoint of the upper-left face
const EXIT = { x: PRISM.x, y: PRISM.y + PRISM_H }; // midpoint of the bottom face
const BEAM_START = { x: 96, y: 58 };
const HIVE = { x: 180, y: 352 };
const CELL_R = 35;
const NEIGHBOUR = Math.sqrt(3) * CELL_R; // centre-to-centre distance of touching hexagons
const FRAME_R = 122;

const SLOT_OFFSET: Record<CellSlot, { dx: number; dy: number }> = {
  centre: { dx: 0, dy: 0 },
  top: { dx: 0, dy: -NEIGHBOUR },
  topRight: { dx: NEIGHBOUR * 0.866, dy: -NEIGHBOUR / 2 },
  bottomRight: { dx: NEIGHBOUR * 0.866, dy: NEIGHBOUR / 2 },
  bottom: { dx: 0, dy: NEIGHBOUR },
  bottomLeft: { dx: -NEIGHBOUR * 0.866, dy: NEIGHBOUR / 2 },
  topLeft: { dx: -NEIGHBOUR * 0.866, dy: -NEIGHBOUR / 2 },
};

/** Flat-top hexagon points. */
function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (60 * i * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const FRAME_TOP_Y = HIVE.y - FRAME_R * 0.866;

interface Props {
  lang: 'en' | 'ur';
  activeId: number;
  onSelect: (dimensionId: number) => void;
}

export const PrismHive: React.FC<Props> = ({ lang, activeId, onSelect }) => {
  const uid = useId().replace(/:/g, '');
  const ur = lang === 'ur';
  const urFont = ur ? { fontFamily: "'Noto Nastaliq Urdu', serif" } : undefined;
  const label = (id: number) => {
    const d = TEN_DIMENSIONS.find((x) => x.id === id)!;
    return ur ? d.shortUr : d.shortEn;
  };
  const press = (id: number) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': activeId === id,
    'aria-label': (() => {
      const d = TEN_DIMENSIONS.find((x) => x.id === id)!;
      return `${d.titleEn} / ${d.titleUr}`;
    })(),
    onClick: () => onSelect(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(id);
      }
    },
    className: 'hit',
  });

  const beam = byRole('beam');
  const prism = byRole('prism');
  const frame = byRole('frame');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="prism-hive w-full max-w-[380px] h-auto select-none"
      role="group"
      aria-label={ur ? 'منشور اور چھتا: صحت کی 10 جہتیں' : 'Prism and Hive: 10 Dimensions of Health'}
    >
      <style>{`
        .prism-hive .hit { cursor: pointer; outline: none; }
        .prism-hive .hit:focus-visible .ring { stroke: currentColor; stroke-width: 3; }
        .prism-hive .beam-flow { stroke-dasharray: 6 9; animation: ph-beam 1.6s linear infinite; }
        .prism-hive .ray { stroke-dasharray: 1; stroke-dashoffset: 1; animation: ph-ray 0.9s ease-out forwards; }
        .prism-hive .cell-in { opacity: 0; animation: ph-cell 0.5s ease-out forwards; }
        @keyframes ph-beam { to { stroke-dashoffset: -30; } }
        @keyframes ph-ray { to { stroke-dashoffset: 0; } }
        @keyframes ph-cell { to { opacity: 1; } }
        [data-theme='neon'] .prism-hive .glow { filter: url(#${uid}-glow); }
        @media (prefers-reduced-motion: reduce) {
          .prism-hive .beam-flow, .prism-hive .ray, .prism-hive .cell-in { animation: none; stroke-dashoffset: 0; opacity: 1; }
        }
      `}</style>
      <defs>
        <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* The Source: verse, not an image */}
      <text x={W / 2} y="22" textAnchor="middle" fontSize="18" fill="var(--pos-text, #14532D)" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }} direction="rtl">
        {SOURCE_VERSE.text}
      </text>
      <text x={W / 2} y="38" textAnchor="middle" fontSize="9" fill="var(--pos-muted, #57534E)" className="font-courier">
        {SOURCE_VERSE.ref}
      </text>

      {/* White beam = Spiritual */}
      <g {...press(beam.id)}>
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="transparent" strokeWidth="26" />
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="var(--pos-light, #C5A059)" strokeWidth={activeId === beam.id ? 9 : 6} strokeOpacity="0.45" strokeLinecap="round" className="glow ring" />
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="var(--pos-light, #C5A059)" strokeWidth="2" className="beam-flow" />
        <text x={BEAM_START.x + 26} y={BEAM_START.y + 8} fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'سفید روشنی' : 'White light'} · {label(beam.id)}
        </text>
      </g>

      {/* Seven rays, red → violet, from the prism base into the top of the hive */}
      {SPECTRUM_CELLS.map((slot, i) => {
        const d = bySlot(slot);
        const x1 = EXIT.x - 18 + i * 6;
        const x2 = HIVE.x - 60 + i * 20;
        return (
          <line
            key={`ray-${slot}`}
            x1={x1}
            y1={EXIT.y}
            x2={x2}
            y2={FRAME_TOP_Y + 2}
            pathLength={1}
            stroke={d.color}
            strokeWidth={activeId === d.id ? 4 : 2.4}
            strokeLinecap="round"
            className="ray glow"
            style={{ animationDelay: `${0.3 + i * 0.1}s` }}
          />
        );
      })}

      {/* Prism = Physical: the body takes in the light. A hexagon of six triangles. */}
      <g {...press(prism.id)}>
        <polygon
          points={hex(PRISM.x, PRISM.y, PRISM.r)}
          fill={`url(#${uid}-glass)`}
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={activeId === prism.id ? 3.5 : 2}
          strokeLinejoin="round"
          className="glow ring"
        />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (60 * i * Math.PI) / 180;
          return (
            <line key={i} x1={PRISM.x} y1={PRISM.y} x2={PRISM.x + PRISM.r * Math.cos(a)} y2={PRISM.y + PRISM.r * Math.sin(a)} stroke="var(--pos-prism, #C5A059)" strokeOpacity="0.35" strokeWidth="1" />
          );
        })}
        <line x1={ENTRY.x} y1={ENTRY.y} x2={EXIT.x} y2={EXIT.y} stroke="var(--pos-light, #C5A059)" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
        <text x={PRISM.x - PRISM.r - 8} y={PRISM.y + 24} textAnchor="end" fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'منشور' : 'Prism'} · {label(prism.id)}
        </text>
      </g>

      {/* Hive frame = Environmental */}
      <g {...press(frame.id)}>
        <polygon
          points={hex(HIVE.x, HIVE.y, FRAME_R)}
          fill="transparent"
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={activeId === frame.id ? 3.5 : 2}
          strokeDasharray={activeId === frame.id ? undefined : '6 5'}
          className="ring"
        />
        <text x={HIVE.x} y={HIVE.y + FRAME_R * 0.866 + 20} textAnchor="middle" fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'چھتے کا فریم' : 'Hive frame'} · {label(frame.id)}
        </text>
      </g>

      {/* Seven cells: the colours of white light */}
      {SPECTRUM_CELLS.map((slot, i) => {
        const d = bySlot(slot);
        const { dx, dy } = SLOT_OFFSET[slot];
        const cx = HIVE.x + dx;
        const cy = HIVE.y + dy;
        const on = activeId === d.id;
        return (
          <g key={slot} {...press(d.id)}>
            <g className="cell-in" style={{ animationDelay: `${1 + i * 0.08}s` }}>
              <polygon
                points={hex(cx, cy, CELL_R - 1.5)}
                fill={d.color}
                fillOpacity={on ? 0.95 : 0.16}
                stroke={d.color}
                strokeWidth={on ? 3 : 2}
                className="glow ring"
              />
              <text x={cx} y={cy - 5} textAnchor="middle" fontSize="10" fontWeight="800" className="font-courier" fill={on ? '#000000' : 'var(--pos-text, #14532D)'}>
                {String(d.id).padStart(2, '0')}
              </text>
              <text x={cx} y={cy + 10} textAnchor="middle" fontSize={ur ? 11 : 8.6} fontWeight="700" fill={on ? '#000000' : 'var(--pos-text-2, #292524)'} style={urFont}>
                {ur ? d.shortUr : d.shortEn}
              </text>
            </g>
          </g>
        );
      })}

      <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={ur ? 10 : 8.5} fill="var(--pos-muted, #57534E)" style={urFont}>
        {ur ? '1 روشنی + 1 منشور + 1 فریم + 7 خانے = 10 جہتیں' : '1 light + 1 prism + 1 frame + 7 cells = 10 dimensions'}
      </text>
    </svg>
  );
};
