import React from 'react';
import type { EvaluatedRosterCard } from './evaluateHourlyRoster';
import { formatMinutesTo12h } from './formatTime';
import { STATUS_LABEL, statusKindForCard } from './ClinicalStatusBadge';
import { specialtyLabel } from './specialtyLabels';
import { pickVisitFacts } from '../shared/doctorFields';

export const SITE_URL = 'https://shafishifa.com';

/**
 * The message a patient sends the family: who, which department, honest status, timing, fee (only if the
 * clinic gave one), the reception number, the map pin and a link back to the same department.
 * English and Urdu together, because families read both.
 */
export function buildFamilyShareMessage(card: EvaluatedRosterCard, opts: { siteUrl?: string } = {}): string {
  const kind = statusKindForCard(card);
  const status = STATUS_LABEL[kind];
  const facts = pickVisitFacts(card.doctor as unknown as Record<string, unknown>);
  const timing = `${formatMinutesTo12h(card.effective_start_minutes)} – ${formatMinutesTo12h(card.effective_end_minutes)}`;
  const link = `${opts.siteUrl ?? SITE_URL}/live-gujranwala?specialty=${encodeURIComponent(card.specialty)}`;
  const lines = [
    'Shafi Shifa · شافی شفا',
    `${card.doctor.full_name}${card.doctor.credentials.length ? ` (${card.doctor.credentials.join(', ')})` : ''}`,
    `${specialtyLabel(card.specialty, 'en')} · ${specialtyLabel(card.specialty, 'ur')}`,
    `${status.en} · ${status.ur}`,
    `${card.facility.facility_name}, ${card.facility.area_or_uc}`,
    `Timing / اوقات: ${timing} PKT`,
  ];
  if (facts.feePkr !== undefined) lines.push(`Fee / فیس: Rs. ${facts.feePkr.toLocaleString('en-PK')}`);
  if (card.doctor.phone_public) lines.push(`Reception / ریسیپشن: ${card.doctor.phone_public}`);
  if (card.facility.maps_url) lines.push(`Map / نقشہ: ${card.facility.maps_url}`);
  lines.push(link);
  lines.push('Emergency / ایمرجنسی: 1122');
  return lines.join('\n');
}

export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** WhatsApp and the phone's own share sheet, with the same message. */
export function FamilyTriageShareCard({ card, lang = 'en' }: { card: EvaluatedRosterCard; lang?: 'en' | 'ur' }) {
  const text = buildFamilyShareMessage(card);
  const ur = lang === 'ur';
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const btn: React.CSSProperties = {
    minHeight: 44,
    borderRadius: 12,
    padding: '0.6rem 0.9rem',
    fontWeight: 700,
    textAlign: 'center',
    border: '1.5px solid var(--border-hairline)',
    background: 'var(--bg-surface-alt)',
    color: 'var(--text-primary)',
  };
  return (
    <div data-testid="family-share" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <a href={whatsappShareUrl(text)} target="_blank" rel="noopener noreferrer" style={btn}>
        {ur ? 'گھر والوں کو واٹس ایپ کریں' : 'Send to family on WhatsApp'}
      </a>
      {canShare && (
        <button type="button" style={btn} onClick={() => navigator.share({ title: card.doctor.full_name, text }).catch(() => {})}>
          {ur ? 'شیئر کریں' : 'Share'}
        </button>
      )}
    </div>
  );
}
