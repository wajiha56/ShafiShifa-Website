import { isNodeInPilot, COMING_LATER_TEXT } from '../data/honeycombNodes.ts';
import { departmentBySlug } from '../data/shafiDepartments.ts';

/**
 * Shafi Shifa (شافی شفا) · fields a provider fills on the WhatsApp join form (WA-1).
 * Shared by the server (POST /api/join/submit) and the /join page (WA-2), so no Node imports here.
 *
 * PROMPT 0 rule 5: an optional field left blank is null. It is never filled with a default.
 * No CNIC, no images, no fee for the provider to pay, no symptom or patient fields.
 */

export const PROVIDER_CATEGORIES = ['Doctor', 'Lab', 'Pharmacy_HBCS', 'Device_Dealer'] as const;
export type ProviderCategory = (typeof PROVIDER_CATEGORIES)[number];

export function isProviderCategory(value: unknown): value is ProviderCategory {
  return typeof value === 'string' && (PROVIDER_CATEGORIES as readonly string[]).includes(value);
}

export type FieldType = 'text' | 'licence' | 'integer' | 'boolean' | 'gender' | 'department' | 'node' | 'consent';

export interface FieldSpec {
  key: string;
  type: FieldType;
  required: boolean;
  /** text: min/max length; integer: min/max value */
  min?: number;
  max?: number;
  label: { en: string; ur: string };
  hint?: { en: string; ur: string };
}

export interface ValidationError {
  field: string;
  en: string;
  ur: string;
}

export type ValidationResult =
  | { ok: true; entityName: string; licenceId: string; nodeId: number; details: Record<string, unknown> }
  | { ok: false; errors: ValidationError[] };

const COMMON_FIELDS: FieldSpec[] = [
  { key: 'node_id', type: 'node', required: true, label: { en: 'Area (union council)', ur: 'علاقہ (یونین کونسل)' } },
  { key: 'contact_person', type: 'text', required: true, min: 2, max: 100, label: { en: 'Contact person', ur: 'رابطہ شخص' } },
  { key: 'address', type: 'text', required: true, min: 5, max: 200, label: { en: 'Address', ur: 'پتہ' } },
];

const CONSENT_FIELD: FieldSpec = {
  key: 'consent_public',
  type: 'consent',
  required: true,
  label: {
    en: 'I agree that Shafi Shifa may show these details publicly after staff check my licence on the official register.',
    ur: 'میں اتفاق کرتا/کرتی ہوں کہ عملہ سرکاری رجسٹر پر میرا لائسنس چیک کرنے کے بعد شافی شفا یہ تفصیلات عوامی طور پر دکھا سکتا ہے۔',
  },
};

const TIMINGS: FieldSpec = { key: 'timings', type: 'text', required: false, max: 150, label: { en: 'Timings', ur: 'اوقاتِ کار' } };

/** Field order is the form order. The first field of each category is its name; the second is its licence. */
export const PROVIDER_FIELD_SPECS: Record<ProviderCategory, FieldSpec[]> = {
  Doctor: [
    { key: 'full_name', type: 'text', required: true, min: 2, max: 150, label: { en: 'Full name', ur: 'پورا نام' } },
    {
      key: 'pmdc_number',
      type: 'licence',
      required: true,
      label: { en: 'PMDC registration number', ur: 'پی ایم ڈی سی رجسٹریشن نمبر' },
      hint: { en: 'Our team checks it on the PMDC public register.', ur: 'ہماری ٹیم اسے پی ایم ڈی سی کے سرکاری رجسٹر پر چیک کرتی ہے۔' },
    },
    { key: 'gender', type: 'gender', required: true, label: { en: 'Gender', ur: 'جنس' } },
    { key: 'department_slug', type: 'department', required: true, label: { en: 'Department', ur: 'شعبہ' } },
    { key: 'clinic_name', type: 'text', required: true, min: 2, max: 150, label: { en: 'Clinic or hospital name', ur: 'کلینک یا ہسپتال کا نام' } },
    ...COMMON_FIELDS,
    { key: 'qualifications', type: 'text', required: false, max: 150, label: { en: 'Qualifications', ur: 'تعلیمی قابلیت' } },
    { key: 'specialty', type: 'text', required: false, max: 80, label: { en: 'Specialty', ur: 'اسپیشلٹی' } },
    { key: 'fee_pkr', type: 'integer', required: false, min: 1, max: 100000, label: { en: 'Consultation fee (PKR)', ur: 'مشورے کی فیس (روپے)' } },
    { key: 'experience_years', type: 'integer', required: false, min: 0, max: 70, label: { en: 'Years of experience', ur: 'تجربہ (سال)' } },
    TIMINGS,
    CONSENT_FIELD,
  ],
  Lab: [
    { key: 'lab_name', type: 'text', required: true, min: 2, max: 150, label: { en: 'Laboratory name', ur: 'لیبارٹری کا نام' } },
    {
      key: 'phc_registration_number',
      type: 'licence',
      required: true,
      label: { en: 'Punjab Healthcare Commission registration number', ur: 'پنجاب ہیلتھ کیئر کمیشن رجسٹریشن نمبر' },
    },
    ...COMMON_FIELDS,
    { key: 'home_sample_collection', type: 'boolean', required: false, label: { en: 'Home sample collection', ur: 'گھر سے نمونہ لینے کی سہولت' } },
    { key: 'tests_offered', type: 'text', required: false, max: 300, label: { en: 'Tests offered', ur: 'دستیاب ٹیسٹ' } },
    TIMINGS,
    CONSENT_FIELD,
  ],
  Pharmacy_HBCS: [
    { key: 'pharmacy_name', type: 'text', required: true, min: 2, max: 150, label: { en: 'Pharmacy name', ur: 'فارمیسی کا نام' } },
    { key: 'drug_sale_licence_number', type: 'licence', required: true, label: { en: 'Drug sale licence number', ur: 'ڈرگ سیل لائسنس نمبر' } },
    ...COMMON_FIELDS,
    { key: 'qualified_person_name', type: 'text', required: false, max: 100, label: { en: 'Qualified person', ur: 'کوالیفائیڈ پرسن کا نام' } },
    { key: 'home_delivery', type: 'boolean', required: false, label: { en: 'Home delivery', ur: 'ہوم ڈیلیوری' } },
    { key: 'cold_chain_available', type: 'boolean', required: false, label: { en: 'Cold chain (fridge) for medicines', ur: 'ادویات کے لیے کولڈ چین (فریج)' } },
    TIMINGS,
    CONSENT_FIELD,
  ],
  Device_Dealer: [
    { key: 'business_name', type: 'text', required: true, min: 2, max: 150, label: { en: 'Business name', ur: 'کاروبار کا نام' } },
    {
      key: 'drap_establishment_licence_number',
      type: 'licence',
      required: true,
      label: { en: 'DRAP establishment licence number', ur: 'ڈریپ اسٹیبلشمنٹ لائسنس نمبر' },
      hint: { en: 'Medical Devices Rules, 2017.', ur: 'میڈیکل ڈیوائسز رولز، 2017۔' },
    },
    ...COMMON_FIELDS,
    { key: 'device_categories', type: 'text', required: false, max: 300, label: { en: 'Kinds of devices', ur: 'آلات کی اقسام' } },
    { key: 'repair_service', type: 'boolean', required: false, label: { en: 'Repair service', ur: 'مرمت کی سہولت' } },
    CONSENT_FIELD,
  ],
};

const LICENCE_RE = /^[A-Za-z0-9 \-/.]+$/;

const isBlank = (v: unknown) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

function required(spec: FieldSpec): ValidationError {
  return { field: spec.key, en: `${spec.label.en} is required.`, ur: `${spec.label.ur} درج کرنا ضروری ہے۔` };
}

/** Returns the clean value (null when blank and optional) or pushes an error and returns undefined. */
function readField(spec: FieldSpec, raw: unknown, errors: ValidationError[]): unknown {
  if (spec.type === 'consent') {
    if (raw === true) return true;
    errors.push({
      field: spec.key,
      en: 'Please agree that your details may be shown after the licence check.',
      ur: 'براہِ کرم اتفاق کریں کہ لائسنس چیک کے بعد آپ کی تفصیلات دکھائی جا سکتی ہیں۔',
    });
    return undefined;
  }

  if (isBlank(raw)) {
    if (spec.required) {
      errors.push(required(spec));
      return undefined;
    }
    return null;
  }

  switch (spec.type) {
    case 'text': {
      if (typeof raw !== 'string') {
        errors.push({ field: spec.key, en: `${spec.label.en} must be text.`, ur: `${spec.label.ur} متن ہونا چاہیے۔` });
        return undefined;
      }
      const v = raw.trim().replace(/\s+/g, ' ');
      const min = spec.min ?? 0;
      const max = spec.max ?? 300;
      if (v.length < min || v.length > max) {
        errors.push({
          field: spec.key,
          en: `${spec.label.en} must be ${min} to ${max} characters.`,
          ur: `${spec.label.ur} ${min} سے ${max} حروف کے درمیان ہونا چاہیے۔`,
        });
        return undefined;
      }
      return v;
    }
    case 'licence': {
      const v = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
      if (v.length < 3 || v.length > 40 || !LICENCE_RE.test(v)) {
        errors.push({
          field: spec.key,
          en: `${spec.label.en}: 3 to 40 characters, only letters, digits, spaces and - / .`,
          ur: `${spec.label.ur}: 3 سے 40 حروف، صرف حروف، ہندسے، خالی جگہ اور - / .`,
        });
        return undefined;
      }
      return v;
    }
    case 'integer': {
      const n = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : NaN;
      const min = spec.min ?? 0;
      const max = spec.max ?? Number.MAX_SAFE_INTEGER;
      if (!Number.isInteger(n) || n < min || n > max) {
        errors.push({
          field: spec.key,
          en: `${spec.label.en} must be a whole number from ${min} to ${max}.`,
          ur: `${spec.label.ur} ${min} سے ${max} تک کا مکمل عدد ہونا چاہیے۔`,
        });
        return undefined;
      }
      return n;
    }
    case 'boolean': {
      if (raw === true || raw === false) return raw;
      errors.push({ field: spec.key, en: `${spec.label.en}: choose yes or no.`, ur: `${spec.label.ur}: ہاں یا نہیں منتخب کریں۔` });
      return undefined;
    }
    case 'gender': {
      if (raw === 'male' || raw === 'female') return raw;
      errors.push({ field: spec.key, en: 'Choose male or female.', ur: 'مرد یا خاتون منتخب کریں۔' });
      return undefined;
    }
    case 'department': {
      const dept = typeof raw === 'string' ? departmentBySlug(raw.trim()) : undefined;
      if (dept) return dept.slug;
      errors.push({ field: spec.key, en: 'Choose a department from the list.', ur: 'فہرست میں سے شعبہ منتخب کریں۔' });
      return undefined;
    }
    case 'node': {
      const n = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : NaN;
      if (!Number.isInteger(n) || n < 1 || n > 36) {
        errors.push({
          field: spec.key,
          en: 'Choose your area in Gujranwala District.',
          ur: 'ضلع گوجرانوالہ میں اپنا علاقہ منتخب کریں۔',
        });
        return undefined;
      }
      if (!isNodeInPilot(n)) {
        errors.push({ field: spec.key, en: COMING_LATER_TEXT.notice.en, ur: COMING_LATER_TEXT.notice.ur });
        return undefined;
      }
      return n;
    }
  }
  return undefined;
}

/**
 * Checks one category's form. Unknown keys are dropped. Strings are trimmed and length-capped,
 * booleans count only when exactly true or false, and blank optional fields become null.
 */
export function validateProviderDetails(category: ProviderCategory, input: Record<string, unknown>): ValidationResult {
  if (!isProviderCategory(category)) {
    return { ok: false, errors: [{ field: 'category', en: 'Unknown provider type.', ur: 'فراہم کنندہ کی یہ قسم معلوم نہیں۔' }] };
  }
  const src: Record<string, unknown> = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const specs = PROVIDER_FIELD_SPECS[category];
  const errors: ValidationError[] = [];
  const details: Record<string, unknown> = {};

  for (const spec of specs) {
    const value = readField(spec, src[spec.key], errors);
    if (value !== undefined && spec.type !== 'consent' && spec.type !== 'node') details[spec.key] = value;
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    entityName: String(details[specs[0].key]),
    licenceId: String(details[specs[1].key]),
    nodeId: readField(COMMON_FIELDS[0], src.node_id, []) as number,
    details,
  };
}
