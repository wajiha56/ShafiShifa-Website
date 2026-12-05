import type { Firestore } from 'firebase-admin/firestore';
import zonesData from '../src/data/zones.json' with { type: 'json' };
import { LEGACY_PLACEHOLDERS, realText } from './directory/publicProviderFields.ts';

export interface UcZone {
  id: string;
  slug: string;
  nameEn: string;
  nameUr: string;
  tehsil: string;
  segment: string;
  lat: number;
  lng: number;
  verified: boolean;
}

export function findUcBySlug(slug: string): UcZone | undefined {
  const clean = String(slug || '').trim().toLowerCase();
  return (zonesData as UcZone[]).find(
    (z) => z.slug.toLowerCase() === clean || z.id.toLowerCase() === clean
  );
}

export interface UcProvider {
  fullName: string;
  specialty: string;
  hospital?: string;
  feeRange?: string;
}

/**
 * A plain, shareable page for one Union Council. Only what a doctor's listing actually holds is shown:
 * no default name, fee or "verified" claim is filled in when a field is missing.
 */
export async function renderUcStaticPage(
  firestoreDb: Firestore,
  ucZone: UcZone,
  appUrl: string
): Promise<string> {
  let providers: UcProvider[] = [];
  try {
    const snap = await firestoreDb
      .collection('doctors_public')
      .where('zoneId', '==', ucZone.id)
      .limit(12)
      .get();
    providers = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          fullName: typeof data.fullName === 'string' ? data.fullName : '',
          specialty: typeof data.specialty === 'string' ? data.specialty : '',
          hospital: typeof data.hospital === 'string' ? data.hospital : '',
          // A fee older code stored as a filler is not the doctor's own fee: show none.
          feeRange: realText(data.feeRange, LEGACY_PLACEHOLDERS.feeRange) ?? '',
        };
      })
      .filter((p) => p.fullName);
  } catch {
    providers = [];
  }
  return renderUcHtml(ucZone, providers, appUrl);
}

export function renderUcHtml(ucZone: UcZone, providers: UcProvider[], appUrl: string): string {
  const canonicalUrl = `${appUrl}/uc/${ucZone.slug}`;
  const title = `Doctors in ${ucZone.nameEn} (${ucZone.nameUr}) | Shafi Shifa`;
  const desc =
    providers.length > 0
      ? `${providers.length} doctor${providers.length === 1 ? '' : 's'} listed in ${ucZone.nameEn}, ${ucZone.tehsil} Tehsil, Gujranwala, on Shafi Shifa. In an emergency, call Rescue 1122.`
      : `Find doctors near ${ucZone.nameEn}, ${ucZone.tehsil} Tehsil, Gujranwala, in the Shafi Shifa directory. In an emergency, call Rescue 1122.`;

  const card = 'margin-bottom:12px;padding:12px;border:1px solid #d6d3d1;border-radius:10px;background:#ffffff;';
  const listHtml =
    providers.length > 0
      ? providers
          .map((p) => {
            const second = [p.specialty, p.hospital].filter(Boolean).map(escapeHtml).join(' · ');
            return `<li style="${card}">
      <strong style="color:#065f46;font-size:16px;">${escapeHtml(p.fullName)}</strong>${second ? `<br/><span style="font-size:13px;color:#292524;">${second}</span>` : ''}${
              p.feeRange ? `<br/><span style="font-size:12px;color:#57534e;">Fee: ${escapeHtml(p.feeRange)}</span>` : ''
            }
    </li>`;
          })
          .join('')
      : `<li style="${card}">No doctors are listed in this area yet. Search the full directory for doctors nearby.</li>`;

  const button = 'display:inline-block;padding:12px 20px;border-radius:10px;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content" />
  <title>${escapeHtml(title)}</title>
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta name="description" content="${escapeHtml(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Shafi Shifa" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:image" content="${escapeHtml(appUrl)}/og-cover.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#F6F1E7;color:#1c1917;padding:1.5rem;max-width:720px;margin:0 auto;line-height:1.5;">
  <p style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#92400e;font-weight:700;">Shafi Shifa Medical Gazette · Gujranwala</p>
  <h1 style="font-family:Georgia,serif;font-size:28px;margin:0.25rem 0;">${escapeHtml(ucZone.nameEn)} · <span lang="ur" dir="rtl">${escapeHtml(ucZone.nameUr)}</span></h1>
  <p style="font-size:14px;color:#57534e;margin-bottom:1.5rem;">Tehsil: <strong>${escapeHtml(ucZone.tehsil)}</strong> · Area: <strong>${escapeHtml(ucZone.segment)} Gujranwala</strong></p>
  <h2 style="font-family:Georgia,serif;font-size:20px;margin-bottom:0.75rem;">Doctors listed here</h2>
  <ul style="list-style:none;padding:0;margin:0 0 1.5rem 0;">${listHtml}</ul>
  <div style="display:flex;gap:12px;flex-wrap:wrap;">
    <a href="/#departments" style="${button}background:#065f46;">Search all 40 departments</a>
    <a href="tel:1122" style="${button}background:#b91c1c;">Emergency: Rescue 1122</a>
  </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
