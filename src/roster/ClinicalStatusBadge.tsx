import React from 'react';

export type ClinicalStatusKind = 'live' | 'fallback' | 'offline' | 'emergency' | 'verified';

/**
 * One badge for every status a patient sees. Colour is never the only cue: each kind has its own glyph and
 * border (fallback is dashed), and the text says it in words. Colours are the AAA tokens in tokens.css.
 */
export const STATUS_STYLE: Record<ClinicalStatusKind, { glyph: string; border: 'solid' | 'dashed' }> = {
  live: { glyph: '●', border: 'solid' },
  fallback: { glyph: '◔', border: 'dashed' },
  offline: { glyph: '○', border: 'dashed' },
  emergency: { glyph: '✚', border: 'solid' },
  verified: { glyph: '✓', border: 'solid' },
};

export const STATUS_LABEL: Record<ClinicalStatusKind, { en: string; ur: string }> = {
  live: { en: 'Confirmed sitting now', ur: 'ابھی موجود، تصدیق شدہ' },
  fallback: { en: 'Usual Hours — Call to Confirm', ur: 'معمول کے اوقات — تصدیق کر لیں' },
  offline: { en: 'Saved copy — no signal', ur: 'محفوظ نقل — سگنل نہیں' },
  emergency: { en: 'Emergency cover', ur: 'ایمرجنسی کور' },
  verified: { en: 'PMDC number checked', ur: 'PMDC نمبر چیک شدہ' },
};

function pktTime(iso: string): string | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true }).format(t);
}

export function ClinicalStatusBadge({
  kind,
  lang = 'en',
  label,
  updatedAt,
}: {
  kind: ClinicalStatusKind;
  lang?: 'en' | 'ur';
  /** Replaces the standard words, e.g. "Delayed +20 min". */
  label?: string;
  /** ISO time of the update behind a live badge, shown as "updated 10:42". */
  updatedAt?: string;
}) {
  const style = STATUS_STYLE[kind];
  const text = label ?? STATUS_LABEL[kind][lang];
  const time = updatedAt ? pktTime(updatedAt) : null;
  return (
    <span
      className="ss-status"
      data-kind={kind}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35em',
        borderRadius: 999,
        padding: '0.15em 0.6em',
        fontSize: '0.75rem',
        fontWeight: 700,
        lineHeight: 1.6,
        color: `var(--status-${kind}-fg)`,
        background: `var(--status-${kind}-bg)`,
        border: `1.5px ${style.border} var(--status-${kind}-fg)`,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span aria-hidden="true">{style.glyph}</span>
      <span lang={lang}>{text}</span>
      {time && updatedAt && (
        <time dateTime={updatedAt} style={{ fontWeight: 500 }}>
          {lang === 'ur' ? `· ${time} اپڈیٹ` : `· updated ${time}`}
        </time>
      )}
    </span>
  );
}

/** Which badge a roster card gets. Only a desk confirmation today makes it "live". */
export function statusKindForCard(card: {
  roster_state: 'sitting_now' | 'arriving_soon' | 'night_early_am_cover';
  confirmed_live: boolean;
  coverage_mode?: string;
  specialty?: string;
}): ClinicalStatusKind {
  if (card.roster_state === 'night_early_am_cover' || card.specialty === 'emergency_night') return 'emergency';
  if (card.coverage_mode === 'on_call_fallback') return 'fallback';
  if (card.roster_state === 'sitting_now' && card.confirmed_live) return 'live';
  return 'fallback';
}
