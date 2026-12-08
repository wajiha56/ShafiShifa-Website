import React from 'react';
import { BadgeCheck } from 'lucide-react';

/** Shown only when Shafi Shifa itself checked the licence: needs both the date and the register. */
export const LicenceCheckedBadge: React.FC<{
  lang: 'en' | 'ur';
  checkedAt?: string | null;
  register?: string | null;
}> = ({ lang, checkedAt, register }) => {
  const at = checkedAt ? new Date(checkedAt) : null;
  if (!at || Number.isNaN(at.getTime()) || !register) return null;
  const ur = lang === 'ur';
  const date = new Intl.DateTimeFormat(ur ? 'ur-PK' : 'en-GB', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(at);
  return (
    <p className={`text-xs text-emerald-900 flex items-center gap-1.5${ur ? ' font-urdu' : ''}`} dir={ur ? 'rtl' : 'ltr'}>
      <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        {ur ? `لائسنس شافی شفا نے ${date} کو چیک کیا (${register})` : `Licence checked by Shafi Shifa on ${date} (${register})`}
      </span>
    </p>
  );
};
