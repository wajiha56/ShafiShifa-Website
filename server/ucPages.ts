import type { Firestore } from 'firebase-admin/firestore';
import zonesData from '../src/data/zones.json' with { type: 'json' };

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

export async function renderUcStaticPage(
  firestoreDb: Firestore,
  ucZone: UcZone,
  appUrl: string
): Promise<string> {
  let providers: Array<{ fullName: string; specialty: string; feeRange?: string }> = [];
  try {
    const snap = await firestoreDb
      .collection('doctors_public')
      .where('zoneId', '==', ucZone.id)
      .limit(12)
      .get();
    providers = snap.docs.map((d) => {
      const data = d.data();
      return {
        fullName: data.fullName || 'PMDC Specialist',
        specialty: data.specialty || 'General Practice',
        feeRange: data.feeRange || 'PKR 1,000 - 2,000',
      };
    });
  } catch {
    providers = [];
  }

  const listHtml =
    providers.length > 0
      ? providers
          .map(
            (p) =>
              `<li style="margin-bottom:8px;"><strong>${escapeHtml(p.fullName)}</strong> — ${escapeHtml(p.specialty)} (${escapeHtml(p.feeRange || '')})</li>`
          )
          .join('')
      : '<li>Verified PMDC specialists available via Shafi Shifa Directory.</li>';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(ucZone.nameEn)} Healthcare Node | Shafi Shifa Gujranwala</title>
  <link rel="canonical" href="${escapeHtml(appUrl)}/uc/${escapeHtml(ucZone.slug)}" />
</head>
<body style="font-family:system-ui,sans-serif;background:#010612;color:#f8fafc;padding:2rem;max-width:720px;margin:0 auto;">
  <h1 style="color:#FFD700;">${escapeHtml(ucZone.nameEn)} (${escapeHtml(ucZone.nameUr)})</h1>
  <p>Tehsil: ${escapeHtml(ucZone.tehsil)} • Segment: ${escapeHtml(ucZone.segment)} Gujranwala</p>
  <h2>Verified Healthcare Providers</h2>
  <ul>${listHtml}</ul>
  <p><a href="/" style="color:#00f2ea;">Return to Shafi Shifa Medical Gazette</a></p>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
