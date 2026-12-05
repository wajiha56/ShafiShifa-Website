import React from 'react';

/**
 * One calm line under a phone field (AUDIT-33): why we ask and what we will not do with it.
 * Keep this wording in step with the privacy policy; change it here and every form follows.
 */
export const PHONE_PRIVACY_NOTE = {
  en: 'Used only to send this to you on WhatsApp. Never shared for marketing.',
  ur: 'آپ کا نمبر صرف واٹس ایپ پر یہ بھیجنے کے لیے ہے، اشتہار کے لیے کبھی نہیں دیا جاتا۔',
};

export const PhonePrivacyNote: React.FC = () => (
  <p data-testid="phone-privacy-note" className="-mt-2 text-[11px] leading-relaxed text-stone-600">
    {PHONE_PRIVACY_NOTE.en}{' '}
    <span className="font-urdu" lang="ur" dir="rtl">{PHONE_PRIVACY_NOTE.ur}</span>
  </p>
);
