import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import zonesData from '../data/zones.json';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';
import { generateSitemapXml } from '../../server/scripts/generateSitemap';
import { findUcBySlug } from '../../server/ucPages';

const ROOT = path.resolve(__dirname, '../..');
const SCAN_DIRS = ['src', 'server', 'public', 'supabase', 'docs'];
const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.css', '.md', '.txt', '.xml', '.svg', '.sql',
]);
const REMOVED_SLUGS = ['ghakhar-mandi-north', 'wazirabad-north', 'alipur-chattha-north', 'sohdra-north'];

function walkFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('Prompt A: Shafi Shifa brand spelling & Gujranwala pilot boundary', () => {
  it('never contains the misspelled Urdu brand "شفیع" in src/, server/, public/, supabase/ or docs/', () => {
    const offenders: string[] = [];
    const thisTestFile = path.resolve(__filename);
    for (const dir of SCAN_DIRS) {
      for (const file of walkFiles(path.join(ROOT, dir))) {
        if (path.resolve(file) === thisTestFile) continue;
        if (fs.readFileSync(file, 'utf8').includes('شفیع')) offenders.push(path.relative(ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it('excludes Wazirabad from active pilot zones and the generated sitemap.xml', async () => {
    const wazirabadZones = zonesData.filter(
      (z) =>
        z.slug.toLowerCase().includes('wazirabad') ||
        z.nameEn.toLowerCase().includes('wazirabad') ||
        z.tehsil.toLowerCase().includes('wazirabad') ||
        z.nameUr.includes('وزیر آباد') ||
        z.nameUr.includes('وزیرآباد')
    );
    expect(wazirabadZones).toEqual([]);

    const sitemap = await generateSitemapXml('https://shafishifa.com');
    expect(sitemap.toLowerCase()).not.toContain('wazirabad');
    for (const slug of REMOVED_SLUGS) expect(sitemap).not.toContain(`/uc/${slug}`);
  });

  it('has no UC page for the removed Wazirabad District areas, so /uc/<slug> returns 404', () => {
    for (const slug of REMOVED_SLUGS) expect(findUcBySlug(slug)).toBeUndefined();
    expect(findUcBySlug(zonesData[0].slug)).toBeDefined();
  });

  it('counts pilot areas from zones.json instead of a written-in number', () => {
    expect(PILOT_ZONE_COUNT).toBe(zonesData.length);
    expect(PILOT_ZONE_COUNT).toBe(32);
  });

  it('mentions Wazirabad (English or Urdu) only in history or in notes explaining why it is out', () => {
    // 1863 mission history is a fact about the past, not live coverage, so it stays.
    // The 36-Node Divisional Honeycomb Hub (/honeycomb) explicitly spans all 5 Gujranwala Division tehsils
    // while keeping the active 32-zone pilot (zones.json, sitemap.xml, /uc/:slug, GatewayTicket) intact.
    const allowed = new Set([
      'src/components/MedicalHeritageSection.tsx',
      'src/data/pilotZones.ts',
      'src/data/honeycombNodes.ts',
      'src/honeycomb/HoneycombHub.tsx',
      'src/honeycomb/NodeSelector.tsx',
      'supabase/migrations/20261206_honeycomb_hub.sql',
      'supabase/migrations/20261208_honeycomb_coming_later.sql',
      // The district rollout comb lists Wazirabad as its own district, marked "coming soon" (not open).
      'src/data/cityRollout.ts',
      'src/components/CityRolloutSection.tsx',
      // The Punjab Gazette union-council list names every district, Wazirabad included, as its own district.
      'public/data/punjab-union-councils.json',
    ]);
    const pattern = /wazirabad|وزیر ?آباد/i;
    const offenders: string[] = [];
    for (const dir of SCAN_DIRS) {
      for (const file of walkFiles(path.join(ROOT, dir))) {
        const rel = path.relative(ROOT, file).split(path.sep).join('/');
        if (rel.startsWith('src/__tests__/') || allowed.has(rel)) continue;
        if (pattern.test(fs.readFileSync(file, 'utf8'))) offenders.push(rel);
      }
    }
    expect(offenders).toEqual([]);
  });
});
