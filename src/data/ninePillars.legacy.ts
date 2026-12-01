/**
 * LEGACY: the original "9 Pillars of Health" (moved here unchanged from GatewayTicket.tsx in PACK-02).
 * Owner rule: never discard earlier content. Each pillar is linked from a Dimension via legacyPillarId,
 * and the old wheel is still reachable through the "Classic 9 Pillars" toggle.
 */
export interface HealthPillar {
  id: number;
  titleEn: string;
  titleUr: string;
  focus: string;
  gatewayTarget: string;
  color: string;
}

export const NINE_PILLARS: HealthPillar[] = [
  { id: 1, titleEn: 'Somatic & Internal Care', titleUr: 'جسمانی و داخلی علاج', focus: 'PMDC adult physicians, cardiology, diabetes, and chronic disease control.', gatewayTarget: 'directory', color: '#14532D' },
  { id: 2, titleEn: 'Maternal & Child Health', titleUr: 'زچہ و بچہ اور اطفال', focus: '24/7 female obstetrics, pediatrics, neonatology, and safe delivery.', gatewayTarget: 'directory', color: '#0F766E' },
  { id: 3, titleEn: 'Surgical & Trauma', titleUr: 'سرجری و ایمرجنسی ٹراما', focus: 'Orthopedics, laparoscopic surgery, neurosurgery, and Rescue 1122 corridors.', gatewayTarget: 'flow', color: '#9A3412' },
  { id: 4, titleEn: 'Mental & Behavioral', titleUr: 'ذہنی و نفسیاتی صحت', focus: 'Compassionate psychiatric consultations, sleep care, and counseling.', gatewayTarget: 'matchmaker', color: '#1E3A8A' },
  { id: 5, titleEn: 'ShafiPharm & Diagnostics', titleUr: 'شافی فارم و لیبارٹریز', focus: '50%-subsidized clinical hardware, DRAP medicines, and flat Rs. 100 delivery.', gatewayTarget: 'shafipharm', color: '#92400E' },
  { id: 6, titleEn: 'Allied Rehabilitation', titleUr: 'فزیوتھراپی و بحالی', focus: '22+ AHPC disciplines including DPT, clinical nutrition, and speech therapy.', gatewayTarget: 'allied', color: '#166534' },
  { id: 7, titleEn: 'Preventive & AQI Shield', titleUr: 'انسدادِ وبا و سموگ تحفظ', focus: 'Dengue fever monitoring, smog AQI respiratory advisories, and immunization.', gatewayTarget: 'matchmaker', color: '#B45309' },
  { id: 8, titleEn: 'Regional UC Network', titleUr: '166 یونین کونسلز نیٹ ورک', focus: '36 Gujranwala city nodes across East, West, North, and neighbor tehsils.', gatewayTarget: 'nodes', color: '#3F6212' },
  { id: 9, titleEn: 'Medical Heritage & Ethics', titleUr: 'طبی ورثہ و دیانتداری', focus: 'Zero quackery, strict PMDC verification, and bilingual Nastaliq Urdu dignity.', gatewayTarget: 'flow', color: '#78350F' },
];
