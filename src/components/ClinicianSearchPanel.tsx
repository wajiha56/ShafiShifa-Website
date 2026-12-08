import React, { useEffect, useMemo, useRef, useState } from 'react';
import { aliasMatchesDepartmentId, resolveClinicalAliases } from '../data/searchAliases';
import { Mic, Search, Video } from 'lucide-react';
import { loadDepartmentExtended, type DepartmentExtendedModule } from '../data/loadDepartmentExtended';
import { ClinicalZone } from '../theme/ClinicalZone';
import { EmergencyCircuitBreaker } from '../roster/TriageSafetyGuards';
import { useClinicalVoiceSearch } from '../hooks/useClinicalVoiceSearch';
import { medicalLabel, specialtyLabel } from '../roster/specialtyLabels';
import { SpecialtyIcon } from '../roster/specialtyIcons';
import { SHAFI_40_DEPARTMENTS } from '../data/shafiDepartments';
import { inDepartment, samplesAllowed } from '../honeybee/sampleRetirement';
import { searchDirectory } from '../lib/pageView';

const NONE: ReadonlyArray<{ departmentSlug: string }> = [];

/**
 * Search across the 40-department sample registry (80 records). Every card says plainly that it is a sample,
 * shows no PMDC number and no hospital, and carries the emergency route. Swap in a record only once a doctor's
 * PMDC registration is checked.
 */
export const ClinicianSearchPanel: React.FC<{
  lang: 'en' | 'ur';
  /** Inside the doctor directory: the directory's search box drives this list, shown as a folding list. */
  embedded?: boolean;
  query?: string;
  /** id of the standalone section (the embedded one is always #clinician-search). */
  sectionId?: string;
  /** Samples leave a department at its first certified doctor, and everywhere at 10. */
  certifiedProfiles?: ReadonlyArray<{ departmentSlug: string }>;
  showSamples?: boolean;
}> = ({ lang, embedded = false, query: sharedQuery, sectionId = 'clinician-search', certifiedProfiles = NONE, showSamples = true }) => {
  const samplesOn = samplesAllowed(certifiedProfiles, showSamples);
  const coveredKeys = useMemo(
    () => new Set(SHAFI_40_DEPARTMENTS.filter((d) => certifiedProfiles.some((c) => inDepartment(d, c))).map((d) => d.key)),
    [certifiedProfiles],
  );
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const [ownQuery, setQuery] = useState('');
  const query = embedded ? sharedQuery ?? '' : ownQuery;
  const [dept, setDept] = useState('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (embedded) return;
    const onHeroSearch = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setQuery(typeof detail === 'string' ? detail : '');
      inputRef.current?.focus();
    };
    window.addEventListener('ss:hero-search', onHeroSearch);
    return () => window.removeEventListener('ss:hero-search', onHeroSearch);
  }, [embedded]);
  const [showAll, setShowAll] = useState(false);
  // The registry loads on demand (src/data/loadDepartmentExtended.ts) so the first screen stays light.
  const [mod, setMod] = useState<DepartmentExtendedModule | null>(null);
  useEffect(() => {
    let alive = true;
    void loadDepartmentExtended()
      .then((m) => alive && setMod(m))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const departmentLabel = (id: string, l: 'en' | 'ur' = 'en') => mod?.departmentLabel(id, l) ?? id;
  const departmentKeyFor = (id: string) => mod?.departmentKeyFor(id) ?? id.replace(/-/g, '_');
  const redFlag = useMemo(() => resolveClinicalAliases(query).urgentRedFlag, [query]);
  const voice = useClinicalVoiceSearch({ lang, onTranscript: (text) => setQuery(text) });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (mod?.EXTENDED_CLINICIANS ?? []).filter((d) => {
      if (!samplesOn || coveredKeys.has(departmentKeyFor(d.departmentId))) return false;
      if (dept !== 'all' && departmentKeyFor(d.departmentId) !== dept) return false;
      if (!q) return true;
      const key = departmentKeyFor(d.departmentId);
      return (
        [d.name.en, d.name.ur, d.subspecialty.en, d.subspecialty.ur, departmentLabel(d.departmentId, 'en'), departmentLabel(d.departmentId, 'ur'), medicalLabel(key, 'en')].some((t) =>
          t.toLowerCase().includes(q),
        ) || aliasMatchesDepartmentId(q, d.departmentId)
      );
    });
  }, [query, dept, mod, samplesOn, coveredKeys]);

  // Avoid an 80-card mobile scroll trap: show 6 cards until the user searches, filters, or taps "Show all".
  const isFiltered = query.trim().length > 0 || dept !== 'all';
  const visible = isFiltered || showAll ? filtered : filtered.slice(0, 6);
  const hiddenCount = filtered.length - visible.length;

  // Real doctors are in the directory; this search passes the words (or the chosen department) on to it.
  const directoryQuery = query.trim() || (dept !== 'all' ? medicalLabel(dept, 'en') : '');
  const toDirectory = (
    <button
      type="button"
      onClick={() => searchDirectory(directoryQuery)}
      className={`min-h-11 px-4 py-2 rounded-lg bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800${uf}`}
    >
      {ur ? 'ڈاکٹرز کی فہرست میں دیکھیں' : 'See doctors in the directory'}
    </button>
  );

  const results = (
    <>
        {!mod && (
          <p role="status" className={`text-sm text-stone-700${uf}`}>{ur ? 'لوڈ ہو رہا ہے…' : 'Loading…'}</p>
        )}
        {mod && filtered.length === 0 && (
          <p role="status" className={`rounded-lg border border-stone-200 bg-stone-50 px-4 py-6 text-center text-sm text-stone-700${uf}`}>
            {ur ? 'کوئی نتیجہ نہیں ملا۔ کوئی اور شعبہ آزمائیں، یا ہنگامی صورت میں ' : 'No match. Try another department or word, or in an emergency call '}
            <a href="tel:1122" className="font-bold text-red-800 underline">
              {ur ? 'ریسکیو 1122' : 'Rescue 1122'}
            </a>
            {ur ? ' پر کال کریں۔' : '.'}
          </p>
        )}

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:max-h-[34rem] lg:overflow-y-auto lg:pe-1" data-testid="clinician-results">
          {visible.map((d) => (
            <li key={d.id} className="flex flex-col justify-between h-full rounded-xl border border-stone-200 bg-white p-4 gap-3 hover:border-stone-300 transition-colors">
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-semibold text-stone-900 leading-snug${uf}`}>{ur ? d.name.ur : d.name.en}</p>
                  <span className="shrink-0 rounded bg-stone-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                    {ur ? 'نمونہ' : 'Sample'}
                  </span>
                </div>
                <p className={`flex items-center gap-2 text-xs font-semibold text-emerald-800${uf}`}>
                  <SpecialtyIcon specialty={departmentKeyFor(d.departmentId)} className="w-6 h-6 rounded-md shrink-0 object-cover" />
                  <span>{departmentLabel(d.departmentId, lang)}</span>
                </p>
                <p className={`text-sm text-stone-700 leading-snug${uf}`}>{ur ? d.subspecialty.ur : d.subspecialty.en}</p>
                <p className="text-xs text-[color:var(--text-muted)] tabular-nums">
                  {d.qualifications.join(', ')} · {ur ? `${d.experienceYears} سال` : `${d.experienceYears} yrs`}
                </p>
                <p className={`text-xs text-stone-600${uf}`}>{ur ? d.opdSchedule.ur : d.opdSchedule.en}</p>
                {d.telemedicineEnabled && (
                  <p className="text-xs text-stone-600 inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {ur ? 'ٹیلی میڈیسن' : 'Telemedicine'}
                  </p>
                )}
              </div>
              <p className={`rounded-lg border-s-2 border-amber-600 bg-amber-50 px-3 py-2 text-sm text-amber-900 leading-snug${uf}`}>
                {ur ? d.emergencyRoutingNote.ur : d.emergencyRoutingNote.en}
              </p>
            </li>
          ))}
        </ul>

        {!isFiltered && filtered.length > 6 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="min-h-11 px-4 py-2 rounded-lg border border-stone-300 bg-[#FAF7F0] text-xs sm:text-sm font-semibold text-stone-800 hover:bg-stone-200/70 active:scale-[0.98] transition-all tabular-nums"
            >
              {showAll
                ? ur
                  ? 'کم اندراجات دکھائیں'
                  : 'Show fewer listings'
                : ur
                  ? `مزید ${hiddenCount} نمونہ اندراجات دیکھیں (کل ${filtered.length})`
                  : `Show ${hiddenCount} more sample listings (${filtered.length} total)`}
            </button>
          </div>
        )}
    </>
  );

  if (embedded) {
    const q = query.trim();
    return (
      <details
        id="clinician-search"
        open={q.length > 0 && filtered.length > 0 ? true : undefined}
        className="rounded-xl border border-stone-300 bg-white p-4 sm:p-5 space-y-4"
        dir={ur ? 'rtl' : 'ltr'}
      >
        <summary className={`cursor-pointer font-semibold text-stone-900 min-h-11 flex items-center${uf}`}>
          {ur
            ? `مزید نمونہ اندراجات، ذیلی شعبے کے مطابق (${filtered.length})`
            : `More sample listings by subspecialty (${filtered.length}${q ? ` match “${q}”` : ''})`}
        </summary>
        <p role="note" className={`rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-sm text-amber-950${uf}`}>
          {ur
            ? 'یہ نمونہ اندراجات ہیں، حقیقی ڈاکٹر نہیں۔ ہنگامی صورت میں ریسکیو 1122 پر کال کریں۔'
            : 'These are sample listings, not real doctors. In an emergency, call Rescue 1122.'}
        </p>
        <EmergencyCircuitBreaker active={redFlag} lang={lang} />
        {results}
      </details>
    );
  }

  return (
    <ClinicalZone
      as="section"
      id={sectionId}
      className="max-w-[1280px] mx-auto px-4 sm:px-8"
      dir={ur ? 'rtl' : 'ltr'}
      aria-label={ur ? 'شعبہ اور ڈاکٹر تلاش کریں' : 'Search departments and doctors'}
    >
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-stone-200">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              {ur ? '40 شعبے · تلاش' : '40 departments · Search'}
            </p>
            <h3 className={`font-gazette text-2xl font-bold text-stone-900${uf}`}>
              {ur ? 'شعبہ، علامت یا ڈاکٹر تلاش کریں' : 'Find a department or doctor'}
            </h3>
          </div>
          {samplesOn && (
            <p className="text-xs font-medium text-stone-600 tabular-nums shrink-0" aria-live="polite">
              {ur ? `${filtered.length} نمونہ اندراجات` : `${filtered.length} sample listings`}
            </p>
          )}
        </div>

        <p role="note" className={`rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs sm:text-sm text-amber-950${uf}`}>
          {!samplesOn
            ? ur
              ? 'ہنگامی صورت میں ریسکیو 1122 پر کال کریں۔'
              : 'In an emergency, call Rescue 1122.'
            : ur
            ? 'یہ نمونہ اندراجات ہیں، حقیقی ڈاکٹر نہیں۔ لائسنس چیک ہونے کے بعد اصل ڈاکٹرز ان کی جگہ لیں گے۔ ہنگامی صورت میں ریسکیو 1122 پر کال کریں۔'
            : 'These are sample listings, not real doctors. Real doctors replace them once their licence is checked. In an emergency, call Rescue 1122.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 rounded-xl border border-stone-200 bg-[#FAF7F0] p-2.5">
          <label className="relative flex-1">
            <span className="sr-only">{ur ? 'تلاش' : 'Search'}</span>
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[color:var(--text-muted)]" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ur ? 'ڈاکٹر، شعبہ یا خصوصیت…' : 'Doctor, department or specialty…'}
              className={`w-full rounded-lg border border-stone-300 bg-white py-2.5 ps-9 pe-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700${uf}`}
            />
          </label>
          {voice.supported && (
            <button
              type="button"
              onClick={voice.listening ? voice.stop : voice.start}
              aria-pressed={voice.listening}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50 transition-colors min-h-11"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span className={ur ? 'font-urdu' : ''}>{voice.listening ? (ur ? 'سن رہا ہے…' : 'Listening…') : ur ? 'بول کر تلاش' : 'Speak'}</span>
            </button>
          )}
          <label className="sm:w-72">
            <span className="sr-only">{ur ? 'شعبہ' : 'Department'}</span>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white py-2.5 px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">{ur ? 'تمام 40 شعبے' : 'All 40 departments'}</option>
              {(mod?.EXTENDED_DEPARTMENT_KEYS ?? []).map((key) => (
                <option key={key} value={key}>
                  {specialtyLabel(key, lang)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <EmergencyCircuitBreaker
          active={redFlag}
          lang={lang}
          onShowEmergencyCover={() => {
            setQuery('');
            setDept('emergency-medicine');
          }}
        />

        {certifiedProfiles.length > 0 && toDirectory}
        {samplesOn ? results : certifiedProfiles.length === 0 && toDirectory}
      </div>
    </ClinicalZone>
  );
};
