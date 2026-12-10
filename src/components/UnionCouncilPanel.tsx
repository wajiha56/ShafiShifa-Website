import React, { useEffect, useMemo, useState } from 'react';
import type { RolloutDistrict } from '../data/cityRollout';
import { MISSING_LISTS, districtGroups, loadUcFile, ucCount, type UcFile } from '../data/unionCouncils';

type Lang = 'en' | 'ur';

/**
 * One district's union councils, grouped by local government, from the Punjab Gazette list.
 * Loads the list only when asked. UC names are written as the gazette writes them (English); the file has no
 * Urdu names, so they are marked lang="en" and are not translated by guesswork.
 */
export const UnionCouncilPanel: React.FC<{ district: RolloutDistrict; lang: Lang; fetcher?: typeof fetch }> = ({
  district,
  lang,
  fetcher,
}) => {
  const ur = lang === 'ur';
  const t = (en: string, urText: string) => (ur ? urText : en);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<UcFile | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);

  // A new district starts closed again.
  useEffect(() => {
    setOpen(false);
    setQuery('');
  }, [district.id]);

  useEffect(() => {
    if (!open || file) return;
    let alive = true;
    setFailed(false);
    loadUcFile(fetcher)
      .then((f) => alive && setFile(f))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [open, file, fetcher, attempt]);

  const groups = useMemo(() => (file ? districtGroups(file, district.en, query) : []), [file, district.en, query]);
  const all = useMemo(() => (file ? districtGroups(file, district.en) : []), [file, district.en]);
  const name = ur ? district.ur : district.en;

  if (district.province !== 'punjab') {
    return (
      <div className="hc-ucs" data-testid="uc-panel">
        <p className={`hc-ucs-note${ur ? ' font-urdu' : ''}`}>
          {t(
            'Union-council detail is ready for Punjab first. Khyber Pakhtunkhwa councils follow.',
            'یونین کونسل کی تفصیل پہلے پنجاب کے لیے تیار ہے۔ خیبر پختونخوا کی کونسلیں بعد میں۔',
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="hc-ucs" data-testid="uc-panel">
      <div className="hc-ucs-head">
        <h3 className={`hc-ucs-title${ur ? ' font-urdu' : ''}`}>
          {t(`Union councils in ${district.en}`, `${district.ur} کی یونین کونسلیں`)}
        </h3>
        <span className={`hc-pill hc-pill-${district.status === 'open' ? 'live' : 'soon'}${ur ? ' font-urdu' : ''}`}>
          {district.status === 'open'
            ? t('Pilot district', 'پائلٹ ضلع')
            : t('Coming soon, inshallah', 'جلد آ رہا ہے، ان شاء اللہ')}
        </span>
      </div>
      {!open ? (
        <button type="button" className={`hc-ucs-open${ur ? ' font-urdu' : ''}`} onClick={() => setOpen(true)}>
          {t(`Show ${district.en}'s union councils`, `${name} کی یونین کونسلیں دکھائیں`)}
        </button>
      ) : failed ? (
        <p className={`hc-ucs-note${ur ? ' font-urdu' : ''}`} role="alert">
          {t('The union-council list did not load.', 'یونین کونسلوں کی فہرست لوڈ نہیں ہوئی۔')}{' '}
          <button type="button" className="hc-ucs-retry" onClick={() => setAttempt((n) => n + 1)}>
            {t('Try again', 'دوبارہ کوشش کریں')}
          </button>
        </p>
      ) : !file ? (
        <p className={`hc-ucs-note${ur ? ' font-urdu' : ''}`} aria-live="polite">
          {t('Loading the union councils…', 'یونین کونسلیں لوڈ ہو رہی ہیں…')}
        </p>
      ) : (
        <>
          <p className={`hc-ucs-note${ur ? ' font-urdu' : ''}`} data-testid="uc-count">
            {ur
              ? `${all.length} مقامی حکومتوں میں ${ucCount(all)} یونین کونسلیں۔ ماخذ: پنجاب گزٹ، 6 اکتوبر 2026۔`
              : `${ucCount(all)} union councils in ${all.length} local governments. Source: ${file.source}.`}
          </p>
          {(MISSING_LISTS[district.en] ?? []).map((m) => (
            <p key={m.en} className={`hc-ucs-missing${ur ? ' font-urdu' : ''}`} data-testid="uc-missing">
              <strong>{ur ? m.ur : m.en}:</strong> {ur ? m.whereUr : m.whereEn}
            </p>
          ))}
          <label className="hc-ucs-search">
            <span className="sr-only">{t('Find a union council', 'یونین کونسل تلاش کریں')}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Find a union council…', 'یونین کونسل تلاش کریں…')}
              className={ur ? 'font-urdu' : undefined}
            />
          </label>
          {groups.length === 0 ? (
            <p className={`hc-ucs-note${ur ? ' font-urdu' : ''}`}>
              {t('No union council by that name.', 'اس نام کی کوئی یونین کونسل نہیں ملی۔')}
            </p>
          ) : (
            <div className="hc-ucs-groups">
              {groups.map((g, i) => (
                <details key={g.name} className="hc-ucs-group" open={i === 0 || query.trim() !== '' ? true : undefined}>
                  <summary>
                    <span lang="en" dir="ltr">
                      {g.name}
                    </span>
                    <span className="hc-ucs-n">{g.ucs.length}</span>
                  </summary>
                  <ul className="hc-uc-chips">
                    {g.ucs.map((u) => (
                      <li key={u.no} lang="en" dir="ltr">
                        <b>UC {u.no}</b> {u.name}
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
