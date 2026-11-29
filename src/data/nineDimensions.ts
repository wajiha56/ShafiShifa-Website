import { NINE_PILLARS } from './ninePillars.legacy';

/**
 * 9 Dimensions of Health: traditional wisdom layer + modern clinical layer.
 * Clinical text comes from the legacy 9 Pillars (linked via legacyPillarId), so nothing is lost.
 * Dimension names are a proposal: confirm with the owner before launch.
 */

/** Surah An-Nahl 16:68–69, Uthmani script, copied from api.quran.com (v4, text_uthmani).
 *  REVIEW REQUIRED: a qualified person must check this against a printed Mushaf before going live. */
export const AN_NAHL = {
  source: 'https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=16',
  reviewedBy: null as string | null,
  verses: [
    {
      key: '16:68',
      text: 'وَأَوْحَىٰ رَبُّكَ إِلَى ٱلنَّحْلِ أَنِ ٱتَّخِذِى مِنَ ٱلْجِبَالِ بُيُوتًا وَمِنَ ٱلشَّجَرِ وَمِمَّا يَعْرِشُونَ',
    },
    {
      key: '16:69',
      text: 'ثُمَّ كُلِى مِن كُلِّ ٱلثَّمَرَٰتِ فَٱسْلُكِى سُبُلَ رَبِّكِ ذُلُلًا ۚ يَخْرُجُ مِنۢ بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَٰنُهُۥ فِيهِ شِفَآءٌ لِّلنَّاسِ ۗ إِنَّ فِى ذَٰلِكَ لَـَٔايَةً لِّقَوْمٍ يَتَفَكَّرُونَ',
    },
  ],
  /** key phrase shown in the honeycomb header (part of 16:69) */
  keyPhrase: 'فِيهِ شِفَآءٌ لِّلنَّاسِ',
  keyPhraseRef: 'النحل ١٦:٦٩',
};

export interface HealthDimension {
  id: number;
  titleEn: string;
  titleUr: string;
  shortEn: string;        // 1–2 words that fit inside a hexagon
  shortUr: string;        // short Urdu label for the hexagon / prism node
  wisdomEn: string;       // traditional wisdom layer (general statement, no verse claimed)
  clinicalEn: string;     // modern clinical layer (from the legacy pillar)
  legacyPillarId: number;
  gatewayTarget: string;
  color: string;
}

const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;

export const NINE_DIMENSIONS: HealthDimension[] = [
  { id: 1, titleEn: 'Physical & Somatic', titleUr: 'جسمانی صحت', shortEn: 'Physical', shortUr: 'جسم', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, legacyPillarId: 1, gatewayTarget: pillar(1).gatewayTarget, color: '#14532D' },
  { id: 2, titleEn: 'Nutritional', titleUr: 'غذائی صحت', shortEn: 'Nutrition', shortUr: 'غذا', wisdomEn: 'Honey, "a drink of varying colours, in which there is healing" (An-Nahl 16:69), and wholesome food.', clinicalEn: pillar(5).focus, legacyPillarId: 5, gatewayTarget: pillar(5).gatewayTarget, color: '#92400E' },
  { id: 3, titleEn: 'Mental & Emotional', titleUr: 'ذہنی و جذباتی صحت', shortEn: 'Mind', shortUr: 'ذہن', wisdomEn: 'Tranquillity of the heart and a settled mind.', clinicalEn: pillar(4).focus, legacyPillarId: 4, gatewayTarget: pillar(4).gatewayTarget, color: '#1E3A8A' },
  { id: 4, titleEn: 'Spiritual & Ethical', titleUr: 'روحانی و اخلاقی صحت', shortEn: 'Spirit', shortUr: 'روح', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, legacyPillarId: 9, gatewayTarget: pillar(9).gatewayTarget, color: '#78350F' },
  { id: 5, titleEn: 'Family, Maternal & Child', titleUr: 'خاندان، زچہ و بچہ', shortEn: 'Family', shortUr: 'خاندان', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, legacyPillarId: 2, gatewayTarget: pillar(2).gatewayTarget, color: '#0F766E' },
  { id: 6, titleEn: 'Functional & Rehabilitative', titleUr: 'جسمانی بحالی', shortEn: 'Rehab', shortUr: 'بحالی', wisdomEn: 'Strength restored after weakness.', clinicalEn: pillar(6).focus, legacyPillarId: 6, gatewayTarget: pillar(6).gatewayTarget, color: '#166534' },
  { id: 7, titleEn: 'Environmental', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', shortUr: 'ماحول', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, legacyPillarId: 7, gatewayTarget: pillar(7).gatewayTarget, color: '#B45309' },
  { id: 8, titleEn: 'Social & Community', titleUr: 'سماجی صحت', shortEn: 'Community', shortUr: 'سماج', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, legacyPillarId: 8, gatewayTarget: pillar(8).gatewayTarget, color: '#3F6212' },
  { id: 9, titleEn: 'Acute & Protective', titleUr: 'ہنگامی و حفاظتی صحت', shortEn: 'Protection', shortUr: 'حفاظت', wisdomEn: 'Preserving a life is a duty of the highest order.', clinicalEn: pillar(3).focus, legacyPillarId: 3, gatewayTarget: pillar(3).gatewayTarget, color: '#9A3412' },
];

/**
 * Prism of Shifa layout (9 = 1 + 1 + 7):
 *   light from the Source (Allah, Ash-Shafi) = Spiritual dimension (4)
 *   the prism it passes through            = the body, Physical dimension (1)
 *   the 7 rays it splits into (red → violet) = the other 7 dimensions
 * Ray colour logic: red = emergency/protection, orange = food/energy, yellow = sun/environment,
 * green = growth/recovery, cyan = calm mind, blue = community trust, violet = family nurture.
 */
export const PRISM_LAYOUT = {
  beam: 4,
  prism: 1,
  rays: [9, 2, 7, 6, 3, 8, 5] as const, // in spectrum order, matches NEON_SPECTRUM
};

/** Source verse shown above the beam: Ash-Shu'ara 26:80 (already used in the 1122 banner). */
export const SOURCE_VERSE = {
  text: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ',
  ref: 'الشعراء ٢٦:٨٠',
  captionEn: 'The Source of all healing is Allah, Ash-Shāfī',
  captionUr: 'شفا کا اصل سرچشمہ اللہ تعالیٰ ہے',
};

export const TRADITIONAL_WISDOM_NOTE =
  'Traditional wisdom is shown for reflection. It is not a substitute for advice from a PMDC-registered doctor.';
