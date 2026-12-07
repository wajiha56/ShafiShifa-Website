/**
 * Rule R5-B (approved by the owner on 7 Dec 2026): retire sample doctors as real providers arrive.
 * 1. Once an approved real provider exists in an area (node) and specialty, samples are hidden there.
 * 2. Once 10 real providers are approved, samples are switched off everywhere, and empty places
 *    invite providers to join instead.
 * Nothing is invented to fill the gap.
 */
export const SAMPLE_RETIRE_AT = 10;

export interface ProviderLike {
  zone: string;
  isSample?: boolean;
}

/** Samples show only while the signed manifest allows them and fewer than 10 real providers are approved. */
export function samplesAllowed(manifestAllowsSamples: boolean, approvedCount: number): boolean {
  return manifestAllowsSamples && approvedCount < SAMPLE_RETIRE_AT;
}

/** Real providers first; samples only in the areas of this specialty that no real provider covers yet. */
export function mergeWithSamples<T extends ProviderLike>(real: T[], samples: T[], allowSamples: boolean): T[] {
  if (!allowSamples) return [...real];
  const covered = new Set(real.map((p) => p.zone.trim().toLowerCase()));
  return [...real, ...samples.filter((s) => !covered.has(s.zone.trim().toLowerCase()))];
}

/** WhatsApp join link for empty places, or null while the owner has not set the support number. */
export function joinOnWhatsAppUrl(number: string | null, category = 'DOCTOR'): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(`JOIN ${category}`)}` : null;
}
