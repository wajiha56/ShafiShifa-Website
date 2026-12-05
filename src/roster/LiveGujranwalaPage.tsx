import React, { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DoctorProfile,
  EvaluatedRosterCard,
  evaluateHourlyRoster,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { useLiveGujranwalaRoster } from "./useLiveGujranwalaRoster";
import {
  buildLiveFeed,
  computeLiveCityStats,
  filterRosterCards,
  findEmergencyCover,
  groupCardsByDepartment,
  listConsultants,
  LiveFeedItem,
} from "./buildLiveCityView";
import { isMandatory24x7, medicalLabel, RosterLang, specialtyLabel } from "./specialtyLabels";
import { buildMandatoryRelays, DepartmentRelay } from "./coverage24x7";
import { formatMinutesTo12h } from "./formatTime";
import { SpecialtyIcon } from "./specialtyIcons";
import { useNetworkStatus } from "../lib/registerSw";
import { ClinicalStatusBadge, statusKindForCard } from "./ClinicalStatusBadge";
import { EmergencyCircuitBreaker, resolveNearestFallbackDoctors } from "./TriageSafetyGuards";
import { DoctorDetailSheet } from "./DoctorDetailSheet";
import { readRecentDoctors, rememberRecentDoctor, type RecentDoctor } from "../lib/recentDoctors";
import { DoorstepTruthBanner } from "./DoorstepTruthBanner";
import { PreVisitPredictabilityBadges } from "./PreVisitPredictabilityBadges";
import { recordDoorstepIntent } from "../lib/doorstepTruth";
import { resolveClinicalAliases } from "../data/searchAliases";
import { useClinicalVoiceSearch } from "../hooks/useClinicalVoiceSearch";

export type LiveView = "departments" | "consultants";

const T = {
  en: {
    live: "LIVE",
    title: "Who is sitting where in Gujranwala, right now",
    sub: "Updated by clinic desks over WhatsApp.",
    onDuty: "listed for now (usual hours or confirmed)",
    arriving: "arriving within 3 hours",
    late: "running late or replaced",
    areas: "areas covered",
    area: "Area",
    search: "Search consultant, department or area",
    searchPh: "e.g. child specialist, Model Town",
    all: "All",
    nowOnly: "On duty now",
    allAreas: "All areas",
    viewLabel: "View",
    viewDepartments: "Departmental view",
    viewConsultants: "Consultant view",
    erTitle: "Emergency consultant on call now",
    erSub: "Day and night, including late hours, from the live roster.",
    erNone: "No emergency consultant is listed on the roster right now.",
    erNext: (name: string, when: string) => `Next: ${name} from ${when}.`,
    erUrgent: "If it is urgent, go to the nearest emergency department or call 1122.",
    t24Title: "24-hour departments",
    t24Sub: "Consultants at different hospitals take turns, so these stay covered day and night.",
    t24Now: "Now",
    t24Next: "Next",
    t24Gap: "No consultant listed",
    t24From: (time: string) => `from ${time}`,
    t24Until: (time: string) => `until ${time}`,
    t24Ok: "Covered all 24 hours",
    t24Missing: (h: string) => `${h} without cover in the next 24 hours`,
    t24NoneAll: "No consultant listed for the next 24 hours",
    hours: (h: number, m: number) => (h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`),
    tag24: "24/7",
    until: (t: string) => `until ${t}`,
    consultants: (n: number) => `${n} consultant${n === 1 ? "" : "s"}`,
    feed: "Live updates",
    streaming: "STREAMING",
    feedEmpty: "No changes yet today. Everyone is on their normal timing.",
    feedFoot: "Patient details are never shown here.",
    empty: "No consultant matches right now. Try another area or department.",
    loading: "Loading the live Gujranwala roster…",
    sitting: "Sitting now",
    night: "Night cover",
    inMin: (m: number) => (m >= 60 ? `In ${Math.floor(m / 60)} h ${m % 60} min` : `In ${m} min`),
    delayed: (m: number) => `Delayed +${m} min`,
    covering: (name: string) => `Covering for ${name}`,
    call: "Call",
    map: "Map",
    lastSync: "Last updated",
    offline: "Can't reach the server. Showing the last update.",
    offlineCopy: (time: string) => `No signal. This is the roster saved on this phone at ${time}. Call before you go.`,
    lang: "اردو",
    soonUsual: (m: number) => (m >= 60 ? `Usual hours: in ${Math.floor(m / 60)} h ${m % 60} min` : `Usual hours: in ${m} min`),
    nearestTitle: "Nobody is listed in this area right now. Confirmed nearby:",
    nearestNone: "Nobody nearby is confirmed right now either. In an emergency call 1122.",
    km: (k: number) => `${k.toFixed(1)} km`,
    voice: "Speak",
    listening: "Listening…",
    showAll: (n: number) => `Show all ${n}`,
    details: "Details",
    feedText: (f: LiveFeedItem) =>
      f.kind === "delayed"
        ? `${f.doctorName} running ${f.delayMinutes} min late`
        : f.kind === "sitting"
          ? `${f.doctorName} is sitting now`
          : f.coveringDoctorName
            ? `${f.doctorName} not available. ${f.coveringDoctorName} covering`
            : `${f.doctorName} not available today`,
  },
  ur: {
    live: "لائیو",
    title: "گوجرانوالہ میں اس وقت کون کہاں بیٹھا ہے",
    sub: "کلینک ریسیپشن واٹس ایپ کے ذریعے اپڈیٹ کرتا ہے۔",
    onDuty: "اس وقت کے لیے درج (معمول یا تصدیق شدہ)",
    arriving: "تین گھنٹوں میں آ رہے ہیں",
    late: "تاخیر یا متبادل ڈاکٹر",
    areas: "علاقے",
    area: "علاقہ",
    search: "کنسلٹنٹ، شعبہ یا علاقہ تلاش کریں",
    searchPh: "مثلاً بچوں کا ڈاکٹر، ماڈل ٹاؤن",
    all: "سب",
    nowOnly: "ابھی ڈیوٹی پر",
    allAreas: "تمام علاقے",
    viewLabel: "انداز",
    viewDepartments: "شعبہ وار",
    viewConsultants: "کنسلٹنٹ وار",
    erTitle: "اس وقت ایمرجنسی کنسلٹنٹ",
    erSub: "دن رات، رات گئے بھی، لائیو روسٹر کے مطابق۔",
    erNone: "اس وقت روسٹر پر کوئی ایمرجنسی کنسلٹنٹ درج نہیں۔",
    erNext: (name: string, when: string) => `اگلے: ${name}، ${when} سے۔`,
    erUrgent: "فوری ضرورت ہو تو قریبی ایمرجنسی جائیں یا 1122 پر کال کریں۔",
    t24Title: "چوبیس گھنٹے کھلے شعبے",
    t24Sub: "مختلف ہسپتالوں کے کنسلٹنٹ باری باری ڈیوٹی دیتے ہیں، اس لیے یہ شعبے دن رات کھلے رہتے ہیں۔",
    t24Now: "ابھی",
    t24Next: "اس کے بعد",
    t24Gap: "کوئی کنسلٹنٹ درج نہیں",
    t24From: (time: string) => `${time} سے`,
    t24Until: (time: string) => `${time} تک`,
    t24Ok: "پورے چوبیس گھنٹے کور",
    t24Missing: (h: string) => `اگلے چوبیس گھنٹوں میں ${h} کور نہیں`,
    t24NoneAll: "اگلے چوبیس گھنٹوں کے لیے کوئی کنسلٹنٹ درج نہیں",
    hours: (h: number, m: number) => (h && m ? `${h} گھنٹے ${m} منٹ` : h ? `${h} گھنٹے` : `${m} منٹ`),
    tag24: "24/7",
    until: (t: string) => `${t} تک`,
    consultants: (n: number) => `${n} کنسلٹنٹ`,
    feed: "تازہ ترین اپڈیٹس",
    streaming: "لائیو",
    feedEmpty: "آج ابھی تک کوئی تبدیلی نہیں۔ سب ڈاکٹر اپنے معمول کے وقت پر ہیں۔",
    feedFoot: "یہاں کبھی مریض کی معلومات نہیں دکھائی جاتیں۔",
    empty: "اس وقت کوئی کنسلٹنٹ نہیں ملا۔ کوئی اور علاقہ یا شعبہ آزمائیں۔",
    loading: "لائیو روسٹر لوڈ ہو رہا ہے…",
    sitting: "ابھی بیٹھے ہیں",
    night: "رات کی کور",
    inMin: (m: number) => (m >= 60 ? `${Math.floor(m / 60)} گھنٹے ${m % 60} منٹ میں` : `${m} منٹ میں`),
    delayed: (m: number) => `${m} منٹ تاخیر`,
    covering: (name: string) => `${name} کی جگہ`,
    call: "کال",
    map: "نقشہ",
    lastSync: "آخری اپڈیٹ",
    offline: "سرور سے رابطہ نہیں ہو رہا۔ آخری معلومات دکھائی جا رہی ہیں۔",
    offlineCopy: (time: string) => `سگنل نہیں ہے۔ یہ اس فون پر ${time} بجے محفوظ کیا گیا روسٹر ہے۔ جانے سے پہلے کال کر لیں۔`,
    lang: "English",
    soonUsual: (m: number) => (m >= 60 ? `معمول کے اوقات: ${Math.floor(m / 60)} گھنٹے ${m % 60} منٹ میں` : `معمول کے اوقات: ${m} منٹ میں`),
    nearestTitle: "اس علاقے میں اس وقت کوئی درج نہیں۔ قریب تصدیق شدہ:",
    nearestNone: "قریب بھی اس وقت کوئی تصدیق شدہ نہیں۔ ایمرجنسی میں 1122 پر کال کریں۔",
    km: (k: number) => `${k.toFixed(1)} کلومیٹر`,
    voice: "بول کر تلاش",
    listening: "سن رہا ہے…",
    showAll: (n: number) => `سب ${n} دکھائیں`,
    details: "تفصیل",
    feedText: (f: LiveFeedItem) =>
      f.kind === "delayed"
        ? `${f.doctorName} ${f.delayMinutes} منٹ تاخیر سے`
        : f.kind === "sitting"
          ? `${f.doctorName} ابھی بیٹھے ہیں`
          : f.coveringDoctorName
            ? `${f.doctorName} دستیاب نہیں۔ ${f.coveringDoctorName} ان کی جگہ`
            : `${f.doctorName} آج دستیاب نہیں`,
  },
};

type Strings = (typeof T)["en"];

function pktTime(d: Date): string {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function pktDate(d: Date): string {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/**
 * Honest status: only a desk confirmation today is "live". A sitting that only the usual timetable predicts
 * shows "Usual Hours — Call to Confirm", never "Live" or "Open now".
 */
function StatusBadge({ c, t, lang }: { c: EvaluatedRosterCard; t: Strings; lang: RosterLang }) {
  const kind = statusKindForCard(c);
  let label: string | undefined;
  if (c.is_delayed) label = t.delayed(c.delay_minutes);
  else if (c.roster_state === "arriving_soon") label = t.soonUsual(c.minutes_until_start);
  else if (kind === "emergency") label = t.night;
  return <ClinicalStatusBadge kind={c.is_delayed ? "live" : kind} lang={lang} label={label} updatedAt={kind === "live" || c.is_delayed ? c.confirmed_at : undefined} />;
}

const windowText = (c: EvaluatedRosterCard) =>
  `${formatMinutesTo12h(c.effective_start_minutes)} – ${formatMinutesTo12h(c.effective_end_minutes)}`;

const intent = (c: EvaluatedRosterCard, action: "call" | "directions") =>
  recordDoorstepIntent({ shiftId: c.shift_id, doctorId: c.doctor.doctor_id, doctorName: c.doctor.full_name, facilityId: c.facility.facility_id, action });

function Actions({ c, t, onOpen }: { c: EvaluatedRosterCard; t: Strings; onOpen?: (c: EvaluatedRosterCard) => void }) {
  return (
    <div className="ssl-doc-actions">
      <a href={telHref(c.doctor.phone_public)} onClick={() => intent(c, "call")}>{t.call}</a>
      <a href={c.facility.maps_url} target="_blank" rel="noopener noreferrer" onClick={() => intent(c, "directions")}>{t.map}</a>
      {onOpen && <button type="button" onClick={() => onOpen(c)}>{t.details}</button>}
    </div>
  );
}

/** One row inside a department panel. */
function DepartmentRow({ c, t, lang, onOpen }: { c: EvaluatedRosterCard; t: Strings; lang: RosterLang; onOpen: (c: EvaluatedRosterCard) => void }) {
  return (
    <li className="ssl-doc">
      <div className="ssl-doc-top">
        <div className="ssl-doc-who">
          <span className="ssl-doc-name">{c.doctor.full_name}</span>
          <span className="ssl-doc-meta">{c.doctor.credentials.join(", ")} · {windowText(c)}</span>
          <span className="ssl-doc-meta">{c.facility.facility_name} · {c.facility.area_or_uc}</span>
          {c.is_reliever_covering && c.relieved_doctor_name && (
            <span className="ssl-doc-meta">{t.covering(c.relieved_doctor_name)}</span>
          )}
          <PreVisitPredictabilityBadges doctor={c.doctor} facility={c.facility} lang={lang} />
        </div>
        <StatusBadge c={c} t={t} lang={lang} />
      </div>
      <Actions c={c} t={t} onOpen={onOpen} />
    </li>
  );
}

/** One card in the consultant view. */
function ConsultantCard({ c, t, lang, onOpen }: { c: EvaluatedRosterCard; t: Strings; lang: RosterLang; onOpen: (c: EvaluatedRosterCard) => void }) {
  return (
    <li className="ssl-cons">
      <div className="ssl-doc-top">
        <SpecialtyIcon specialty={c.specialty} className="ssl-icon" />
        <div className="ssl-doc-who">
          <span className="ssl-cons-name">{c.doctor.full_name}</span>
          <span className="ssl-doc-meta">{c.doctor.credentials.join(", ")}</span>
          <span className="ssl-cons-spec">{specialtyLabel(c.specialty, lang)}</span>
        </div>
        <StatusBadge c={c} t={t} lang={lang} />
      </div>
      <div className="ssl-cons-where">
        <span>{c.facility.facility_name} · {c.facility.area_or_uc}</span>
        <span className="ssl-cons-time">{windowText(c)}</span>
        {c.is_reliever_covering && c.relieved_doctor_name && <span>{t.covering(c.relieved_doctor_name)}</span>}
      </div>
      <PreVisitPredictabilityBadges doctor={c.doctor} facility={c.facility} lang={lang} />
      <Actions c={c} t={t} onOpen={onOpen} />
    </li>
  );
}

const hoursText = (min: number, t: Strings) => t.hours(Math.floor(min / 60), Math.round(min % 60));

function RelayCell({ seg, t, label, isNow }: { seg: DepartmentRelay["now"] | null; t: Strings; label: string; isNow: boolean }) {
  if (!seg)
    return (
      <div className="ssl-relay-cell ssl-relay-cell--gap">
        <span className="ssl-relay-label">{label}</span>
        <span className="ssl-relay-name">{t.t24NoneAll}</span>
      </div>
    );
  const time = isNow ? t.t24Until(pktTime(new Date(seg.endMs))) : t.t24From(pktTime(new Date(seg.startMs)));
  return (
    <div className={seg.doctor ? "ssl-relay-cell" : "ssl-relay-cell ssl-relay-cell--gap"}>
      <span className="ssl-relay-label">{label}</span>
      {seg.doctor ? (
        <>
          <span className="ssl-relay-name">{seg.doctor.full_name}</span>
          <span className="ssl-doc-meta">{seg.facility?.facility_name}{seg.facility ? ` · ${seg.facility.area_or_uc}` : ""}</span>
        </>
      ) : (
        <span className="ssl-relay-name">{t.t24Gap}</span>
      )}
      <span className="ssl-relay-time">{time}</span>
    </div>
  );
}

function RelayBoard({ relays, t, lang }: { relays: DepartmentRelay[]; t: Strings; lang: RosterLang }) {
  return (
    <section className="ssl-relay" aria-labelledby="ssl-relay-title">
      <div className="ssl-relay-head">
        <h2 id="ssl-relay-title">{t.t24Title}</h2>
        <p>{t.t24Sub}</p>
      </div>
      <ul>
        {relays.map((r) => (
          <li key={r.specialty} className="ssl-relay-row">
            <div className="ssl-relay-dept">
              <SpecialtyIcon specialty={r.specialty} className="ssl-icon" />
              <span className="ssl-dept-head-text">
                <span className="ssl-relay-dept-name">{specialtyLabel(r.specialty, lang)}</span>
                <span className={r.fullyCovered ? "ssl-relay-ok" : "ssl-relay-missing"}>
                  {r.fullyCovered ? t.t24Ok : t.t24Missing(hoursText(r.gapMinutes, t))}
                </span>
              </span>
            </div>
            <RelayCell seg={r.now} t={t} label={t.t24Now} isNow />
            <RelayCell seg={r.next} t={t} label={t.t24Next} isNow={false} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface LiveGujranwalaViewProps {
  now: Date;
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides: LiveStatusOverride[];
  nightCoverStates: NightCoverStateInput[];
  lastSyncedAt?: Date | null;
  /** The roster shown is the phone's saved copy (no signal). */
  fromOfflineCopy?: boolean;
  syncError?: string | null;
  loading?: boolean;
  initialLang?: RosterLang;
  /** Open with one department selected, e.g. from /departments. */
  initialSpecialty?: string | null;
  initialView?: LiveView;
  /** Called when the visitor switches view (e.g. to keep ?view= in the URL). */
  onViewChange?: (view: LiveView) => void;
  /** On the home page: show only this many consultants, with a "Show all" button. */
  compactInitialCount?: number;
}

/** Pure view: no data fetching. Use this for tests, previews or SSR. */
export function LiveGujranwalaView(props: LiveGujranwalaViewProps) {
  const [lang, setLang] = useState<RosterLang>(props.initialLang ?? "en");
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState<string | null>(props.initialSpecialty ?? null);
  const [area, setArea] = useState<string | null>(null);
  const [onlyNow, setOnlyNow] = useState(false);
  const [view, setView] = useState<LiveView>(props.initialView ?? "departments");
  const [openCard, setOpenCard] = useState<EvaluatedRosterCard | null>(null);
  const [recent, setRecent] = useState<RecentDoctor[]>(() => (typeof window === "undefined" ? [] : readRecentDoctors()));
  useEffect(() => {
    if (openCard) setRecent(rememberRecentDoctor({ doctorId: openCard.doctor.doctor_id, name: openCard.doctor.full_name }));
  }, [openCard]);
  const [expanded, setExpanded] = useState(false);
  const t = T[lang];
  // On the home page (compactInitialCount): no page header, 24-hour board or feed, just the roster itself.
  const compact = Boolean(props.compactInitialCount);
  const aliasInfo = useMemo(() => resolveClinicalAliases(search), [search]);
  const voice = useClinicalVoiceSearch({ lang, onTranscript: (text) => setSearch(text) });

  const grouped = useMemo(
    () =>
      evaluateHourlyRoster({
        now: props.now,
        doctors: props.doctors,
        facilities: props.facilities,
        shifts: props.shifts,
        overrides: props.overrides,
        nightCoverStates: props.nightCoverStates,
      }),
    [props.now, props.doctors, props.facilities, props.shifts, props.overrides, props.nightCoverStates]
  );

  const allCards = useMemo(() => filterRosterCards(grouped), [grouped]);
  const stats = computeLiveCityStats(allCards);
  const emergency = findEmergencyCover(allCards);
  const relays = useMemo(
    () =>
      buildMandatoryRelays(props.now, {
        shifts: props.shifts,
        doctors: props.doctors,
        facilities: props.facilities,
        overrides: props.overrides,
      }),
    [props.now, props.shifts, props.doctors, props.facilities, props.overrides]
  );
  const visibleCards = filterRosterCards(grouped, { search, specialty, area, onlyNow, aliasSpecialties: aliasInfo.specialties });
  const nearest =
    area && visibleCards.length === 0 ? resolveNearestFallbackDoctors({ cards: allCards, area, specialty }) : [];
  const compactLimit = props.compactInitialCount && !expanded ? props.compactInitialCount : Infinity;
  const departments = groupCardsByDepartment(visibleCards);
  const consultants = listConsultants(visibleCards);
  const specialties = groupCardsByDepartment(allCards)
    .map((g) => g.specialty)
    .concat(specialty && !allCards.some((c) => c.specialty === specialty) ? [specialty] : []);
  const areaNames = [...new Set(allCards.map((c) => c.facility.area_or_uc))].sort();
  const feed = buildLiveFeed({
    overrides: props.overrides,
    shifts: props.shifts,
    doctors: props.doctors,
    facilities: props.facilities,
  });

  const switchView = (v: LiveView) => {
    setView(v);
    props.onViewChange?.(v);
  };

  return (
    <div className="ssl-root" data-clinical-zone="true" lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}>
      <div className="ssl-wrap">
        <DoorstepTruthBanner lang={lang} />
        {!compact && <header className="ssl-head">
          <div className="ssl-brand">
            <span className="ssl-brand-en">Shafi Shifa</span>
            <span className="ssl-brand-ur" lang="ur">شافی شفا</span>
          </div>
          <div className="ssl-head-right">
            <span className="ssl-live" aria-live="off"><span className="ssl-live-dot" />{t.live}</span>
            <span className="ssl-clock">{pktDate(props.now)} · {pktTime(props.now)} PKT</span>
            <button type="button" className="ssl-lang" onClick={() => setLang(lang === "en" ? "ur" : "en")}>
              {t.lang}
            </button>
          </div>
        </header>}

        <section className="ssl-intro">
          <h1>{t.title}</h1>
          <p>
            {t.sub}
            {props.lastSyncedAt && <> {t.lastSync}: {pktTime(props.lastSyncedAt)}</>}
          </p>
          {props.fromOfflineCopy && props.lastSyncedAt ? (
            <p className="ssl-error" role="status">{t.offlineCopy(pktTime(props.lastSyncedAt))}</p>
          ) : (
            props.syncError && <p className="ssl-error" role="status">{t.offline}</p>
          )}
        </section>

        <section className={emergency.now.length ? "ssl-er" : "ssl-er ssl-er--gap"} aria-labelledby="ssl-er-title">
          <div className="ssl-er-head">
            <SpecialtyIcon specialty="emergency_night" className="ssl-er-icon" />
            <div>
              <h2 id="ssl-er-title">{t.erTitle}</h2>
              <p>{t.erSub}</p>
            </div>
          </div>
          {emergency.now.length > 0 ? (
            <ul className="ssl-er-list">
              {emergency.now.map((c) => (
                <li key={c.shift_id} className="ssl-er-card">
                  <div className="ssl-doc-who">
                    <span className="ssl-cons-name">{c.doctor.full_name}</span>
                    <span className="ssl-doc-meta">{specialtyLabel(c.specialty, lang)} · {c.doctor.credentials.join(", ")}</span>
                    <span className="ssl-doc-meta">{c.facility.facility_name} · {c.facility.area_or_uc}</span>
                    <span className="ssl-er-until">{t.until(formatMinutesTo12h(c.effective_end_minutes))}</span>
                  </div>
                  <a className="ssl-er-call" href={telHref(c.doctor.phone_public)}>{t.call}</a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ssl-er-empty" role="status">
              <p>{t.erNone}</p>
              {emergency.next && (
                <p>{t.erNext(emergency.next.doctor.full_name, formatMinutesTo12h(emergency.next.effective_start_minutes))}</p>
              )}
              <p><b>{t.erUrgent}</b></p>
            </div>
          )}
        </section>

        {!compact && props.shifts.length > 0 && <RelayBoard relays={relays} t={t} lang={lang} />}

        <section className="ssl-stats" aria-label="Summary">
          <div className="ssl-stat ssl-stat--now"><b>{stats.onDutyNow}</b><span>{t.onDuty}</span></div>
          <div className="ssl-stat ssl-stat--soon"><b>{stats.arrivingSoon}</b><span>{t.arriving}</span></div>
          <div className="ssl-stat ssl-stat--late"><b>{stats.lateOrReplaced}</b><span>{t.late}</span></div>
          <div className="ssl-stat"><b>{stats.areas}</b><span>{t.areas}</span></div>
        </section>

        <div className="ssl-views" role="tablist" aria-label={t.viewLabel}>
          <button type="button" role="tab" aria-selected={view === "departments"} onClick={() => switchView("departments")}>
            {t.viewDepartments}
          </button>
          <button type="button" role="tab" aria-selected={view === "consultants"} onClick={() => switchView("consultants")}>
            {t.viewConsultants}
          </button>
        </div>

        <section className="ssl-filters">
          <label className="ssl-search">
            {t.search}
            <input type="search" value={search} placeholder={t.searchPh} onChange={(e) => setSearch(e.target.value)} />
          </label>
          {/* Recently viewed doctors on this phone, one tap back to the same sheet (AUDIT-16) */}
          {recent.some((r) => allCards.some((c) => c.doctor.doctor_id === r.doctorId)) && (
            <div className="ssl-chips" role="group" aria-label={lang === "ur" ? "حال ہی میں دیکھے گئے ڈاکٹر" : "Recently viewed doctors"} data-testid="recent-doctors">
              {recent.map((r) => {
                const card = allCards.find((c) => c.doctor.doctor_id === r.doctorId);
                return card ? (
                  <button key={r.doctorId} type="button" className="ssl-chip" onClick={() => setOpenCard(card)}>
                    {lang === "ur" ? "حالیہ: " : "Recent: "}{r.name}
                  </button>
                ) : null;
              })}
            </div>
          )}
          {voice.supported && (
            <button type="button" className="ssl-chip" aria-pressed={voice.listening} onClick={voice.listening ? voice.stop : voice.start}>
              🎙 {voice.listening ? t.listening : t.voice}
            </button>
          )}
          <label className="ssl-select">
            {t.area}
            <select value={area ?? ""} onChange={(e) => setArea(e.target.value || null)}>
              <option value="">{t.allAreas}</option>
              {areaNames.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <div className="ssl-chips" role="group" aria-label="Department">
            <button type="button" aria-pressed={!specialty} className="ssl-chip" onClick={() => setSpecialty(null)}>{t.all}</button>
            {specialties.map((s) => (
              <button key={s} type="button" aria-pressed={specialty === s} className="ssl-chip" onClick={() => setSpecialty(specialty === s ? null : s)}>
                <SpecialtyIcon specialty={s} className="ssl-chip-icon" />
                {specialtyLabel(s, lang)}
              </button>
            ))}
            <button type="button" aria-pressed={onlyNow} className="ssl-chip" onClick={() => setOnlyNow(!onlyNow)}>{t.nowOnly}</button>
          </div>
        </section>

        <EmergencyCircuitBreaker active={aliasInfo.urgentRedFlag} lang={lang} onShowEmergencyCover={() => { setSpecialty("emergency_night"); setSearch(""); }} />

        <div className="ssl-main">
          <section className="ssl-areas" role="tabpanel" aria-label={view === "departments" ? t.viewDepartments : t.viewConsultants}>
            {visibleCards.length === 0 && (
              <p className="ssl-empty" role="status">{props.loading ? t.loading : t.empty}</p>
            )}
            {/* Card-shaped placeholders hold the space while the roster loads, so nothing jumps (AUDIT-27). */}
            {visibleCards.length === 0 && props.loading && (
              <div className="ssl-skeletons" aria-hidden="true" data-testid="roster-skeleton">
                {[0, 1, 2].map((i) => <div key={i} className="ssl-skeleton" />)}
              </div>
            )}
            {visibleCards.length === 0 && area && !props.loading && (
              <div className="ssl-nearest" data-testid="nearest-fallback">
                <p><b>{nearest.length ? t.nearestTitle : t.nearestNone}</b></p>
                {nearest.length > 0 && (
                  <ul className="ssl-cons-grid">
                    {nearest.map((n) => (
                      <li key={n.card.shift_id} className="ssl-cons">
                        <div className="ssl-doc-top">
                          <div className="ssl-doc-who">
                            <span className="ssl-cons-name">{n.card.doctor.full_name}</span>
                            <span className="ssl-doc-meta">{specialtyLabel(n.card.specialty, lang)} · {n.card.facility.facility_name} · {n.card.facility.area_or_uc} · {t.km(n.distanceKm)}</span>
                          </div>
                          <StatusBadge c={n.card} t={t} lang={lang} />
                        </div>
                        <Actions c={n.card} t={t} onOpen={setOpenCard} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {view === "departments" &&
              departments.slice(0, compactLimit === Infinity ? undefined : Math.max(1, Math.ceil(compactLimit / 2))).map((g) => (
                <article key={g.specialty} className="ssl-area">
                  <h2 className="ssl-dept-head">
                    <SpecialtyIcon specialty={g.specialty} className="ssl-icon" />
                    <span className="ssl-dept-head-text">
                      <span>
                        {specialtyLabel(g.specialty, lang)}
                        {isMandatory24x7(g.specialty) && <span className="ssl-tag24">{t.tag24}</span>}
                      </span>
                      <span className="ssl-dept-med">{medicalLabel(g.specialty, lang)}</span>
                      {lang === "en" && <span className="ssl-dept-ur" lang="ur">{specialtyLabel(g.specialty, "ur")}</span>}
                    </span>
                    <span className="ssl-dept-count">{t.consultants(g.cards.length)}</span>
                  </h2>
                  <ul>{g.cards.map((c) => <DepartmentRow key={c.shift_id} c={c} t={t} lang={lang} onOpen={setOpenCard} />)}</ul>
                </article>
              ))}

            {view === "consultants" && consultants.length > 0 && (
              <ul className="ssl-cons-grid">
                {consultants.slice(0, compactLimit).map((c) => <ConsultantCard key={c.shift_id} c={c} t={t} lang={lang} onOpen={setOpenCard} />)}
              </ul>
            )}
            {compactLimit !== Infinity && visibleCards.length > compactLimit && (
              <button type="button" className="ssl-chip" onClick={() => setExpanded(true)}>{t.showAll(visibleCards.length)}</button>
            )}
          </section>

          {!compact && <aside className="ssl-feed" aria-label={t.feed}>
            <div className="ssl-feed-head">
              <h2>{t.feed}</h2>
              <span>{t.streaming}</span>
            </div>
            {feed.length === 0 && <p className="ssl-feed-empty">{t.feedEmpty}</p>}
            <ol aria-live="polite">
              {feed.map((f) => (
                <li key={f.id}>
                  <time dateTime={f.at}>{pktTime(new Date(f.at))}</time>
                  <div>
                    <span>{t.feedText(f)}</span>
                    <small>{f.area}</small>
                  </div>
                </li>
              ))}
            </ol>
            <p className="ssl-feed-foot">{t.feedFoot}</p>
          </aside>}
        </div>
      </div>
      <DoctorDetailSheet card={openCard} onClose={() => setOpenCard(null)} lang={lang} />
    </div>
  );
}

export interface LiveGujranwalaPageProps {
  /** Browser client built with the ANON key. Never the service role key. */
  supabase: SupabaseClient;
  /** Optional fallbacks shown until Supabase answers (or if its tables are empty). */
  doctors?: DoctorProfile[];
  facilities?: FacilityLocation[];
  shifts?: ShiftRule[];
  initialLang?: RosterLang;
  pollIntervalMs?: number;
  compactInitialCount?: number;
}

function readUrlParams(): { specialty: string | null; view: LiveView } {
  if (typeof window === "undefined") return { specialty: null, view: "departments" };
  const q = new URLSearchParams(window.location.search);
  return { specialty: q.get("specialty"), view: q.get("view") === "consultants" ? "consultants" : "departments" };
}

/** Keeps ?view= in the address bar so a shared link opens the same view. */
export function writeViewToUrl(view: LiveView) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (view === "departments") url.searchParams.delete("view");
  else url.searchParams.set("view", view);
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}

/** Drop-in page: loads everything from Supabase and re-evaluates the roster every 30 seconds. */
export function LiveGujranwalaPage(props: LiveGujranwalaPageProps) {
  const live = useLiveGujranwalaRoster({
    supabase: props.supabase,
    pollIntervalMs: props.pollIntervalMs ?? 60_000,
  });
  const [now, setNow] = useState(() => new Date());
  const [initial] = useState(readUrlParams);
  const { isOffline } = useNetworkStatus();
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <LiveGujranwalaView
      now={now}
      doctors={live.doctors.length ? live.doctors : props.doctors ?? []}
      facilities={live.facilities.length ? live.facilities : props.facilities ?? []}
      shifts={live.shifts.length ? live.shifts : props.shifts ?? []}
      overrides={live.overrides}
      nightCoverStates={live.nightCoverStates}
      lastSyncedAt={live.lastSyncedAt}
      fromOfflineCopy={live.fromOfflineCopy || isOffline}
      syncError={live.error}
      loading={live.loading}
      initialLang={props.initialLang}
      initialSpecialty={initial.specialty}
      initialView={initial.view}
      onViewChange={writeViewToUrl}
      compactInitialCount={props.compactInitialCount}
    />
  );
}

export default LiveGujranwalaPage;
