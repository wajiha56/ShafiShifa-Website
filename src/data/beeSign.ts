/**
 * "The Sign of the Bee": Surah An-Nahl 16:68–69 set beside what science observes.
 * Source: the owner's audited research files 06–11 (audit date 2 Dec 2026). Rules kept from the audit:
 *  - The verse is not claimed to predict science; science illustrates what the verse mentions.
 *  - Every link carries a tier: T1 literal & observable, T2 mechanism illustrates the verse, T3 reflection.
 *  - Shifa' is indefinite ("a healing"), never a cure-all. Honey is never for infants under 12 months.
 *  - Wax comb does not split light; light guides the bee outside, the honey is made in the dark.
 */

export type Tier = 'T1' | 'T2' | 'T3';

export const VERSE_68 =
  'وَأَوْحَىٰ رَبُّكَ إِلَى النَّحْلِ أَنِ اتَّخِذِي مِنَ الْجِبَالِ بُيُوتًا وَمِنَ الشَّجَرِ وَمِمَّا يَعْرِشُونَ';
export const VERSE_69 =
  'ثُمَّ كُلِي مِن كُلِّ الثَّمَرَاتِ فَاسْلُكِي سُبُلَ رَبِّكِ ذُلُلًا ۚ يَخْرُجُ مِن بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَانُهُ فِيهِ شِفَاءٌ لِّلنَّاسِ ۗ إِنَّ فِي ذَٰلِكَ لَآيَةً لِّقَوْمٍ يَتَفَكَّرُونَ';
export const VERSE_EN =
  'And your Lord inspired the bee: "Take for yourself homes in the mountains, in the trees, and in what they construct. Then eat from all the fruits and follow the ways of your Lord, made easy." From their bellies comes a drink of varying colours, in which there is healing for people. Indeed in that is a sign for people who reflect. (An-Nahl 16:68–69)';

export interface BeeLink {
  phrase: string;
  translit: string;
  meaningEn: string;
  scienceEn: string;
  scienceUr: string;
  tier: Tier;
  /** A tier note shown beside the badge when the link is split (e.g. "vision is T2"). */
  tierNoteEn?: string;
}

export const BEE_LINKS: BeeLink[] = [
  {
    phrase: 'أَوْحَىٰ',
    translit: 'Awḥā',
    meaningEn: 'Inspired: swift, hidden instruction placed in the bee',
    scienceEn: 'Comb building, foraging and the dance are inborn. No bee is taught them.',
    scienceUr: 'چھتہ بنانا، رس جمع کرنا اور رقص فطری ہیں۔ کسی مکھی کو یہ سکھایا نہیں جاتا۔',
    tier: 'T2',
  },
  {
    phrase: 'بُيُوتًا',
    translit: 'Buyūtan',
    meaningEn: 'Homes in mountains, in trees, and in what people build',
    scienceEn: 'Wild colonies nest in rock cavities and hollow trees; kept colonies live in hives. The comb plan is the same in all three.',
    scienceUr: 'جنگلی چھتے چٹانوں اور کھوکھلے درختوں میں، پالتو چھتے ڈبوں میں۔ تینوں میں چھتے کا نقشہ ایک سا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'كُلِي',
    translit: 'Kulī',
    meaningEn: 'Eat from all the produce of plants',
    scienceEn: 'Bees take nectar and pollen from a huge range of plants, and honeydew too. Their UV vision helps them find flowers.',
    scienceUr: 'مکھیاں بے شمار پودوں سے رس اور زرگل لیتی ہیں۔ الٹرا وائلٹ نظر پھول ڈھونڈنے میں مدد دیتی ہے۔',
    tier: 'T1',
    tierNoteEn: 'vision is T2',
  },
  {
    phrase: 'سُبُلَ رَبِّكِ ذُلُلًا',
    translit: 'Subula rabbiki dhululā',
    meaningEn: 'Follow the ways of your Lord, made easy',
    scienceEn: 'Bees steer by the sun and the polarised light of the sky, use landmarks, and share the route with the waggle dance.',
    scienceUr: 'مکھی سورج اور آسمان کی روشنی کو قطب نما بناتی ہے، نشانیاں یاد رکھتی ہے اور رقص سے راستہ بتاتی ہے۔',
    tier: 'T2',
  },
  {
    phrase: 'مِن بُطُونِهَا',
    translit: 'Min buṭūnihā',
    meaningEn: 'From their bellies comes a drink',
    scienceEn: 'Nectar is carried and worked in the honey stomach with enzymes, then passed on and dried by fanning.',
    scienceUr: 'رس شہد کی تھیلی میں خامروں سے بدلتا ہے، پھر پروں کی ہوا سے گاڑھا ہوتا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'مُّخْتَلِفٌ أَلْوَانُهُ',
    translit: 'Mukhtalifun alwānuh',
    meaningEn: 'Of varying colours',
    scienceEn: 'Honey runs from water-white to dark amber, depending on the flowers. Classical scholars already tied colour to what the bee eats.',
    scienceUr: 'شہد کا رنگ پانی جیسے سفید سے گہرے کہربائی تک، پھولوں کے مطابق بدلتا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'فِيهِ شِفَاءٌ',
    translit: 'Fīhi shifāʾ',
    meaningEn: 'In it is a healing (indefinite: a healing, not every cure)',
    scienceEn: 'Evidence supports honey for cough in children over one year, for wound care with medical-grade honey, and for antibacterial action.',
    scienceUr: 'ایک سال سے بڑے بچوں کی کھانسی، زخم کی دیکھ بھال (طبی شہد) اور جراثیم کش اثر کے شواہد موجود ہیں۔',
    tier: 'T1',
  },
];

export const TIER_LABEL: Record<Tier, { en: string; ur: string }> = {
  T1: { en: 'Observed', ur: 'مشاہدہ' },
  T2: { en: 'Illustrates', ur: 'وضاحت' },
  T3: { en: 'Reflection', ur: 'غور و فکر' },
};

export const HONEY_SAFETY = {
  en: 'Never give honey to a baby under 12 months (risk of infant botulism). People with diabetes should count honey as sugar.',
  ur: 'ایک سال سے کم عمر بچے کو شہد ہرگز نہ دیں (بوٹولزم کا خطرہ)۔ ذیابیطس کے مریض شہد کو چینی ہی شمار کریں۔',
};

/** Light outside guides the gathering; darkness inside protects the making. */
export const LIGHT_AND_DARK = {
  outsideEn: 'Outside, light is the bee’s guide: the sun sets her clock, the sky’s polarised light is her compass, and UV patterns lead her to flowers.',
  outsideUr: 'باہر روشنی مکھی کی رہنما ہے: سورج اس کی گھڑی، آسمان کی روشنی اس کا قطب نما، اور الٹرا وائلٹ نقش پھولوں تک راستہ۔',
  insideEn: 'Inside, the honey is made in the dark. Bees choose dark cavities and seal gaps with propolis; the warmth comes from their own muscles, about 35°C in the brood nest.',
  insideUr: 'اندر شہد اندھیرے میں بنتا ہے۔ مکھیاں تاریک جگہ چنتی ہیں اور دراڑیں بند کرتی ہیں؛ گرمی، تقریباً 35 ڈگری، ان کے اپنے پٹھوں سے آتی ہے۔',
};

/** One angle, two problems: the real geometric link between comb and diamond. */
export const ANGLES = [
  {
    deg: '120°',
    en: 'Where three walls meet on a surface: the hexagons of the comb, the faces of an ice crystal, and the walls of soap foam (Plateau’s laws). The flat hexagon is the proven best way to divide a surface (Hales, 1999).',
    ur: 'جہاں سطح پر تین دیواریں ملیں: چھتے کے خانے، برف کا قلم، اور صابن کے جھاگ۔ سطح کو بانٹنے کا سب سے کفایتی طریقہ چھ کونا خانہ ہے۔',
  },
  {
    deg: '109.47°',
    en: 'Where four meet in space: the three rhombi at the base of each cell, and the four bonds around every carbon atom in a diamond. Both come from one formula, arccos(−1/3).',
    ur: 'جہاں فضا میں چار ملیں: ہر خانے کی بنیاد کے تین معین، اور ہیرے میں ہر کاربن ایٹم کے چار بندھن۔ دونوں ایک ہی کلیے سے نکلتے ہیں۔',
  },
];

export const ANGLE_CAVEAT = {
  en: 'One principle of space solving two problems. Bees do not copy diamonds: comb is built by behaviour from wax, diamond grows by chemistry under pressure, and the bees’ base is close to, not exactly, the most economical shape.',
  ur: 'ایک ہی اصول، دو مختلف مسئلے۔ مکھیاں ہیرے کی نقل نہیں کرتیں: چھتہ موم سے رویے کے ذریعے بنتا ہے، ہیرا دباؤ میں کیمیا سے۔',
};
