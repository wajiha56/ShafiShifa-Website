import { NINE_PILLARS } from './ninePillars.legacy';

/**
 * The 10 Dimensions of Health, in the order the owner chose (2026-12-01; same list as the Health Dashboard).
 *
 * Prism & Hive structure (owner approved 2026-12-02, doc "Prism, Hive and Comic"):
 *   white beam  = Spiritual       (the Source)
 *   prism       = Physical        (the body takes in the light)
 *   hive frame  = Environmental   (home, water, air, city hold every cell)
 *   7 cells     = the 7 colours of white light: green centre + a ring of 6 in spectrum order
 * 1 + 1 + 1 + 7 = 10. White is never a cell: it is the source the seven come from.
 *
 * The earlier 9 Dimensions (nineDimensions.ts) and Classic 9 Pillars are kept, not discarded.
 */

export type DimensionRole = 'beam' | 'prism' | 'frame' | 'cell';
/** Where a cell sits in the 7-cell rosette (flat-top hexagons). */
export type CellSlot = 'centre' | 'top' | 'topRight' | 'bottomRight' | 'bottom' | 'bottomLeft' | 'topLeft';

export interface TenDimension {
  id: number;
  titleEn: string;
  titleUr: string;
  shortEn: string;
  shortUr: string;
  wisdomEn: string;
  clinicalEn: string;
  gatewayTarget: string;
  role: DimensionRole;
  slot?: CellSlot;
  /** Spectrum colour for cells (matches NEON_SPECTRUM); beam, prism and frame use the brand gold/white. */
  color: string;
}

const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;

export const TEN_DIMENSIONS: TenDimension[] = [
  { id: 1, titleEn: 'Physical Health', titleUr: 'جسمانی صحت', shortEn: 'Physical', shortUr: 'جسم', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, gatewayTarget: 'directory', role: 'prism', color: '#C5A059' },
  { id: 2, titleEn: 'Mental Health', titleUr: 'ذہنی صحت', shortEn: 'Mental', shortUr: 'ذہن', wisdomEn: 'A settled mind is the ground every other healing stands on.', clinicalEn: pillar(4).focus, gatewayTarget: 'matchmaker', role: 'cell', slot: 'bottom', color: '#00F0FF' },
  { id: 3, titleEn: 'Emotional Health', titleUr: 'جذباتی صحت', shortEn: 'Emotional', shortUr: 'جذبات', wisdomEn: 'Tranquillity of the heart.', clinicalEn: 'Counselling for grief, stress and family strain, with referral to psychologists when needed.', gatewayTarget: 'matchmaker', role: 'cell', slot: 'top', color: '#FF2D55' },
  { id: 4, titleEn: 'Spiritual Health', titleUr: 'روحانی صحت', shortEn: 'Spiritual', shortUr: 'روح', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, gatewayTarget: 'flow', role: 'beam', color: '#FFFFFF' },
  { id: 5, titleEn: 'Social Health', titleUr: 'سماجی صحت', shortEn: 'Social', shortUr: 'سماج', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, gatewayTarget: 'nodes', role: 'cell', slot: 'topRight', color: '#FF9F0A' },
  { id: 6, titleEn: 'Maternal & Family Health', titleUr: 'زچہ بچہ اور خاندانی صحت', shortEn: 'Family', shortUr: 'خاندان', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, gatewayTarget: 'directory', role: 'cell', slot: 'centre', color: '#39FF14' },
  { id: 7, titleEn: 'Financial Health', titleUr: 'مالی صحت', shortEn: 'Financial', shortUr: 'مالی', wisdomEn: 'Honest trade and fair prices are part of care.', clinicalEn: 'Transparent consultation fees, and 50%-subsidized diagnostics and hardware through ShafiPharm.', gatewayTarget: 'shafipharm', role: 'cell', slot: 'bottomLeft', color: '#3D7BFF' },
  { id: 8, titleEn: 'Environmental Health', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', shortUr: 'ماحول', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, gatewayTarget: 'matchmaker', role: 'frame', color: '#D4AF37' },
  { id: 9, titleEn: 'Intellectual Health', titleUr: 'فکری و علمی صحت', shortEn: 'Intellectual', shortUr: 'فکر', wisdomEn: 'Seek knowledge, and ask until you understand.', clinicalEn: 'Plain-language explanations of your diagnosis and care, in English and Urdu, so you decide together with your doctor.', gatewayTarget: 'flow', role: 'cell', slot: 'bottomRight', color: '#FFE600' },
  { id: 10, titleEn: 'Occupational Health', titleUr: 'پیشہ ورانہ صحت', shortEn: 'Occupational', shortUr: 'پیشہ', wisdomEn: 'There is dignity in honest work, and in coming home from it safe.', clinicalEn: 'Work injuries, factory-worker safety, back and joint care, and return-to-work physiotherapy.', gatewayTarget: 'allied', role: 'cell', slot: 'topLeft', color: '#BF5AF2' },
];

/** The seven cells in spectrum order (red → violet), the order the rays leave the prism. */
export const SPECTRUM_CELLS: CellSlot[] = ['top', 'topRight', 'bottomRight', 'centre', 'bottom', 'bottomLeft', 'topLeft'];

export const byRole = (role: DimensionRole) => TEN_DIMENSIONS.find((d) => d.role === role)!;
export const bySlot = (slot: CellSlot) => TEN_DIMENSIONS.find((d) => d.slot === slot)!;
