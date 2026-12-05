/// <reference types="vite/client" />
/**
 * External gateways. Override per environment with Vite env vars (AI Studio: Settings → Secrets / .env).
 *   VITE_SHAFIPHARM_BASE_URL       default https://shafipharm.com
 *   VITE_HONEYBEE_ONBOARDING_URL   no default: the owner must supply the Honeybee Code Studio onboarding URL
 */
/**
 * ShafiPharm (shafipharm.com + app) is where all sales and purchases happen.
 * The domain was not live on 2026-11-30, so links stay off until VITE_SHAFIPHARM_LIVE=1;
 * until then buttons say "ShafiPharm opening soon" instead of sending people to a dead site.
 */
export const SHAFIPHARM_LIVE: boolean = (import.meta.env.VITE_SHAFIPHARM_LIVE as string | undefined) === '1';

export const SHAFIPHARM_BASE_URL: string =
  (import.meta.env.VITE_SHAFIPHARM_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'https://shafipharm.com';

export const HONEYBEE_ONBOARDING_URL: string | null =
  (import.meta.env.VITE_HONEYBEE_ONBOARDING_URL as string | undefined) || null;

/**
 * Link to a product on shafipharm.com. The real product URL pattern is not confirmed yet,
 * so this opens the store with tracking + the product id. Change ONLY this function once the
 * pattern is known (e.g. `${SHAFIPHARM_BASE_URL}/product/${slug}`).
 */
export function shafipharmProductUrl(productId: string): string {
  const params = new URLSearchParams({
    utm_source: 'shafishifa',
    utm_medium: 'gazette',
    utm_campaign: 'shafipharm_express',
    item: productId,
  });
  return `${SHAFIPHARM_BASE_URL}/?${params.toString()}`;
}

/** Product link on ShafiPharm, or null while ShafiPharm is not live. */
export function shafipharmLink(productId: string): string | null {
  return SHAFIPHARM_LIVE ? shafipharmProductUrl(productId) : null;
}

export function honeybeeOnboardingUrl(promo?: string): string | null {
  if (!HONEYBEE_ONBOARDING_URL) return null;
  const url = new URL(HONEYBEE_ONBOARDING_URL);
  url.searchParams.set('ref', 'shafishifa');
  if (promo) url.searchParams.set('promo', promo);
  return url.toString();
}

/**
 * Brand names in one place (AUDIT-36). New code should read these instead of typing the names again.
 * Urdu is شافی شفا (the spelling the owner confirmed on 5 Dec 2026).
 */
/**
 * Shafi Shifa's own WhatsApp number for "Report wrong info" (GAP-06), digits only, e.g. 923001234567.
 * No default: the button stays hidden until the owner sets VITE_SUPPORT_WHATSAPP.
 */
export const SUPPORT_WHATSAPP: string | null = (() => {
  const raw = ((import.meta.env.VITE_SUPPORT_WHATSAPP as string | undefined) || '').replace(/\D/g, '');
  return /^92\d{10}$/.test(raw) ? raw : null;
})();

export const BRAND = {
  en: 'Shafi Shifa',
  ur: 'شافی شفا',
  bilingual: 'Shafi Shifa · شافی شفا',
  siteUrl: 'https://shafishifa.com',
  studio: 'Honeybee Code Studio',
  emergencyPhone: '1122',
} as const;
