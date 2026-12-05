/**
 * The Time-Press: the home page is printed as six editions, from an 1854 broadsheet to today's site.
 * Framework doc: "ShafiShifa Time-Press Framework" (claude.ai artifact 5dUWeh9q8nviSwrVDwPzKx).
 *
 * To add or tune an era: add an entry here and a matching `[data-edition='<id>']` block in eras.css.
 * Lead stories use only lines marked Verified in the heritage content doc, or a primary source named in
 * `lead.source`. Edition V's smallpox story comes from a 1972 WHO field report (linked in `sourceUrl`).
 */

export type EditionId = '1854' | '1893' | '1934' | '1947' | '1975' | 'today';

export interface Bilingual {
  en: string;
  ur: string;
}

export interface Edition {
  id: EditionId;
  /** Roman numeral printed in the dateline. */
  numeral: string;
  /** Year shown on the edition dial. */
  year: number;
  /** Era span printed under the masthead. */
  span: Bilingual;
  /** The edition's name in the dial and the dateline. */
  name: Bilingual;
  /** Masthead title for this edition. */
  masthead: Bilingual;
  /** Small ornament line beside the masthead (Shafi Shifa's own period-voice copy, not a historical claim). */
  ear: Bilingual;
  lead: {
    headline: Bilingual;
    body: Bilingual;
    /** Where the fact comes from. Empty for brand copy. */
    source: string;
    /** A link to the source itself, when it is online. */
    sourceUrl?: string;
  };
  /** Photo slot ids from periodPhotos.ts, shown on this edition's front page. */
  photos: string[];
  /**
   * The Echo: how this year still shapes what a visitor can use today. Printed outside the black-and-white
   * filter, so the present shows through each past edition in colour.
   */
  echo?: {
    then: Bilingual;
    now: Bilingual;
    cta: Bilingual;
    /** DOM id of the section the call to action scrolls to. */
    target: string;
  };
  /** True for the modern edition: no black-and-white print. */
  modern?: boolean;
}

export const EDITIONS: Edition[] = [
  {
    id: '1854',
    numeral: 'I',
    year: 1854,
    span: { en: '1854 to the 1890s', ur: '1854ء تا 1890ء کی دہائی' },
    name: { en: 'The Colonial Broadsheet', ur: 'نوآبادیاتی اخبار' },
    masthead: { en: 'The Shafi Shifa Gazette', ur: 'شافی شفا گزٹ' },
    ear: { en: 'Gujranwala · Printed by letterpress', ur: 'گوجرانوالہ · لیٹر پریس پر چھپا' },
    lead: {
      headline: {
        en: "A Government Dispensary Opens at Gujranwala",
        ur: 'گوجرانوالہ میں سرکاری ڈسپنسری کھل گئی',
      },
      body: {
        en: "Gujranwala's first government dispensary opens near the railway station, with 10 beds for men and 8 for women.",
        ur: 'گوجرانوالہ کی پہلی سرکاری ڈسپنسری ریلوے اسٹیشن کے قریب کھلی، جس میں مردوں کے لیے 10 اور خواتین کے لیے 8 بستر تھے۔',
      },
      source: 'Gazetteer of the Gujranwala District, 1893–94',
    },
    echo: {
      then: { en: 'One dispensary by the railway station. Eighteen beds for a whole district.', ur: 'ریلوے اسٹیشن کے پاس ایک ڈسپنسری۔ پورے ضلع کے لیے اٹھارہ بستر۔' },
      now: { en: 'Forty clinical departments in one directory, a tap away from every home in Gujranwala.', ur: 'چالیس کلینیکل شعبے ایک ڈائریکٹری میں، گوجرانوالہ کے ہر گھر سے ایک ٹچ کی دوری پر۔' },
      cta: { en: 'Find your department', ur: 'اپنا شعبہ تلاش کریں' },
      target: 'departments',
    },
    photos: ['1854-dispensary', '1867-city'],
  },
  {
    id: '1893',
    numeral: 'II',
    year: 1893,
    span: { en: '1890s to the 1920s', ur: '1890ء تا 1920ء کی دہائی' },
    name: { en: 'The Register', ur: 'رجسٹر' },
    masthead: { en: 'Register of Physicians & Hakims', ur: 'رجسٹرِ معالجین و حکما' },
    ear: { en: 'Later Edition · Halftone plates', ur: 'اگلا ایڈیشن · ہاف ٹون تصاویر' },
    lead: {
      headline: {
        en: 'Twelve Hakims on the District Board’s Pay',
        ur: 'ڈسٹرکٹ بورڈ کے بارہ تنخواہ دار حکیم',
      },
      body: {
        en: 'The District Board pays 12 hakims alongside its doctors; twelve dispensaries serve the district by 1894.',
        ur: 'ڈسٹرکٹ بورڈ ڈاکٹروں کے ساتھ 12 حکیموں کو بھی تنخواہ دیتا تھا؛ 1894ء تک ضلع میں بارہ ڈسپنسریاں قائم ہو چکی تھیں۔',
      },
      source: 'Gazetteer of the Gujranwala District, 1893–94',
    },
    echo: {
      then: { en: 'The old Gazetteer warned of people who "deceive the public by calling themselves Hakims or Vaids."', ur: 'پرانے گزٹیئر نے ان لوگوں سے خبردار کیا جو "خود کو حکیم یا وید کہہ کر عوام کو دھوکا دیتے ہیں"۔' },
      now: { en: 'Trust is still the first medicine. Every doctor here is checked against PMDC registration before anyone can book.', ur: 'اعتماد آج بھی پہلی دوا ہے۔ یہاں ہر ڈاکٹر کی پی ایم ڈی سی رجسٹریشن بکنگ سے پہلے جانچی جاتی ہے۔' },
      cta: { en: 'Meet the verified register', ur: 'تصدیق شدہ رجسٹر دیکھیں' },
      target: 'departments',
    },
    photos: ['1893-hakim', '1910-register'],
  },
  {
    id: '1934',
    numeral: 'III',
    year: 1934,
    span: { en: '1930s to 1947', ur: '1930ء کی دہائی تا 1947ء' },
    name: { en: 'The Pictorial', ur: 'تصویری ایڈیشن' },
    masthead: { en: 'The Gazette Pictorial', ur: 'گزٹ تصویری' },
    ear: { en: 'Photogravure · With a coloured comic', ur: 'فوٹو گریوور · رنگین کامک کے ساتھ' },
    lead: {
      headline: {
        en: "Women's Hospital, Staffed by Women, Treats 25,334",
        ur: 'خواتین عملے والے زنانہ ہسپتال میں 25,334 مریضوں کا علاج',
      },
      body: {
        en: "The Women's Hospital, staffed entirely by women, treats 25,334 patients in 1934, while 926 village hand-pumps bring clean water.",
        ur: '1934ء میں صرف خواتین عملے والے زنانہ ہسپتال میں 25,334 مریضوں کا علاج ہوا، اور دیہات میں 926 ہینڈ پمپ صاف پانی لائے۔',
      },
      source: 'Punjab District Gazetteer, Gujranwala, 1935',
    },
    echo: {
      then: { en: "A hospital run entirely by women, and 926 village hand-pumps for clean water.", ur: 'مکمل طور پر خواتین کے زیرِ انتظام ہسپتال، اور صاف پانی کے لیے دیہات میں 926 ہینڈ پمپ۔' },
      now: { en: 'Women specialists you can find by name, and care that counts clean water and fresh air as health.', ur: 'خواتین ماہرین جنہیں آپ نام سے تلاش کر سکیں، اور ایسی نگہداشت جو صاف پانی اور تازہ ہوا کو بھی صحت مانے۔' },
      cta: { en: 'Explore the 10 dimensions of health', ur: 'صحت کی 10 جہتیں دیکھیں' },
      target: 'hero-corridor',
    },
    photos: ['1934-womens-hospital', '1895-akhara', 'gama-portrait'],
  },
  {
    id: '1947',
    numeral: 'IV',
    year: 1947,
    span: { en: '1947 to the 1960s', ur: '1947ء تا 1960ء کی دہائی' },
    name: { en: 'The Independence Daily', ur: 'آزادی ڈیلی' },
    masthead: { en: 'The Shafi Shifa Daily', ur: 'شافی شفا ڈیلی' },
    ear: { en: 'Morning Edition · Services & Notices', ur: 'صبح کا ایڈیشن · خدمات اور اعلانات' },
    lead: {
      headline: {
        en: 'Gama Stands Guard in Lahore',
        ur: 'گاما لاہور میں ہمسایوں کے محافظ',
      },
      body: {
        en: 'During the Partition riots, the Great Gama saves hundreds of his Hindu neighbours from a mob in Lahore.',
        ur: 'تقسیم کے فسادات میں گاما پہلوان نے لاہور میں سینکڑوں ہندو ہمسایوں کو بلوائیوں سے بچایا۔',
      },
      source: 'Wikipedia, The Great Gama (rev. 25 Nov 2026)',
    },
    echo: {
      then: { en: 'In the worst of times, the strongest man in the city stood at his neighbours’ door.', ur: 'سب سے کٹھن وقت میں شہر کا سب سے طاقتور آدمی اپنے ہمسایوں کے دروازے پر کھڑا رہا۔' },
      now: { en: 'Care that comes to your door: ShafiPharm delivers medicines free, starting in Model Town.', ur: 'دروازے تک پہنچنے والی نگہداشت: شافی فارم مفت ادویات پہنچاتا ہے، ماڈل ٹاؤن سے آغاز۔' },
      cta: { en: 'Open ShafiPharm', ur: 'شافی فارم کھولیں' },
      target: 'gateways',
    },
    photos: ['1947-city', '1960s-hospital'],
  },
  {
    id: '1975',
    numeral: 'V',
    year: 1975,
    span: { en: 'The 1970s', ur: '1970ء کی دہائی' },
    name: { en: 'The Tabloid', ur: 'ٹیبلائیڈ' },
    masthead: { en: 'Shafi Shifa Weekly', ur: 'شافی شفا ہفت روزہ' },
    ear: { en: 'Health Supplement · Pull out and keep', ur: 'صحت ضمیمہ · نکال کر محفوظ رکھیں' },
    lead: {
      // Facts from Souleimanov & Rafique (WHO, Nov 1972): Punjab's campaign began June 1969; 85.56% of
      // Gujranwala was vaccinated by June 1971; four surveillance teams were sent to Gujranwala in May-June
      // 1972; no case for the three months before the November 1972 seminar; WHO called eliminating it in
      // Gujranwala District "a major breakthrough". Pakistan's transmission ended October 1974 (Fenner et al.).
      headline: {
        en: 'Smallpox Driven Out of Gujranwala',
        ur: 'گوجرانوالہ سے چیچک کا خاتمہ',
      },
      body: {
        en: 'Vaccinators reach 86 in every 100 people in the district between 1969 and 1971. In mid-1972 four search teams go village to village, finding and containing every outbreak. By November, Gujranwala has gone three months without a case, and a WHO report calls it a major breakthrough. In October 1974, smallpox stops spreading anywhere in Pakistan.',
        ur: '1969ء سے 1971ء تک ویکسین لگانے والے ضلع کے ہر 100 میں سے 86 افراد تک پہنچے۔ 1972ء کے وسط میں چار سرویلنس ٹیمیں گاؤں گاؤں گئیں اور ہر وبا کو ڈھونڈ کر روکا۔ نومبر تک گوجرانوالہ میں تین مہینے کوئی مریض نہیں آیا، اور عالمی ادارۂ صحت کی ایک رپورٹ نے اسے بڑی کامیابی قرار دیا۔ اکتوبر 1974ء میں پاکستان بھر میں چیچک کا پھیلاؤ رک گیا۔',
      },
      source:
        'G. D. Souleimanov and M. Rafique, "Smallpox Eradication Programme Punjab 1972" (WHO, SE/WP/PAK/72.4, Karachi, Nov 1972); F. Fenner et al., Smallpox and its Eradication (WHO, 1988), ch. 14',
      sourceUrl: 'https://iris.who.int/handle/10665/68169',
    },
    echo: {
      then: { en: 'In 1972, teams went village to village around Gujranwala until smallpox had nowhere left to go.', ur: '1972ء میں ٹیمیں گوجرانوالہ کے گاؤں گاؤں گئیں، یہاں تک کہ چیچک کے لیے کوئی جگہ نہ بچی۔' },
      now: { en: 'Childhood vaccines are free at government EPI centres. Find care near you on the map.', ur: 'بچوں کی ویکسین سرکاری ای پی آئی مراکز پر مفت ہے۔ نقشے پر اپنے قریب علاج تلاش کریں۔' },
      cta: { en: 'Find care near you', ur: 'اپنے قریب علاج تلاش کریں' },
      target: 'nodes',
    },
    photos: ['1975-gt-road'],
  },
  {
    id: 'today',
    numeral: 'VI',
    year: 2026,
    span: { en: 'Today', ur: 'آج' },
    name: { en: "Today's Edition", ur: 'آج کا ایڈیشن' },
    masthead: { en: 'Shafi Shifa', ur: 'شافی شفا' },
    ear: { en: 'Live · Gujranwala Division', ur: 'لائیو · گوجرانوالہ ڈویژن' },
    lead: {
      headline: {
        en: 'The Gazette Becomes the Website',
        ur: 'گزٹ اب ویب سائٹ بن گیا',
      },
      body: {
        en: 'In 2022 the 502-bed GMC Teaching Hospital opened its OPD. Today Shafi Shifa brings the city’s doctors, pharmacies and care onto one page.',
        ur: '2022ء میں 502 بستروں والے جی ایم سی ٹیچنگ ہسپتال کی او پی ڈی کھلی۔ آج شافی شفا شہر کے ڈاکٹرز، فارمیسیاں اور خدمات ایک صفحے پر لاتا ہے۔',
      },
      source: 'Dawn, 2022',
    },
    photos: [],
    modern: true,
  },
];

export function getEdition(id: EditionId): Edition {
  const e = EDITIONS.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown edition ${id}`);
  return e;
}

/** DOM id of an edition's wrapper, used by the dial and the skip link. */
export const editionAnchor = (id: EditionId) => `edition-${id}`;
