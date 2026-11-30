import { describe, it, expect } from 'vitest';
import { ALL_DEPARTMENTS, SHIFA_PHARM_CATALOG } from '../data/departments';

describe('clinical departments data', () => {
  it('has unique department ids and slugs', () => {
    const ids = ALL_DEPARTMENTS.map((d) => d.id);
    const slugs = ALL_DEPARTMENTS.map((d) => d.slug);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('gives every department an English and Urdu name', () => {
    for (const d of ALL_DEPARTMENTS) {
      expect(d.nameEn.trim()).not.toBe('');
      expect(d.nameUr.trim()).not.toBe('');
    }
  });

  it('has unique doctor ids with non-negative fees', () => {
    const doctors = ALL_DEPARTMENTS.flatMap((d) => d.doctors);
    const ids = doctors.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const doc of doctors) expect(doc.feePkr).toBeGreaterThanOrEqual(0);
  });
});

describe('ShafiPharm catalog', () => {
  it('has unique product ids', () => {
    const ids = SHIFA_PHARM_CATALOG.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('never prices a subsidised item above its original price', () => {
    for (const p of SHIFA_PHARM_CATALOG) {
      expect(p.subsidizedPricePkr).toBeGreaterThan(0);
      expect(p.subsidizedPricePkr).toBeLessThanOrEqual(p.originalPricePkr);
    }
  });
});
