/**
 * Punjab union councils (UCs), the level the coming UC Pakistan app is built around.
 *
 * Data: public/data/punjab-union-councils.json, made from the file jiya shared on 10 Dec 2026
 * ("Punjab Union Councils - Punjab Gazette 6 Oct 2026 (PLGA 2025). 6,598 UCs, 41 districts").
 * It is about 50 KB gzipped, so it is fetched only when someone opens a district's union councils,
 * and the service worker does not precache it.
 * Shape: { source, total, districts: { [district]: [localGovernment, [ucNo, ucName][]][] } }
 */

export const UC_DATA_URL = '/data/punjab-union-councils.json';

export interface UcFile {
  source: string;
  total: number;
  districts: Record<string, Array<[string, Array<[number, string]>]>>;
}

export interface LocalGovernmentGroup {
  name: string;
  ucs: Array<{ no: number; name: string }>;
}

let cache: Promise<UcFile> | null = null;

/** Loads the union-council file once per page. A failed load can be tried again. */
export function loadUcFile(fetcher: typeof fetch = fetch): Promise<UcFile> {
  if (!cache) {
    cache = fetcher(UC_DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`Union council list did not load (${r.status})`);
        return r.json() as Promise<UcFile>;
      })
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}

/** For tests. */
export function resetUcCache(): void {
  cache = null;
}

/** A district's local governments and their UCs, optionally filtered by UC or local-government name. */
export function districtGroups(file: UcFile, district: string, query = ''): LocalGovernmentGroup[] {
  const q = query.trim().toLowerCase();
  return (file.districts[district] ?? [])
    .map(([name, ucs]) => {
      const all = ucs.map(([no, n]) => ({ no, name: n }));
      if (!q || name.toLowerCase().includes(q)) return { name, ucs: all };
      return { name, ucs: all.filter((u) => u.name.toLowerCase().includes(q)) };
    })
    .filter((g) => g.ucs.length > 0);
}

export const ucCount = (groups: LocalGovernmentGroup[]): number => groups.reduce((n, g) => n + g.ucs.length, 0);

/**
 * Local governments known to be missing from the gazette file. jiya checked on 10 Dec 2026: Mianwali's
 * tehsil council list is not on any website and has to come from the District Election Commissioner's
 * office in Mianwali. Shown as "not provided yet" rather than left out silently.
 */
export const MISSING_LISTS: Record<string, Array<{ en: string; ur: string; whereEn: string; whereUr: string }>> = {
  Mianwali: [
    {
      en: 'Tehsil Council Mianwali',
      ur: 'تحصیل کونسل میانوالی',
      whereEn: "Not provided yet. The list is with the District Election Commissioner's office, Mianwali.",
      whereUr: 'ابھی فراہم نہیں۔ یہ فہرست ضلعی الیکشن کمشنر میانوالی کے دفتر کے پاس ہے۔',
    },
  ],
};
