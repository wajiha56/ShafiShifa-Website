import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Home,
  MessageCircle,
  PhoneCall,
  Pill,
  Send,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  buildSampleTop6,
  buildWhatsAppShareUrl,
  getHoneycombNode,
  HOME_SHIFA_SERVICES,
  HONEYCOMB_36_NODES,
  HONEYCOMB_SPECIALTIES,
  SAMPLE_BADGE_EN,
  SAMPLE_BADGE_UR,
  type HoneycombNode,
  type Top6DirectoryEntry,
  COMING_LATER_TEXT,
  isNodeInPilot,
} from '../data/honeycombNodes';
import {
  createHomeShifaBooking,
  fetchHoneycombNodes,
  fetchTop6Directory,
  isSupabaseLive,
  type HomeShifaBookingResult,
} from '../lib/supabaseClient';
import {
  ColorLegendBar,
  feeBadgeStyle,
  feeTierLabel,
  liveStatusLabel,
  liveStatusStyle,
  NodeSelector,
  tierBadgeStyle,
} from './NodeSelector';
import { OnboardingWizard } from './OnboardingWizards';

export type HoneycombTab =
  | 'triage'
  | 'home-shifa'
  | 'matchmaker'
  | 'uc-onboarding'
  | 'allied-onboarding'
  | 'pharmacy-onboarding';

interface TriageResponse {
  node_id: number;
  node_area_en: string;
  node_area_ur: string;
  uc_code: string;
  user_message: string;
  /** Set by the server's fixed red-flag word list, not by the AI (PROMPT 0 rule 9, middle way). */
  red_flag?: boolean;
  emergency_notice?: string | null;
  triage_data: {
    follow_up_questions: string[];
    /** A suggestion only; empty when the AI gave none. */
    recommended_specialty: string;
    holistic_guidance: string;
    medical_disclaimer: string;
  };
}

export const HoneycombHub: React.FC<{
  lang: 'en' | 'ur';
  initialTab?: HoneycombTab;
  onBackHome?: () => void;
}> = ({ lang, initialTab = 'triage', onBackHome }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';

  const [activeTab, setActiveTab] = useState<HoneycombTab>(initialTab);
  const [nodes, setNodes] = useState<HoneycombNode[]>(HONEYCOMB_36_NODES);
  const [dataMode, setDataMode] = useState<'live' | 'sample'>(isSupabaseLive ? 'live' : 'sample');
  const [selectedNodeId, setSelectedNodeId] = useState<number>(1);

  // Tab 1: AI Triage state
  const [symptoms, setSymptoms] = useState('');
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState<string | null>(null);
  const [triageResult, setTriageResult] = useState<TriageResponse | null>(null);

  // Tab 2: Home Shifa state
  const [homeService, setHomeService] = useState<string>(HOME_SHIFA_SERVICES[0].id);
  const [preferredSlot, setPreferredSlot] = useState('Today · 4:00 PM – 6:00 PM');
  const [patientPhone, setPatientPhone] = useState('');
  const [homeUrgency, setHomeUrgency] = useState('Routine');
  const [homeSubmitting, setHomeSubmitting] = useState(false);
  const [homeTicket, setHomeTicket] = useState<HomeShifaBookingResult | null>(null);
  const [homeError, setHomeError] = useState<string | null>(null);

  // Tab 3: Top 6 Matchmaker state
  const [specialty, setSpecialty] = useState<string>('Cardiology');
  const [top6Specialists, setTop6Specialists] = useState<Top6DirectoryEntry[]>(() =>
    buildSampleTop6(1, 'Cardiology').specialists
  );
  const [top6Facilities, setTop6Facilities] = useState<Top6DirectoryEntry[]>(() =>
    buildSampleTop6(1, 'Cardiology').facilities
  );
  const [top6Mode, setTop6Mode] = useState<'live' | 'sample' | 'coming_later'>('sample');
  const [top6Loading, setTop6Loading] = useState(false);

  // Load 36 nodes from Supabase if configured
  useEffect(() => {
    let alive = true;
    void fetchHoneycombNodes().then((res) => {
      if (!alive) return;
      setNodes(res.nodes);
      setDataMode(res.mode);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Load strict Top 6 Specialists & Top 6 Facilities whenever Node or Specialty changes
  useEffect(() => {
    let alive = true;
    setTop6Loading(true);
    void fetchTop6Directory(selectedNodeId, specialty).then((res) => {
      if (!alive) return;
      setTop6Specialists(res.specialists.slice(0, 6));
      setTop6Facilities(res.facilities.slice(0, 6));
      setTop6Mode(res.mode);
      setTop6Loading(false);
    });
    return () => {
      alive = false;
    };
  }, [selectedNodeId, specialty]);

  const currentNode = nodes.find((n) => n.node_id === selectedNodeId) ?? getHoneycombNode(selectedNodeId);
  const nodeInPilot = isNodeInPilot(selectedNodeId);
  const comingLaterNotice = (
    <div role="status" className={`rounded-lg border border-amber-600/50 bg-amber-50 p-3.5 text-sm text-amber-950${ur ? ' font-urdu' : ''}`}>
      <strong>{currentNode.area_en} · {COMING_LATER_TEXT.label[lang]}.</strong> {COMING_LATER_TEXT.notice[lang]}
    </div>
  );

  const tabs: Array<{ id: HoneycombTab; icon: typeof Sparkles; en: string; ur: string }> = [
    { id: 'triage', icon: Sparkles, en: 'AI Triage', ur: 'اے آئی ٹرائیج' },
    { id: 'home-shifa', icon: Home, en: 'Home Shifa', ur: 'ہوم شفا' },
    { id: 'matchmaker', icon: Stethoscope, en: 'Top 6 Matchmaker', ur: 'ٹاپ 6 ڈائریکٹری' },
    { id: 'uc-onboarding', icon: Building2, en: '36-Node UC', ur: '36 نوڈ یو سی' },
    { id: 'allied-onboarding', icon: Users, en: 'Allied Health', ur: 'الائیڈ ہیلتھ' },
    { id: 'pharmacy-onboarding', icon: Pill, en: 'Pharmacy HBCS', ur: 'فارمیسی HBCS' },
  ];

  const handleRunTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = symptoms.trim();
    if (!cleaned) {
      setTriageError(ur ? 'براہِ کرم اپنی علامات مختصر طور پر لکھیں۔' : 'Please describe your symptoms first.');
      return;
    }
    setTriageLoading(true);
    setTriageError(null);
    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          node_id: selectedNodeId,
          symptoms: cleaned,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTriageError(data?.error || 'AI Triage could not be completed right now. For emergencies call Rescue 1122.');
        return;
      }
      setTriageResult(data);
    } catch {
      setTriageError('Network error while contacting AI Triage. For emergencies call Rescue 1122.');
    } finally {
      setTriageLoading(false);
    }
  };

  const handleHomeBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setHomeError(null);
    if (!patientPhone.trim()) {
      setHomeError(ur ? 'براہِ کرم مریض کا فون / واٹس ایپ نمبر درج کریں۔' : 'Please enter a valid patient phone or WhatsApp number.');
      return;
    }
    setHomeSubmitting(true);
    try {
      const ticket = await createHomeShifaBooking({
        node_id: selectedNodeId,
        patient_phone: patientPhone.trim(),
        service_type: homeService,
        preferred_slot: preferredSlot,
        triage_urgency: homeUrgency,
      });
      setHomeTicket(ticket);
    } catch {
      setHomeTicket(null);
      setHomeError(
        ur
          ? 'آپ کی درخواست نہیں بھیجی جا سکی، کوئی وزٹ بک نہیں ہوا۔ دوبارہ کوشش کریں۔ ایمرجنسی میں ریسکیو 1122 پر کال کریں۔'
          : 'Your request was NOT sent and no visit is booked. Please try again. In an emergency, call Rescue 1122.'
      );
    } finally {
      setHomeSubmitting(false);
    }
  };

  return (
    <section
      id="honeycomb-hub"
      dir={ur ? 'rtl' : 'ltr'}
      className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 space-y-5"
      aria-label="Shafi Shifa 36-Node Honeycomb Hub"
    >
      {/* Top Masthead & Live/Offline Status (ss-page-plate: premium 3D plate from src/premium/premium.css) */}
      <div className="ss-page-plate rounded-2xl border border-stone-300 bg-white p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="text-xs font-semibold text-emerald-800 hover:underline mb-1 inline-flex items-center gap-1"
              >
                ← {ur ? 'شافی شفا ہوم پر واپس جائیں' : 'Back to Shafi Shifa Gazette'}
              </button>
            )}
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
              Shafi Shifa · Honeybee Code Studio · 36 UC Honeycomb Nodes
            </p>
            <h1 className={`font-gazette text-2xl sm:text-4xl font-bold text-stone-900 leading-tight text-balance${uf}`}>
              {ur
                ? 'شافی شفا — گوجرانوالہ ڈویژن 36-نوڈ ہنی کومب نیٹ ورک'
                : 'Gujranwala Division 36-Node Honeycomb Hub'}
            </h1>
            <p className={`text-xs sm:text-sm text-stone-600 max-w-2xl${uf}`}>
              {ur
                ? 'گوجرانوالہ سٹی، صدر، کامونکی، وزیرآباد اور نوشہرہ ورکاں کے 36 یونین کونسل نوڈز کے لیے اے آئی ٹرائیج، Home Shifa، ٹاپ 6 ماہرین اور آن بورڈنگ۔'
                : 'AI Triage, Home Shifa dispatch, strict Top 6 Specialists & Facilities, and Honeybee Code Studio onboarding across all 36 Union Council nodes.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="supabase-mode-badge"
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                dataMode === 'live'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-600/40'
                  : 'bg-amber-50 text-amber-950 border-amber-600/40'
              }`}
            >
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dataMode === 'live' ? 'Live Supabase Connected' : 'Offline / Sample Mode'}</span>
            </span>
          </div>
        </div>

        {/* Holistic Health & Psycho-Spiritual Daily Wellness Card */}
        <div className="rounded-xl border border-emerald-800/20 bg-emerald-50/40 p-3.5 sm:p-4 flex items-start gap-3">
          <HeartHandshake className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5 text-xs sm:text-sm">
            <div className="font-semibold text-emerald-950">
              {ur ? 'روزانہ جسمانی، ذہنی اور روحانی تندرستی' : 'Daily Holistic Wellness (Body, Mind & Spirit)'}
            </div>
            <p className={`text-stone-700 leading-relaxed${uf}`}>
              {ur
                ? 'شفا صرف دوا سے نہیں بلکہ پرسکون دل، صاف پانی، مناسب نیند اور وقت پر ماہر معالج سے مشورے سے ملتی ہے۔ پریشانی میں گہرے سانس لیں، دعا کریں اور علامات کو نظرانداز نہ کریں۔'
                : 'Lasting healing brings together timely medical care, steady hydration, calm breathing, and peace of heart. Pause, stay hydrated, and consult a qualified clinician early when symptoms persist.'}
            </p>
          </div>
        </div>

        <ColorLegendBar lang={lang} />
      </div>

      {/* Sticky Horizontal Scrollable 6-Tab Pill Bar (Mobile-First) */}
      <div className="ss-tabbar sticky top-[calc(var(--banner-h,2rem)+3rem)] lg:top-[var(--banner-h,2.5rem)] z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-1.5 bg-[#F6F1E7]/95 backdrop-blur-md">
        <div
          role="tablist"
          aria-label="Shafi Shifa 6 Core Modules"
          className="ss-scroll-x flex items-center gap-2 overflow-x-auto snap-x scroll-smooth pb-1"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const on = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTab(tab.id)}
                className={`snap-start shrink-0 min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-95 transition-all ${
                  on
                    ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-xs'
                    : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className={uf}>{ur ? tab.ur : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <div className="rounded-2xl border border-stone-300 bg-white p-4 sm:p-7 shadow-xs">
        {/* TAB 1: AI TRIAGE & HOLISTIC SYMPTOM ROUTER */}
        {activeTab === 'triage' && (
          <div className="space-y-5">
            <div className="space-y-1 pb-3 border-b border-stone-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Tab 1 · Gemini AI Symptom Router
              </p>
              <h2 className={`font-gazette text-xl sm:text-2xl font-bold text-stone-900${uf}`}>
                {ur ? 'اے آئی ٹرائیج اور علامات کی رہنمائی' : 'AI Triage & Holistic Symptom Router'}
              </h2>
            </div>

            <form onSubmit={handleRunTriage} className="space-y-4">
              <NodeSelector
                nodes={nodes}
                value={selectedNodeId}
                onChange={setSelectedNodeId}
                lang={lang}
                id="triage-node-select"
              />

              <div className="space-y-1.5">
                <label htmlFor="triage-symptoms-input" className={`block text-xs font-semibold text-stone-700${uf}`}>
                  {ur ? 'اپنی علامات، مدت اور شدت بیان کریں' : 'Describe your symptoms, duration, and any warning signs'}
                </label>
                <textarea
                  id="triage-symptoms-input"
                  rows={3}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder={
                    ur
                      ? 'مثلاً: دو دن سے ہلکا بخار اور گھٹنے میں درد ہے، ماڈل ٹاؤن میں ہوم نرس یا ڈاکٹر درکار ہے…'
                      : 'e.g. Mild fever and knee pain for 2 days in Model Town, wondering if Home Shifa or OPD is best…'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    'Mild fever & body aches for 2 days',
                    'Sudden chest tightness & sweating',
                    'Elderly parent needs BP check & physio at home',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSymptoms(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-stone-200 bg-[#FAF7F0] text-stone-700 hover:bg-stone-200/70 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={triageLoading}
                  className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {triageLoading
                      ? ur
                        ? 'جیمنی تجزیہ کر رہا ہے…'
                        : 'Running Gemini AI Triage…'
                      : ur
                        ? 'اے آئی ٹرائیج چلائیں'
                        : 'Run AI Triage'}
                  </span>
                </button>
                <a
                  href="tel:1122"
                  className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-700/40 bg-red-50 text-red-900 font-semibold text-sm hover:bg-red-100"
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>{ur ? 'ایمرجنسی: ریسکیو 1122' : 'Emergency? Call Rescue 1122'}</span>
                </a>
              </div>
            </form>

            {triageError && (
              <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs sm:text-sm text-red-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{triageError}</span>
              </div>
            )}

            {triageResult && (
              <div className="rounded-xl border border-stone-300 bg-[#FAF7F0] p-4 sm:p-5 space-y-4">
                {triageResult.red_flag && (
                  <div role="alert" className="rounded-lg border-2 border-red-700 bg-red-50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-red-950">
                    <div className={`flex items-start gap-2 text-sm font-bold${uf}`}>
                      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{triageResult.emergency_notice}</span>
                    </div>
                    <a
                      href="tel:1122"
                      className="min-h-11 inline-flex items-center px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-bold hover:bg-red-800"
                    >
                      {ur ? '1122 پر کال کریں' : 'Call 1122'}
                    </a>
                  </div>
                )}

                <div className="rounded-lg border border-stone-300 bg-white p-3.5 flex flex-wrap items-center justify-between gap-2 text-stone-900">
                  <div className="text-xs font-semibold">
                    Node {triageResult.node_id} ({triageResult.uc_code})
                  </div>
                  {triageResult.triage_data.recommended_specialty && (
                    <div className={`text-xs${uf}`}>
                      {ur ? 'تجویز (صرف رہنمائی): ' : 'Suggested doctor (guidance only): '}
                      <strong>{triageResult.triage_data.recommended_specialty}</strong>
                    </div>
                  )}
                </div>

                <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{triageResult.user_message}</p>

                {triageResult.triage_data.follow_up_questions.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                      {ur ? 'اگلے 3–4 سوالات' : 'Targeted Follow-Up Questions'}
                    </div>
                    <ul className="list-disc ps-5 space-y-1 text-xs sm:text-sm text-stone-800">
                      {triageResult.triage_data.follow_up_questions.map((q, i) => (
                        <li key={i} className={uf}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {triageResult.triage_data.holistic_guidance && (
                  <div className="rounded-lg border border-emerald-700/25 bg-white p-3 text-xs text-stone-700">
                    <strong className="text-emerald-900">{ur ? 'روحانی و ذہنی سکون: ' : 'Holistic Note: '}</strong>
                    <span className={uf}>{triageResult.triage_data.holistic_guidance}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const matched = HONEYCOMB_SPECIALTIES.find((s) =>
                        triageResult.triage_data.recommended_specialty.toLowerCase().includes(s.id.toLowerCase())
                      );
                      if (matched) setSpecialty(matched.id);
                      setActiveTab('matchmaker');
                    }}
                    className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2942] text-white text-xs font-semibold hover:opacity-95"
                  >
                    <span>{ur ? 'اس شعبے کے ٹاپ 6 ماہرین دیکھیں' : 'View Top 6 Specialists for this Node'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  {/* The patient decides whether a home visit suits them; the AI does not judge that. */}
                  {!triageResult.red_flag && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('home-shifa')}
                      className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800"
                    >
                      <span>{ur ? 'Home Shifa وزٹ بک کریں' : 'Book Home Shifa Visit'}</span>
                    </button>
                  )}

                  <a
                    href={buildWhatsAppShareUrl(
                      `Shafi Shifa AI Triage Summary\nNode ${triageResult.node_id} (${triageResult.uc_code}): ${triageResult.node_area_en}${triageResult.triage_data.recommended_specialty ? `\nSuggested doctor (guidance only): ${triageResult.triage_data.recommended_specialty}` : ''}\nTime: ${new Date().toISOString()}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-emerald-700/40 bg-emerald-50 text-emerald-950 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                    <span>{ur ? 'واٹس ایپ پر شیئر کریں' : 'Share Triage on WhatsApp'}</span>
                  </a>
                </div>

                <p className="text-[11px] text-stone-600 border-t border-stone-200 pt-2.5">
                  {triageResult.triage_data.medical_disclaimer}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SHAFI HOME & HOME SHIFA (AT-HOME CARE) */}
        {activeTab === 'home-shifa' && (
          <div className="space-y-5">
            <div className="space-y-1 pb-3 border-b border-stone-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Tab 2 · Shafi Home &amp; Home Shifa Dispatch
              </p>
              <h2 className={`font-gazette text-xl sm:text-2xl font-bold text-stone-900${uf}`}>
                {ur ? 'گھر پر نرسنگ، فزیوتھراپی، لیب اور ڈاکٹر وزٹ' : 'On-Demand At-Home Healthcare Dispatch'}
              </h2>
            </div>

            <form onSubmit={handleHomeBooking} className="space-y-4">
              <NodeSelector
                nodes={nodes}
                value={selectedNodeId}
                onChange={setSelectedNodeId}
                lang={lang}
                id="home-shifa-node-select"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="home-service" className={`block text-xs font-semibold text-stone-700${uf}`}>
                    {ur ? 'ہوم سروس منتخب کریں' : 'Home Shifa Service Type'}
                  </label>
                  <select
                    id="home-service"
                    value={homeService}
                    onChange={(e) => setHomeService(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
                  >
                    {HOME_SHIFA_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {ur ? `${s.ur} — ${s.en}` : s.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="home-slot" className={`block text-xs font-semibold text-stone-700${uf}`}>
                    {ur ? 'موزوں وقت' : 'Preferred Time Slot'}
                  </label>
                  <select
                    id="home-slot"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
                  >
                    <option value="Today · 10:00 AM – 12:00 PM">Today · 10:00 AM – 12:00 PM</option>
                    <option value="Today · 4:00 PM – 6:00 PM">Today · 4:00 PM – 6:00 PM</option>
                    <option value="Today · 7:00 PM – 9:00 PM">Today · 7:00 PM – 9:00 PM</option>
                    <option value="Tomorrow · 9:00 AM – 11:00 AM">Tomorrow · 9:00 AM – 11:00 AM</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="home-phone" className={`block text-xs font-semibold text-stone-700${uf}`}>
                    {ur ? 'مریض کا فون / واٹس ایپ نمبر' : 'Patient Phone / WhatsApp'}
                  </label>
                  <input
                    id="home-phone"
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full min-h-11 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900 font-courier"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="home-urgency" className={`block text-xs font-semibold text-stone-700${uf}`}>
                    {ur ? 'نوعیت / ترجیح' : 'Urgency'}
                  </label>
                  <select
                    id="home-urgency"
                    value={homeUrgency}
                    onChange={(e) => setHomeUrgency(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
                  >
                    <option value="Routine">Routine / Scheduled</option>
                    <option value="Urgent (Within 24h)">Urgent (Within 24h)</option>
                  </select>
                </div>
              </div>

              {!nodeInPilot && comingLaterNotice}

              {homeError && (
                <p role="alert" className="text-xs text-red-800 font-medium">{homeError}</p>
              )}

              <button
                type="submit"
                disabled={homeSubmitting || !nodeInPilot}
                className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>
                  {homeSubmitting
                    ? ur
                      ? 'ڈسپیچ ٹوکن بن رہا ہے…'
                      : 'Generating Dispatch Token…'
                    : ur
                      ? 'Home Shifa ڈسپیچ ٹوکن حاصل کریں'
                      : 'Request Home Shifa Dispatch Token'}
                </span>
              </button>
            </form>

            {homeTicket && (
              <div role="status" className="rounded-xl border border-emerald-700/40 bg-emerald-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-950 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                    <span>Home Shifa Dispatch Token Issued</span>
                  </div>
                  <span className="font-courier text-xs font-bold text-emerald-900">{homeTicket.id}</span>
                </div>
                <div className="text-xs text-stone-700 space-y-1">
                  <div>
                    <strong>Node {currentNode.node_id} ({currentNode.uc_code}):</strong> {currentNode.area_en} · {currentNode.tehsil}
                  </div>
                  <div>
                    <strong>Service:</strong> {homeTicket.service_type} · <strong>Slot:</strong> {homeTicket.preferred_slot}
                  </div>
                </div>
                <a
                  href={buildWhatsAppShareUrl(
                    `Shafi Shifa • Home Shifa Dispatch Pass\nToken: ${homeTicket.id}\nNode ${currentNode.node_id} (${currentNode.uc_code}): ${currentNode.area_en}\nService: ${homeTicket.service_type}\nSlot: ${homeTicket.preferred_slot}\nTime: ${homeTicket.created_at}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{ur ? 'واٹس ایپ کے ذریعے بکنگ شیئر کریں' : 'Book & Confirm via WhatsApp'}</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI SPECIALIST MATCHMAKER (STRICT TOP 6 DIRECTORY) */}
        {activeTab === 'matchmaker' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-stone-200">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Tab 3 · Strict Top 6 Comparison Directory
                </p>
                <h2 className={`font-gazette text-xl sm:text-2xl font-bold text-stone-900${uf}`}>
                  {ur ? 'ٹاپ 6 ماہرین اور ٹاپ 6 ہسپتال / مراکز' : 'Top 6 Specialists & Top 6 Healthcare Facilities'}
                </h2>
              </div>
              <span className="text-xs font-courier text-stone-600">
                {top6Mode === 'live' ? 'Live Verified Records' : top6Mode === 'coming_later' ? COMING_LATER_TEXT.label[lang] : ur ? SAMPLE_BADGE_UR : SAMPLE_BADGE_EN}
              </span>
            </div>

            <div className="space-y-3 rounded-xl border border-stone-200 bg-[#FAF7F0] p-3.5 sm:p-4">
              <NodeSelector
                nodes={nodes}
                value={selectedNodeId}
                onChange={setSelectedNodeId}
                lang={lang}
                id="matchmaker-node-select"
              />
              <div className="space-y-1">
                <label htmlFor="matchmaker-specialty" className={`block text-xs font-semibold text-stone-700${uf}`}>
                  {ur ? 'طبی شعبہ منتخب کریں' : 'Clinical Specialty'}
                </label>
                <select
                  id="matchmaker-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full sm:max-w-md min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
                >
                  {HONEYCOMB_SPECIALTIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {ur ? `${s.ur} — ${s.en}` : s.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!nodeInPilot ? (
              comingLaterNotice
            ) : top6Loading ? (
              <p role="status" className="text-sm text-stone-600 py-6 text-center">
                {ur ? 'ٹاپ 6 فہرست لوڈ ہو رہی ہے…' : 'Loading Top 6 Specialists & Facilities…'}
              </p>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2 items-start">
                {/* Column A: Strictly Top 6 Specialists */}
                <div className="space-y-3" data-testid="top6-specialists-list">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200">
                    <h3 className={`font-gazette text-lg font-bold text-stone-900${uf}`}>
                      {ur ? `ٹاپ ${top6Specialists.length} ماہرین` : `Top ${top6Specialists.length} Specialists`}
                    </h3>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${tierBadgeStyle(currentNode.tier_color)}`}>
                      Node {currentNode.node_id} · {currentNode.uc_code}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {top6Specialists.slice(0, 6).map((doc) => (
                      <div
                        key={doc.id}
                        className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-2 hover:border-stone-300 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="shrink-0 w-6 h-6 rounded-md bg-[#0F2942] text-white font-courier text-xs font-bold inline-flex items-center justify-center tabular-nums">
                              #{doc.rank_position}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-stone-900 leading-snug">{doc.name}</div>
                              <div className="text-xs text-stone-600">{doc.qualification_or_tier}</div>
                            </div>
                          </div>
                          {doc.is_sample && (
                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                              {ur ? 'نمونہ' : 'Sample Only'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {doc.live_status_color && (
                            <span className={`px-2 py-0.5 rounded border font-semibold ${liveStatusStyle(doc.live_status_color)}`}>
                              {liveStatusLabel(doc.live_status_color, lang)}
                            </span>
                          )}
                          {doc.fee_tier_color && doc.fee_pkr !== null && (
                            <span className={`px-2 py-0.5 rounded border font-semibold tabular-nums ${feeBadgeStyle(doc.fee_tier_color)}`}>
                              {feeTierLabel(doc.fee_tier_color, doc.fee_pkr, lang)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                          <span className="text-stone-600 truncate">
                            {currentNode.area_en} ({currentNode.uc_code})
                          </span>
                          <a
                            href={buildWhatsAppShareUrl(
                              `Shafi Shifa Token Inquiry\nSpecialist: ${doc.name}\nSpecialty: ${specialty}\nNode ${currentNode.node_id} (${currentNode.uc_code}): ${currentNode.area_en}\nTime: ${new Date().toISOString()}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{ur ? 'واٹس ایپ' : 'Book via WhatsApp'}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column B: Strictly Top 6 Facilities */}
                <div className="space-y-3" data-testid="top6-facilities-list">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200">
                    <h3 className={`font-gazette text-lg font-bold text-stone-900${uf}`}>
                      {ur ? `ٹاپ ${top6Facilities.length} ہسپتال اور مراکز` : `Top ${top6Facilities.length} Healthcare Facilities`}
                    </h3>
                    <span className="text-xs text-stone-600">{specialty}</span>
                  </div>

                  <div className="space-y-2.5">
                    {top6Facilities.slice(0, 6).map((fac) => (
                      <div
                        key={fac.id}
                        className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-2 hover:border-stone-300 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="shrink-0 w-6 h-6 rounded-md bg-[#0D7377] text-white font-courier text-xs font-bold inline-flex items-center justify-center tabular-nums">
                              #{fac.rank_position}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-stone-900 leading-snug">{fac.name}</div>
                              <div className="text-xs text-stone-600">{fac.qualification_or_tier}</div>
                            </div>
                          </div>
                          {fac.is_sample && (
                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                              {ur ? 'نمونہ' : 'Sample Only'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {fac.live_status_color && (
                            <span className={`px-2 py-0.5 rounded border font-semibold ${liveStatusStyle(fac.live_status_color)}`}>
                              {liveStatusLabel(fac.live_status_color, lang)}
                            </span>
                          )}
                          {fac.fee_tier_color && fac.fee_pkr !== null && (
                            <span className={`px-2 py-0.5 rounded border font-semibold tabular-nums ${feeBadgeStyle(fac.fee_tier_color)}`}>
                              {feeTierLabel(fac.fee_tier_color, fac.fee_pkr, lang)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                          <span className="text-stone-600 truncate">
                            {currentNode.tehsil} · {currentNode.uc_code}
                          </span>
                          <a
                            href={buildWhatsAppShareUrl(
                              `Shafi Shifa Facility Inquiry\nFacility: ${fac.name}\nSpecialty: ${specialty}\nNode ${currentNode.node_id} (${currentNode.uc_code}): ${currentNode.area_en}\nTime: ${new Date().toISOString()}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{ur ? 'واٹس ایپ' : 'Book via WhatsApp'}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: 36-NODE & GATEWAY UC ONBOARDING */}
        {activeTab === 'uc-onboarding' && (
          <OnboardingWizard
            mode="Gateway_UC"
            nodes={nodes}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            lang={lang}
          />
        )}

        {/* TAB 5: ALLIED HEALTH FIELDS ONBOARDING */}
        {activeTab === 'allied-onboarding' && (
          <OnboardingWizard
            mode="Allied_Health"
            nodes={nodes}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            lang={lang}
          />
        )}

        {/* TAB 6: PHARMACY ONBOARDING VIA HBCS */}
        {activeTab === 'pharmacy-onboarding' && (
          <OnboardingWizard
            mode="Pharmacy_HBCS"
            nodes={nodes}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            lang={lang}
          />
        )}
      </div>
    </section>
  );
};
