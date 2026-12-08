/**
 * Shafi Shifa (شافی شفا) · 8:30 AM daily check-in template button handler and Karachi clock helpers (SS-3).
 *
 * Accepts template quick-reply button taps with payload "CONFIRM_EMERALD:{top6_directory.id}" only when:
 *   1. The sender's normalised phone matches that clinic's contact_whatsapp.
 *   2. The tap arrives between 8:00 and 12:00 Asia/Karachi time on the same Karachi calendar day.
 */
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';
import type { IncomingTemplateButtonReply } from '../../src/roster/whatsappRosterRoute.ts';

export const CONFIRM_EMERALD_PREFIX = 'CONFIRM_EMERALD:';

export interface KarachiClockParts {
  dateStr: string; // YYYY-MM-DD in Asia/Karachi
  hour: number;
  minute: number;
  second: number;
}

/** Returns calendar date and 24-hour clock in Asia/Karachi (UTC+5, no DST). */
export function getKarachiClockParts(date: Date): KarachiClockParts {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const rawHour = Number(get('hour'));
  return {
    dateStr: `${get('year')}-${get('month')}-${get('day')}`,
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(get('minute')),
    second: Number(get('second')),
  };
}

/** ISO UTC timestamp for 08:00:00 Asia/Karachi on `date`'s Karachi calendar day. */
export function karachi8AmTodayIso(date: Date): string {
  const { dateStr } = getKarachiClockParts(date);
  return new Date(`${dateStr}T08:00:00+05:00`).toISOString();
}

/** True when `now` is between 08:00 and 12:00 Asia/Karachi (both included). */
export function isWithinCheckinWindow(now: Date, sentTimestampSec?: string): boolean {
  const nowParts = getKarachiClockParts(now);
  const totalSec = nowParts.hour * 3600 + nowParts.minute * 60 + nowParts.second;
  const startSec = 8 * 3600;
  const endSec = 12 * 3600;
  if (totalSec < startSec || totalSec > endSec) {
    return false;
  }

  if (sentTimestampSec) {
    const sec = Number(sentTimestampSec);
    if (Number.isFinite(sec) && sec > 0) {
      const sentParts = getKarachiClockParts(new Date(sec * 1000));
      if (sentParts.dateStr !== nowParts.dateStr) {
        return false;
      }
    }
  }

  return true;
}

export function parseConfirmEmeraldPayload(payload: string): string | null {
  if (typeof payload !== 'string') return null;
  const trimmed = payload.trim();
  if (!trimmed.startsWith(CONFIRM_EMERALD_PREFIX)) return null;
  const id = trimmed.slice(CONFIRM_EMERALD_PREFIX.length).trim();
  if (!id || id.length > 128) return null;
  return id;
}

export interface CheckinClinicRow {
  id: string;
  name: string;
  contact_whatsapp: string | null;
}

export interface CheckinButtonDeps {
  now: () => Date;
  getClinic: (id: string) => Promise<CheckinClinicRow | null>;
  /** Must throw when the row was not saved, so nobody is told "confirmed" wrongly. */
  markEmerald: (id: string, confirmedAtIso: string) => Promise<void>;
  reply: (toPhone: string, body: string) => Promise<void>;
}

export function buildCheckinConfirmedReply(clinicName: string): string {
  return [
    `Shafi Shifa: ${clinicName} is marked open today. Emergency: 1122.`,
    '',
    `شافی شفا: ${clinicName} آج کھلا دکھایا جا رہا ہے۔ ایمرجنسی: 1122۔`,
  ].join('\n');
}

export const CHECKIN_LATE_REPLY =
  'Shafi Shifa: check-in is open from 8:00 AM to 12:00 noon. Nothing was changed.\n\n' +
  'شافی شفا: چیک اِن کا وقت صبح 8:00 سے دوپہر 12:00 تک ہے۔ کوئی تبدیلی نہیں کی گئی۔';

export const CHECKIN_FAILED_REPLY =
  'Shafi Shifa: we could not save your check-in. Please tap the button again in a few minutes.\n\n' +
  'شافی شفا: آپ کا چیک اِن محفوظ نہیں ہو سکا۔ براہِ کرم چند منٹ بعد بٹن دوبارہ دبائیں۔';

/**
 * Handles a single template button tap. Returns true when the payload was a CONFIRM_EMERALD
 * check-in tap (whether accepted or rejected for wrong phone / outside window), false otherwise.
 */
export async function handleCheckinButtonTap(
  tap: IncomingTemplateButtonReply,
  deps: CheckinButtonDeps
): Promise<boolean> {
  const clinicId = parseConfirmEmeraldPayload(tap.payload);
  if (!clinicId) return false;

  const now = deps.now();
  const clinic = await deps.getClinic(clinicId);
  if (!clinic || !clinic.contact_whatsapp) {
    return true;
  }

  const senderNorm = normalizePakistanPhone(tap.from);
  const clinicNorm = normalizePakistanPhone(clinic.contact_whatsapp);
  if (!senderNorm || !clinicNorm || senderNorm !== clinicNorm) {
    return true;
  }

  if (!isWithinCheckinWindow(now, tap.timestamp)) {
    await deps.reply(senderNorm, CHECKIN_LATE_REPLY);
    return true;
  }

  try {
    await deps.markEmerald(clinic.id, now.toISOString());
  } catch (err: any) {
    console.error('[WhatsApp check-in] not saved:', err?.message || err);
    await deps.reply(senderNorm, CHECKIN_FAILED_REPLY);
    return true;
  }
  await deps.reply(senderNorm, buildCheckinConfirmedReply(clinic.name));
  return true;
}
