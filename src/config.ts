/// <reference types="vite/client" />
/**
 * External gateways. Override per environment with Vite env vars (AI Studio: Settings → Secrets / .env).
 *   VITE_SHAFIPHARM_BASE_URL       default https://shafipharm.com
 *   VITE_HONEYBEE_ONBOARDING_URL   no default: the owner must supply the Honeybee Code Studio onboarding URL
 */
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

export function honeybeeOnboardingUrl(promo?: string): string | null {
  if (!HONEYBEE_ONBOARDING_URL) return null;
  const url = new URL(HONEYBEE_ONBOARDING_URL);
  url.searchParams.set('ref', 'shafishifa');
  if (promo) url.searchParams.set('promo', promo);
  return url.toString();
}
