import React from 'react';

/**
 * Shafi Shifa crest: Gujranwala heritage roundel.
 * Olive wreath (healing) · crossed Pehlwan gurz clubs (City of Pehlwans) · crescent with a drop of shifa.
 * Colours come from CSS variables so the crest follows the Gazette and Neon themes:
 *   --crest-field, --crest-gold, --crest-ink   (defined in index.css / theme)
 * public/icon.svg is the same drawing with fixed Gazette colours (PWA / favicon).
 */
const LEAVES: [number, number, number][] = [
  [13.38, 21.25, -240.0],
  [10.71, 29.01, -262.0],
  [11.14, 37.20, -284.0],
  [14.61, 44.64, -306.0],
  [20.61, 50.23, -328.0],
  [50.62, 21.25, -120.0],
  [53.29, 29.01, -98.0],
  [52.86, 37.20, -76.0],
  [49.39, 44.64, -54.0],
  [43.39, 50.23, -32.0],
];
const HEAD = 'M-3 0C-3-1.6 1-4.6 5-4.4C8.6-4.2 8.6 4.2 5 4.4C1 4.6-3 1.6-3 0Z';

export const ShafiShifaCrest: React.FC<{ size?: number; className?: string; title?: string }> = ({
  size = 40,
  className = '',
  title = 'Shafi Shifa crest',
}) => (
  <svg viewBox="0 0 64 64" width={size} height={size} className={`shafi-crest shrink-0 ${className}`} role="img" aria-label={title}>
    <title>{title}</title>
    <circle cx="32" cy="32" r="30" fill="var(--crest-field)" stroke="var(--crest-gold)" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="25.5" fill="none" stroke="var(--crest-gold)" strokeWidth="0.9" strokeDasharray="1.6 1.4" />
    <g fill="var(--crest-ink)">
      {LEAVES.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.2" ry="1.4" transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
    <g stroke="var(--crest-gold)" strokeLinecap="round">
      <line x1="23" y1="45" x2="37.5" y2="28.7" strokeWidth="2.2" />
      <line x1="41" y1="45" x2="26.5" y2="28.7" strokeWidth="2.2" />
      <line x1="22.2" y1="46" x2="25.4" y2="42.4" strokeWidth="3.4" />
      <line x1="41.8" y1="46" x2="38.6" y2="42.4" strokeWidth="3.4" />
    </g>
    <g fill="var(--crest-gold)">
      <path d={HEAD} transform="translate(39.2 26.2) rotate(-48.4)" />
      <path d={HEAD} transform="translate(24.8 26.2) rotate(-131.6)" />
    </g>
    <path d="M32 9a5.6 5.6 0 1 0 4.9 8.4 4.5 4.5 0 1 1-4.9-8.4z" fill="var(--crest-ink)" />
    <path d="M32 35.5c2.3 2.9 3.4 4.8 3.4 6.3a3.4 3.4 0 0 1-6.8 0c0-1.5 1.1-3.4 3.4-6.3z" fill="var(--crest-ink)" />
    <path d="M18 51q14 5.5 28 0" fill="none" stroke="var(--crest-gold)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
