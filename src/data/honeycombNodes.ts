export type FacilityTier = 'Central Hub' | 'Tehsil Hub' | 'Peripheral UC';
export type FacilityTierColor = 'Deep Navy' | 'Teal' | 'Forest Green';
export type LiveStatusColor = 'Emerald' | 'Amber' | 'Crimson' | 'Slate Gray';
export type FeeTierColor = 'Green' | 'Blue' | 'Gold';

export interface HoneycombNode {
  node_id: number;
  tehsil: string;
  uc_code: string;
  area_en: string;
  area_ur: string;
  facility_tier: FacilityTier;
  tier_color: FacilityTierColor;
  status: string;
}

export interface Top6DirectoryEntry {
  id: string;
  node_id: number;
  specialty: string;
  entity_type: 'Specialist' | 'Facility';
  rank_position: number;
  name: string;
  qualification_or_tier: string;
  /** Empty for sample entries: no invented phone numbers. */
  contact_whatsapp: string;
  /** null = not confirmed. Sample entries never carry a status (PROMPT 0 rule 5). */
  live_status_color: LiveStatusColor | null;
  /** null = fee not known. Sample entries never carry a fee (PROMPT 0 rule 5). */
  fee_tier_color: FeeTierColor | null;
  fee_pkr: number | null;
  is_verified: boolean;
  is_sample?: boolean;
  last_confirmed_at?: string;
}

export const HONEYCOMB_SPECIALTIES = [
  { id: 'Cardiology', en: 'Cardiology', ur: 'امراضِ قلب' },
  { id: 'General Medicine', en: 'General Medicine', ur: 'جنرل میڈیسن' },
  { id: 'Pediatrics', en: 'Pediatrics', ur: 'امراضِ اطفال' },
  { id: 'Gynecology', en: 'Gynecology & Obstetrics', ur: 'امراضِ نسواں و زچگی' },
  { id: 'Orthopedics', en: 'Orthopedics', ur: 'ہڈی و جوڑ' },
  { id: 'General Surgery', en: 'General Surgery', ur: 'جنرل سرجری' },
  { id: 'Dermatology', en: 'Dermatology', ur: 'امراضِ جلد' },
  { id: 'ENT', en: 'ENT (Ear, Nose, Throat)', ur: 'ناک، کان، گلا' },
  { id: 'Ophthalmology', en: 'Ophthalmology (Eye)', ur: 'امراضِ چشم' },
  { id: 'Dental', en: 'Dental & Oral Care', ur: 'دانتوں کا علاج' },
  { id: 'Diagnostics & Lab', en: 'Diagnostics & Lab', ur: 'لیب و تشخیص' },
] as const;

export const HOME_SHIFA_SERVICES = [
  { id: 'At-Home Nursing', en: 'At-Home Nursing & IV Drip', ur: 'گھر پر نرسنگ اور ڈرپ سروس' },
  { id: 'Physiotherapy', en: 'Home Physiotherapy & Rehab', ur: 'گھر پر فزیوتھراپی اور بحالی' },
  { id: 'Lab Sample Collection', en: 'Diagnostic Lab Sample Collection', ur: 'گھر سے لیب ٹیسٹ کا نمونہ' },
  { id: 'Elder Care', en: 'Senior & Elder Care Visit', ur: 'بزرگوں کی نگہداشت کا دورہ' },
  { id: 'Maternal & Postnatal', en: 'Maternal & Postnatal Home Visit', ur: 'زچگی اور بعد از پیدائش گھر پر معائنہ' },
  { id: 'Doctor Home Visit', en: 'PMDC Doctor Home Visit', ur: 'ڈاکٹر کا گھر پر معائنہ' },
] as const;

export const ALLIED_HEALTH_DISCIPLINES = [
  { id: 'Physiotherapist', en: 'Physiotherapist (DPT)', ur: 'فزیوتھراپسٹ' },
  { id: 'Nurse', en: 'Registered Nurse (RN / LHV)', ur: 'رجسٹرڈ نرس' },
  { id: 'Lady Health Worker', en: 'Lady Health Worker (LHW)', ur: 'لیڈی ہیلتھ ورکر' },
  { id: 'Lab Technician', en: 'Medical Lab Technician (MLT)', ur: 'لیب ٹیکنیشن' },
  { id: 'Operation Theater Assistant', en: 'Operation Theater Assistant (OTA)', ur: 'آپریشن تھیٹر اسسٹنٹ' },
  { id: 'Dietitian', en: 'Clinical Dietitian / Nutritionist', ur: 'ماہرِ غذائیت' },
  { id: 'Speech Therapist', en: 'Speech & Language Therapist', ur: 'اسپیچ تھراپسٹ' },
  { id: 'Optometrist', en: 'Optometrist & Vision Specialist', ur: 'ماہرِ بصارت' },
] as const;

export const SAMPLE_BADGE_EN = 'Sample Only — Verification Pending';
export const SAMPLE_BADGE_UR = 'صرف نمونہ — تصدیق زیرِ التواء';

/**
 * Exact 36 Gujranwala Division Honeycomb Nodes (Nodes 1–36) grouped by Tehsil.
 * Used for the 36-Node Divisional Honeycomb Hub and as local fallback when Supabase env vars are absent.
 */
export const HONEYCOMB_36_NODES: HoneycombNode[] = [
  // Gujranwala City (1–12)
  { node_id: 1, tehsil: 'Gujranwala City', uc_code: 'UC-01', area_en: 'Civil Lines / DHQ Hub', area_ur: 'سول لائنز / ڈی ایچ کیو حب', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 2, tehsil: 'Gujranwala City', uc_code: 'UC-02', area_en: 'Model Town', area_ur: 'ماڈل ٹاؤن', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 3, tehsil: 'Gujranwala City', uc_code: 'UC-03', area_en: 'Satellite Town', area_ur: 'سیٹلائٹ ٹاؤن', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 4, tehsil: 'Gujranwala City', uc_code: 'UC-04', area_en: 'Peoples Colony', area_ur: 'پیپلز کالونی', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 5, tehsil: 'Gujranwala City', uc_code: 'UC-05', area_en: 'Wapda Town', area_ur: 'واپڈا ٹاؤن', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 6, tehsil: 'Gujranwala City', uc_code: 'UC-06', area_en: 'DC Colony / Rahwali', area_ur: 'ڈی سی کالونی / راہوالی', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 7, tehsil: 'Gujranwala City', uc_code: 'UC-07', area_en: 'Sialkoti Gate / Old City', area_ur: 'سیالکوٹی دروازہ / اندرون شہر', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },
  { node_id: 8, tehsil: 'Gujranwala City', uc_code: 'UC-08', area_en: 'Khiali Shahpur', area_ur: 'خیالی شاہ پور', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 9, tehsil: 'Gujranwala City', uc_code: 'UC-09', area_en: 'Nandi Pur', area_ur: 'نندی پور', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 10, tehsil: 'Gujranwala City', uc_code: 'UC-10', area_en: 'Shaheenabad / Gondlanwala', area_ur: 'شاہین آباد / گوندلانوالہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 11, tehsil: 'Gujranwala City', uc_code: 'UC-11', area_en: 'Baghbanpura', area_ur: 'باغبانپورہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 12, tehsil: 'Gujranwala City', uc_code: 'UC-12', area_en: 'Master City / Chan Da Qila', area_ur: 'ماسٹر سٹی / چن دا قلعہ', facility_tier: 'Central Hub', tier_color: 'Deep Navy', status: SAMPLE_BADGE_EN },

  // Gujranwala Saddar (13–18)
  { node_id: 13, tehsil: 'Gujranwala Saddar', uc_code: 'UC-13', area_en: 'Aroop', area_ur: 'عروپ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 14, tehsil: 'Gujranwala Saddar', uc_code: 'UC-14', area_en: 'Qila Didar Singh', area_ur: 'قلعہ دیدار سنگھ', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 15, tehsil: 'Gujranwala Saddar', uc_code: 'UC-15', area_en: 'Eminabad', area_ur: 'ایمن آباد', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 16, tehsil: 'Gujranwala Saddar', uc_code: 'UC-16', area_en: 'Ladhewala Warraich', area_ur: 'لدھے والا وڑائچ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 17, tehsil: 'Gujranwala Saddar', uc_code: 'UC-17', area_en: 'Ferozewala', area_ur: 'فیروزوالہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 18, tehsil: 'Gujranwala Saddar', uc_code: 'UC-18', area_en: 'Papnakha', area_ur: 'پپناکھہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },

  // Kamoke (19–24)
  { node_id: 19, tehsil: 'Kamoke', uc_code: 'UC-19', area_en: 'Kamoke City / THQ Hub', area_ur: 'کامونکی شہر / ٹی ایچ کیو حب', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 20, tehsil: 'Kamoke', uc_code: 'UC-20', area_en: 'Sadho Ki', area_ur: 'سادھوکی', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 21, tehsil: 'Kamoke', uc_code: 'UC-21', area_en: 'Wahndo', area_ur: 'واہنڈو', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 22, tehsil: 'Kamoke', uc_code: 'UC-22', area_en: 'Mandiala Tega', area_ur: 'منڈیالہ تیگہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 23, tehsil: 'Kamoke', uc_code: 'UC-23', area_en: 'Tatley Aali', area_ur: 'تتلے عالی', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 24, tehsil: 'Kamoke', uc_code: 'UC-24', area_en: 'Dera Shah Jamal', area_ur: 'ڈیرہ شاہ جمال', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },

  // Wazirabad (25–30)
  { node_id: 25, tehsil: 'Wazirabad', uc_code: 'UC-25', area_en: 'Wazirabad City / THQ Hub', area_ur: 'وزیرآباد شہر / ٹی ایچ کیو حب', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 26, tehsil: 'Wazirabad', uc_code: 'UC-26', area_en: 'Gakkhar Mandi', area_ur: 'گکھڑ منڈی', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 27, tehsil: 'Wazirabad', uc_code: 'UC-27', area_en: 'Alipur Chatha', area_ur: 'علی پور چٹھہ', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 28, tehsil: 'Wazirabad', uc_code: 'UC-28', area_en: 'Sohdra', area_ur: 'سوہدرہ', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 29, tehsil: 'Wazirabad', uc_code: 'UC-29', area_en: 'Nizamabad', area_ur: 'نظام آباد', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 30, tehsil: 'Wazirabad', uc_code: 'UC-30', area_en: 'Rasulnagar', area_ur: 'رسول نگر', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },

  // Nowshera Virkan (31–36)
  { node_id: 31, tehsil: 'Nowshera Virkan', uc_code: 'UC-31', area_en: 'Nowshera Virkan City / THQ Hub', area_ur: 'نوشہرہ ورکاں شہر / ٹی ایچ کیو حب', facility_tier: 'Tehsil Hub', tier_color: 'Teal', status: SAMPLE_BADGE_EN },
  { node_id: 32, tehsil: 'Nowshera Virkan', uc_code: 'UC-32', area_en: 'Nokhar', area_ur: 'نوکھر', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 33, tehsil: 'Nowshera Virkan', uc_code: 'UC-33', area_en: 'Karyal Kalan', area_ur: 'کڑیال کلاں', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 34, tehsil: 'Nowshera Virkan', uc_code: 'UC-34', area_en: 'Badoki Saikhwan', area_ur: 'بدوکی سیکھواں', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 35, tehsil: 'Nowshera Virkan', uc_code: 'UC-35', area_en: 'Matto Bhaike', area_ur: 'متو بھائیکے', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
  { node_id: 36, tehsil: 'Nowshera Virkan', uc_code: 'UC-36', area_en: 'Baddo Ratta', area_ur: 'بدو رتا', facility_tier: 'Peripheral UC', tier_color: 'Forest Green', status: SAMPLE_BADGE_EN },
];

export function tierColorForFacilityTier(tier: FacilityTier): FacilityTierColor {
  if (tier === 'Central Hub') return 'Deep Navy';
  if (tier === 'Tehsil Hub') return 'Teal';
  return 'Forest Green';
}

/**
 * Wazirabad is now its own district, outside the current Gujranwala District pilot (PROMPT 0 rule 4).
 * Owner's choice 2026-12-05 ("middle way"): its nodes stay in the hub, marked "coming later".
 * On these nodes: no Top 6 and no Home Shifa bookings. The AI helper and its 1122 alarm still work,
 * and providers may still register interest. The database enforces the same rule (honeycomb_nodes.in_pilot).
 */
export const COMING_LATER_TEHSILS: ReadonlySet<string> = new Set(['Wazirabad']);

export function isNodeInPilot(nodeId: number): boolean {
  const node = HONEYCOMB_36_NODES.find((n) => n.node_id === nodeId);
  return !!node && !COMING_LATER_TEHSILS.has(node.tehsil);
}

export const COMING_LATER_TEXT = {
  label: { en: 'coming later', ur: 'جلد آ رہا ہے' },
  notice: {
    en: 'This area is not in the current Gujranwala pilot yet. Doctor listings and Home Shifa visits here are coming later. In an emergency, call Rescue 1122.',
    ur: 'یہ علاقہ ابھی گوجرانوالہ پائلٹ میں شامل نہیں۔ یہاں ڈاکٹروں کی فہرست اور ہوم شفا وزٹ جلد شروع ہوں گے۔ ایمرجنسی میں ریسکیو 1122 پر کال کریں۔',
  },
} as const;

export function getHoneycombNode(nodeId: number): HoneycombNode {
  return HONEYCOMB_36_NODES.find((n) => n.node_id === nodeId) ?? HONEYCOMB_36_NODES[0];
}

/**
 * Generates strictly 6 Sample Specialists and strictly 6 Sample Facilities for any Node (1–36) & Specialty
 * so the Top 6 Matchmaker works immediately offline or before live Supabase records are seeded.
 */
export function buildSampleTop6(nodeId: number, specialty: string): {
  specialists: Top6DirectoryEntry[];
  facilities: Top6DirectoryEntry[];
} {
  const node = getHoneycombNode(nodeId);
  const spec = specialty.trim() || 'Cardiology';

  const specQuals = [
    `MBBS, FCPS (${spec})`,
    `MBBS, MCPS (${spec})`,
    `MBBS, MD (${spec})`,
    `MBBS, Dip. (${spec})`,
    `MBBS, MRCP / Consultant`,
    `MBBS, Senior Registrar (${spec})`,
  ];
  // Samples keep a name and an example qualification, but no fee, no live status and no phone number:
  // those would read as facts about a real doctor (owner's choice 2026-12-05, PROMPT 0 rule 5).

  const specialists: Top6DirectoryEntry[] = Array.from({ length: 6 }, (_, i) => ({
    id: `sample-spec-${node.node_id}-${spec.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i + 1}`,
    node_id: node.node_id,
    specialty: spec,
    entity_type: 'Specialist',
    rank_position: i + 1,
    name: `Sample ${spec} Specialist ${i + 1} (${node.area_en})`,
    qualification_or_tier: specQuals[i],
    contact_whatsapp: '',
    live_status_color: null,
    fee_tier_color: null,
    fee_pkr: null,
    is_verified: false,
    is_sample: true,
  }));

  const facNames = [
    `${node.area_en} ${node.facility_tier === 'Central Hub' ? 'DHQ / City' : node.facility_tier === 'Tehsil Hub' ? 'THQ' : 'BHU'} ${spec} Unit`,
    `${node.area_en} ${spec} Care Center`,
    `${node.tehsil} Specialist ${spec} Clinic`,
    `Al-Shifa ${spec} & Diagnostics (${node.uc_code})`,
    `Trust ${spec} Welfare OPD — ${node.area_en}`,
    `${node.area_en} Diagnostic & Daycare Hub`,
  ];

  const facilities: Top6DirectoryEntry[] = Array.from({ length: 6 }, (_, i) => ({
    id: `sample-fac-${node.node_id}-${spec.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i + 1}`,
    node_id: node.node_id,
    specialty: spec,
    entity_type: 'Facility',
    rank_position: i + 1,
    name: `${facNames[i]} (Sample)`,
    qualification_or_tier: `${node.facility_tier} · ${node.tier_color}`,
    contact_whatsapp: '',
    live_status_color: null,
    fee_tier_color: null,
    fee_pkr: null,
    is_verified: false,
    is_sample: true,
  }));

  return { specialists, facilities };
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
