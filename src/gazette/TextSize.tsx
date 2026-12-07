import React, { useEffect, useState } from 'react';

/** Large print for older readers: A (normal), A+ and A++. Saved on this device; index.html applies it before first paint. */
export const TEXT_SIZES = ['normal', 'large', 'larger'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
const KEY = 'ss_text';

export function readTextSize(): TextSize {
  try {
    const v = localStorage.getItem(KEY);
    return (TEXT_SIZES as readonly string[]).includes(v ?? '') ? (v as TextSize) : 'normal';
  } catch {
    return 'normal';
  }
}

export function applyTextSize(size: TextSize) {
  if (size === 'normal') delete document.documentElement.dataset.textSize;
  else document.documentElement.dataset.textSize = size;
  try {
    localStorage.setItem(KEY, size);
  } catch {
    /* ignore */
  }
}

export const TextSizeToggle: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const [size, setSize] = useState<TextSize>(readTextSize);
  useEffect(() => applyTextSize(size), [size]);
  const labels: Record<TextSize, string> = { normal: 'A', large: 'A+', larger: 'A++' };
  return (
    <div role="group" aria-label={ur ? 'حروف کا سائز' : 'Text size'} className="grid grid-cols-3 gap-1">
      {TEXT_SIZES.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={s === size}
          onClick={() => setSize(s)}
          className={`min-h-11 rounded-lg border text-xs font-bold ${
            s === size ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-100'
          }`}
          title={ur ? 'بڑے حروف' : 'Large print'}
        >
          {labels[s]}
        </button>
      ))}
    </div>
  );
};
