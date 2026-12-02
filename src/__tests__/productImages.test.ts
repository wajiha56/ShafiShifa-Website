import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SHOWCASE_ITEMS, HOME_KITS } from '../data/shafiFarmCatalog';
import { SHAFIPHARM_CATALOG } from '../data/departments';
import { productImage, kitImage, pharmImage, sampleDoctorImage } from '../data/productImages';

const onDisk = (url: string) => existsSync(join(process.cwd(), 'public', url));

describe('product pictures', () => {
  it('has a picture for every Shafi Farm item, kit and ShafiPharm device', () => {
    for (const i of SHOWCASE_ITEMS) expect(onDisk(productImage(i.id)), i.id).toBe(true);
    for (const k of HOME_KITS) expect(onDisk(kitImage(k.id)), k.id).toBe(true);
    for (const p of SHAFIPHARM_CATALOG) {
      const img = pharmImage(p.id);
      if (img) expect(onDisk(img), p.id).toBe(true);
    }
    expect(onDisk(sampleDoctorImage('male'))).toBe(true);
    expect(onDisk(sampleDoctorImage('female'))).toBe(true);
  });
});
