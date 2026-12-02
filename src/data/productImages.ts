/**
 * Product, kit and placeholder pictures in public/products/ (owner's generated set, 2 Dec 2026).
 * All are illustrations or unbranded product renders, not photographs of real stock or real doctors.
 */
export const PRODUCT_DIR = '/products/';

/** ShafiPharm catalog ids that share a Shafi Farm product picture. */
const PHARM_TO_PRODUCT: Record<string, string> = {
  'hw-accu-chek': 'glucometer',
  'hw-omron-bp': 'bp-monitor',
  'hw-littmann': 'stethoscope',
  'hw-oximeter': 'pulse-oximeter',
  'hw-nebulizer': 'nebulizer',
  'med-dengue-kit': 'dengue-pack',
};

export const productImage = (id: string) => `${PRODUCT_DIR}${PHARM_TO_PRODUCT[id] ?? id}.webp`;
export const kitImage = (kitId: string) => `${PRODUCT_DIR}kit-${kitId}.webp`;
export const pharmImage = (pharmId: string) => (PHARM_TO_PRODUCT[pharmId] ? productImage(pharmId) : null);
/** Line-drawn placeholder for a sample doctor card: no face, so it can't pass as a real doctor. */
export const sampleDoctorImage = (gender: 'male' | 'female') => `${PRODUCT_DIR}doctor-${gender}.webp`;
