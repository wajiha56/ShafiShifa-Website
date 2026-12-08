export type BottomTabId = 'home' | 'live' | 'departments' | 'honeycomb' | 'more';

export interface MoreSheetLink {
  path: string;
  en: string;
  ur: string;
}

export const MORE_SHEET_LINKS: readonly MoreSheetLink[] = [
  { path: '/for-doctors', en: 'For doctors', ur: 'ڈاکٹروں کے لیے' },
  { path: '/contact', en: 'Contact', ur: 'رابطہ' },
  { path: '/privacy-policy', en: 'Privacy', ur: 'پرائیویسی' },
  { path: '/terms', en: 'Terms', ur: 'شرائط' },
  { path: '/medical-disclaimer', en: 'Medical disclaimer', ur: 'طبی وضاحت' },
  { path: '/delete-account', en: 'Delete account', ur: 'اکاؤنٹ حذف کریں' },
] as const;

export function normalizeRoute(route: string): string {
  return (route || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/';
}

/** The provider sign-up form: a standalone page with no app bar, tabs or Gazette layout. */
export function isJoinRoute(route: string): boolean {
  return normalizeRoute(route) === '/join';
}

/** AppTopBar and BottomTabs stay hidden on TV display mode, /join, and all /admin/* screens. */
export function shouldShowAppShell(route: string): boolean {
  const path = normalizeRoute(route);
  if (path === '/tv' || path.startsWith('/tv/')) return false;
  if (path === '/admin' || path.startsWith('/admin/')) return false;
  if (isJoinRoute(path)) return false;
  return true;
}

export function getActiveBottomTab(route: string): BottomTabId | null {
  const path = normalizeRoute(route);
  if (path === '/live-gujranwala/departments') return 'departments';
  if (path === '/live-gujranwala') return 'live';
  if (path === '/honeycomb') return 'honeycomb';
  if (MORE_SHEET_LINKS.some((link) => link.path === path)) return 'more';
  if (
    path === '/' ||
    path.startsWith('/d/') ||
    path.startsWith('/doctor-') ||
    path.startsWith('/uc/')
  ) {
    return 'home';
  }
  return null;
}
