import zonesData from '../../src/data/zones.json' with { type: 'json' };

export async function generateSitemapXml(baseUrl = 'https://shafishifa.com'): Promise<string> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const now = new Date().toISOString().slice(0, 10);

  const staticPaths = ['/', '/medical-disclaimer', '/privacy-policy', '/terms', '/contact'];
  const ucPaths = (zonesData as Array<{ slug: string }>).map((z) => `/uc/${z.slug}`);
  const allPaths = [...staticPaths, ...ucPaths];

  const urls = allPaths
    .map(
      (p) =>
        `  <url>\n    <loc>${cleanBase}${p}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}
