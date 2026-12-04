import { HOME_KITS } from './shafiFarmCatalog';

/**
 * After finding a doctor, the home kit that usually helps with that kind of visit (Shafi Farm showcase).
 * Images are in public/products/. A kit is a suggestion to ask the doctor about, not a prescription.
 */
export interface SpecialtyKit {
  kitId: string;
  image: string;
  nameEn: string;
  nameUr: string;
}

const PHARM_DENGUE = { kitId: 'med-dengue-kit', image: '/products/dengue-pack.webp', nameEn: 'Dengue & Hydration Care Pack', nameUr: 'ڈینگی اور بخار کیئر کٹ' };

const SLUG_TO_KIT: Record<string, string> = {
  cardiology: 'heart-bp-care',
  cardiac_surgery: 'heart-bp-care',
  vascular_surgery: 'heart-bp-care',
  endocrinology: 'diabetes-care',
  nephrology: 'diabetes-care',
  pulmonology: 'breathing-care',
  allergy: 'breathing-care',
  gynecology: 'mother-baby',
  pediatrics: 'mother-baby',
  general_surgery: 'post-surgery',
  orthopedics: 'post-surgery',
  trauma_surgery: 'post-surgery',
  neurosurgery: 'post-surgery',
  plastic_surgery: 'post-surgery',
  geriatrics: 'elderly-care',
  rheumatology: 'elderly-care',
  palliative_care: 'bedridden-care',
  neurology: 'bedridden-care',
};

/** Kit for a roster specialty slug, or null when there is no sensible match. */
export function kitForSpecialty(slug: string): SpecialtyKit | null {
  const s = slug.toLowerCase();
  if (s === 'general_medicine' || s === 'infectious_diseases') return PHARM_DENGUE;
  const id = SLUG_TO_KIT[s];
  const kit = id ? HOME_KITS.find((k) => k.id === id) : undefined;
  return kit ? { kitId: kit.id, image: `/products/kit-${kit.id}.webp`, nameEn: kit.name, nameUr: kit.nameUr } : null;
}

const pad = (n: number) => String(n).padStart(2, '0');
const icsDate = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

/**
 * A calendar reminder 7 days from now at 10:00 AM Pakistan time, to book the follow-up. RFC 5545 text,
 * opened by any phone calendar.
 */
export function buildFollowUpIcs(params: { doctorName: string; facilityName?: string; now?: Date; days?: number }): string {
  const now = params.now ?? new Date();
  const day = new Date(now.getTime() + (params.days ?? 7) * 86_400_000);
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(day);
  const start = new Date(`${ymd}T10:00:00+05:00`);
  const end = new Date(start.getTime() + 30 * 60_000);
  const title = `Follow-up: ${params.doctorName}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shafi Shifa//Follow-up//EN',
    'BEGIN:VEVENT',
    `UID:${start.getTime()}-${params.doctorName.replace(/[^A-Za-z0-9]/g, '')}@shafishifa.com`,
    `DTSTAMP:${icsDate(now)}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText('Call the clinic to book your follow-up visit. In an emergency call Rescue 1122.')}`,
    ...(params.facilityName ? [`LOCATION:${icsText(params.facilityName)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
