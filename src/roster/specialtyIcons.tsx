import React from "react";
import { SHAFI_SHIFA_40_DEPARTMENTS } from "./specialtyLabels";

/**
 * Department symbols from the Shafi Shifa 40-department chart.
 * Files live in public/specialty-icons/<key>.webp (160×160, navy tile).
 */
const ICON_KEYS = new Set<string>(SHAFI_SHIFA_40_DEPARTMENTS);

/** Specialties outside the 40 borrow the closest department symbol. */
const ICON_ALIASES: Record<string, string> = {
  emergency_night: "trauma_surgery", // star of life
  family_medicine: "general_medicine",
  neonatology: "pediatrics",
  dental: "oral_maxillofacial",
  pain_management: "anesthesiology",
  pathology: "hematology",
  clinical_nutrition: "gastroenterology",
  speech_therapy: "ent",
};

let resolveUrl = (key: string) => `/specialty-icons/${key}.webp`;

/** Change where icons load from, e.g. a CDN, or inline data for offline previews. */
export function configureSpecialtyIcons(resolver: (iconKey: string) => string): void {
  resolveUrl = resolver;
}

export function specialtyIconKey(specialty: string): string | null {
  const key = specialty.toLowerCase();
  if (ICON_KEYS.has(key)) return key;
  return ICON_ALIASES[key] ?? null;
}

export function specialtyIconUrl(specialty: string): string | null {
  const key = specialtyIconKey(specialty);
  return key ? resolveUrl(key) : null;
}

/** Decorative: the specialty name is always written next to it, so screen readers skip it. */
export function SpecialtyIcon(props: { specialty: string; className?: string; size?: number | string }) {
  const url = specialtyIconUrl(props.specialty);
  if (!url) return null;
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={props.className}
      width={typeof props.size === "number" ? props.size : undefined}
      height={typeof props.size === "number" ? props.size : undefined}
      style={typeof props.size === "string" ? { width: props.size, height: props.size } : undefined}
    />
  );
}
