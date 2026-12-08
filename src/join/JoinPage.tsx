import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PROVIDER_FIELD_SPECS,
  validateProviderDetails,
  type FieldSpec,
  type ProviderCategory,
  type ValidationError,
} from '../shared/providerOnboardingFields';
import {
  COMING_LATER_TEHSILS,
  COMING_LATER_TEXT,
  HONEYCOMB_36_NODES,
  isNodeInPilot,
} from '../data/honeycombNodes';
import { SHAFI_40_DEPARTMENTS } from '../data/shafiDepartments';
import { BRAND } from '../config';

type Lang = 'en' | 'ur';

type SessionState =
  | { kind: 'missing_token' }
  | { kind: 'loading' }
  | { kind: 'ready'; category: ProviderCategory; phoneMasked: string; expiresAt: string }
  | { kind: 'expired'; error: string; errorUr: string }
  | { kind: 'rate_limited' }
  | { kind: 'retryable' }
  | { kind: 'disabled' };

const PROBLEM_TEXT = {
  rate_limited: {
    en: 'Too many tries. Please wait 15 minutes, then try again.',
    ur: 'بہت زیادہ کوششیں ہو گئیں۔ براہِ کرم 15 منٹ بعد دوبارہ کوشش کریں۔',
  },
  retryable: {
    en: 'Could not check this link right now. Check your internet and try again.',
    ur: 'اس وقت لنک چیک نہیں ہو سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔',
  },
  disabled: {
    en: 'Sign-up by WhatsApp is not switched on yet. Nothing was saved.',
    ur: 'واٹس ایپ سے اندراج ابھی شروع نہیں ہوا۔ کچھ محفوظ نہیں ہوا۔',
  },
  not_saved: {
    en: 'Your details were not saved. Please try again.',
    ur: 'آپ کی تفصیلات محفوظ نہیں ہوئیں۔ براہِ کرم دوبارہ کوشش کریں۔',
  },
  no_answer: {
    en: 'No answer from the server. If a confirmation came on WhatsApp, you are done. If not, try again.',
    ur: 'سرور سے جواب نہیں ملا۔ اگر واٹس ایپ پر تصدیقی پیغام آ گیا ہے تو کام ہو گیا، ورنہ دوبارہ کوشش کریں۔',
  },
} as const;

const CATEGORY_TITLES: Record<ProviderCategory, { en: string; ur: string }> = {
  Doctor: { en: 'Doctor', ur: 'ڈاکٹر' },
  Lab: { en: 'Laboratory', ur: 'لیبارٹری' },
  Pharmacy_HBCS: { en: 'Pharmacy', ur: 'فارمیسی' },
  Device_Dealer: { en: 'Medical device dealer', ur: 'طبی آلات ڈیلر' },
};

const TEHSIL_UR: Record<string, string> = {
  'Gujranwala City': 'گوجرانوالہ سٹی',
  'Gujranwala Saddar': 'گوجرانوالہ صدر',
  Kamoke: 'کامونکی',
  'Nowshera Virkan': 'نوشہرہ ورکاں',
};

const TEHSILS = [...new Set(HONEYCOMB_36_NODES.map((n) => n.tehsil))].sort(
  (a, b) => Number(COMING_LATER_TEHSILS.has(a)) - Number(COMING_LATER_TEHSILS.has(b))
);

/** Keeps digits and *** in order inside right-to-left text. */
const ltr = (text: string) => `\u2066${text}\u2069`;

const readToken = () => new URLSearchParams(window.location.search).get('t')?.trim() || null;

function buildInitialValues(category: ProviderCategory): Record<string, unknown> {
  const initial: Record<string, unknown> = {};
  for (const spec of PROVIDER_FIELD_SPECS[category]) {
    if (spec.type === 'consent') {
      initial[spec.key] = false;
    } else if (spec.type === 'boolean') {
      initial[spec.key] = null;
    } else {
      initial[spec.key] = '';
    }
  }
  return initial;
}

export const JoinPage: React.FC<{ initialLang?: Lang }> = ({ initialLang = 'en' }) => {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [token] = useState<string | null>(readToken);
  const [session, setSession] = useState<SessionState>(() =>
    token ? { kind: 'loading' } : { kind: 'missing_token' }
  );
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [submitBanner, setSubmitBanner] = useState<keyof typeof PROBLEM_TEXT | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const sendingRef = useRef(false);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';

  // The link token stays in memory only. Removed after mounting, not while rendering: React may throw
  // away a first render, and the token would be lost with it.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(window.history.state, '', window.location.pathname);
  }, []);

  // Mount <meta name="robots" content="noindex"> while this page is active.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const loadSession = async () => {
    if (!token) {
      setSession({ kind: 'missing_token' });
      return;
    }
    setSession({ kind: 'loading' });
    try {
      const res = await fetch(`/api/join/session?t=${encodeURIComponent(token)}`, {
        headers: { Accept: 'application/json' },
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 200 && json.category && json.phoneMasked) {
        const category = json.category as ProviderCategory;
        setValues((prev) =>
          Object.keys(prev).length > 0 ? prev : buildInitialValues(category)
        );
        setSession({
          kind: 'ready',
          category,
          phoneMasked: String(json.phoneMasked),
          expiresAt: String(json.expiresAt ?? ''),
        });
        return;
      }
      if (res.status === 410) {
        setSession({
          kind: 'expired',
          error:
            typeof json.error === 'string'
              ? json.error
              : 'This link has expired or was already used.',
          errorUr:
            typeof json.error_ur === 'string'
              ? json.error_ur
              : 'یہ لنک ختم ہو چکا ہے یا پہلے استعمال ہو چکا ہے۔',
        });
        return;
      }
      setSession({ kind: res.status === 429 ? 'rate_limited' : res.status === 503 ? 'disabled' : 'retryable' });
    } catch {
      setSession({ kind: 'retryable' });
    }
  };

  useEffect(() => {
    if (token) {
      void loadSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const errorMap = useMemo(() => {
    const map = new Map<string, ValidationError>();
    for (const err of errors) {
      if (!map.has(err.field)) map.set(err.field, err);
    }
    return map;
  }, [errors]);

  const focusErrorSummary = () => {
    window.setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 0);
  };

  const handleFieldChange = (key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => prev.filter((err) => err.field !== key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current || session.kind !== 'ready' || !token) return;

    setSubmitBanner(null);
    const check = validateProviderDetails(session.category, values);
    if ('errors' in check) {
      setErrors(check.errors);
      focusErrorSummary();
      return;
    }

    setErrors([]);
    sendingRef.current = true; // a second tap can come before React re-renders the button
    setSubmitting(true);
    try {
      const res = await fetch('/api/join/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ t: token, fields: values }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 201 && typeof json.ref === 'string') {
        setSubmittedRef(json.ref);
        return;
      }
      if (res.status === 410) {
        setSession({
          kind: 'expired',
          error:
            typeof json.error === 'string'
              ? json.error
              : 'This link has expired or was already used.',
          errorUr:
            typeof json.error_ur === 'string'
              ? json.error_ur
              : 'یہ لنک ختم ہو چکا ہے یا پہلے استعمال ہو چکا ہے۔',
        });
        return;
      }
      if (res.status === 400 && Array.isArray(json.errors)) {
        setErrors(json.errors as ValidationError[]);
        focusErrorSummary();
        return;
      }
      setSubmitBanner(res.status === 429 ? 'rate_limited' : res.status === 503 ? 'disabled' : 'not_saved');
    } catch {
      setSubmitBanner('no_answer');
    } finally {
      sendingRef.current = false;
      setSubmitting(false);
    }
  };

  const renderField = (spec: FieldSpec) => {
    const fieldId = `join-field-${spec.key}`;
    const errId = `join-err-${spec.key}`;
    const hintId = `join-hint-${spec.key}`;
    const fieldErr = errorMap.get(spec.key);
    const describedBy = [spec.hint ? hintId : null, fieldErr ? errId : null]
      .filter(Boolean)
      .join(' ') || undefined;
    const rawVal = values[spec.key];

    const inputClasses =
      'w-full min-h-[44px] px-3 py-2.5 text-base rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700';
    const selectClasses = inputClasses + uf;

    if (spec.type === 'consent') {
      return (
        <div key={spec.key} className="space-y-1.5 pt-2">
          <label
            htmlFor={fieldId}
            className={`flex items-start gap-3 min-h-[44px] cursor-pointer text-base text-stone-900${uf}`}
          >
            <input
              id={fieldId}
              name={spec.key}
              type="checkbox"
              checked={rawVal === true}
              onChange={(e) => handleFieldChange(spec.key, e.target.checked)}
              aria-invalid={fieldErr ? true : undefined}
              aria-describedby={describedBy}
              className="mt-1 h-5 w-5 shrink-0 accent-emerald-800"
            />
            <span>{ur ? spec.label.ur : spec.label.en}</span>
          </label>
          {fieldErr && (
            <p id={errId} className={`text-sm text-red-700${uf}`}>
              {ur ? fieldErr.ur : fieldErr.en}
            </p>
          )}
        </div>
      );
    }

    return (
      <div key={spec.key} className="space-y-1.5">
        <label
          htmlFor={fieldId}
          className={`block text-base font-semibold text-stone-900${uf}`}
        >
          {ur ? spec.label.ur : spec.label.en}
          {spec.required && (
            <span className="text-red-700 ms-1" aria-hidden="true">
              *
            </span>
          )}
        </label>

        {spec.hint && (
          <p id={hintId} className={`text-sm text-stone-600${uf}`}>
            {ur ? spec.hint.ur : spec.hint.en}
          </p>
        )}

        {(spec.type === 'text' || spec.type === 'licence') && (
          <input
            id={fieldId}
            name={spec.key}
            type="text"
            value={typeof rawVal === 'string' ? rawVal : ''}
            dir={spec.type === 'licence' ? 'ltr' : 'auto'}
            maxLength={spec.type === 'licence' ? 40 : spec.max}
            onChange={(e) => handleFieldChange(spec.key, e.target.value)}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={inputClasses}
          />
        )}

        {spec.type === 'integer' && (
          <input
            id={fieldId}
            name={spec.key}
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={rawVal == null ? '' : String(rawVal)}
            onChange={(e) => handleFieldChange(spec.key, e.target.value)}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={inputClasses}
          />
        )}

        {spec.type === 'boolean' && (
          <select
            dir={ur ? 'rtl' : 'ltr'}
            id={fieldId}
            name={spec.key}
            value={rawVal === true ? 'true' : rawVal === false ? 'false' : ''}
            onChange={(e) => {
              const v = e.target.value;
              handleFieldChange(spec.key, v === 'true' ? true : v === 'false' ? false : null);
            }}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={selectClasses}
          >
            <option value="">{ur ? 'جواب نہیں دیا' : 'Not answered'}</option>
            <option value="true">{ur ? 'ہاں' : 'Yes'}</option>
            <option value="false">{ur ? 'نہیں' : 'No'}</option>
          </select>
        )}

        {spec.type === 'gender' && (
          <select
            dir={ur ? 'rtl' : 'ltr'}
            id={fieldId}
            name={spec.key}
            value={typeof rawVal === 'string' ? rawVal : ''}
            onChange={(e) => handleFieldChange(spec.key, e.target.value)}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={selectClasses}
          >
            <option value="">{ur ? 'منتخب کریں' : 'Select'}</option>
            <option value="male">{ur ? 'مرد' : 'Male'}</option>
            <option value="female">{ur ? 'خاتون' : 'Female'}</option>
          </select>
        )}

        {spec.type === 'department' && (
          <select
            dir={ur ? 'rtl' : 'ltr'}
            id={fieldId}
            name={spec.key}
            value={typeof rawVal === 'string' ? rawVal : ''}
            onChange={(e) => handleFieldChange(spec.key, e.target.value)}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={selectClasses}
          >
            <option value="">{ur ? 'شعبہ منتخب کریں' : 'Select a department'}</option>
            {SHAFI_40_DEPARTMENTS.map((dept) => {
              const everyday = ur ? dept.nameUr : dept.nameEn;
              const medical = ur ? dept.medicalNameUr : dept.medicalNameEn;
              const label = medical && medical !== everyday ? `${everyday} (${medical})` : everyday;
              return (
                <option key={dept.slug} value={dept.slug}>
                  {label}
                </option>
              );
            })}
          </select>
        )}

        {spec.type === 'node' && (
          <select
            dir={ur ? 'rtl' : 'ltr'}
            id={fieldId}
            name={spec.key}
            value={rawVal == null ? '' : String(rawVal)}
            onChange={(e) => handleFieldChange(spec.key, e.target.value)}
            aria-invalid={fieldErr ? true : undefined}
            aria-describedby={describedBy}
            className={selectClasses}
          >
            <option value="">{ur ? 'علاقہ منتخب کریں' : 'Select your area'}</option>
            {TEHSILS.map((tehsil) => (
              <optgroup key={tehsil} label={ur ? TEHSIL_UR[tehsil] ?? COMING_LATER_TEXT.label.ur : tehsil}>
                {HONEYCOMB_36_NODES.filter((n) => n.tehsil === tehsil).map((node) => {
                  const inPilot = isNodeInPilot(node.node_id);
                  const areaLabel = ur ? node.area_ur : node.area_en;
                  const comingLater = ur
                    ? COMING_LATER_TEXT.label.ur
                    : COMING_LATER_TEXT.label.en;
                  return (
                    <option
                      key={node.node_id}
                      value={String(node.node_id)}
                      disabled={!inPilot}
                    >
                      {inPilot ? areaLabel : `${areaLabel} (${comingLater})`}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
        )}

        {fieldErr && (
          <p id={errId} className={`text-sm text-red-700${uf}`}>
            {ur ? fieldErr.ur : fieldErr.en}
          </p>
        )}
      </div>
    );
  };

  return (
    <div
      className="min-h-dvh bg-[#F6F1E7] text-stone-900 px-4 py-6 sm:py-10"
      dir={ur ? 'rtl' : 'ltr'}
      lang={ur ? 'ur' : 'en'}
    >
      <main className="max-w-xl mx-auto bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-7 space-y-6">
        <header className="flex items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <p className={`text-lg font-bold text-stone-900${uf}`}>
              {ur ? BRAND.ur : BRAND.en}
            </p>
            <p className="text-xs text-stone-600">
              {ur ? BRAND.en : <span className="font-urdu">{BRAND.ur}</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 text-base font-semibold text-stone-900 hover:bg-stone-100"
          >
            {ur ? 'English' : <span className="font-urdu">اردو</span>}
          </button>
        </header>

        {session.kind === 'missing_token' && (
          <div role="alert" className={`space-y-3 text-base text-stone-800${uf}`}>
            <p>
              {ur
                ? 'یہ صفحہ صرف واٹس ایپ کے لنک سے کھلتا ہے۔ اگر آپ نے صفحہ ریفریش کیا ہے تو براہِ کرم واٹس ایپ میں اپنا لنک دوبارہ کھولیں۔'
                : 'This form can only be opened from your WhatsApp link. If you refreshed the page, please open the WhatsApp link again.'}
            </p>
          </div>
        )}

        {session.kind === 'loading' && (
          <p role="status" className={`text-base text-stone-700${uf}`}>
            {ur ? 'لنک چیک ہو رہا ہے...' : 'Checking your link...'}
          </p>
        )}

        {session.kind === 'expired' && (
          <div role="alert" className={`space-y-2 rounded-xl bg-amber-50 border border-amber-200 p-4 text-base text-stone-900${uf}`}>
            <p>{ur ? session.errorUr : session.error}</p>
          </div>
        )}

        {(session.kind === 'rate_limited' || session.kind === 'retryable' || session.kind === 'disabled') && (
          <div role="alert" className={`space-y-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-base text-stone-900${uf}`}>
            <p>{PROBLEM_TEXT[session.kind][lang]}</p>
            {session.kind !== 'disabled' && (
              <button
                type="button"
                onClick={() => void loadSession()}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-800 text-white text-base font-semibold hover:bg-emerald-900"
              >
                {ur ? 'دوبارہ کوشش کریں' : 'Try again'}
              </button>
            )}
          </div>
        )}

        {session.kind === 'ready' && submittedRef && (
          <section
            role="status"
            aria-live="polite"
            className={`space-y-3 rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-base text-stone-900${uf}`}
          >
            <h1 className="text-xl font-bold text-emerald-900">
              {ur ? 'تفصیلات موصول ہو گئیں' : 'Details received'}
            </h1>
            <p className="font-mono text-base font-semibold">
              {ur ? `حوالہ نمبر: ${ltr(submittedRef)}` : `Reference: ${submittedRef}`}
            </p>
            <p>
              {ur
                ? 'ہماری ٹیم سرکاری رجسٹر پر آپ کا لائسنس چیک کرے گی۔ ابھی کچھ بھی عوامی نہیں ہے۔'
                : 'Our team will check your licence on the official register. Nothing is public yet.'}
            </p>
          </section>
        )}

        {session.kind === 'ready' && !submittedRef && (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-1">
              <h1 className={`text-2xl font-bold text-stone-900${uf}`}>
                {ur
                  ? `${CATEGORY_TITLES[session.category].ur} اندراج`
                  : `Join as ${CATEGORY_TITLES[session.category].en}`}
              </h1>
              <p className={`text-base text-stone-700${uf}`}>
                {ur
                  ? `آپ کا واٹس ایپ: ${ltr(session.phoneMasked)}`
                  : `Your WhatsApp: ${session.phoneMasked}`}
              </p>
            </div>

            {errors.length > 0 && (
              <div
                ref={errorSummaryRef}
                role="alert"
                tabIndex={-1}
                className={`rounded-xl bg-red-50 border border-red-300 p-4 space-y-2 text-base text-red-900 focus:outline-none focus:ring-2 focus:ring-red-600${uf}`}
              >
                <p className="font-bold">
                  {ur
                    ? 'براہِ کرم درج ذیل غلطیاں درست کریں:'
                    : 'Please fix the following errors:'}
                </p>
                <ul className="list-disc ps-5 space-y-1 text-sm">
                  {errors.map((err) => (
                    <li key={`${err.field}-${err.en}`}>
                      <a
                        href={`#join-field-${err.field}`}
                        className="underline"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(`join-field-${err.field}`)?.focus();
                        }}
                      >
                        {ur ? err.ur : err.en}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {submitBanner && (
              <div
                role="alert"
                className={`rounded-xl bg-red-50 border border-red-300 p-4 text-base text-red-900${uf}`}
              >
                {PROBLEM_TEXT[submitBanner][lang]}
              </div>
            )}

            <div className="space-y-4">
              {PROVIDER_FIELD_SPECS[session.category].map((spec) => renderField(spec))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full min-h-[44px] px-5 py-3 rounded-xl bg-emerald-800 text-white text-base font-semibold hover:bg-emerald-900 disabled:opacity-60${uf}`}
            >
              {submitting
                ? ur
                  ? 'بھیجا جا رہا ہے...'
                  : 'Submitting...'
                : ur
                  ? 'تفصیلات جمع کرائیں'
                  : 'Submit details'}
            </button>

            <p className={`text-xs text-stone-600 text-center${uf}`}>
              {ur
                ? `ایمرجنسی کی صورت میں ریسکیو ${BRAND.emergencyPhone} پر کال کریں۔`
                : `In an emergency, call Rescue ${BRAND.emergencyPhone}.`}
            </p>
          </form>
        )}
      </main>
    </div>
  );
};

export default JoinPage;
