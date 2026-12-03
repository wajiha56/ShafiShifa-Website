import React from 'react';
import zonesData from '../data/zones.json';
import type { EvaluatedRosterCard } from './evaluateHourlyRoster';
import { statusKindForCard } from './ClinicalStatusBadge';

interface Zone {
  slug: string;
  nameEn: string;
  segment: string;
  lat: number;
  lng: number;
}
const ZONES = zonesData as Zone[];

/**
 * Pinned above routine clinic listings whenever the words typed or spoken can mean an emergency
 * (resolveClinicalAliases().urgentRedFlag). It does not judge how serious anything is: it only makes sure
 * Rescue 1122 and the emergency departments are the first thing on screen, in case it is urgent.
 */
export function EmergencyCircuitBreaker({
  active,
  lang = 'en',
  onShowEmergencyCover,
}: {
  active: boolean;
  lang?: 'en' | 'ur';
  /** Filters the listing to 24/7 emergency cover. */
  onShowEmergencyCover?: () => void;
}) {
  if (!active) return null;
  const ur = lang === 'ur';
  return (
    <div
      role="alert"
      data-testid="emergency-circuit-breaker"
      dir={ur ? 'rtl' : 'ltr'}
      style={{
        border: '2px solid var(--status-emergency-fg)',
        background: 'var(--status-emergency-bg)',
        color: 'var(--status-emergency-fg)',
        borderRadius: 14,
        padding: '0.9rem 1rem',
        display: 'grid',
        gap: '0.6rem',
      }}
    >
      <p style={{ margin: 0, fontWeight: 700 }} lang={lang}>
        {ur
          ? 'اگر یہ ابھی ہو رہا ہے تو انتظار نہ کریں: ریسکیو 1122 پر کال کریں یا قریبی ایمرجنسی جائیں۔'
          : 'If this is happening now, do not wait: call Rescue 1122 or go to the nearest emergency department.'}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <a
          href="tel:1122"
          style={{
            background: 'var(--status-emergency-fg)',
            color: '#fff',
            borderRadius: 10,
            padding: '0.6rem 1rem',
            fontWeight: 800,
            minHeight: 44,
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          ✚ {ur ? '1122 پر کال کریں' : 'Call 1122'}
        </a>
        {onShowEmergencyCover && (
          <button
            type="button"
            onClick={onShowEmergencyCover}
            style={{
              border: '1.5px solid var(--status-emergency-fg)',
              background: 'transparent',
              color: 'inherit',
              borderRadius: 10,
              padding: '0.6rem 1rem',
              fontWeight: 700,
              minHeight: 44,
            }}
          >
            {ur ? '24 گھنٹے ایمرجنسی کور دکھائیں' : 'Show 24/7 emergency cover'}
          </button>
        )}
      </div>
      <p style={{ margin: 0, fontSize: '0.8rem' }} lang={lang}>
        {ur ? 'یہ تشخیص نہیں ہے۔' : 'This is not a diagnosis.'}
      </p>
    </div>
  );
}

/** Great-circle distance in km. */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const norm = (s: string) => s.trim().toLowerCase();

/** The zone (zones.json) for an area name or slug, or undefined. */
export function findZone(area: string, zones: Zone[] = ZONES): Zone | undefined {
  const a = norm(area);
  return zones.find((z) => norm(z.slug) === a || norm(z.nameEn) === a);
}

function cardPoint(c: EvaluatedRosterCard, zones: Zone[]): { lat: number; lng: number; segment?: string } | null {
  const zone = findZone(c.facility.area_or_uc, zones);
  if (typeof c.facility.lat === 'number' && typeof c.facility.lng === 'number') {
    return { lat: c.facility.lat, lng: c.facility.lng, segment: zone?.segment };
  }
  return zone ? { lat: zone.lat, lng: zone.lng, segment: zone.segment } : null;
}

export interface NearestFallbackDoctor {
  card: EvaluatedRosterCard;
  distanceKm: number;
  sameSegment: boolean;
}

/**
 * When an area or specialty has nobody listed, offer up to `limit` clinicians who really are available: a
 * desk-confirmed sitting or emergency cover. Same segment (East, West, North) first, then by distance.
 * Cards whose area isn't in zones.json and have no map pin are skipped rather than guessed.
 */
export function resolveNearestFallbackDoctors(params: {
  cards: EvaluatedRosterCard[];
  area: string;
  specialty?: string | null;
  limit?: number;
  zones?: Zone[];
}): NearestFallbackDoctor[] {
  const zones = params.zones ?? ZONES;
  const origin = findZone(params.area, zones);
  if (!origin) return [];
  const eligible = params.cards.filter((c) => {
    const k = statusKindForCard(c);
    if (k !== 'live' && k !== 'emergency') return false;
    if (params.specialty && c.specialty !== params.specialty && k !== 'emergency') return false;
    return norm(c.facility.area_or_uc) !== norm(origin.nameEn);
  });
  const seen = new Set<string>();
  return eligible
    .map((card) => {
      const p = cardPoint(card, zones);
      return p ? { card, distanceKm: haversineKm(origin, p), sameSegment: p.segment === origin.segment } : null;
    })
    .filter((x): x is NearestFallbackDoctor => x !== null)
    .sort((a, b) => Number(b.sameSegment) - Number(a.sameSegment) || a.distanceKm - b.distanceKm)
    .filter((x) => (seen.has(x.card.shift_id) ? false : (seen.add(x.card.shift_id), true)))
    .slice(0, params.limit ?? 3);
}
