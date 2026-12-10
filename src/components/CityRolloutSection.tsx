import React, { useMemo, useState } from 'react';
import { HexConsole } from './hex/HexConsole';
import { UnionCouncilPanel } from './UnionCouncilPanel';
import { UcPakistanCard } from './UcPakistanCard';
import {
  ALL_DISTRICTS,
  PROVINCES,
  PILOT_DISTRICT_ID,
  ROLLOUT_COPY,
  districtsOf,
  matchDistricts,
  openDistricts,
  type ProvinceId,
  type RolloutDistrict,
} from '../data/cityRollout';

type Lang = 'en' | 'ur';

/**
 * Where Shafi Shifa is open, as a honeycomb: one hexagon per district of Punjab or Khyber Pakhtunkhwa.
 * Gujranwala (the pilot) glows gold and is open; every other district, Wazirabad included, says
 * "Coming soon, inshallah". No dates or numbers are promised for the others. Tap a cell to read its status
 * in the console beside the comb.
 */
export const CityRolloutSection: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ur = lang === 'ur';
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(PILOT_DISTRICT_ID);
  const [province, setProvince] = useState<ProvinceId>('punjab');

  // Typing searches every province; otherwise the comb shows the chosen province.
  const searching = query.trim() !== '';
  const shown = useMemo(
    () => (searching ? matchDistricts(query, ALL_DISTRICTS) : districtsOf(province)),
    [query, searching, province],
  );
  const selected: RolloutDistrict = ALL_DISTRICTS.find((d) => d.id === selectedId) ?? ALL_DISTRICTS[0];
  const openCount = openDistricts().length;
  const total = ALL_DISTRICTS.length;
  const provinceInfo = PROVINCES.find((p) => p.id === province) ?? PROVINCES[0];
  const t = (en: string, urText: string) => (ur ? urText : en);
  const name = (d: RolloutDistrict) => (ur ? d.ur : d.en);
  const statusText = (d: RolloutDistrict) => (d.status === 'open' ? ROLLOUT_COPY.open : ROLLOUT_COPY.soon)[lang];

  return (
    <section id="cities" className="hc-section" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="cities-title">
      <header className="hc-head">
        <p className={`hc-kicker${ur ? ' font-urdu' : ''}`}>{t('Where we are open', 'ہم کہاں دستیاب ہیں')}</p>
        <h2 id="cities-title" className={`hc-title${ur ? ' font-urdu' : ''}`}>
          {t('Open in Gujranwala. More cities coming soon, inshallah.', 'گوجرانوالہ میں کھلا ہے۔ مزید شہر جلد، ان شاء اللہ۔')}
        </h2>
        <p className={`hc-sub${ur ? ' font-urdu' : ''}`}>
          {t(
            'Shafi Shifa starts with a pilot in Gujranwala District. Each hexagon is a district of Punjab or Khyber Pakhtunkhwa; the gold one is open now.',
            'شافی شفا کا آغاز ضلع گوجرانوالہ میں پائلٹ سے ہو رہا ہے۔ ہر مسدس پنجاب یا خیبر پختونخوا کا ایک ضلع ہے؛ سنہری والا ابھی کھلا ہے۔',
          )}
        </p>
      </header>

      <UcPakistanCard lang={lang} />

      <div className="hc-layout">
        <HexConsole
          lang={lang}
          labelledBy="cities-console-title"
          title={t('Rollout console', 'رول آؤٹ کنسول')}
          status={{ text: ROLLOUT_COPY.open[lang], tone: 'live' }}
          lines={[
            { label: t('Pilot district', 'پائلٹ ضلع'), value: t('Gujranwala', 'گوجرانوالہ'), tone: 'live' },
            {
              label: t('Districts open', 'کھلے اضلاع'),
              value: ur ? `${total} میں سے ${openCount}` : `${openCount} of ${total}`,
              tone: 'live',
            },
            { label: t('Wazirabad', 'وزیر آباد'), value: ROLLOUT_COPY.soon[lang], tone: 'soon' },
            { label: t('Rest of Punjab', 'باقی پنجاب'), value: ROLLOUT_COPY.soon[lang], tone: 'soon' },
            { label: t('Khyber Pakhtunkhwa', 'خیبر پختونخوا'), value: ROLLOUT_COPY.soon[lang], tone: 'soon' },
          ]}
        >
          <div className="hc-readout" aria-live="polite" data-testid="city-readout">
            <p className="hc-readout-name">
              <span className={ur ? 'font-urdu' : undefined}>{name(selected)}</span>
              <span
                className={`hc-pill hc-pill-${selected.status === 'open' ? 'live' : 'soon'}${ur ? ' font-urdu' : ''}`}
              >
                {statusText(selected)}
              </span>
            </p>
            {selected.status === 'open' ? (
              <p className={`hc-readout-note${ur ? ' font-urdu' : ''}`}>
                {t(
                  'Doctors, pharmacies and care in Gujranwala District are on Shafi Shifa now.',
                  'ضلع گوجرانوالہ کے ڈاکٹر، فارمیسیاں اور علاج اب شافی شفا پر ہیں۔',
                )}{' '}
                <a href="#triage-search">{t('Find a doctor', 'ڈاکٹر تلاش کریں')}</a>
                {' · '}
                <a href="#nodes">{t('See the areas', 'علاقے دیکھیں')}</a>
              </p>
            ) : (
              <p className={`hc-readout-note${ur ? ' font-urdu' : ''}`}>
                {t(
                  'Not open here yet. Coming soon, inshallah. In an emergency, call Rescue 1122.',
                  'یہاں ابھی دستیاب نہیں۔ جلد آ رہا ہے، ان شاء اللہ۔ ایمرجنسی میں ریسکیو 1122 پر کال کریں۔',
                )}
              </p>
            )}
          </div>
          <label className="hc-search">
            <span className="sr-only">{t('Find your district', 'اپنا ضلع تلاش کریں')}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Find your district…', 'اپنا ضلع تلاش کریں…')}
              className={ur ? 'font-urdu' : undefined}
            />
          </label>
        </HexConsole>

        <div className="hc-comb-wrap">
          <div className="hc-tabs" role="group" aria-label={t('Province', 'صوبہ')}>
            {PROVINCES.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={!searching && province === p.id}
                onClick={() => {
                  setProvince(p.id);
                  setQuery('');
                }}
                className={ur ? 'font-urdu' : undefined}
              >
                {ur ? p.ur : p.en}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className={`hc-empty${ur ? ' font-urdu' : ''}`}>
              {t('No district by that name.', 'اس نام کا کوئی ضلع نہیں ملا۔')}
            </p>
          ) : (
            <div className="hc-comb-flex">
              <ul
                className="hc-comb"
                aria-label={
                  searching
                    ? t('Matching districts', 'ملتے جلتے اضلاع')
                    : t(`Districts of ${provinceInfo.en}`, `${provinceInfo.ur} کے اضلاع`)
                }
              >
                {shown.map((d) => (
                  <li key={d.id} className={`hc-cell hc-cell-${d.status}`}>
                    <button
                      type="button"
                      aria-pressed={d.id === selected.id}
                      aria-label={`${name(d)}: ${statusText(d)}`}
                      onClick={() => setSelectedId(d.id)}
                      data-district={d.id}
                    >
                      <span className={`hc-cell-name${ur ? ' font-urdu' : ''}`}>{name(d)}</span>
                      <span className={`hc-cell-status${ur ? ' font-urdu' : ''}`}>
                        {d.status === 'open' ? ROLLOUT_COPY.open[lang] : t('Coming soon', 'جلد آ رہا ہے')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className={`hc-legend${ur ? ' font-urdu' : ''}`}>
            <span className="hc-key hc-key-open" aria-hidden="true" /> {ROLLOUT_COPY.open[lang]}
            <span className="hc-key hc-key-soon" aria-hidden="true" /> {ROLLOUT_COPY.soon[lang]}
          </p>
          {!searching && (
            <p className={`hc-source${ur ? ' font-urdu' : ''}`}>{ur ? provinceInfo.sourceUr : provinceInfo.sourceEn}</p>
          )}
        </div>
      </div>

      <UnionCouncilPanel district={selected} lang={lang} />
    </section>
  );
};
