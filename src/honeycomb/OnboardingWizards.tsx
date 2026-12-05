import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Pill,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ALLIED_HEALTH_DISCIPLINES,
  buildWhatsAppShareUrl,
  getHoneycombNode,
  type HoneycombNode,
} from '../data/honeycombNodes';
import { submitHbcsOnboarding, type HbcsOnboardingResult } from '../lib/supabaseClient';
import { NodeSelector } from './NodeSelector';

interface ValidationFeedback {
  verification_status: 'Ready_for_HBCS_Review' | 'Incomplete_Info';
  summary: string;
  missing_fields: string[];
  checklist: string[];
}

interface WizardProps {
  mode: 'Gateway_UC' | 'Allied_Health' | 'Pharmacy_HBCS';
  nodes: HoneycombNode[];
  selectedNodeId: number;
  onSelectNode: (nodeId: number) => void;
  lang: 'en' | 'ur';
}

export const OnboardingWizard: React.FC<WizardProps> = ({
  mode,
  nodes,
  selectedNodeId,
  onSelectNode,
  lang,
}) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const node = nodes.find((n) => n.node_id === selectedNodeId) ?? getHoneycombNode(selectedNodeId);

  const [entityName, setEntityName] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [licenseId, setLicenseId] = useState('');
  const [facilityTierInput, setFacilityTierInput] = useState(node.facility_tier);
  const [dailyCheckin, setDailyCheckin] = useState(true);
  const [alliedDiscipline, setAlliedDiscipline] = useState<string>(ALLIED_HEALTH_DISCIPLINES[0].id);
  const [shiftAvailability, setShiftAvailability] = useState('Morning & Evening (8 AM – 8 PM)');
  const [coldChain, setColdChain] = useState(true);
  const [hbcsSyncReady, setHbcsSyncReady] = useState(true);
  const [gbpActive, setGbpActive] = useState(true);

  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState<ValidationFeedback | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<HbcsOnboardingResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const heading =
    mode === 'Gateway_UC'
      ? {
          icon: Building2,
          eyebrow: ur ? '36-نوڈ اور یونین کونسل گیٹ وے آن بورڈنگ' : '36-Node & Gateway UC Onboarding',
          title: ur ? 'کلینک، بی ایچ یو یا لیب کو گوجرانوالہ نیٹ ورک میں شامل کریں' : 'Onboard a Clinic, BHU, or UC Gateway',
          entityLabel: ur ? 'کلینک / ہسپتال / لیب کا نام' : 'Clinic / BHU / Diagnostic Center Name',
          entityPlaceholder: 'e.g. Civil Lines Family Clinic',
          licenseLabel: ur ? 'PMDC یا PHC رجسٹریشن نمبر' : 'PMDC / PHC Registration Number',
          licensePlaceholder: 'e.g. PHC-GRW-2026-104',
        }
      : mode === 'Allied_Health'
        ? {
            icon: Users,
            eyebrow: ur ? 'الائیڈ ہیلتھ پروفیشنلز آن بورڈنگ' : 'Allied Health Fields Onboarding',
            title: ur ? 'نرسز، فزیوتھراپسٹس، ایل ایچ ڈبلیوز اور لیب ٹیکنیشنز' : 'Register Allied Health Professionals',
            entityLabel: ur ? 'پورا نام اور ڈگری / ڈپلومہ' : 'Full Name & Degree / Diploma',
            entityPlaceholder: 'e.g. Sana Tariq, DPT',
            licenseLabel: ur ? 'کونسل رجسٹریشن (PNC / Allied Council)' : 'Council Registration ID (PNC / Allied)',
            licensePlaceholder: 'e.g. PNC-PB-44821',
          }
        : {
            icon: Pill,
            eyebrow: ur ? 'فارمیسی آن بورڈنگ بذریعہ Honeybee Code Studio (HBCS)' : 'Pharmacy Onboarding via Honeybee Code Studio (HBCS)',
            title: ur ? 'مقامی میڈیکل اسٹور / فارمیسی کو HBCS نیٹ ورک سے جوڑیں' : 'Connect Pharmacy to HBCS Prescription Network',
            entityLabel: ur ? 'فارمیسی / میڈیکل اسٹور کا نام' : 'Pharmacy / Medical Store Name',
            entityPlaceholder: 'e.g. Al-Shifa Medicos Kamoke',
            licenseLabel: ur ? 'ڈرگ لائسنس نمبر (Form-9 / Form-10)' : 'Drug License Number',
            licensePlaceholder: 'e.g. DL-GRW-2026-01',
          };

  const Icon = heading.icon;

  const extraNotes =
    mode === 'Gateway_UC'
      ? `Facility Tier: ${facilityTierInput}; Daily 8:30 AM WhatsApp Emerald Check-In: ${dailyCheckin ? 'Yes' : 'No'}`
      : mode === 'Allied_Health'
        ? `Discipline: ${alliedDiscipline}; Shift: ${shiftAvailability}`
        : `Cold-Chain Storage: ${coldChain ? 'Yes' : 'No'}; WhatsApp Order Sync: ${hbcsSyncReady ? 'Yes' : 'No'}; GBP Active: ${gbpActive ? 'Yes' : 'No'}`;

  const handleGeminiValidate = async () => {
    setValidating(true);
    setValidationError(null);
    try {
      const res = await fetch('/api/honeycomb/validate-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_category: mode,
          node_id: selectedNodeId,
          entity_name: entityName,
          contact_whatsapp: contactWhatsapp,
          license_or_council_id: licenseId,
          cold_chain_available: mode === 'Pharmacy_HBCS' ? coldChain : false,
          hbcs_sync_ready: mode === 'Pharmacy_HBCS' ? hbcsSyncReady : dailyCheckin,
          extra_notes: extraNotes,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setValidationError(data?.error || 'Could not validate fields with Gemini right now.');
        return;
      }
      setValidation(data);
    } catch {
      setValidationError('Network error while contacting Gemini onboarding validator.');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!entityName.trim() || !contactWhatsapp.trim() || !licenseId.trim()) {
      setSubmitError(
        ur
          ? 'براہِ کرم نام، واٹس ایپ نمبر اور لائسنس/رجسٹریشن نمبر درج کریں۔'
          : 'Please enter entity name, WhatsApp contact, and license or council ID.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitHbcsOnboarding({
        onboarding_category: mode,
        node_id: selectedNodeId,
        entity_name: mode === 'Allied_Health' ? `${entityName.trim()} (${alliedDiscipline})` : entityName.trim(),
        contact_whatsapp: contactWhatsapp.trim(),
        license_or_council_id: licenseId.trim(),
        cold_chain_available: mode === 'Pharmacy_HBCS' ? coldChain : false,
        hbcs_sync_ready: mode === 'Pharmacy_HBCS' ? hbcsSyncReady : dailyCheckin,
      });
      setSubmitted(result);
    } catch (err) {
      setSubmitted(null);
      const reason = err instanceof Error && err.message ? ` (${err.message})` : '';
      setSubmitError(
        ur
          ? 'آپ کی درخواست محفوظ نہیں ہوئی اور آپ آڈٹ کیو میں شامل نہیں ہیں۔ براہِ کرم دوبارہ کوشش کریں یا واٹس ایپ پر رابطہ کریں۔'
          : `Your sign-up was NOT saved and you are not in the audit queue yet${reason}. Please try again or contact us on WhatsApp.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = [
    `Shafi Shifa • Honeybee Code Studio (HBCS) Onboarding`,
    `Category: ${mode}`,
    `Node ${node.node_id} (${node.uc_code}): ${node.area_en} — ${node.tehsil}`,
    `Name: ${entityName || 'Pending'}`,
    `License/Council ID: ${licenseId || 'Pending'}`,
    extraNotes,
    submitted ? `Confirmation ID: ${submitted.id}` : null,
    `Time: ${new Date().toISOString()}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="space-y-5">
      <div className="space-y-1 pb-3 border-b border-stone-200">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className={uf}>{heading.eyebrow}</span>
        </div>
        <h3 className={`font-gazette text-xl sm:text-2xl font-bold text-stone-900${uf}`}>
          {heading.title}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <NodeSelector
          nodes={nodes}
          value={selectedNodeId}
          onChange={onSelectNode}
          lang={lang}
          id={`node-select-${mode}`}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor={`entity-${mode}`} className={`block text-xs font-semibold text-stone-700${uf}`}>
              {heading.entityLabel}
            </label>
            <input
              id={`entity-${mode}`}
              type="text"
              required
              value={entityName}
              onChange={(e) => setEntityName(e.target.value)}
              placeholder={heading.entityPlaceholder}
              className="w-full min-h-11 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={`lic-${mode}`} className={`block text-xs font-semibold text-stone-700${uf}`}>
              {heading.licenseLabel}
            </label>
            <input
              id={`lic-${mode}`}
              type="text"
              required
              value={licenseId}
              onChange={(e) => setLicenseId(e.target.value)}
              placeholder={heading.licensePlaceholder}
              className="w-full min-h-11 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900 font-courier"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={`wa-${mode}`} className={`block text-xs font-semibold text-stone-700${uf}`}>
              {ur ? 'واٹس ایپ رابطہ نمبر' : 'WhatsApp Contact Number'}
            </label>
            <input
              id={`wa-${mode}`}
              type="tel"
              required
              value={contactWhatsapp}
              onChange={(e) => setContactWhatsapp(e.target.value)}
              placeholder="923001234567"
              className="w-full min-h-11 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900 font-courier"
            />
          </div>

          {mode === 'Gateway_UC' && (
            <div className="space-y-1">
              <label htmlFor="gateway-tier" className={`block text-xs font-semibold text-stone-700${uf}`}>
                {ur ? 'مرکز کا درجہ' : 'Facility Tier'}
              </label>
              <select
                id="gateway-tier"
                value={facilityTierInput}
                onChange={(e) => setFacilityTierInput(e.target.value as any)}
                className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
              >
                <option value="Central Hub">Central Hub (DHQ / City — Deep Navy)</option>
                <option value="Tehsil Hub">Tehsil Hub (THQ — Teal)</option>
                <option value="Peripheral UC">Peripheral UC / BHU (Forest Green)</option>
              </select>
            </div>
          )}

          {mode === 'Allied_Health' && (
            <div className="space-y-1">
              <label htmlFor="allied-discipline" className={`block text-xs font-semibold text-stone-700${uf}`}>
                {ur ? 'الائیڈ ہیلتھ شعبہ' : 'Allied Health Discipline'}
              </label>
              <select
                id="allied-discipline"
                value={alliedDiscipline}
                onChange={(e) => setAlliedDiscipline(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
              >
                {ALLIED_HEALTH_DISCIPLINES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {ur ? `${d.ur} — ${d.en}` : d.en}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === 'Allied_Health' && (
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="allied-shift" className={`block text-xs font-semibold text-stone-700${uf}`}>
                {ur ? 'شفٹ اور ہوم وزٹ دستیابی' : 'Shift & Home-Visit Coverage Availability'}
              </label>
              <input
                id="allied-shift"
                type="text"
                value={shiftAvailability}
                onChange={(e) => setShiftAvailability(e.target.value)}
                className="w-full min-h-11 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-stone-900"
              />
            </div>
          )}
        </div>

        {/* Category-specific toggles */}
        {mode === 'Gateway_UC' && (
          <label className="flex items-start gap-2.5 rounded-lg border border-stone-200 bg-[#FAF7F0] p-3 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={dailyCheckin}
              onChange={(e) => setDailyCheckin(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-emerald-800"
            />
            <span className={uf}>
              {ur
                ? 'روزانہ صبح 8:30 بجے واٹس ایپ تصدیق (ایمرالڈ آن لائن ٹوکن) فعال کریں۔'
                : 'Enable daily 8:30 AM WhatsApp Emerald confirmation prompt (auto-downgrades to Slate Gray at 9:00 AM if unconfirmed).'}
            </span>
          </label>
        )}

        {mode === 'Pharmacy_HBCS' && (
          <div className="grid gap-2.5 sm:grid-cols-3">
            <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] p-3 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={coldChain}
                onChange={(e) => setColdChain(e.target.checked)}
                className="w-4 h-4 accent-emerald-800"
              />
              <span>{ur ? 'کولڈ چین اسٹوریج (انسولین/ویکسین)' : 'Cold-Chain Storage (Yes)'}</span>
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] p-3 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={hbcsSyncReady}
                onChange={(e) => setHbcsSyncReady(e.target.checked)}
                className="w-4 h-4 accent-emerald-800"
              />
              <span>{ur ? 'واٹس ایپ آرڈر سنک تیار ہے' : 'WhatsApp Order Sync Ready'}</span>
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] p-3 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={gbpActive}
                onChange={(e) => setGbpActive(e.target.checked)}
                className="w-4 h-4 accent-emerald-800"
              />
              <span>{ur ? 'Google Business Profile فعال' : 'GBP Listing Verified'}</span>
            </label>
          </div>
        )}

        {submitError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
            {submitError}
          </p>
        )}

        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            disabled={validating}
            onClick={handleGeminiValidate}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-amber-700/40 bg-amber-50 text-amber-950 font-semibold text-sm hover:bg-amber-100 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <span>
              {validating
                ? ur
                  ? 'جیمنی چیک لسٹ بن رہی ہے…'
                  : 'Validating with Gemini…'
                : ur
                  ? 'جیمنی سے تصدیقی چیک لسٹ بنائیں'
                  : 'Validate Fields with Gemini'}
            </span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? ur
                  ? 'جمع ہو رہا ہے…'
                  : 'Submitting…'
                : ur
                  ? 'HBCS آڈٹ کیو میں جمع کروائیں'
                  : 'Submit to HBCS Audit Queue'}
            </span>
          </button>

          <a
            href={buildWhatsAppShareUrl(whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-800/40 bg-emerald-50 text-emerald-950 font-semibold text-sm hover:bg-emerald-100 active:scale-[0.98] transition-all"
          >
            <MessageCircle className="w-4 h-4 text-emerald-800" aria-hidden="true" />
            <span>{ur ? 'واٹس ایپ پر HBCS کو بھیجیں' : 'Submit via WhatsApp'}</span>
          </a>
        </div>
      </form>

      {/* Pharmacy HBCS Structured Compliance & Activation Summary */}
      {mode === 'Pharmacy_HBCS' && entityName.trim().length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-4 space-y-2 text-xs">
          <div className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
            HBCS Compliance &amp; Activation Summary
          </div>
          <div className="grid gap-2 sm:grid-cols-3 text-stone-700">
            <div>
              <span className="text-stone-500">Delivery Zone:</span>{' '}
              <strong className="text-stone-900">Node {node.node_id} · {node.area_en}</strong>
            </div>
            <div>
              <span className="text-stone-500">Cold-Chain:</span>{' '}
              <strong className={coldChain ? 'text-emerald-800' : 'text-amber-800'}>
                {coldChain ? 'Enabled (Insulin / Vaccines)' : 'Ambient Only'}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">HBCS Sync:</span>{' '}
              <strong className={hbcsSyncReady && gbpActive ? 'text-emerald-800' : 'text-amber-800'}>
                {hbcsSyncReady && gbpActive ? 'Activation Ready' : 'GBP / WhatsApp Setup Pending'}
              </strong>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          {validationError}
        </div>
      )}

      {validation && (
        <div className="rounded-xl border border-emerald-700/30 bg-emerald-50/60 p-4 space-y-2.5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-emerald-950">Gemini HBCS Verification Checklist</span>
            <span className="font-courier text-xs font-bold text-emerald-900">
              {validation.verification_status}
            </span>
          </div>
          <p className={`text-xs text-stone-700 leading-relaxed${uf}`}>{validation.summary}</p>
          {validation.missing_fields.length > 0 && (
            <div className="text-xs text-amber-900">
              <strong>Missing:</strong> {validation.missing_fields.join(', ')}
            </div>
          )}
          {validation.checklist.length > 0 && (
            <ul className="space-y-1 text-xs text-stone-800 list-disc ps-4">
              {validation.checklist.map((item, idx) => (
                <li key={idx} className={uf}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {submitted && (
        <div role="status" className="rounded-xl border border-emerald-700/40 bg-emerald-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {ur
                ? 'آپ کی درخواست Honeybee Code Studio آڈٹ کیو میں محفوظ ہو گئی ہے۔'
                : 'Submitted to Honeybee Code Studio Audit Queue'}
            </span>
          </div>
          <p className="text-xs text-stone-700 font-courier">
            ID: {submitted.id} · Status: {submitted.verification_status}
          </p>
        </div>
      )}
    </div>
  );
};
