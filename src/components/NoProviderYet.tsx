import React from 'react';
import { SUPPORT_WHATSAPP } from '../config';

/** A department nobody has joined. The WhatsApp invitation appears only once our number is set. */
export const NoProviderYet: React.FC<{ lang: 'en' | 'ur'; supportWhatsApp?: string | null }> = ({
  lang,
  supportWhatsApp = SUPPORT_WHATSAPP,
}) => {
  const ur = lang === 'ur';
  return (
    <span className={ur ? 'font-urdu' : undefined} dir={ur ? 'rtl' : 'ltr'}>
      {ur ? 'یہاں ابھی کوئی ڈاکٹر شامل نہیں ہوا۔' : 'No provider has joined here yet.'}
      {supportWhatsApp && (
        <>
          {ur ? ' کیا آپ ڈاکٹر ہیں؟ ' : ' Are you one? '}
          <a
            href={`https://wa.me/${supportWhatsApp}?text=JOIN%20DOCTOR`}
            target="_blank"
            rel="noopener"
            className="font-semibold text-emerald-800 underline"
          >
            {ur ? 'واٹس ایپ پر شامل ہوں۔' : 'Join on WhatsApp.'}
          </a>
        </>
      )}
    </span>
  );
};
