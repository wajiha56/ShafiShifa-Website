import React from 'react';

type Lang = 'en' | 'ur';

/**
 * "Part of UC Pakistan": Shafi Shifa will be one of the apps inside UC Pakistan, a coming app built around
 * union councils. No link, store badge or date yet, because none exists; add them here when they do.
 */
export const UcPakistanCard: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ur = lang === 'ur';
  return (
    <aside className="hc-ucp" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="ucp-title" data-testid="uc-pakistan">
      <span className="hc-ucp-mark" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <div className="hc-ucp-txt">
        <p className={`hc-ucp-kicker${ur ? ' font-urdu' : ''}`}>
          {ur ? 'یو سی پاکستان کا حصہ' : 'Part of UC Pakistan'}
        </p>
        <h3 id="ucp-title" className={`hc-ucp-title${ur ? ' font-urdu' : ''}`}>
          {ur ? 'یو سی پاکستان ایپ جلد آ رہی ہے، ان شاء اللہ' : 'The UC Pakistan app is coming soon, inshallah'}
        </h3>
        <p className={`hc-ucp-body${ur ? ' font-urdu' : ''}`}>
          {ur
            ? 'ہر یونین کونسل کے لیے ایک ایپ: مقامی خبریں، مقامی سرگرمیاں اور کئی ایپس ایک جگہ۔ شافی شفا ان میں سے ایک ہے۔ مقصد: وقت کی بچت۔'
            : 'One app for every union council: local news, local activities and a home for many apps, such as Shafi Shifa, Shafi Rizak and AI Mahat. Built to save people time.'}
        </p>
      </div>
      <span className={`hc-pill hc-pill-soon${ur ? ' font-urdu' : ''}`}>{ur ? 'جلد' : 'Coming soon'}</span>
    </aside>
  );
};
