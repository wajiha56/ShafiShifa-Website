export const PRESS_PLATE_KEY = 'ss_press_plate_seen';

/** Show the opening plate once per browser session, never with reduced motion. */
export function shouldShowPressPlate(): boolean {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(PRESS_PLATE_KEY) !== '1';
  } catch {
    return false;
  }
}
