import React from 'react';
import type { Bilingual } from './eras';
import { PHOTO_DIR } from './periodPhotos';

/**
 * "The Great Gama": a six-panel newspaper comic in faded 1930s–50s process colour.
 * The only colour on the page before Today's edition. Captions follow the corrected timeline
 * (project files: codex/gama-timeline-corrected.md). No invented quotes: captions and sound effects only.
 * Panel art: drop a file in public/heritage/photos/ and set `art` on the panel.
 * The Baroda caption gives no age: the museum plaque says 22, but the 1878 birth year makes it 24, so the sources disagree.
 */
export interface ComicPanel {
  id: string;
  year: string;
  ink: 'red' | 'yellow' | 'blue' | 'paper';
  caption: Bilingual;
  sfx?: string;
  art: string | null;
}

export const GAMA_PANELS: ComicPanel[] = [
  {
    id: 'comic-1',
    year: '1878',
    ink: 'yellow',
    caption: {
      en: 'Amritsar, 1878. Ghulam Mohammad Baksh, later "Gama", is born into a Kashmiri family of wrestlers. Hard training, dand and baithak, every day.',
      ur: 'امرتسر، 1878ء۔ غلام محمد بخش، جو بعد میں "گاما" کہلائے، ایک کشمیری پہلوان گھرانے میں پیدا ہوئے۔ ہر روز سخت ریاضت، ڈنڈ اور بیٹھکیں۔',
    },
    sfx: 'HUP!',
    art: 'comic-1.webp',
  },
  {
    id: 'comic-2',
    year: '1895',
    ink: 'red',
    caption: {
      en: 'At 17 and 5 ft 7 in, Gama challenges Gujranwala’s Rustam-e-Hind, Rahim Bakhsh Sultani Wala, about 7 feet tall. The bout runs for hours: a draw.',
      ur: '17 برس اور 5 فٹ 7 انچ کے گاما نے گوجرانوالہ کے تقریباً 7 فٹ قد والے رستمِ ہند رحیم بخش سلطانی والا کو للکارا۔ کئی گھنٹے کا مقابلہ برابر رہا۔',
    },
    sfx: 'GRAPPLE!',
    art: 'comic-2.webp',
  },
  {
    id: 'comic-3',
    year: '1902',
    ink: 'blue',
    caption: {
      en: 'Baroda, 23 December 1902. Gama lifts a stone of about 1,200 kg and walks a few steps with it.',
      ur: 'بڑودہ، 23 دسمبر 1902ء۔ گاما نے تقریباً 1200 کلوگرام کا پتھر اٹھایا اور چند قدم چلے۔',
    },
    sfx: 'HEAVE!',
    art: 'comic-3.webp',
  },
  {
    id: 'comic-4',
    year: '1910',
    ink: 'yellow',
    caption: {
      en: 'London, 1910. Turned away for his height, Gama issues an open challenge, then pins Benjamin Roller in 1 min 40 s, and again in 9 min 10 s.',
      ur: 'لندن، 1910ء۔ قد کی وجہ سے روکے گئے تو گاما نے کھلا چیلنج دیا، پھر بنجمن رولر کو 1 منٹ 40 سیکنڈ اور دوبارہ 9 منٹ 10 سیکنڈ میں چت کیا۔',
    },
    sfx: 'THRAK! THRAK!',
    art: 'comic-4.webp',
  },
  {
    id: 'comic-5',
    year: '1910',
    ink: 'red',
    caption: {
      en: '10 September: Stanislaus Zbyszko hugs the mat for nearly three hours. On 17 September he does not return, and Gama is declared champion.',
      ur: '10 ستمبر: اسٹینسلاؤس زبیشکو تقریباً تین گھنٹے فرش سے چپکے رہے۔ 17 ستمبر کو وہ واپس نہ آئے اور گاما فاتح قرار پائے۔',
    },
    sfx: 'CHAMPION!',
    art: 'comic-5.webp',
  },
  {
    id: 'comic-6',
    year: '1947',
    ink: 'blue',
    caption: {
      en: 'Lahore, 1947. Gama shields hundreds of Hindu neighbours from a mob. He dies on 23 May 1960, undefeated for more than 52 years.',
      ur: 'لاہور، 1947ء۔ گاما نے سینکڑوں ہندو ہمسایوں کو بلوائیوں سے بچایا۔ 23 مئی 1960ء کو وفات پائی، 52 برس سے زیادہ ناقابلِ شکست۔',
    },
    art: 'comic-6.webp',
  },
];

export const GamaComic: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  return (
    <section id="gama-comic" className="comic-strip" aria-labelledby="gama-comic-title" dir={ur ? 'rtl' : 'ltr'}>
      <header className="comic-head">
        <p className="comic-kicker">{ur ? 'گزٹ کا رنگین ضمیمہ' : 'The Gazette’s Coloured Supplement'}</p>
        <h2 id="gama-comic-title" className="comic-title">
          {ur ? <span className="font-urdu">گاما پہلوان</span> : 'The Great Gama'}
        </h2>
        <p className="comic-sub">
          {ur
            ? 'گوجرانوالہ کی مٹی کی ایک مستند کہانی، چھ خانوں میں'
            : 'A documented life from the wrestling soil of Punjab, told in six panels'}
        </p>
      </header>

      <ol className="comic-grid">
        {GAMA_PANELS.map((p, i) => (
          <li key={p.id} className={`comic-panel ink-${p.ink}`}>
            <div className="comic-art" aria-hidden={p.art ? undefined : true}>
              {p.art ? (
                <img src={PHOTO_DIR + p.art} alt="" width={704} height={528} loading="lazy" decoding="async" />
              ) : (
                <span className="comic-art-empty">{ur ? 'تصویر جلد' : 'Panel art to come'}</span>
              )}
              {p.sfx && <span className="comic-sfx">{p.sfx}</span>}
              <span className="comic-year">{p.year}</span>
            </div>
            <p className={`comic-caption${ur ? ' font-urdu' : ''}`}>
              <span className="sr-only">
                {ur ? `خانہ ${i + 1}: ` : `Panel ${i + 1}: `}
              </span>
              {ur ? p.caption.ur : p.caption.en}
            </p>
          </li>
        ))}
      </ol>

      <p className="comic-foot">
        {ur
          ? 'ماخذ: وکی پیڈیا، دی گریٹ گاما (25 نومبر 2026ء)؛ اولمپکس ڈاٹ کام (بڑودہ کا پتھر)۔ تصاویر مصور کا تصور ہیں۔'
          : 'Every fact drawn from the record: Wikipedia, The Great Gama (rev. 25 Nov 2026); Olympics.com (the Baroda stone). The pictures are artist’s impressions.'}
      </p>
    </section>
  );
};
