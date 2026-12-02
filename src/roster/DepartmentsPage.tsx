import React, { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DoctorProfile,
  evaluateHourlyRoster,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { filterRosterCards } from "./buildLiveCityView";
import { useLiveGujranwalaRoster } from "./useLiveGujranwalaRoster";
import { isMandatory24x7, MEDICAL_DEPARTMENTS, medicalLabel, RosterLang, specialtyLabel, SURGICAL_DEPARTMENTS } from "./specialtyLabels";
import { SpecialtyIcon } from "./specialtyIcons";

const T = {
  en: {
    title: "40 medical & surgical departments",
    sub: "Tap a department to see which of its doctors are sitting in Gujranwala right now.",
    medical: "Medical & diagnostic",
    surgical: "Surgical",
    onDuty: (n: number) => `${n} on duty now`,
    arriving: (n: number) => `${n} arriving soon`,
    none: "No one listed right now",
    loading: "Checking…",
    lang: "اردو",
    note: "Timings come from the clinics and can change. In an emergency call 1122.",
  },
  ur: {
    title: "۴۰ طبی و جراحی شعبے",
    sub: "کسی شعبے پر ٹیپ کریں اور دیکھیں کہ اس وقت گوجرانوالہ میں اس کے کون سے ڈاکٹر بیٹھے ہیں۔",
    medical: "طبی و تشخیصی",
    surgical: "جراحی",
    onDuty: (n: number) => `${n} اس وقت ڈیوٹی پر`,
    arriving: (n: number) => `${n} جلد آ رہے ہیں`,
    none: "اس وقت کوئی دستیاب نہیں",
    loading: "دیکھا جا رہا ہے…",
    lang: "English",
    note: "اوقات کلینک بھیجتے ہیں اور بدل سکتے ہیں۔ ایمرجنسی میں 1122 پر کال کریں۔",
  },
};

export interface DepartmentCount {
  onDuty: number;
  arriving: number;
}

export function countByDepartment(params: {
  now: Date;
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides: LiveStatusOverride[];
  nightCoverStates: NightCoverStateInput[];
}): Record<string, DepartmentCount> {
  const out: Record<string, DepartmentCount> = {};
  for (const c of filterRosterCards(evaluateHourlyRoster(params))) {
    const n = (out[c.specialty] ??= { onDuty: 0, arriving: 0 });
    if (c.roster_state === "arriving_soon") n.arriving += 1;
    else n.onDuty += 1;
  }
  return out;
}

export interface DepartmentsViewProps {
  counts: Record<string, DepartmentCount> | null; // null while loading
  initialLang?: RosterLang;
  /** Where a department links to. Default: the live page filtered to it. */
  hrefFor?: (specialty: string) => string;
}

export function DepartmentsView({ counts, initialLang = "en", hrefFor }: DepartmentsViewProps) {
  const [lang, setLang] = useState<RosterLang>(initialLang);
  const t = T[lang];
  const href = hrefFor ?? ((s: string) => `/live-gujranwala?specialty=${encodeURIComponent(s)}`);

  const section = (title: string, keys: readonly string[]) => (
    <section className="ssl-dept-section" aria-label={title}>
      <h2>{title}</h2>
      <ul className="ssl-dept-grid">
        {keys.map((key) => {
          const n = counts?.[key];
          const status = !counts
            ? t.loading
            : n && n.onDuty
              ? t.onDuty(n.onDuty) + (n.arriving ? ` · ${t.arriving(n.arriving)}` : "")
              : n && n.arriving
                ? t.arriving(n.arriving)
                : t.none;
          const state = !counts ? "loading" : n?.onDuty ? "now" : n?.arriving ? "soon" : "none";
          return (
            <li key={key}>
              <a className={`ssl-dept ssl-dept--${state}`} href={href(key)} data-route="">
                <SpecialtyIcon specialty={key} className="ssl-dept-icon" />
                <span className="ssl-dept-text">
                  <span className="ssl-dept-name">
                    {specialtyLabel(key, lang)}
                    {isMandatory24x7(key) && <span className="ssl-tag24">24/7</span>}
                  </span>
                  <span className="ssl-dept-med">{medicalLabel(key, lang)}</span>
                  {lang === "en" && <span className="ssl-dept-ur" lang="ur">{specialtyLabel(key, "ur")}</span>}
                  <span className="ssl-dept-status">{status}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <div className="ssl-root" lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}>
      <div className="ssl-wrap">
        <header className="ssl-head">
          <div className="ssl-brand">
            <span className="ssl-brand-en">Shafi Shifa</span>
            <span className="ssl-brand-ur" lang="ur">شافی شفا</span>
          </div>
          <div className="ssl-head-right">
            <a className="ssl-dept-livelink" href="/live-gujranwala"><span className="ssl-live"><span className="ssl-live-dot" />LIVE</span></a>
            <button type="button" className="ssl-lang" onClick={() => setLang(lang === "en" ? "ur" : "en")}>{t.lang}</button>
          </div>
        </header>
        <section className="ssl-intro">
          <h1>{t.title}</h1>
          <p>{t.sub}</p>
        </section>
        {section(t.medical, MEDICAL_DEPARTMENTS)}
        {section(t.surgical, SURGICAL_DEPARTMENTS)}
        <p className="ssl-dept-note">{t.note}</p>
      </div>
    </div>
  );
}

/** Route: /departments */
export function DepartmentsPage({ supabase, initialLang }: { supabase: SupabaseClient; initialLang?: RosterLang }) {
  const live = useLiveGujranwalaRoster({ supabase });
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const counts = useMemo(
    () =>
      live.loading
        ? null
        : countByDepartment({
            now,
            doctors: live.doctors,
            facilities: live.facilities,
            shifts: live.shifts,
            overrides: live.overrides,
            nightCoverStates: live.nightCoverStates,
          }),
    [live.loading, now, live.doctors, live.facilities, live.shifts, live.overrides, live.nightCoverStates]
  );
  return <DepartmentsView counts={counts} initialLang={initialLang} />;
}

export default DepartmentsPage;
