import React from 'react';

export interface DeleteAccountPageProps {
  delName: string;
  delIdentifier: string;
  delReason: string;
  delStatus: string;
  onChangeName: (value: string) => void;
  onChangeIdentifier: (value: string) => void;
  onChangeReason: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * T-03: Google Play account-deletion disclosure & request form (/delete-account).
 * Always renders English + Urdu Nastaliq (font-urdu, lang="ur", dir="rtl"),
 * states what is deleted, leaves an honest owner TODO for any legally required
 * retention (never invented), and states the 48-hour processing target.
 */
export function DeleteAccountPage({
  delName,
  delIdentifier,
  delReason,
  delStatus,
  onChangeName,
  onChangeIdentifier,
  onChangeReason,
  onSubmit,
}: DeleteAccountPageProps) {
  return (
    <section className="space-y-6" aria-labelledby="delete-account-heading">
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <h1 id="delete-account-heading" className="font-gazette text-2xl sm:text-3xl font-bold text-stone-900">
            Request Account Deletion — Shafi Shifa
          </h1>
          <p className="font-urdu text-xl leading-loose text-stone-900" lang="ur" dir="rtl">
            اکاؤنٹ حذف کرنے کی درخواست — شافی شفا
          </p>
          <p className="text-sm text-stone-700 leading-relaxed">
            Use this form to request permanent deletion of your Shafi Shifa account and personal data.
            We aim to verify and complete every request within <strong>48 hours</strong>.
          </p>
          <p className="font-urdu text-base leading-loose text-stone-700" lang="ur" dir="rtl">
            اپنا شافی شفا اکاؤنٹ اور ذاتی معلومات مستقل طور پر حذف کروانے کے لیے یہ فارم پُر کریں۔
            تصدیق کے بعد ہم ہر درخواست کو <strong>48 گھنٹوں</strong> کے اندر مکمل کرنے کا ہدف رکھتے ہیں۔
          </p>
        </div>

        {/* What is deleted */}
        <div className="rounded-xl border border-stone-200 bg-[#FAF7F0] p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-bold text-stone-900">What is deleted / کیا حذف کیا جاتا ہے</h2>
          <ul className="list-disc ps-5 text-sm text-stone-700 space-y-1.5 leading-relaxed">
            <li>Your sign-in account (Firebase Authentication login credentials).</li>
            <li>
              Your personal profile, patient pass, CNIC or document uploads, health wallet, rewards
              ledger, triage notes, telehealth sessions, feedback, and clinic inquiries in Firestore.
            </li>
            <li>
              Matching Home Shifa bookings, provider onboarding queue rows, and WhatsApp sender
              authorisations linked to your phone number in Supabase.
            </li>
            <li>
              Personal details (name, phone number, address, notes, and uploaded file links) are
              stripped from any past orders, prescriptions, appointments, consultations, referrals,
              and reports.
            </li>
          </ul>
          <ul
            className="font-urdu list-disc ps-5 text-base text-stone-700 space-y-1.5 leading-loose"
            lang="ur"
            dir="rtl"
          >
            <li>آپ کا لاگ ان اکاؤنٹ (Firebase Authentication) مستقل طور پر ختم کر دیا جاتا ہے۔</li>
            <li>
              آپ کی ذاتی پروفائل، پیشنٹ پاس، شناختی کارڈ یا اپ لوڈ کی گئی دستاویزات، ہیلتھ والیٹ،
              انعامات کا ریکارڈ، ٹرائیج نوٹس، ٹیلی ہیلتھ سیشنز اور فیڈبیک حذف کر دیے جاتے ہیں۔
            </li>
            <li>
              آپ کے فون نمبر سے منسلک ہوم شفا بکنگز اور آن بورڈنگ ریکارڈ بھی حذف کر دیے جاتے ہیں۔
            </li>
            <li>
              پچھلے آرڈرز، نسخوں، اپائنٹمنٹس اور رپورٹس سے نام، فون نمبر، پتہ اور تمام شناختی
              معلومات ہٹا کر انہیں گمنام (anonymised) کر دیا جاتا ہے۔
            </li>
          </ul>
        </div>

        {/* What is kept by law — explicit owner TODO, never invented */}
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 sm:p-5 space-y-2.5">
          <h2 className="text-sm font-bold text-amber-950">
            What may be kept by law / قانون کے تحت ممکنہ محفوظ ریکارڈ
          </h2>
          <p className="text-sm text-amber-950 leading-relaxed">
            <strong>TODO (owner — confirm before launch):</strong> Confirm with legal counsel whether
            any anonymised pharmacy dispensing, billing, or clinical audit records must be retained
            under Pakistani law and specify the exact retention period here. Until confirmed, no
            personal identifiers are kept after deletion; only anonymised operational counts and a
            redacted deletion-completion log entry remain.
          </p>
          <p className="font-urdu text-base leading-loose text-amber-950" lang="ur" dir="rtl">
            <strong>TODO (مالک کے لیے — لانچ سے پہلے تصدیق کریں):</strong> قانونی مشیر سے تصدیق
            کریں کہ آیا پاکستانی قانون کے تحت کوئی گمنام فارمیسی، بلنگ یا کلینیکل آڈٹ ریکارڈ محفوظ
            رکھنا ضروری ہے اور اس کی درست مدت یہاں درج کریں۔ تصدیق تک، حذف کرنے کے بعد کوئی ذاتی
            شناخت محفوظ نہیں رکھی جاتی؛ صرف گمنام شماریاتی اندراج اور حذف ہونے کا آڈٹ ریکارڈ باقی
            رہتا ہے۔
          </p>
        </div>

        {/* 48-hour target & emergency note */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-emerald-900">
              Target processing time: within 48 hours · Privacy desk: privacy@shafishifa.com
            </p>
            <p className="font-urdu text-sm leading-loose text-emerald-900" lang="ur" dir="rtl">
              تکمیل کا ہدف: 48 گھنٹوں کے اندر · طبی ایمرجنسی کی صورت میں فوری ریسکیو 1122 پر کال کریں۔
            </p>
          </div>
          <a
            href="tel:1122"
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#B91C1C] text-white text-xs font-bold hover:bg-red-800 shrink-0"
          >
            Rescue 1122
          </a>
        </div>
      </div>

      {/* Submission form */}
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-stone-300 bg-white p-6 sm:p-8">
        <div className="space-y-1">
          <h2 className="font-gazette text-xl font-bold text-stone-900">Submit your request</h2>
          <p className="font-urdu text-base leading-loose text-stone-700" lang="ur" dir="rtl">
            اپنی درخواست جمع کروائیں
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="del-full-name" className="text-xs font-semibold text-stone-700 flex items-center justify-between gap-2">
            <span>Full Name</span>
            <span className="font-urdu text-sm font-normal" lang="ur" dir="rtl">
              مکمل نام
            </span>
          </label>
          <input
            id="del-full-name"
            required
            type="text"
            value={delName}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="Full Name"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="del-identifier" className="text-xs font-semibold text-stone-700 flex items-center justify-between gap-2">
            <span>Registered Email or Phone</span>
            <span className="font-urdu text-sm font-normal" lang="ur" dir="rtl">
              رجسٹرڈ ای میل یا فون نمبر
            </span>
          </label>
          <input
            id="del-identifier"
            required
            type="text"
            value={delIdentifier}
            onChange={(e) => onChangeIdentifier(e.target.value)}
            placeholder="Registered Email or Phone"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="del-reason" className="text-xs font-semibold text-stone-700 flex items-center justify-between gap-2">
            <span>Reason (Optional)</span>
            <span className="font-urdu text-sm font-normal" lang="ur" dir="rtl">
              وجہ (اختیاری)
            </span>
          </label>
          <textarea
            id="del-reason"
            value={delReason}
            onChange={(e) => onChangeReason(e.target.value)}
            placeholder="Reason (optional)"
            rows={3}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>

        {delStatus && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 font-medium space-y-1">
            <p>{delStatus}</p>
          </div>
        )}

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B91C1C] text-white font-bold text-xs hover:bg-red-800"
        >
          <span>Submit Deletion Request</span>
          <span className="font-urdu text-sm font-normal" lang="ur" dir="rtl">
            حذف کرنے کی درخواست بھیجیں
          </span>
        </button>
      </form>
    </section>
  );
}
