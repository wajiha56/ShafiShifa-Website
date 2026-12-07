import React from 'react';

export const SIGN_OF_THE_BEE_URL = 'https://www.honeybeecodestudio.com/sign-of-the-bee';

/**
 * Where the Sign of the Bee (An-Nahl 16:68-69 beside the science) and the Prism & Hive picture of the
 * 10 Dimensions of Health used to be. They moved to Honey Bee Code Studio on 5 Dec 2026 so this site
 * stays focused on finding care; this card keeps the path to them.
 */
export const SignOfTheBeeLink: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  return (
    <section id="sign-of-the-bee" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'}>
      <a
        href={SIGN_OF_THE_BEE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-amber-700/30 bg-[#FAF7F0] p-5 sm:p-6 shadow-sm hover:border-amber-700/60 transition-colors"
      >
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" className="shrink-0">
          <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#FAF3E3" stroke="#996515" strokeWidth="2" />
          <polygon points="24,14 33,19 33,29 24,34 15,29 15,19" fill="#C5A059" opacity="0.55" />
        </svg>
        <span className="flex-1 space-y-1">
          <span className={`block font-gazette text-xl font-bold text-stone-900${uf}`}>
            {ur ? 'شہد کی مکھی کی نشانی، اور صحت کی دس جہتیں' : 'The Sign of the Bee, and ten dimensions of health'}
          </span>
          <span className={`block text-sm text-stone-700${uf}`}>
            {ur
              ? 'سورۃ النحل 16:68–69 سائنس کے ساتھ، اور منشور و چھتا: اب ہنی بی کوڈ اسٹوڈیو پر۔'
              : 'Surah An-Nahl 16:68–69 beside the science, and the Prism & Hive: now on Honey Bee Code Studio.'}
          </span>
        </span>
        <span className={`min-h-11 inline-flex items-center self-start sm:self-center px-4 rounded-lg bg-stone-900 text-white text-sm font-semibold group-hover:bg-stone-800${uf}`}>
          {ur ? 'پڑھیں ↗' : 'Read it ↗'}
        </span>
      </a>
    </section>
  );
};
