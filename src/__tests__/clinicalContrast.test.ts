import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** WCAG 2 contrast ratio of two #RRGGBB colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const tokens = readFileSync(resolve(__dirname, '../styles/tokens.css'), 'utf8');
const panel = readFileSync(resolve(__dirname, '../components/ClinicianSearchPanel.tsx'), 'utf8');

/** The --text-muted value declared in the first block whose selector starts with `selector`. */
function mutedIn(selector: string): string {
  const start = tokens.indexOf(selector);
  expect(start, `selector ${selector} in tokens.css`).toBeGreaterThan(-1);
  const block = tokens.slice(start, tokens.indexOf('}', start));
  const m = block.match(/--text-muted:\s*(#[0-9A-Fa-f]{6})/);
  expect(m, `--text-muted in ${selector}`).not.toBeNull();
  return m![1];
}

const LIGHT_SURFACES = ['#FFFFFF', '#F6F1E7', '#FAF7F0', '#EFEADF'];
const DARK_SURFACES = ['#000000', '#0A0A12', '#0D0D12'];

describe('muted text contrast', () => {
  it('site-wide muted grey meets WCAG AA (4.5:1) on every paper surface', () => {
    const muted = mutedIn(':root,');
    for (const bg of LIGHT_SURFACES) expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('muted grey inside the clinical zone meets AAA (7:1) on paper', () => {
    const muted = mutedIn("[data-clinical-zone='true'] {");
    for (const bg of LIGHT_SURFACES) expect(contrast(muted, bg)).toBeGreaterThanOrEqual(7);
  });

  it('muted grey inside the clinical zone meets AAA (7:1) in the dark theme', () => {
    const muted = mutedIn("[data-theme='neon'] [data-clinical-zone='true']");
    for (const bg of DARK_SURFACES) expect(contrast(muted, bg)).toBeGreaterThanOrEqual(7);
  });

  it('clinician search uses the muted token, not the faint stone greys', () => {
    expect(panel).not.toMatch(/text-stone-(400|500)\b/);
  });
});
