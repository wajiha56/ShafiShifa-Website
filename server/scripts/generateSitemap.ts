import zonesData from '../../src/data/zones.json' with { type: 'json' };
import { SHAFI_SHIFA_40_DEPARTMENTS } from '../../src/roster/specialtyLabels.ts';

export async function generateSitemapXml(baseUrl = 'https://shafishifa.com'): Promise<string> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const now = new Date().toISOString().slice(0, 10);

  const staticPaths = ['/', '/medical-disclaimer', '/privacy-policy', '/terms', '/contact'];
  // GAP-10: the live roster, its departments view, every department's doctor list, and the doctor and
  // Honeycomb pages, so Google can find them (they were missing before).
  const livePaths = ['/live-gujranwala', '/live-gujranwala/departments', '/for-doctors', '/honeycomb'];
  const departmentPaths = SHAFI_SHIFA_40_DEPARTMENTS.map((slug) => `/live-gujranwala?specialty=${slug}`);
  const ucPaths = (zonesData as Array<{ slug: string }>).map((z) => `/uc/${z.slug}`);
  const allPaths = [...staticPaths, ...livePaths, ...departmentPaths, ...ucPaths];

  const urls = allPaths
    .map(
      (p) =>
        `  <url>\n    <loc>${cleanBase}${p}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}
