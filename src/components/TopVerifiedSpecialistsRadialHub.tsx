import React, { useState, useMemo, useEffect } from 'react';
import { aliasMatchesDepartment, aliasMatchesDepartmentKey } from '../data/searchAliases';
import { DIRECTORY_SEARCH_EVENT } from '../lib/pageView';
import {
  Search,
  Stethoscope,
  Scissors,
  Building2,
  Clock,
  BadgeCheck,
  CalendarCheck,
  MapPin,
} from 'lucide-react';
import { SpecialtyIcon } from '../roster/specialtyIcons';
import { ALL_DEPARTMENTS as STATIC_DEPARTMENTS, type ClinicalDepartment, type DoctorProfile } from '../data/departments';
import { sampleDoctorImage } from '../data/productImages';
import type { CertifiedProfile } from '../honeybee/useHoneybee';
import { Sheet } from './Sheet';
import { ClinicianSearchPanel } from './ClinicianSearchPanel';
import { say } from '../lib/urduLabels';
import { samplesAllowed, mergeWithSamples, joinOnWhatsAppUrl } from '../lib/sampleRetirement';
import { SUPPORT_WHATSAPP } from '../config';

interface HubProps {
  lang: 'en' | 'ur';
  onBookDoctor: (doctor: DoctorProfile, dept: ClinicalDepartment) => void;
  /** Profiles that landed through Honeybee Code Studio (signed certificates). */
  certifiedProfiles?: CertifiedProfile[];
  /** Keep sample (demo) doctors visible. Controlled by the signed Honeybee manifest. */
  showSamples?: boolean;
  /** Rendered under the section header (Honeybee Lock banner). */
  banner?: React.ReactNode;
  /** Also list the 80-record sample registry inside this one directory. */
  showExtendedSamples?: boolean;
}

/** Badge text that never calls a sample doctor "verified". */
function profileBadge(doc: DoctorProfile, ur = false): string {
  if ((doc as Partial<CertifiedProfile>).honeybeeCertified) return ur ? 'ہنی بی سے تصدیق شدہ' : 'Honeybee Verified';
  if (ur) return doc.onCall247 ? '24/7 آن کال · نمونہ' : 'نمونہ';
  return doc.onCall247 ? '24/7 On-Call · Sample' : 'Sample';
}

export const TopVerifiedSpecialistsRadialHub: React.FC<HubProps> = ({
  lang,
  onBookDoctor,
  certifiedProfiles = [],
  showSamples = true,
  banner,
  showExtendedSamples = false,
}) => {
  // Rule R5-B: certified doctors first; samples only where no real doctor covers that area and
  // department yet, and none at all once 10 real doctors are approved.
  const samplesOn = samplesAllowed(showSamples, certifiedProfiles.length);
  const joinUrl = joinOnWhatsAppUrl(SUPPORT_WHATSAPP);
  const ALL_DEPARTMENTS = useMemo<ClinicalDepartment[]>(
    () =>
      STATIC_DEPARTMENTS.map((dept) => {
        // Old certificates may carry a slug from the previous department list.
        const certified = certifiedProfiles.filter(
          (p) => p.departmentSlug === dept.slug || dept.legacySlugs.includes(p.departmentSlug)
        );
        return { ...dept, doctors: mergeWithSamples(certified, dept.doctors, samplesOn) };
      }),
    [certifiedProfiles, samplesOn]
  );

  const ur = lang === 'ur';
  const [filter, setFilter] = useState<'all' | 'medicine' | 'surgery'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<number>(1);
  const [area, setArea] = useState<string>('all');
  // Other parts of the page (seasonal notice, calculators) can open the directory on a search.
  useEffect(() => {
    const onSearch = (e: Event) => {
      setFilter('all');
      setArea('all');
      setSearchQuery((e as CustomEvent<string>).detail ?? '');
    };
    window.addEventListener(DIRECTORY_SEARCH_EVENT, onSearch);
    return () => window.removeEventListener(DIRECTORY_SEARCH_EVENT, onSearch);
  }, []);
  const [spotlightDoctor, setSpotlightDoctor] = useState<{
    doctor: DoctorProfile;
    dept: ClinicalDepartment;
  } | null>(null);

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_DEPARTMENTS.filter((dept) => {
      if (filter !== 'all' && dept.category !== filter) return false;
      if (!q) return true;
      return (
        dept.nameEn.toLowerCase().includes(q) ||
        dept.nameUr.includes(q) ||
        dept.medicalNameEn.toLowerCase().includes(q) ||
        dept.medicalNameUr.includes(q) ||
        dept.scope.toLowerCase().includes(q) ||
        dept.symptoms.some((s) => s.toLowerCase().includes(q)) ||
        dept.scopeUr.includes(q) ||
        dept.symptomsUr.some((s) => s.includes(q)) ||
        dept.doctors.some((doc) => doc.name.toLowerCase().includes(q)) ||
        aliasMatchesDepartment(q, dept.medicalNameEn) ||
        aliasMatchesDepartmentKey(q, dept.key)
      );
    });
  }, [filter, searchQuery, ALL_DEPARTMENTS]);

  const activeDept = useMemo(() => {
    return (
      filteredDepartments.find((d) => d.id === selectedDeptId) ||
      filteredDepartments[0] ||
      ALL_DEPARTMENTS[0]
    );
  }, [filteredDepartments, selectedDeptId, ALL_DEPARTMENTS]);

  // Step 2: areas come from the listed doctors themselves, so the filter never offers an empty place.
  const areas = useMemo(() => {
    const seen = new Set<string>();
    for (const d of ALL_DEPARTMENTS) for (const doc of d.doctors) if (doc.zone) seen.add(doc.zone);
    return [...seen];
  }, [ALL_DEPARTMENTS]);
  const rosterDoctors = useMemo(
    () => activeDept.doctors.filter((doc) => area === 'all' || doc.zone === area),
    [activeDept, area]
  );

  const featuredRecommended = useMemo(() => {
    // Certified profiles take the featured slots first; samples fill the rest (when allowed).
    const picks: { doctor: DoctorProfile; dept: ClinicalDepartment }[] = [];
    for (const p of certifiedProfiles) {
      const dept = ALL_DEPARTMENTS.find((d) => d.slug === p.departmentSlug || d.legacySlugs.includes(p.departmentSlug));
      if (dept && picks.length < 3) picks.push({ doctor: p, dept });
    }
    const fallback: [number, number][] = [[0, 0], [4, 1], [20, 1]];
    for (const [di, ci] of fallback) {
      const dept = ALL_DEPARTMENTS[di];
      const doctor = dept?.doctors[ci] ?? dept?.doctors[0];
      if (picks.length < 3 && doctor && !picks.some((x) => x.doctor.id === doctor.id)) picks.push({ doctor, dept });
    }
    return picks;
  }, [ALL_DEPARTMENTS, certifiedProfiles]);

  return (
    <section id="departments" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-stone-300 pb-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-800">
            <BadgeCheck className="w-4 h-4" />
            <span className={ur ? 'font-urdu normal-case tracking-normal' : undefined}>
              {ur
                ? samplesOn
                  ? '40 طبی شعبے · لسٹنگ سے پہلے پی ایم ڈی سی جانچ'
                  : 'پی ایم ڈی سی رجسٹری · 40 طبی شعبے'
                : samplesOn
                  ? '40 Clinical Departments · PMDC checked before listing'
                  : 'PMDC Registry · 40 Clinical Departments'}
            </span>
          </div>
          <h2 className="font-gazette text-2xl sm:text-4xl font-bold text-stone-900 text-balance">
            {lang === 'ur' ? (
              <span className="font-urdu text-stone-900" dir="rtl">
                {samplesOn ? 'شافی شفا میں شامل ہونے والے ڈاکٹرز' : 'شافی شفا کے تجویز کردہ مستند اور تصدیق شدہ ڈاکٹرز'}
              </span>
            ) : samplesOn ? (
              'Doctors joining Shafi Shifa'
            ) : (
              'Shafi Shifa Recommended Trusted and Verified Doctors'
            )}
          </h2>
          <p className={`text-sm text-stone-600 max-w-2xl${ur ? ' font-urdu' : ''}`}>
            {samplesOn
              ? lang === 'ur'
                ? '20 میڈیسن اور 20 سرجری شعبے۔ نیچے کے کارڈ نمونے ہیں؛ ہر ڈاکٹر PMDC تصدیق کے بعد ہی شامل ہوگا۔'
                : '20 Medicine & Allied and 20 Surgery & Allied departments. The cards below are samples; each doctor joins only after a PMDC check.'
              : lang === 'ur'
                ? 'گوجرانوالہ کے مستند سرکاری و نجی ہسپتالوں سے وابستہ تصدیق شدہ ماہرین سے براہِ راست اپائنٹمنٹ بک کریں۔'
                : 'Consult verified specialists affiliated with Gujranwala hospitals across 20 Medicine & Allied and 20 Surgery & Allied departments.'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="ss-scroll-x flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg shrink-0 max-w-full overflow-x-auto scroll-smooth">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-white text-stone-950 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className={ur ? 'font-urdu' : undefined}>{ur ? 'تمام 40 شعبے' : 'All 40 Departments'}</span>
          </button>
          <button
            onClick={() => setFilter('medicine')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'medicine'
                ? 'bg-white text-emerald-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span className={ur ? 'font-urdu' : undefined}>{ur ? 'میڈیسن (20)' : 'Medicine (20)'}</span>
          </button>
          <button
            onClick={() => setFilter('surgery')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'surgery'
                ? 'bg-white text-amber-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span className={ur ? 'font-urdu' : undefined}>{ur ? 'سرجری (20)' : 'Surgery (20)'}</span>
          </button>
        </div>
      </div>

      {banner}

      {/* Featured Recommended Doctors Strip */}
      <div className="grid gap-5 md:grid-cols-3">
        {featuredRecommended.map(({ doctor, dept }) => (
          <div
            key={doctor.id}
            className="rounded-xl border border-stone-300 bg-white p-5 flex flex-col justify-between space-y-4 shadow-sm"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span className={`font-courier text-emerald-900 font-semibold${ur ? ' font-urdu' : ''}`}>{say(lang, doctor.pmdcNumber)}</span>
                <span className={ur ? 'font-urdu' : undefined}>{profileBadge(doctor, ur)}</span>
              </div>
              <div className="flex items-center gap-3">
                {doctor.isSample && (
                  <img src={sampleDoctorImage(doctor.gender)} alt="" width={48} height={48} className="w-12 h-12 rounded-full border border-stone-200 bg-[#FAF7F0] object-cover shrink-0" loading="lazy" decoding="async" />
                )}
                <h3 className="font-gazette text-lg font-bold text-stone-900">{doctor.name}</h3>
              </div>
              <p className="text-xs font-medium text-emerald-800">
                {ur ? <span className="font-urdu">{dept.nameUr}</span> : dept.nameEn} · <span dir="ltr">{doctor.qualifications}</span>
              </p>
              <div className="text-xs text-stone-600 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                <span className={ur ? 'font-urdu' : undefined}>{say(lang, doctor.hospital)}</span>
              </div>
              <div className="text-xs text-stone-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className={ur ? 'font-urdu' : undefined}>{say(lang, doctor.timings)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-3">
              <span className="font-courier font-bold text-sm text-stone-900 tabular-nums">
                {ur ? 'روپے' : 'PKR'} {doctor.feePkr.toLocaleString()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSpotlightDoctor({ doctor, dept })}
                  className={`px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors${ur ? ' font-urdu' : ''}`}
                >
                  {ur ? 'تفصیل' : 'Dossier'}
                </button>
                <button
                  onClick={() => onBookDoctor(doctor, dept)}
                  className={`px-3.5 py-1.5 rounded-lg bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors${ur ? ' font-urdu' : ''}`}
                >
                  {ur ? 'پاس بک کریں' : 'Book Pass'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* One directory, two steps: 1. specialty (group, search, department), 2. area */}
      <div className="rounded-xl border border-stone-300 bg-[#FAF7F0] p-4 space-y-4" data-testid="directory-filters">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
            {lang === 'ur' ? <span className="font-urdu normal-case tracking-normal">مرحلہ 1 · شعبہ</span> : 'Step 1 · Specialty'}
          </p>
          <div className="grid gap-3 md:grid-cols-12 items-center">
            <label className="md:col-span-6 relative">
              <span className="sr-only">{lang === 'ur' ? 'تلاش' : 'Search'}</span>
              <Search className="w-4 h-4 text-stone-400 absolute start-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'ur'
                    ? 'شعبہ، ڈاکٹر یا عام لفظ لکھیں: دل، بخار، بچہ'
                    : 'Department, doctor, or an everyday word: heart, bukhar, bacha'
                }
                className="w-full min-h-12 ps-10 pe-4 py-2.5 rounded-lg bg-white border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-emerald-800"
              />
            </label>
            <label className="md:col-span-6">
              <span className="sr-only">{lang === 'ur' ? 'شعبہ' : 'Department'}</span>
              <select
                value={activeDept.id}
                onChange={(e) => setSelectedDeptId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-sm text-stone-900 focus:outline-none focus:border-emerald-800"
              >
                {filteredDepartments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {ur ? `${d.id}. ${d.nameUr}${d.is24x7 ? ' · 24/7' : ''}` : `${d.id}. ${d.nameEn}${d.is24x7 ? ' · 24/7' : ''} · ${d.nameUr}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
            {lang === 'ur' ? <span className="font-urdu normal-case tracking-normal">مرحلہ 2 · علاقہ</span> : 'Step 2 · Area'}
          </p>
          <div className="ss-scroll-x flex gap-2 overflow-x-auto pb-1 snap-x scroll-smooth" role="group" aria-label={lang === 'ur' ? 'علاقہ' : 'Area'}>
            {['all', ...areas].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setArea(a)}
                aria-pressed={area === a}
                className={`snap-start shrink-0 inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-full border text-xs font-semibold active:scale-95 transition-all ${
                  area === a ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                }`}
              >
                {a !== 'all' && <MapPin className="w-3.5 h-3.5" aria-hidden="true" />}
                <span className={ur ? 'font-urdu' : undefined}>{a === 'all' ? (ur ? 'تمام علاقے' : 'All areas') : say(lang, a)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Department Broadsheet Roster */}
      <div className="rounded-2xl border border-stone-300 bg-white p-4 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1">
            <div className={`text-xs text-stone-500${ur ? ' font-urdu' : ''}`}>
              <span>
                {activeDept.category === 'medicine'
                  ? ur ? 'میڈیسن اور متعلقہ' : 'Medicine & Allied'
                  : ur ? 'سرجری اور متعلقہ' : 'Surgery & Allied'}
              </span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{ur ? `40 میں سے شعبہ ${activeDept.id}` : `Department ${activeDept.id} of 40`}</span>
            </div>
            <div className="flex items-center gap-3">
              <SpecialtyIcon specialty={activeDept.key} className="w-14 h-14 rounded-xl shrink-0 object-cover" />
              <div>
                <h3 className={`font-gazette text-2xl font-bold text-stone-900${ur ? ' font-urdu' : ''}`}>
                  {ur ? activeDept.nameUr : activeDept.nameEn}
                  {activeDept.is24x7 && (
                    <span className="ms-2 align-middle rounded-md bg-stone-900 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-400">24/7</span>
                  )}
                </h3>
                <div className={`text-xs text-stone-500${ur ? ' font-urdu' : ''}`}>{ur ? activeDept.medicalNameUr : activeDept.medicalNameEn}</div>
                {!ur && (
                  <div className="font-urdu text-base text-emerald-900" dir="rtl">
                    {activeDept.nameUr}
                  </div>
                )}
              </div>
            </div>
            <p className={`text-sm text-stone-600 max-w-2xl${ur ? ' font-urdu' : ''}`}>{ur ? activeDept.scopeUr : activeDept.scope}</p>
          </div>

          <div className={`text-xs text-stone-600 md:text-end space-y-1${ur ? ' font-urdu' : ''}`}>
            <div className="font-semibold text-stone-800">{ur ? 'عام مسائل' : 'Common Conditions'}</div>
            <div>{(ur ? activeDept.symptomsUr : activeDept.symptoms).join(' · ')}</div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rosterDoctors.length === 0 && (
            <p role="status" className="sm:col-span-2 lg:col-span-3 rounded-lg border border-stone-200 bg-[#FAF7F0] px-4 py-6 text-center text-sm text-stone-700">
              {samplesOn ? (
                <>
                  {ur ? 'اس علاقے میں اس شعبے کا کوئی ڈاکٹر ابھی درج نہیں۔ ' : 'No doctor listed in this area for this department yet. '}
                  <button type="button" onClick={() => setArea('all')} className="font-semibold text-emerald-800 underline min-h-11">
                    {ur ? 'تمام علاقے دیکھیں' : 'Show all areas'}
                  </button>
                </>
              ) : (
                <>
                  <span className={ur ? 'font-urdu' : undefined}>
                    {ur ? 'یہاں ابھی کوئی ڈاکٹر شامل نہیں ہوا۔ کیا آپ ڈاکٹر ہیں؟ ' : 'No provider has joined here yet. Are you one? '}
                  </span>
                  {joinUrl ? (
                    <a href={joinUrl} target="_blank" rel="noopener" className={`font-semibold text-emerald-800 underline${ur ? ' font-urdu' : ''}`}>
                      {ur ? 'واٹس ایپ پر شامل ہوں' : 'Join on WhatsApp'}
                    </a>
                  ) : (
                    <span className={ur ? 'font-urdu' : undefined}>{ur ? 'واٹس ایپ پر شامل ہوں۔' : 'Join on WhatsApp.'}</span>
                  )}
                </>
              )}
            </p>
          )}
          {rosterDoctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-xl border border-stone-200 bg-[#FAF7F0]/70 p-4 flex flex-col justify-between space-y-3 hover:border-emerald-800/50 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className={`font-courier text-emerald-900 font-semibold${ur ? ' font-urdu' : ''}`}>{say(lang, doc.pmdcNumber)}</span>
                  <span className={ur ? 'font-urdu' : undefined}>{profileBadge(doc, ur)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {doc.isSample && (
                    <img src={sampleDoctorImage(doc.gender)} alt="" width={40} height={40} className="w-10 h-10 rounded-full border border-stone-200 bg-[#FAF7F0] object-cover shrink-0" loading="lazy" decoding="async" />
                  )}
                  <div className="font-semibold text-base text-stone-900">{doc.name}</div>
                </div>
                <div className="text-xs text-stone-600">
                  <span dir="ltr">{doc.qualifications}</span> ·{' '}
                  {ur ? <span className="font-urdu">{doc.experienceYears} سال کا تجربہ</span> : `${doc.experienceYears} yrs exp`}
                </div>
                <div className="text-xs text-stone-600 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span className={`truncate${ur ? ' font-urdu' : ''}`}>{say(lang, doc.hospital)}</span>
                </div>
                <div className={`text-xs text-stone-500${ur ? ' font-urdu' : ''}`}>{say(lang, doc.zone)} · {say(lang, doc.timings)}</div>
              </div>

              <div className="pt-2.5 border-t border-stone-200 flex items-center justify-between">
                <span className="font-courier font-bold text-sm text-stone-900 tabular-nums">
                  {ur ? 'روپے' : 'Rs.'} {doc.feePkr.toLocaleString()}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSpotlightDoctor({ doctor: doc, dept: activeDept })}
                    className={`px-2.5 py-1 rounded border border-stone-300 bg-white text-xs font-medium text-stone-700 hover:bg-stone-100${ur ? ' font-urdu' : ''}`}
                  >
                    {ur ? 'تفصیل' : 'Dossier'}
                  </button>
                  <button
                    onClick={() => onBookDoctor(doc, activeDept)}
                    className={`px-3 py-1 rounded bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800${ur ? ' font-urdu' : ''}`}
                  >
                    {ur ? 'بک کریں' : 'Book'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showExtendedSamples && samplesOn && (
        <ClinicianSearchPanel lang={lang} embedded query={searchQuery} />
      )}

      {/* Doctor dossier: the shared Sheet slides up on phones and is portalled clear of the era filters */}
      {spotlightDoctor && (
        <Sheet title={spotlightDoctor.doctor.name} onClose={() => setSpotlightDoctor(null)}>
          <div className="text-xs font-courier text-emerald-900 font-semibold">
            <span className={ur ? 'font-urdu' : undefined}>
              {say(lang, spotlightDoctor.doctor.pmdcNumber)}
              {spotlightDoctor.doctor.isSample ? (ur ? ' · نمونہ' : ' · Sample') : ''}
              {spotlightDoctor.doctor.onCall247 ? (ur ? ' · 24/7 آن کال' : ' · 24/7 On-Call') : ''}
            </span>
            <span className="block font-sans font-normal text-stone-600 mt-1">
              <span dir="ltr">{spotlightDoctor.doctor.qualifications}</span> ·{' '}
              {ur ? <span className="font-urdu">{spotlightDoctor.dept.nameUr}</span> : spotlightDoctor.dept.nameEn}
            </span>
          </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200">
              <div className={`text-stone-500${ur ? ' font-urdu' : ''}`}>{ur ? 'ہسپتال / کلینک' : 'Hospital Chamber'}</div>
              <div className={`text-stone-900 font-semibold mt-0.5${ur ? ' font-urdu' : ''}`}>{say(lang, spotlightDoctor.doctor.hospital)}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200">
              <div className={`text-stone-500${ur ? ' font-urdu' : ''}`}>{ur ? 'فیس اور اوقات' : 'Consultation Fee & Hours'}</div>
              <div className="text-emerald-900 font-bold mt-0.5 tabular-nums">
                {ur ? 'روپے' : 'PKR'} {spotlightDoctor.doctor.feePkr.toLocaleString()}
              </div>
              <div className={`text-stone-600 mt-0.5${ur ? ' font-urdu' : ''}`}>{say(lang, spotlightDoctor.doctor.timings)}</div>
            </div>
          </div>

          <div className="border-y border-stone-200 py-4 space-y-2">
            {!ur && (
              <p className="text-sm italic text-stone-700 font-gazette">
                “{spotlightDoctor.doctor.quoteEn}”
              </p>
            )}
            <p className="text-sm font-urdu text-emerald-900" dir="rtl">
              {spotlightDoctor.doctor.quoteUr}
            </p>
          </div>

          <button
            onClick={() => {
              const { doctor, dept } = spotlightDoctor;
              setSpotlightDoctor(null);
              onBookDoctor(doctor, dept);
            }}
            className="w-full py-3 rounded-xl bg-emerald-900 text-white font-bold text-sm hover:bg-emerald-800 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            <span className={ur ? 'font-urdu' : undefined}>{ur ? 'ترجیحی پاس بک کریں' : 'Book Priority Pass'}</span>
          </button>
        </Sheet>
      )}
    </section>
  );
};
