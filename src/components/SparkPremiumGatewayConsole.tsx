import React, { useState } from 'react';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';
import {
  Pill,
  Activity,
  GitBranch,
  MapPin,
  Users,
  Sparkles,
  ShoppingCart,
  CheckCircle2,
  ArrowRight,
  Send,
} from 'lucide-react';
import {
  SHAFIPHARM_CATALOG,
  ALLIED_HEALTH_DISCIPLINES,
  ALL_DEPARTMENTS,
  type PharmacyProduct,
  type ClinicalDepartment,
  type DoctorProfile,
} from '../data/departments';
import type { CertifiedProfile } from '../honeybee/useHoneybee';
import { inDepartment, visibleSamples } from '../honeybee/sampleRetirement';
import { LicenceCheckedBadge } from './LicenceCheckedBadge';
import { NoProviderYet } from './NoProviderYet';
import { pharmImage } from '../data/productImages';
import { getAuthUser } from '../lib/firebase';
import { ShafiPharmLink } from './ShafiPharmLink';
import { AiTriageCard } from './AiTriageCard';

interface ConsoleProps {
  lang: 'en' | 'ur';
  activeGateway: string;
  onSelectGateway: (id: string) => void;
  onAddToCart: (product: PharmacyProduct) => void;
  onOpenPrescriptionModal: () => void;
  onBookDoctor: (doc: DoctorProfile, dept: ClinicalDepartment) => void;
  certifiedProfiles?: CertifiedProfile[];
  showSamples?: boolean;
}

/** @deprecated legacy 5-stage journey, kept for reference (owner rule: never discard). Use SIX_STAGES. */
export const FIVE_STAGES = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'Specialist Consultation', detail: 'Junior review, with escalation to a senior consultant.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehab', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express', detail: 'Digital summary + ShafiPharm flat Rs. 100 doorstep delivery.' },
];

export interface HospitalStage {
  stage: string;
  title: string;
  titleUr: string;
  detail: string;
  checkpoints?: number[];
}

export const SIX_STAGES: HospitalStage[] = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', titleUr: 'یونین کونسل انٹیک و اے آئی ٹرائیج', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'Specialist Consultation', titleUr: 'ماہر مشاورت', detail: 'Junior review, with escalation to a senior consultant.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD Clinical Care', titleUr: 'تشخیص اور او پی ڈی / آئی پی ڈی نگہداشت', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehabilitation', titleUr: 'مشاہدہ و بحالی', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express Delivery', titleUr: 'ڈسچارج و گھر تک ترسیل', detail: 'Digital summary + free ShafiPharm Express doorstep delivery (Model Town first, then every UC).' },
  { stage: '06', title: 'Follow-up & Recovery Check-in', titleUr: 'فالو اپ و صحت یابی چیک اِن', detail: 'Automated check-ins on Day 3, Day 7 and Day 14 after discharge.', checkpoints: [3, 7, 14] },
];

export const SparkPremiumGatewayConsole: React.FC<ConsoleProps> = ({
  lang,
  activeGateway,
  onSelectGateway,
  onAddToCart,
  onOpenPrescriptionModal,
  onBookDoctor,
  certifiedProfiles = [],
  showSamples = true,
}) => {
  /** The certified doctor of a department, else its sample while samples are still shown, else nobody. */
  const doctorFor = (dept: ClinicalDepartment): DoctorProfile | undefined =>
    certifiedProfiles.find((p) => inDepartment(dept, p)) ?? visibleSamples(dept, certifiedProfiles, showSamples)[0];
  const [matchGender, setMatchGender] = useState<'female' | 'male' | 'child'>('female');
  const [matchRegion, setMatchRegion] = useState('Chest & Heart');
  const [matchMode, setMatchMode] = useState<'medicine' | 'surgery'>('medicine');
  const [aiQuery, setAiQuery] = useState('');
  const [aiHistory, setAiHistory] = useState<Array<{ role: 'user' | 'model'; content: string }>>([]);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiAskedQuery, setAiAskedQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const gateways = [
    { id: 'shafipharm', num: '01', label: 'ShafiPharm Express', icon: Pill },
    { id: 'allied', num: '02', label: 'Allied Health', icon: Activity },
    { id: 'flow', num: '03', label: '6-Stage Flow', icon: GitBranch },
    { id: 'nodes', num: '04', label: `${PILOT_ZONE_COUNT} City Nodes`, icon: MapPin },
    { id: 'directory', num: '05', label: 'Specialist Roster', icon: Users },
    { id: 'matchmaker', num: '06', label: 'AI Matchmaker', icon: Sparkles },
  ];

  const matchedDepartments = ALL_DEPARTMENTS.filter((d) => {
    if (d.category !== matchMode) return false;
    // Body region -> department keys from the one department list (src/data/shafiDepartments.ts).
    const regionMap: Record<string, string[]> = {
      'Chest & Heart': ['cardiology', 'pulmonology', 'cardiac_surgery', 'anesthesiology'],
      'Brain & Nerves': ['neurology', 'neurosurgery', 'psychiatry'],
      'Women & Child': ['pediatrics', 'gynecology', 'pediatric_surgery', 'gynecologic_oncology'],
      'Bones & Joints': ['orthopedics', 'trauma_surgery', 'rheumatology', 'physiotherapy'],
      'Abdomen & Kidney': ['gastroenterology', 'nephrology', 'urology', 'general_surgery', 'colorectal_surgery'],
      'Skin, Eye & ENT': ['dermatology', 'ophthalmology', 'ent', 'oral_maxillofacial', 'plastic_surgery'],
    };
    const keys = regionMap[matchRegion] || [];
    return keys.includes(d.key);
  }).slice(0, 3);

  const handleAskGemini = async () => {
    const trimmed = aiQuery.trim();
    if (!trimmed) return;
    setAiLoading(true);
    setAiAskedQuery(trimmed);
    const nextHistory = [...aiHistory.slice(-10), { role: 'user' as const, content: trimmed }];
    try {
      const user = await getAuthUser();
      if (!user) {
        const offlineMsg =
          `Recommended Specialty (${matchMode === 'medicine' ? 'Medicine' : 'Surgery'}): ${
            matchedDepartments[0]?.nameEn || 'General physician (medicine)'
          }. Sign in with Google to run live Gemini clinical navigation.`;
        setAiReply(offlineMsg);
        return;
      }
      const token = await user.getIdToken();
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          role: matchGender,
          messages: nextHistory,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const replyText = data.response || data.error || 'Consultation guidance received.';
      setAiReply(replyText);
      if (res.ok && data.success && data.response) {
        setAiHistory([...nextHistory, { role: 'model', content: String(data.response) }]);
        setAiQuery('');
      }
    } catch {
      setAiReply('Unable to reach AI triage service right now. Please select a specialist below.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section id="gateways" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-6">
      <div className="border-b border-stone-300 pb-4 space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Clinical Services &amp; Pharmacy
        </div>
        <h2 className="font-gazette text-2xl sm:text-4xl font-bold text-stone-900">
          {lang === 'ur' ? (
            <span className="font-urdu text-stone-900" dir="rtl">
              شافی شفا کی کلینیکل سروسز اور شافی فارم ایکسپریس
            </span>
          ) : (
            'Medical Services & ShafiPharm'
          )}
        </h2>
      </div>

      {/* Gateway Filter Tabs */}
      <div role="tablist" aria-label="Clinical service gateways" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {gateways.map((gw) => {
          const Icon = gw.icon;
          const active = activeGateway === gw.id;
          return (
            <button
              key={gw.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectGateway(gw.id)}
              className={`min-h-11 p-3 rounded-xl border text-start active:scale-[0.98] transition-all ${
                active
                  ? 'border-emerald-900 bg-emerald-900 text-white shadow-sm'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-emerald-800/50 hover:bg-[#FAF7F0]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-courier font-bold ${active ? 'text-amber-300' : 'text-stone-600'}`}>
                  {gw.num}
                </span>
                <Icon className={`w-4 h-4 ${active ? 'text-amber-300' : 'text-emerald-800'}`} />
              </div>
              <div className="font-semibold text-xs sm:text-sm truncate">{gw.label}</div>
            </button>
          );
        })}
      </div>

      {/* Active Gateway Panel */}
      <div className="rounded-2xl border border-stone-300 bg-white p-4 sm:p-8 shadow-sm">
        {activeGateway === 'shafipharm' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <h3 className="font-gazette text-xl font-bold text-stone-900">
                  ShafiPharm Express — 50% Subsidized Clinical Hardware &amp; Medicines
                </h3>
                <p className="text-sm text-stone-600 mt-0.5">
                  Free doorstep delivery of medicines: starting in Model Town with a partner pharmacy, then every Union Council of Gujranwala. Orders are placed on ShafiPharm.
                </p>
              </div>
              <button
                onClick={onOpenPrescriptionModal}
                className="px-4 py-2 rounded-lg bg-emerald-900 text-white font-semibold text-xs hover:bg-emerald-800 transition-colors whitespace-nowrap"
              >
                Upload Prescription (OCR)
              </button>
            </div>

            <p className="text-xs text-stone-600">
              {lang === 'ur' ? 'فارمیسی کے مالک ہیں؟ ' : 'Own a pharmacy? '}
              <a href="/for-doctors" data-route className="font-semibold text-emerald-800 underline">
                {lang === 'ur' ? 'ڈاکٹرز اور کلینکس کا صفحہ' : 'See the page for doctors, clinics and pharmacies'}
              </a>
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHAFIPHARM_CATALOG.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF7F0]/80 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    {pharmImage(item.id) && (
                      <img
                        src={pharmImage(item.id)!}
                        alt=""
                        width={480}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="w-full aspect-square max-h-40 object-contain rounded-lg bg-[#FBF8F0]"
                      />
                    )}
                    <div className="text-xs font-medium text-emerald-800">{item.badge}</div>
                    <ShafiPharmLink
                      productId={item.id}
                      className="block font-semibold text-stone-900 text-base hover:text-emerald-900 hover:underline"
                    >
                      {item.nameEn}
                    </ShafiPharmLink>
                    <div className="font-urdu text-sm text-amber-900" dir="rtl">
                      {item.nameUr}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <ShafiPharmLink productId={item.id} className="hover:underline" title="Buy on ShafiPharm">
                      <span className="text-xs line-through text-stone-600 mr-2 tabular-nums">
                        Rs. {item.originalPricePkr.toLocaleString()}
                      </span>
                      <span className="font-courier font-bold text-emerald-900 text-base tabular-nums">
                        Rs. {item.subsidizedPricePkr.toLocaleString()}
                      </span>
                    </ShafiPharmLink>
                    <button
                      onClick={() => onAddToCart(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeGateway === 'allied' && (
          <div className="space-y-5">
            <div>
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                Allied Health Sciences (AHPC Aligned · 22 Disciplines)
              </h3>
              <p className="text-sm text-stone-600">
                Synchronized rehabilitation, diagnostics, nutrition, dialysis, and biomedical support.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {ALLIED_HEALTH_DISCIPLINES.map((disc, idx) => (
                <div
                  key={disc}
                  className="p-3.5 rounded-xl border border-stone-200 bg-[#FAF7F0] flex items-center gap-2.5 text-xs text-stone-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0" />
                  <span>
                    <strong className="text-amber-900 font-courier mr-1">
                      {String(idx + 1).padStart(2, '0')}.
                    </strong>
                    {disc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeGateway === 'flow' && (
          <div className="space-y-5">
            <div>
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                6-Stage Hospital Flow &amp; Cross-UC Referral Protocol
              </h3>
              <p className="text-sm text-stone-600">
                Standardized patient pathway from Union Council intake to Day 14 recovery check-in.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
              {SIX_STAGES.map((st) => (
                <div
                  key={st.stage}
                  className="p-4 rounded-xl border border-stone-200 bg-[#FAF7F0] space-y-2"
                >
                  <div className="text-xs font-courier font-bold text-amber-800">Stage {st.stage}</div>
                  <div className="font-semibold text-sm text-stone-900">{st.title}</div>
                  <div className="font-urdu text-xs text-emerald-900" dir="rtl">{st.titleUr}</div>
                  <p className="text-xs text-stone-600 leading-relaxed">{st.detail}</p>
                  {st.checkpoints && (
                    <div className="flex items-center gap-2 pt-1" aria-label="Follow-up check-in days">
                      {st.checkpoints.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#C5A059] bg-white text-[11px] font-courier font-bold text-emerald-900 tabular-nums"
                        >
                          D{d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeGateway === 'nodes' && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                {PILOT_ZONE_COUNT} City Nodes Across East, West &amp; North Gujranwala
              </h3>
              <p className="text-sm text-stone-600">
                Explore Union Council areas and neighboring corridors (Daska, Pasrur, Sialkot, Hafizabad) below.
              </p>
            </div>
            <a
              href="#nodes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-xs hover:bg-emerald-800"
            >
              <span>Jump to Gujranwala Map</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}

        {activeGateway === 'directory' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-gazette text-xl font-bold text-stone-900">Quick Specialist Roster</h3>
                <p className="text-sm text-stone-600">
                  Direct booking across priority Gujranwala clinical departments.
                </p>
              </div>
              <a href="#departments" className="text-xs font-semibold text-emerald-800 hover:underline">
                View all 40 departments →
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_DEPARTMENTS.slice(0, 6).map((dept) => {
                const doc = doctorFor(dept);
                const cert = doc as Partial<CertifiedProfile> | undefined;
                return (
                  <div
                    key={dept.id}
                    className="p-4 rounded-xl border border-stone-200 bg-[#FAF7F0] flex flex-col justify-between gap-3"
                  >
                    {!doc ? (
                      <div>
                        <div className="font-semibold text-stone-900 text-sm">{dept.nameEn}</div>
                        <p className="text-xs text-stone-700 mt-1"><NoProviderYet lang={lang} /></p>
                      </div>
                    ) : (
                      <>
                        <div>
                          {doc.isSample ? (
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-amber-700/40 bg-amber-50 text-amber-900">Sample listing</span>
                          ) : (
                            <div className="text-xs font-courier text-emerald-900 font-semibold">{doc.pmdcNumber}</div>
                          )}
                          <div className="font-semibold text-stone-900 text-sm mt-0.5">{doc.name}</div>
                          <div className="text-xs text-stone-700">{dept.nameEn}</div>
                          <div className="text-xs text-stone-500 mt-1">{doc.hospital}</div>
                          <LicenceCheckedBadge lang={lang} checkedAt={cert?.licenceCheckedAt} register={cert?.licenceCheckedRegister} />
                        </div>
                        <button
                          onClick={() => onBookDoctor(doc, dept)}
                          className="w-full py-2 rounded-lg bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
                        >
                          {doc.feePkr ? `Book Pass (Rs. ${doc.feePkr})` : 'Book Pass'}
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeGateway === 'matchmaker' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                AI Field Matchmaker — 3-Step Clinical Specialty Triage
              </h3>
              <p className="text-sm text-stone-600">
                Select patient profile, body region, and track to find Gujranwala consultants.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-600">1. Patient Group</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['female', 'male', 'child'] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setMatchGender(g)}
                      className={`py-2 rounded-lg text-xs font-semibold border capitalize ${
                        matchGender === g
                          ? 'bg-emerald-900 text-white border-emerald-900'
                          : 'bg-[#FAF7F0] text-stone-700 border-stone-300'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-600">2. Body Region</label>
                <select
                  value={matchRegion}
                  onChange={(e) => setMatchRegion(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF7F0] border border-stone-300 text-xs text-stone-900"
                >
                  <option>Chest &amp; Heart</option>
                  <option>Brain &amp; Nerves</option>
                  <option>Women &amp; Child</option>
                  <option>Bones &amp; Joints</option>
                  <option>Abdomen &amp; Kidney</option>
                  <option>Skin, Eye &amp; ENT</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-600">3. Clinical Track</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['medicine', 'surgery'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMatchMode(m)}
                      className={`py-2 rounded-lg text-xs font-semibold border capitalize ${
                        matchMode === m
                          ? 'bg-amber-800 text-white border-amber-800'
                          : 'bg-[#FAF7F0] text-stone-700 border-stone-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {matchedDepartments.map((dept) => (
                <div
                  key={dept.id}
                  className="p-4 rounded-xl border border-stone-300 bg-[#FAF7F0] space-y-2"
                >
                  <div className="text-xs font-medium text-emerald-800">Matched Department</div>
                  <div className="font-semibold text-sm text-stone-900">{dept.nameEn}</div>
                  <div className="font-urdu text-xs text-amber-900" dir="rtl">
                    {dept.nameUr}
                  </div>
                  {doctorFor(dept) ? (
                    <button
                      onClick={() => onBookDoctor(doctorFor(dept)!, dept)}
                      className="mt-2 w-full py-2 rounded-lg bg-emerald-900 text-white font-semibold text-xs hover:bg-emerald-800"
                    >
                      Book {doctorFor(dept)!.name}
                    </button>
                  ) : (
                    <p className="text-xs text-stone-700"><NoProviderYet lang={lang} /></p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-stone-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="ai-triage-input" className="text-xs font-semibold text-stone-700 block">
                  Ask Clinical Navigation Assistant (English or Urdu)
                </label>
                {aiHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAiHistory([]);
                      setAiReply(null);
                      setAiAskedQuery('');
                    }}
                    className="text-xs font-semibold text-stone-600 hover:text-stone-900 underline"
                  >
                    Clear chat
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  id="ai-triage-input"
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !aiLoading) {
                      e.preventDefault();
                      handleAskGemini();
                    }
                  }}
                  placeholder="Describe symptoms briefly (e.g., high fever for 3 days in Satellite Town)..."
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                />
                <button
                  type="button"
                  onClick={handleAskGemini}
                  disabled={aiLoading || !aiQuery.trim()}
                  className="px-4 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-xs hover:bg-emerald-800 inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{aiLoading ? 'Analyzing...' : 'Triage'}</span>
                </button>
              </div>
              {aiReply && <AiTriageCard query={aiAskedQuery} lang={lang} />}
              {aiHistory.length > 0 ? (
                <div className="space-y-2">
                  {aiHistory.map((turn, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border text-sm whitespace-pre-wrap ${
                        turn.role === 'user'
                          ? 'bg-emerald-50/70 border-emerald-200 text-stone-900'
                          : 'bg-[#FAF7F0] border-stone-300 text-stone-800'
                      }`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                        {turn.role === 'user' ? 'You' : 'Shafi Shifa Assistant'}
                      </div>
                      {turn.content}
                    </div>
                  ))}
                </div>
              ) : (
                aiReply && (
                  <div className="p-4 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-800 whitespace-pre-wrap">
                    {aiReply}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
