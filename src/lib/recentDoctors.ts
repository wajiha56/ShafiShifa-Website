/**
 * Doctors this phone opened recently (AUDIT-16), so a family can get back to the same doctor in one tap.
 * Kept on the phone only: doctor id and name, nothing about the patient. Newest first, at most 4.
 */
export const RECENT_DOCTORS_KEY = 'ss_recent_doctors_v1';
export const RECENT_DOCTORS_MAX = 4;

export interface RecentDoctor {
  doctorId: string;
  name: string;
}

export function readRecentDoctors(): RecentDoctor[] {
  try {
    const raw = window.localStorage.getItem(RECENT_DOCTORS_KEY);
    const list = raw ? (JSON.parse(raw) as RecentDoctor[]) : [];
    return Array.isArray(list) ? list.filter((d) => d && typeof d.doctorId === 'string' && typeof d.name === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberRecentDoctor(doc: RecentDoctor): RecentDoctor[] {
  const next = [doc, ...readRecentDoctors().filter((d) => d.doctorId !== doc.doctorId)].slice(0, RECENT_DOCTORS_MAX);
  try {
    window.localStorage.setItem(RECENT_DOCTORS_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the list simply isn't remembered.
  }
  return next;
}
