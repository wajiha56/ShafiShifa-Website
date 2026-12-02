import type { Bilingual, EditionId } from './eras';

/**
 * Period photo slots. Every slot prints as a captioned "Photograph to come" frame until `file` is set.
 *
 * To add a photo:
 *   1. Put the image in public/heritage/photos/ (JPG or WEBP, about 1600 px on the long side is plenty).
 *   2. Fill `file`, `credit`, `licence` and `sourceUrl` on its line below.
 * The era's print filter turns any picture into that era's black and white, so colour scans are fine.
 * Only public-domain or licensed images, with the credit shown.
 */
export interface PeriodPhoto {
  id: string;
  edition: EditionId;
  /** What to look for when sourcing the picture. */
  subject: Bilingual;
  /** Caption printed under the picture. */
  caption: Bilingual;
  /** File name inside public/heritage/photos/, or null until a picture is added. */
  file: string | null;
  credit?: string;
  licence?: string;
  sourceUrl?: string;
  /** A generated or drawn picture, not an archive photograph. Always captioned as an artist's impression. */
  impression?: boolean;
}

export const PHOTO_DIR = '/heritage/photos/';

export const PERIOD_PHOTOS: PeriodPhoto[] = [
  {
    id: '1854-dispensary',
    edition: '1854',
    subject: { en: 'Sadar Dispensary or the railway station area, Gujranwala', ur: 'صدر ڈسپنسری یا ریلوے اسٹیشن کا علاقہ، گوجرانوالہ' },
    caption: { en: 'The Sadar Dispensary, Gujranwala', ur: 'صدر ڈسپنسری، گوجرانوالہ' },
    file: null,
  },
  {
    id: '1867-city',
    edition: '1854',
    subject: { en: 'Gujranwala town, bazaar or gate, 19th century', ur: 'انیسویں صدی کا گوجرانوالہ شہر، بازار یا دروازہ' },
    caption: { en: 'Gujranwala, a municipality from 1867', ur: 'گوجرانوالہ، 1867ء سے میونسپلٹی' },
    file: '1867-city.webp',
    impression: true,
  },
  {
    id: '1893-hakim',
    edition: '1893',
    subject: { en: 'A hakim or dispensary staff of the Punjab, c. 1890s', ur: 'پنجاب کا کوئی حکیم یا ڈسپنسری عملہ، تقریباً 1890ء' },
    caption: { en: 'A hakim of the Punjab', ur: 'پنجاب کا ایک حکیم' },
    file: '1893-hakim.webp',
    impression: true,
  },
  {
    id: '1910-register',
    edition: '1893',
    subject: { en: "A doctor's or vaid's shop sign, early 20th century", ur: 'بیسویں صدی کے آغاز کا کسی ڈاکٹر یا وید کا بورڈ' },
    caption: { en: 'A physician’s board, early 1900s', ur: 'معالج کا بورڈ، 1900ء کی دہائی' },
    file: '1910-register.webp',
    impression: true,
  },
  {
    id: '1934-womens-hospital',
    edition: '1934',
    subject: { en: "Women's Hospital Gujranwala, or women doctors in Punjab, 1930s", ur: 'زنانہ ہسپتال گوجرانوالہ، یا 1930ء کی دہائی میں پنجاب کی خواتین ڈاکٹرز' },
    caption: { en: "The Women's Hospital, 1930s", ur: 'زنانہ ہسپتال، 1930ء کی دہائی' },
    file: '1934-womens-hospital.webp',
    impression: true,
  },
  {
    id: '1895-akhara',
    edition: '1934',
    subject: { en: 'An akhara, or Rahim Bakhsh Sultani Wala', ur: 'کوئی اکھاڑہ، یا رحیم بخش سلطانی والا' },
    caption: { en: 'The akhara: earth, oil and discipline', ur: 'اکھاڑہ: مٹی، تیل اور ریاضت' },
    file: '1895-akhara.webp',
    impression: true,
  },
  {
    id: 'gama-portrait',
    edition: '1934',
    subject: { en: 'The Great Gama, public-domain studio portrait', ur: 'گاما پہلوان کی پبلک ڈومین تصویر' },
    caption: { en: 'The Great Gama, Rustam-e-Zaman', ur: 'گاما پہلوان، رستمِ زماں' },
    file: null,
  },
  {
    id: '1947-city',
    edition: '1947',
    subject: { en: 'Gujranwala or Lahore street, late 1940s', ur: '1940ء کی دہائی کے آخر میں گوجرانوالہ یا لاہور کی گلی' },
    caption: { en: 'The city in 1947', ur: '1947ء کا شہر' },
    file: '1947-city.webp',
    impression: true,
  },
  {
    id: '1960s-hospital',
    edition: '1947',
    subject: { en: 'Civil Hospital or DHQ Gujranwala, 1950s to 60s', ur: 'سول ہسپتال یا ڈی ایچ کیو گوجرانوالہ، 1950ء تا 1960ء' },
    caption: { en: 'DHQ Hospital, Civil Lines', ur: 'ڈی ایچ کیو ہسپتال، سول لائنز' },
    file: '1960s-hospital.webp',
    impression: true,
  },
  {
    id: '1975-gt-road',
    edition: '1975',
    subject: { en: 'GT Road or the Gujranwala industrial area, 1970s', ur: '1970ء کی دہائی کی جی ٹی روڈ یا گوجرانوالہ کا صنعتی علاقہ' },
    caption: { en: 'GT Road, Gujranwala, 1970s', ur: 'جی ٹی روڈ، گوجرانوالہ، 1970ء کی دہائی' },
    file: '1975-gt-road.webp',
    impression: true,
  },
];

export function photosFor(ids: string[]): PeriodPhoto[] {
  return ids
    .map((id) => PERIOD_PHOTOS.find((p) => p.id === id))
    .filter((p): p is PeriodPhoto => Boolean(p));
}
