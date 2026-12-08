import crypto from 'node:crypto';
import { hasRedFlag, EMERGENCY_NOTICE } from '../honeycomb/redFlags.ts';
import {
  evaluateHourlyRoster,
  getKarachiClockParts,
  type DoctorProfile,
  type EvaluatedRosterCard,
  type FacilityLocation,
  type LiveStatusOverride,
  type NightCoverStateInput,
  type ShiftRule,
} from '../../src/roster/evaluateHourlyRoster.ts';
import { getCountryPack, isFeatureOn } from '../../src/shared/country/index.ts';
import { isRosterCommand } from '../../src/roster/createGujranwalaWebhook.ts';
import { parseOnboardingKeyword } from './providerOnboarding.ts';
import {
  MANDATORY_24X7_DEPARTMENTS,
  MEDICAL_DEPARTMENTS,
  SURGICAL_DEPARTMENTS,
  isKnownSpecialty,
  medicalLabel,
  specialtyLabel,
  type RosterLang,
} from '../../src/roster/specialtyLabels.ts';

export type PatientRecipient = { phone: string } | { bsuid: string };

export interface WhatsAppListRow {
  id: string;
  title: string;
  description?: string;
}

export interface WhatsAppListSection {
  title: string;
  rows: WhatsAppListRow[];
}

export interface WhatsAppListMessage {
  body: string;
  footer: string;
  button: string;
  sections: WhatsAppListSection[];
}

export type PatientMenuCounterKey =
  | 'emergency'
  | 'menu'
  | 'menu:open'
  | 'menu:find_doctor'
  | 'menu:home_visit'
  | 'menu:medicines'
  | 'menu:human_help'
  | 'menu:emergency'
  | 'open:medicine'
  | 'open:surgery'
  | 'open:24x7'
  | 'open:department';

export interface PatientMenuTotalsStore {
  increment(dayPkt: string, menuRow: PatientMenuCounterKey): Promise<void>;
}

export interface LiveRosterSnapshot {
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides?: LiveStatusOverride[];
  nightCoverStates?: NightCoverStateInput[];
}

export interface PatientIncomingText {
  id: string;
  recipient: PatientRecipient;
  body: string;
}

export interface PatientIncomingListReply {
  id: string;
  recipient: PatientRecipient;
  listId: string;
  title?: string;
}

export interface PatientNavigatorConfig {
  enabled: boolean;
  humanHelpText: string;
  siteBaseUrl?: string;
}

export interface PatientNavigatorDeps {
  now: () => Date;
  config: PatientNavigatorConfig;
  sendText: (recipient: PatientRecipient, text: string) => Promise<void>;
  sendList: (recipient: PatientRecipient, list: WhatsAppListMessage) => Promise<void>;
  loadRoster: (now: Date) => Promise<LiveRosterSnapshot>;
  totalsStore: PatientMenuTotalsStore;
  rateLimiter: SenderHourlyRateLimiter;
}

export const META_LIMITS = {
  maxBodyChars: 1024,
  maxFooterChars: 60,
  maxButtonChars: 20,
  maxSectionTitleChars: 24,
  maxRowIdChars: 200,
  maxRowTitleChars: 24,
  maxRowDescriptionChars: 72,
  maxTotalRows: 10,
} as const;

const PAGE_SIZE = 9;
const MAX_DOCTORS_SHOWN = 5;
const EMERGENCY_FOOTER_EN = 'Emergency: 1122';
const EMERGENCY_FOOTER_UR = 'ایمرجنسی: 1122 | Emergency: 1122';

const URDU_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

const MENU_TRIGGER_WORDS = new Set<string>([
  'menu',
  'salam',
  'assalam o alaikum',
  'aoa',
  'hi',
  'hello',
  'سلام',
  'السلام علیکم',
  'مینو',
]);

export function isPatientNavigatorEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return (env.WHATSAPP_PATIENT_MENU || '').trim().toLowerCase() === 'true' && isFeatureOn(getCountryPack(env.COUNTRY_PACK), 'patientMenu');
}

export function isPatientMenuActive(config: PatientNavigatorConfig): boolean {
  return config.enabled && config.humanHelpText.trim().length > 0;
}

export function getPatientNavigatorConfig(
  env: NodeJS.ProcessEnv = process.env
): PatientNavigatorConfig {
  const base =
    (env.APP_URL || '').trim().replace(/\/+$/, '') || 'https://shafishifa.com';
  return {
    enabled: isPatientNavigatorEnabled(env),
    humanHelpText: (env.WHATSAPP_HUMAN_HELP || '').trim(),
    siteBaseUrl: base,
  };
}

/** Detects Urdu Nastaliq script in inbound text. */
export function detectLanguage(text: string): RosterLang {
  return URDU_SCRIPT_RE.test(text) ? 'ur' : 'en';
}

/** Detects language from an interactive list reply title (skips leading digits/punctuation). */
export function detectListReplyLanguage(title?: string): RosterLang {
  if (!title) return 'en';
  const firstLetter = title.trim().replace(/^[\d\s.,·:\-x]+/i, '');
  if (!firstLetter) return 'en';
  return URDU_SCRIPT_RE.test(firstLetter[0]) ? 'ur' : 'en';
}

/** Normalises whole-message menu keywords (case-insensitive, collapses spaces, strips trailing punctuation). */
export function isMenuTrigger(text: string): boolean {
  const normalised = text
    .trim()
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[.!?،,۔]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return MENU_TRIGGER_WORDS.has(normalised);
}

/** Truncates text cleanly to fit Meta Cloud API character limits. */
export function truncateMeta(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  if (maxLen <= 1) return clean.slice(0, maxLen);
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function footerFor(lang: RosterLang): string {
  return lang === 'ur' ? EMERGENCY_FOOTER_UR : EMERGENCY_FOOTER_EN;
}

function withEmergencyLine(text: string): string {
  const trimmed = text.trim();
  if (trimmed.endsWith(EMERGENCY_FOOTER_EN)) return trimmed;
  return `${trimmed}\n\n${EMERGENCY_FOOTER_EN}`;
}

export function buildEmergencyReply(lang: RosterLang): string {
  const first = lang === 'ur' ? EMERGENCY_NOTICE.ur : EMERGENCY_NOTICE.en;
  const second = lang === 'ur' ? EMERGENCY_NOTICE.en : EMERGENCY_NOTICE.ur;
  return withEmergencyLine(`${first}\n\n${second}`);
}

export function buildMainMenuList(
  lang: RosterLang,
  includeHumanHelp: boolean
): WhatsAppListMessage {
  const rows: WhatsAppListRow[] = [
    {
      id: 'menu:open',
      title: lang === 'ur' ? 'ابھی کھلا · Open now' : 'Open now · ابھی کھلا',
      description: truncateMeta(
        lang === 'ur'
          ? 'ابھی کون سا ڈاکٹر بیٹھا ہے · Who is open now'
          : 'Who is open now · ابھی کون سا ڈاکٹر بیٹھا ہے',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
    {
      id: 'menu:find_doctor',
      title: lang === 'ur' ? 'ڈاکٹر · Find doctor' : 'Find doctor · ڈاکٹر',
      description: truncateMeta(
        lang === 'ur'
          ? 'شافی شفا پر ڈاکٹر تلاش کریں · Find a doctor'
          : 'Find a doctor on shafishifa.com · ڈاکٹر تلاش کریں',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
    {
      id: 'menu:home_visit',
      title: lang === 'ur' ? 'گھر وزٹ · Home visit' : 'Home visit · گھر وزٹ',
      description: truncateMeta(
        lang === 'ur'
          ? 'گھر پر وزٹ کی درخواست · Ask for a home visit'
          : 'Ask for a home visit · گھر پر وزٹ کی درخواست',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
    {
      id: 'menu:medicines',
      title: lang === 'ur' ? 'ادویات · Medicines' : 'Medicines · ادویات',
      description: truncateMeta(
        lang === 'ur'
          ? 'ادویات کے بارے میں پالیسی · Medicines notice'
          : 'Medicines policy · ادویات کے بارے میں پالیسی',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
  ];

  if (includeHumanHelp) {
    rows.push({
      id: 'menu:human_help',
      title: lang === 'ur' ? 'بات کریں · Talk to us' : 'Talk to us · بات کریں',
      description: truncateMeta(
        lang === 'ur'
          ? 'نمائندے سے بات کریں · Talk to a person'
          : 'Talk to a person · نمائندے سے بات کریں',
        META_LIMITS.maxRowDescriptionChars
      ),
    });
  }

  rows.push({
    id: 'menu:emergency',
    title: lang === 'ur' ? 'ایمرجنسی · Emergency' : 'Emergency · ایمرجنسی',
    description: truncateMeta(
      lang === 'ur'
        ? 'ابھی ریسکیو 1122 پر کال کریں · Call Rescue 1122 now'
        : 'Call Rescue 1122 now · ابھی ریسکیو 1122 پر کال کریں',
      META_LIMITS.maxRowDescriptionChars
    ),
  });

  const body =
    lang === 'ur'
      ? 'شافی شفا (Shafi Shifa) — گوجرانوالہ\nآپ کس چیز میں مدد چاہتے ہیں؟ نیچے سے ایک آپشن منتخب کریں۔\n\nChoose an option below.'
      : 'Shafi Shifa (شافی شفا) — Gujranwala\nHow can we help you navigate care? Choose an option below.\n\nنیچے سے ایک آپشن منتخب کریں۔';

  return {
    body,
    footer: footerFor(lang),
    button: lang === 'ur' ? 'مینو کھولیں' : 'Open menu',
    sections: [
      {
        title: lang === 'ur' ? 'شافی شفا مینو' : 'Shafi Shifa Menu',
        rows,
      },
    ],
  };
}

export function buildOpenCategoryList(lang: RosterLang): WhatsAppListMessage {
  const rows: WhatsAppListRow[] = [
    {
      id: 'open:medicine:1',
      title: lang === 'ur' ? 'میڈیسن · Medicine' : 'Medicine · میڈیسن',
      description: truncateMeta(
        lang === 'ur'
          ? 'میڈیکل اور تشخیصی شعبے (20)'
          : 'Medical & diagnostic departments (20)',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
    {
      id: 'open:surgery:1',
      title: lang === 'ur' ? 'سرجری · Surgery' : 'Surgery · سرجری',
      description: truncateMeta(
        lang === 'ur' ? 'سرجیکل شعبے (20)' : 'Surgical departments (20)',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
    {
      id: 'open:24x7:1',
      title: lang === 'ur' ? '24x7 شعبے · 24x7 depts' : '24x7 depts · 24x7 شعبے',
      description: truncateMeta(
        lang === 'ur'
          ? 'چوبیس گھنٹے کے لازمی شعبے'
          : 'Mandatory 24x7 departments',
        META_LIMITS.maxRowDescriptionChars
      ),
    },
  ];

  const body =
    lang === 'ur'
      ? 'ابھی کون کھلا ہے؟ شعبے کی قسم منتخب کریں۔\n\nWho is open now? Choose a group.'
      : 'Who is open now? Choose a department group.\n\nشعبے کی قسم منتخب کریں۔';

  return {
    body,
    footer: footerFor(lang),
    button: lang === 'ur' ? 'شعبہ منتخب کریں' : 'Choose group',
    sections: [
      {
        title: lang === 'ur' ? 'شعبے · Departments' : 'Departments · شعبے',
        rows,
      },
    ],
  };
}

export type DepartmentGroupKey = 'medicine' | 'surgery' | '24x7';

export function getDepartmentGroupList(group: DepartmentGroupKey): readonly string[] {
  if (group === 'medicine') return MEDICAL_DEPARTMENTS;
  if (group === 'surgery') return SURGICAL_DEPARTMENTS;
  return MANDATORY_24X7_DEPARTMENTS;
}

export function buildDepartmentPageList(
  group: DepartmentGroupKey,
  page: number,
  lang: RosterLang
): WhatsAppListMessage {
  const all = getDepartmentGroupList(group);
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const slice = all.slice(start, start + PAGE_SIZE);
  const otherLang: RosterLang = lang === 'ur' ? 'en' : 'ur';

  const rows: WhatsAppListRow[] = slice.map((key) => {
    const primary = specialtyLabel(key, lang);
    const secondary = specialtyLabel(key, otherLang);
    const med = medicalLabel(key, lang);
    const descParts = [secondary];
    if (med.toLowerCase() !== primary.toLowerCase()) {
      descParts.push(med);
    }
    return {
      id: `dep:${key}`,
      title: truncateMeta(primary, META_LIMITS.maxRowTitleChars),
      description: truncateMeta(
        descParts.join(' · '),
        META_LIMITS.maxRowDescriptionChars
      ),
    };
  });

  if (safePage < totalPages) {
    rows.push({
      id: `open:${group}:${safePage + 1}`,
      title: lang === 'ur' ? 'مزید · More' : 'More · مزید',
      description: truncateMeta(
        lang === 'ur'
          ? `صفحہ ${safePage + 1} از ${totalPages}`
          : `Page ${safePage + 1} of ${totalPages}`,
        META_LIMITS.maxRowDescriptionChars
      ),
    });
  }

  const groupTitle =
    group === 'medicine'
      ? lang === 'ur'
        ? 'میڈیسن'
        : 'Medicine'
      : group === 'surgery'
        ? lang === 'ur'
          ? 'سرجری'
          : 'Surgery'
        : lang === 'ur'
          ? '24x7 شعبے'
          : '24x7 Depts';

  const body =
    lang === 'ur'
      ? `${groupTitle} (صفحہ ${safePage}/${totalPages}) — شعبہ منتخب کریں۔\n\nChoose a department.`
      : `${groupTitle} (Page ${safePage}/${totalPages}) — Choose a department.\n\nشعبہ منتخب کریں۔`;

  return {
    body,
    footer: footerFor(lang),
    button: lang === 'ur' ? 'شعبہ منتخب کریں' : 'Choose dept',
    sections: [
      {
        title: truncateMeta(
          `${groupTitle} (${safePage}/${totalPages})`,
          META_LIMITS.maxSectionTitleChars
        ),
        rows,
      },
    ],
  };
}

function formatDoctorLine(card: EvaluatedRosterCard, lang: RosterLang, index: number): string {
  const statusText =
    card.roster_state === 'arriving_soon'
      ? lang === 'ur'
        ? `${card.minutes_until_start} منٹ میں آ رہے ہیں (Arriving in ${card.minutes_until_start} min)`
        : `Arriving in ${card.minutes_until_start} min (${card.minutes_until_start} منٹ میں)`
      : card.confirmed_live
        ? lang === 'ur'
          ? 'ابھی بیٹھے ہیں (Sitting now)'
          : 'Sitting now (ابھی بیٹھے ہیں)'
        : lang === 'ur'
          ? 'معمول کے اوقات، تصدیق کے لیے کال کریں (Usual hours, call to confirm)'
          : 'Usual hours, call to confirm (معمول کے اوقات، تصدیق کے لیے کال کریں)';

  const lines: string[] = [
    `${index + 1}. ${card.doctor.full_name}`,
    `${card.facility.facility_name}, ${card.facility.area_or_uc}`,
    statusText,
  ];

  const phone = (card.doctor.phone_public || '').trim();
  if (phone) {
    lines.push(lang === 'ur' ? `فون: ${phone}` : `Phone: ${phone}`);
  }
  const mapsUrl = (card.facility.maps_url || '').trim();
  if (mapsUrl) {
    lines.push(lang === 'ur' ? `نقشہ: ${mapsUrl}` : `Map: ${mapsUrl}`);
  }
  return lines.join('\n');
}

export function formatDepartmentRosterReply(params: {
  specialtyKey: string;
  cards: EvaluatedRosterCard[];
  lang: RosterLang;
  siteBaseUrl: string;
}): string {
  const { specialtyKey, cards, lang, siteBaseUrl } = params;
  const labelEn = specialtyLabel(specialtyKey, 'en');
  const labelUr = specialtyLabel(specialtyKey, 'ur');
  const liveUrl = `${siteBaseUrl.replace(/\/+$/, '')}/live-gujranwala?specialty=${encodeURIComponent(specialtyKey)}`;

  const openCards = cards
    .filter(
      (c) =>
        c.roster_state === 'sitting_now' ||
        c.roster_state === 'night_early_am_cover'
    )
    .slice(0, MAX_DOCTORS_SHOWN);

  const arrivingCards = cards
    .filter((c) => c.roster_state === 'arriving_soon')
    .slice(0, MAX_DOCTORS_SHOWN);

  const header =
    lang === 'ur'
      ? `شافی شفا — ${labelUr} (${labelEn})`
      : `Shafi Shifa — ${labelEn} (${labelUr})`;

  if (openCards.length > 0) {
    const body = openCards
      .map((card, i) => formatDoctorLine(card, lang, i))
      .join('\n\n');
    const linkLine =
      lang === 'ur'
        ? `مکمل لائیو فہرست: ${liveUrl}`
        : `Full live list: ${liveUrl}`;
    return withEmergencyLine(`${header}\n\n${body}\n\n${linkLine}`);
  }

  const nobodyOpen =
    lang === 'ur'
      ? 'اس وقت اس شعبے میں کوئی ڈاکٹر کھلا نہیں ہے۔ ایمرجنسی کی صورت میں ابھی ریسکیو 1122 پر کال کریں۔\nNobody is open in this department right now. For an emergency, call Rescue 1122.'
      : 'Nobody is open in this department right now. For an emergency, call Rescue 1122.\nاس وقت اس شعبے میں کوئی ڈاکٹر کھلا نہیں ہے۔ ایمرجنسی میں 1122 پر کال کریں۔';

  const parts: string[] = [header, nobodyOpen];

  if (arrivingCards.length > 0) {
    const arrivingHeader =
      lang === 'ur'
        ? 'جلد آنے والے ڈاکٹرز (Arriving soon):'
        : 'Arriving soon (جلد آنے والے ڈاکٹرز):';
    const arrivingBody = arrivingCards
      .map((card, i) => formatDoctorLine(card, lang, i))
      .join('\n\n');
    parts.push(`${arrivingHeader}\n\n${arrivingBody}`);
  }

  parts.push(
    lang === 'ur' ? `مکمل فہرست: ${liveUrl}` : `Full list: ${liveUrl}`
  );

  return withEmergencyLine(parts.join('\n\n'));
}

export function buildRosterUnavailableReply(lang: RosterLang, siteBaseUrl: string): string {
  const url = `${siteBaseUrl.replace(/\/+$/, '')}/live-gujranwala`;
  const en = `The live list is not available right now. Please try again, or open:\n${url}`;
  const ur = `لائیو فہرست اس وقت دستیاب نہیں۔ دوبارہ کوشش کریں یا یہ صفحہ کھولیں:\n${url}`;
  return withEmergencyLine(lang === 'ur' ? `${ur}\n\n${en}` : `${en}\n\n${ur}`);
}

export function buildFindDoctorReply(lang: RosterLang, siteBaseUrl: string): string {
  const url = `${siteBaseUrl.replace(/\/+$/, '')}/live-gujranwala/departments`;
  const ur = `شافی شفا پر گوجرانوالہ کے ڈاکٹرز تلاش کریں:\n${url}`;
  const en = `Find doctors in Gujranwala on Shafi Shifa:\n${url}`;
  return withEmergencyLine(lang === 'ur' ? `${ur}\n\n${en}` : `${en}\n\n${ur}`);
}

export function buildHomeVisitReply(lang: RosterLang, siteBaseUrl: string): string {
  const url = `${siteBaseUrl.replace(/\/+$/, '')}/honeycomb`;
  const ur = `گھر پر وزٹ: یہ صفحہ کھولیں اور ہوم شفا منتخب کریں:\n${url}`;
  const en = `Home visit: open this page and choose Home Shifa:\n${url}`;
  return withEmergencyLine(lang === 'ur' ? `${ur}\n\n${en}` : `${en}\n\n${ur}`);
}

export function buildMedicinesReply(lang: RosterLang): string {
  const en = 'Medicines are not sold on WhatsApp. Ask your pharmacist or doctor.';
  const ur = 'واٹس ایپ پر ادویات فروخت نہیں کی جاتیں۔ اپنے فارماسسٹ یا ڈاکٹر سے مشورہ کریں۔';
  return withEmergencyLine(lang === 'ur' ? `${ur}\n\n${en}` : `${en}\n\n${ur}`);
}

export function buildHumanHelpReply(lang: RosterLang, humanHelpText: string): string {
  const clean = humanHelpText.trim();
  const header =
    lang === 'ur'
      ? 'شافی شفا — نمائندے سے بات کریں (Talk to a person)'
      : 'Shafi Shifa — Talk to a person (نمائندے سے بات کریں)';
  return withEmergencyLine(`${header}\n\n${clean}`);
}

/**
 * In-memory hourly rate limiter keyed by HMAC-SHA256 hash of the sender.
 * Never stores raw phone numbers or BSUIDs.
 */
export class SenderHourlyRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly salt: string;
  private readonly maxPerHour: number;
  private readonly windowMs: number;

  constructor(options?: { salt?: string; maxPerHour?: number; windowMs?: number }) {
    this.salt =
      options?.salt?.trim() ||
      process.env.RATE_LIMIT_HASH_SALT?.trim() ||
      crypto.randomBytes(32).toString('hex');
    this.maxPerHour = options?.maxPerHour ?? 20;
    this.windowMs = options?.windowMs ?? 60 * 60 * 1000;
  }

  private hashSender(recipient: PatientRecipient): string {
    const raw =
      'phone' in recipient
        ? `phone:${recipient.phone.replace(/[^\d]/g, '')}`
        : `bsuid:${recipient.bsuid.trim()}`;
    return crypto.createHmac('sha256', this.salt).update(raw).digest('hex');
  }

  /** Returns true and records a hit if within limit; returns false if limit exceeded. */
  allow(recipient: PatientRecipient, nowMs: number): boolean {
    const key = this.hashSender(recipient);
    const cutoff = nowMs - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxPerHour) {
      this.hits.set(key, recent);
      return false;
    }

    recent.push(nowMs);
    this.hits.set(key, recent);

    if (this.hits.size > 2000) {
      for (const [k, timestamps] of this.hits) {
        const kept = timestamps.filter((ts) => ts > cutoff);
        if (kept.length === 0) this.hits.delete(k);
        else this.hits.set(k, kept);
      }
    }

    return true;
  }
}

async function recordTotalSafely(
  store: PatientMenuTotalsStore,
  now: Date,
  menuRow: PatientMenuCounterKey
): Promise<void> {
  try {
    const dayPkt = getKarachiClockParts(now).dateStr;
    await store.increment(dayPkt, menuRow);
  } catch (err) {
    console.warn(
      '[Shafi Shifa Patient Menu] daily total increment skipped:',
      err instanceof Error ? err.message : err
    );
  }
}

/**
 * Handles a single inbound text message for the patient navigator.
 * Order: emergency words first (no rate limit), then whole-message menu triggers.
 * Unknown text gets no reply and writes nothing.
 */
export async function handlePatientTextMessage(
  msg: PatientIncomingText,
  deps: PatientNavigatorDeps
): Promise<boolean> {
  if (!deps.config.enabled) return false;

  // Already answered: JOIN / START / STOP, or a real desk command (those name a shift or clinic id, like shift_x).
  // "Off and on chest pain" also starts with a desk word, so it must still reach the emergency check.
  if (parseOnboardingKeyword(msg.body)) return false;
  if (isRosterCommand(msg.body) && msg.body.includes('_')) return false;

  const now = deps.now();
  const lang = detectLanguage(msg.body);

  // 1. Emergency words ALWAYS come first, with no rate limit, never after a menu.
  if (hasRedFlag(msg.body)) {
    await deps.sendText(msg.recipient, buildEmergencyReply(lang));
    await recordTotalSafely(deps.totalsStore, now, 'emergency');
    return true;
  }

  // 2. Menu requires WHATSAPP_HUMAN_HELP to be configured.
  if (!isPatientMenuActive(deps.config)) return false;

  // 3. Whole-message menu trigger only. Unknown text gets no reply.
  if (!isMenuTrigger(msg.body)) return false;

  if (!deps.rateLimiter.allow(msg.recipient, now.getTime())) {
    return true;
  }

  await deps.sendList(msg.recipient, buildMainMenuList(lang, true));
  await recordTotalSafely(deps.totalsStore, now, 'menu');
  return true;
}

/**
 * Handles a single interactive list reply (`interactive.list_reply`) for the patient navigator.
 * Row IDs carry all state so no session is stored.
 */
export async function handlePatientListReply(
  reply: PatientIncomingListReply,
  deps: PatientNavigatorDeps
): Promise<boolean> {
  if (!deps.config.enabled) return false;

  const now = deps.now();
  const lang = detectListReplyLanguage(reply.title);
  const id = reply.listId.trim();
  const siteBaseUrl = deps.config.siteBaseUrl || 'https://shafishifa.com';

  // Emergency row bypasses rate limit.
  if (id === 'menu:emergency') {
    await deps.sendText(reply.recipient, buildEmergencyReply(lang));
    await recordTotalSafely(deps.totalsStore, now, 'menu:emergency');
    return true;
  }

  if (!isPatientMenuActive(deps.config)) return false;

  const isRecognised =
    id === 'menu:open' ||
    id === 'menu:find_doctor' ||
    id === 'menu:home_visit' ||
    id === 'menu:medicines' ||
    id === 'menu:human_help' ||
    /^open:(medicine|surgery|24x7):(\d+)$/.test(id) ||
    /^dep:[a-z0-9_]+$/.test(id);

  if (!isRecognised) return false;

  if (!deps.rateLimiter.allow(reply.recipient, now.getTime())) {
    return true;
  }

  if (id === 'menu:open') {
    await deps.sendList(reply.recipient, buildOpenCategoryList(lang));
    await recordTotalSafely(deps.totalsStore, now, 'menu:open');
    return true;
  }

  if (id === 'menu:find_doctor') {
    await deps.sendText(reply.recipient, buildFindDoctorReply(lang, siteBaseUrl));
    await recordTotalSafely(deps.totalsStore, now, 'menu:find_doctor');
    return true;
  }

  if (id === 'menu:home_visit') {
    await deps.sendText(reply.recipient, buildHomeVisitReply(lang, siteBaseUrl));
    await recordTotalSafely(deps.totalsStore, now, 'menu:home_visit');
    return true;
  }

  if (id === 'menu:medicines') {
    await deps.sendText(reply.recipient, buildMedicinesReply(lang));
    await recordTotalSafely(deps.totalsStore, now, 'menu:medicines');
    return true;
  }

  if (id === 'menu:human_help') {
    await deps.sendText(
      reply.recipient,
      buildHumanHelpReply(lang, deps.config.humanHelpText)
    );
    await recordTotalSafely(deps.totalsStore, now, 'menu:human_help');
    return true;
  }

  const openMatch = id.match(/^open:(medicine|surgery|24x7):(\d+)$/);
  if (openMatch) {
    const group = openMatch[1] as DepartmentGroupKey;
    const page = Number(openMatch[2]);
    await deps.sendList(
      reply.recipient,
      buildDepartmentPageList(group, page, lang)
    );
    await recordTotalSafely(deps.totalsStore, now, `open:${group}`);
    return true;
  }

  const depMatch = id.match(/^dep:([a-z0-9_]+)$/);
  if (depMatch) {
    const specialtyKey = depMatch[1].toLowerCase();
    if (!isKnownSpecialty(specialtyKey)) return false;

    let snapshot: LiveRosterSnapshot;
    try {
      snapshot = await deps.loadRoster(now);
    } catch (err) {
      // Without the live updates a doctor who is off today would look open, so name nobody.
      console.error('[Shafi Shifa Patient Menu] live list not loaded:', err instanceof Error ? err.message : err);
      await deps.sendText(reply.recipient, buildRosterUnavailableReply(lang, siteBaseUrl));
      return true;
    }
    const grouped = evaluateHourlyRoster({
      now,
      doctors: snapshot.doctors,
      facilities: snapshot.facilities,
      shifts: snapshot.shifts,
      overrides: snapshot.overrides,
      nightCoverStates: snapshot.nightCoverStates,
    });

    const cards = grouped[specialtyKey] ?? [];
    const text = formatDepartmentRosterReply({
      specialtyKey,
      cards,
      lang,
      siteBaseUrl,
    });
    await deps.sendText(reply.recipient, text);
    // Count only generic 'open:department' — never store which department was tapped.
    await recordTotalSafely(deps.totalsStore, now, 'open:department');
    return true;
  }

  return false;
}

/** Extracts all inbound text messages (both phone and BSUID-only) from a Meta webhook payload. */
export function extractPatientTextMessages(body: unknown): PatientIncomingText[] {
  const out: PatientIncomingText[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string;
        from?: string;
        from_user_id?: string;
        type?: string;
        text?: { body?: string };
      }[]) {
        if (m.type !== 'text' || !m.text?.body) continue;
        if (typeof m.from === 'string' && m.from.trim()) {
          out.push({
            id: m.id ?? '',
            recipient: { phone: m.from.trim() },
            body: m.text.body,
          });
        } else if (typeof m.from_user_id === 'string' && m.from_user_id.trim()) {
          out.push({
            id: m.id ?? '',
            recipient: { bsuid: m.from_user_id.trim() },
            body: m.text.body,
          });
        }
      }
    }
  }
  return out;
}

/** Extracts interactive list replies (`type: "interactive"`, `interactive.type: "list_reply"`). */
export function extractPatientListReplies(body: unknown): PatientIncomingListReply[] {
  const out: PatientIncomingListReply[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string;
        from?: string;
        from_user_id?: string;
        type?: string;
        interactive?: {
          type?: string;
          list_reply?: { id?: string; title?: string };
        };
      }[]) {
        const listId = m.interactive?.list_reply?.id;
        if (
          m.type !== 'interactive' ||
          m.interactive?.type !== 'list_reply' ||
          !listId
        ) {
          continue;
        }
        const title = m.interactive?.list_reply?.title;
        if (typeof m.from === 'string' && m.from.trim()) {
          out.push({
            id: m.id ?? '',
            recipient: { phone: m.from.trim() },
            listId,
            title,
          });
        } else if (typeof m.from_user_id === 'string' && m.from_user_id.trim()) {
          out.push({
            id: m.id ?? '',
            recipient: { bsuid: m.from_user_id.trim() },
            listId,
            title,
          });
        }
      }
    }
  }
  return out;
}
