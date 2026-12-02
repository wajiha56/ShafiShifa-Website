/**
 * The Apothecary's Ledger: small calculators that run on the device and store nothing.
 *  - BMI with Asia-Pacific cut-offs (WHO WPRO 2000, used in Pakistan): overweight from 23, obesity from 25.
 *  - Daily water: 30 to 35 ml per kg as a general guide, more in heat; kidney and heart patients follow
 *    their doctor's fluid limit instead.
 *  - Due date: Naegele's rule (first day of last period + 280 days), an estimate a scan confirms.
 */
export type BmiBand = 'under' | 'healthy' | 'over' | 'obese';

export function bmi(weightKg: number, heightCm: number): number | null {
  if (!(weightKg > 0) || !(heightCm > 0)) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiBand(value: number): BmiBand {
  if (value < 18.5) return 'under';
  if (value < 23) return 'healthy';
  if (value < 25) return 'over';
  return 'obese';
}

/** Litres per day, as a range [low, high], rounded to one decimal. */
export function waterRange(weightKg: number): [number, number] | null {
  if (!(weightKg > 0)) return null;
  return [Math.round(weightKg * 0.03 * 10) / 10, Math.round(weightKg * 0.035 * 10) / 10];
}

const DAY = 24 * 60 * 60 * 1000;

/** Due date and weeks + days pregnant from the first day of the last period. Null if the date makes no sense. */
export function dueDate(lmp: Date, today: Date): { due: Date; weeks: number; days: number } | null {
  const gap = Math.floor((startOfDay(today).getTime() - startOfDay(lmp).getTime()) / DAY);
  if (!Number.isFinite(gap) || gap < 0 || gap > 44 * 7) return null;
  const due = new Date(startOfDay(lmp).getTime() + 280 * DAY);
  return { due, weeks: Math.floor(gap / 7), days: gap % 7 };
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
