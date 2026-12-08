/** Pages of the live Gujranwala roster. Each one has its own header. */
export const ROSTER_PATHS = ['/live-gujranwala', '/live-gujranwala/departments', '/tv', '/admin/roster', '/admin/queues', '/admin/qr-cards'];

export function isRosterRoute(route: string): boolean {
  const path = route.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return ROSTER_PATHS.includes(path);
}
