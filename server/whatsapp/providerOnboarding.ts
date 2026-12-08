/**
 * Shafi Shifa (شافی شفا) · WhatsApp JOIN / START / STOP keywords (WA-1, SS-1, SS-3). STOP and START work for anyone, also while sign-up is off.
 * Pure logic: stores and the WhatsApp sender are injected. Never stores message text (rule R11).
 */
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';
import type { ProviderCategory } from '../../src/shared/providerOnboardingFields.ts';
import type { OptOutRecipient, OptOutStore } from './optOuts.ts';
import { JOIN_TOKEN_TTL_HOURS, mintJoinToken, readJoinToken } from './joinToken.ts';

export type { ProviderCategory };
export { mintJoinToken, readJoinToken };

export type OnboardingIntent =
  | { kind: 'join'; category: ProviderCategory | null }
  | { kind: 'start' }
  | { kind: 'stop' };

export interface SessionRow {
  phone_normalized: string;
  category: ProviderCategory;
  link_nonce_hash: string | null;
  link_expires_at: string | null;
  window_opened_at: string;
  opted_out_at: string | null;
  last_queue_id: string | null;
  updated_at: string;
}

export interface OnboardingDeps {
  now: () => Date;
  secret: string;
  joinBaseUrl: string;
  sessions: {
    get(phone: string): Promise<SessionRow | null>;
    upsert(row: SessionRow): Promise<void>;
  } | null; // null = sign-up is off
  optOuts: OptOutStore | null;
  reply(toPhone: string, body: string): Promise<void>;
}

const PK_PHONE_RE = /^92[0-9]{10}$/;

export const FOREIGN_NUMBER_REPLY =
  'Shafi Shifa is for Gujranwala District providers with a Pakistani WhatsApp number.\n\n' +
  'شافی شفا صرف گوجرانوالہ ضلع کے ان فراہم کنندگان کے لیے ہے جن کا پاکستانی واٹس ایپ نمبر ہو۔';

export const HIDDEN_NUMBER_CONTACT_REQUEST_BODY =
  'To join Shafi Shifa, tap the button to share your WhatsApp number. We use it only to reply to you.\n\n' +
  'شافی شفا میں شامل ہونے کے لیے اپنا واٹس ایپ نمبر شیئر کرنے کے لیے بٹن دبائیں۔ ہم اسے صرف آپ کو جواب دینے کے لیے استعمال کرتے ہیں۔';

export const HIDDEN_NUMBER_ROSTER_REPLY =
  'Clinic roster commands need your phone number. Tap the button to share it, then send the command again.\n\n' +
  'کلینک روسٹر کمانڈز کے لیے فون نمبر ضروری ہے۔ بٹن دبا کر اپنا نمبر شیئر کریں، پھر کمانڈ دوبارہ بھیجیں۔';

export const NUMBER_SHARED_DESK_NOTE =
  'Clinic desk? Send your roster command again now.\n' +
  'کلینک ڈیسک؟ اب اپنی روسٹر کمانڈ دوبارہ بھیجیں۔';

const KEYWORD_MAP: Readonly<Record<string, OnboardingIntent>> = {
  // English join keywords
  'join': { kind: 'join', category: null },
  'join doctor': { kind: 'join', category: 'Doctor' },
  'join lab': { kind: 'join', category: 'Lab' },
  'join pharmacy': { kind: 'join', category: 'Pharmacy_HBCS' },
  'join medical store': { kind: 'join', category: 'Pharmacy_HBCS' },
  'join devices': { kind: 'join', category: 'Device_Dealer' },
  'join device': { kind: 'join', category: 'Device_Dealer' },

  // Urdu join keywords (Nastaliq)
  'شامل': { kind: 'join', category: null },
  'شامل ڈاکٹر': { kind: 'join', category: 'Doctor' },
  'شامل لیب': { kind: 'join', category: 'Lab' },
  'شامل فارمیسی': { kind: 'join', category: 'Pharmacy_HBCS' },
  'شامل میڈیکل اسٹور': { kind: 'join', category: 'Pharmacy_HBCS' },
  'شامل آلات': { kind: 'join', category: 'Device_Dealer' },

  'start': { kind: 'start' },

  // Stop keywords (bare "بند" is intentionally excluded — roster keyword)
  'stop': { kind: 'stop' },
  'بند کریں': { kind: 'stop' },
};

const CATEGORY_LABELS: Readonly<Record<ProviderCategory, { en: string; ur: string }>> = {
  Doctor: { en: 'Doctor', ur: 'ڈاکٹر' },
  Lab: { en: 'Lab', ur: 'لیبارٹری' },
  Pharmacy_HBCS: { en: 'Pharmacy', ur: 'فارمیسی' },
  Device_Dealer: { en: 'Medical device dealer', ur: 'طبی آلات ڈیلر' },
};

export function parseOnboardingKeyword(text: string): OnboardingIntent | null {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const withoutTrailingPeriod = trimmed.replace(/[.۔]$/, '').trim();
  if (!withoutTrailingPeriod) return null;

  const normalized = withoutTrailingPeriod.replace(/\s+/g, ' ').toLowerCase();
  return KEYWORD_MAP[normalized] ?? null;
}

export function buildBareJoinReply(): string {
  return [
    'Shafi Shifa · Provider sign-up',
    'Send one of these messages to join:',
    'JOIN DOCTOR',
    'JOIN LAB',
    'JOIN PHARMACY',
    'JOIN DEVICES',
    '',
    'شافی شفا · اندراج',
    'شامل ہونے کے لیے ان میں سے کوئی ایک پیغام بھیجیں:',
    'شامل ڈاکٹر',
    'شامل لیب',
    'شامل فارمیسی',
    'شامل آلات',
  ].join('\n');
}

export function buildStopReply(): string {
  return [
    'You will get no more messages from Shafi Shifa. Send JOIN any time to start again.',
    '',
    'شافی شفا کی طرف سے آپ کو مزید پیغامات نہیں آئیں گے۔ دوبارہ شروع کرنے کے لیے کسی بھی وقت JOIN بھیجیں۔',
  ].join('\n');
}

export const STOP_NOT_SAVED_REPLY =
  'We could not save your STOP just now. Please send STOP again in a few minutes.\n\n' +
  'آپ کا STOP ابھی محفوظ نہیں ہو سکا۔ براہِ کرم چند منٹ بعد دوبارہ STOP بھیجیں۔';

const START_REPLY =
  'You can get messages from Shafi Shifa again. Send STOP any time to stop.\n\n' +
  'اب آپ کو شافی شفا کے پیغامات دوبارہ آ سکتے ہیں۔ روکنے کے لیے کسی بھی وقت STOP بھیجیں۔';

const START_NOT_SAVED_REPLY =
  'We could not switch your messages on just now. Please send START again in a few minutes.\n\n' +
  'آپ کے پیغامات ابھی دوبارہ شروع نہیں ہو سکے۔ براہِ کرم چند منٹ بعد دوبارہ START بھیجیں۔';

/** Puts every id we know for this person (phone, BSUID) on the STOP list, and returns the honest reply. */
export async function stopAndReplyText(store: OptOutStore | null, ids: OptOutRecipient[]): Promise<string> {
  const saved = store ? await Promise.all(ids.map((id) => store.optOut(id))) : [];
  return saved.length > 0 && saved.every((r) => r.ok) ? buildStopReply() : STOP_NOT_SAVED_REPLY;
}

/** Takes every id off the STOP list, and returns the reply to START. */
export async function startAndReplyText(store: OptOutStore | null, ids: OptOutRecipient[]): Promise<string> {
  const saved = store ? await Promise.all(ids.map((id) => store.optIn(id))) : [];
  return saved.length > 0 && saved.every((r) => r.ok) ? START_REPLY : START_NOT_SAVED_REPLY;
}

function buildCategoryJoinReply(
  category: ProviderCategory,
  link: string,
  hours: number
): string {
  const labels = CATEGORY_LABELS[category];
  return [
    `Shafi Shifa · ${labels.en}`,
    `Fill this form to join (link works once, for ${hours} hours):`,
    link,
    'We keep your WhatsApp number to reply to you. Nothing is public until our team checks your licence on the official register. Send STOP to stop.',
    '',
    `شافی شفا · ${labels.ur}`,
    `شامل ہونے کے لیے یہ فارم پُر کریں (لنک ایک بار، ${hours} گھنٹے کے لیے):`,
    link,
    'ہم آپ کا واٹس ایپ نمبر صرف جواب دینے کے لیے رکھتے ہیں۔ ہماری ٹیم سرکاری رجسٹر پر لائسنس چیک کرنے سے پہلے کچھ بھی عوامی نہیں ہوگا۔ رکنے کے لیے STOP بھیجیں۔',
  ].join('\n');
}

export async function handleOnboardingText(
  msg: { from: string; body: string; bsuid?: string },
  deps: OnboardingDeps
): Promise<boolean> {
  const intent = parseOnboardingKeyword(msg.body);
  if (!intent) {
    return false;
  }

  const normalizedPhone = normalizePakistanPhone(msg.from);
  const now = deps.now();
  const nowIso = now.toISOString();
  const ids: OptOutRecipient[] = [{ phone: normalizedPhone }, ...(msg.bsuid ? [{ bsuid: msg.bsuid }] : [])];

  if (intent.kind === 'stop') {
    const replyText = await stopAndReplyText(deps.optOuts, ids);
    try {
      const existing = await deps.sessions?.get(normalizedPhone);
      if (existing) {
        await deps.sessions!.upsert({
          ...existing,
          link_nonce_hash: null,
          link_expires_at: null,
          opted_out_at: nowIso,
          updated_at: nowIso,
        });
      }
    } catch (err: any) {
      console.error('[WhatsApp onboarding] STOP: sign-up link not cancelled:', err?.message || err);
    }
    await deps.reply(normalizedPhone, replyText);
    return true;
  }

  const startReply = await startAndReplyText(deps.optOuts, ids);
  if (intent.kind === 'start' || !deps.sessions) {
    await deps.reply(normalizedPhone, startReply);
    return true;
  }

  if (!PK_PHONE_RE.test(normalizedPhone)) {
    await deps.reply(msg.from, FOREIGN_NUMBER_REPLY);
    return true;
  }

  if (intent.category === null) {
    await deps.reply(normalizedPhone, buildBareJoinReply());
    return true;
  }

  const { token, nonceHash, expiresAt } = mintJoinToken({
    phone: normalizedPhone,
    category: intent.category,
    now,
    secret: deps.secret,
  });

  const existing = await deps.sessions.get(normalizedPhone);
  await deps.sessions.upsert({
    phone_normalized: normalizedPhone,
    category: intent.category,
    link_nonce_hash: nonceHash,
    link_expires_at: expiresAt.toISOString(),
    window_opened_at: nowIso,
    opted_out_at: null,
    last_queue_id: existing?.last_queue_id ?? null,
    updated_at: nowIso,
  });

  const cleanBase = deps.joinBaseUrl.replace(/\/+$/, '');
  const link = `${cleanBase}?t=${encodeURIComponent(token)}`;
  await deps.reply(
    normalizedPhone,
    buildCategoryJoinReply(intent.category, link, JOIN_TOKEN_TTL_HOURS)
  );
  return true;
}
