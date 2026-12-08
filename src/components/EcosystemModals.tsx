import { PhonePrivacyNote } from './PhonePrivacyNote';
import React, { useState } from 'react';
import { CheckCircle2, Trash2, Tag, Upload } from 'lucide-react';
import { Sheet } from './Sheet';
import { AdmitCard, type AdmitInfo } from '../gazette/AdmitCard';
import { auth, getAuthUser, handleFirestoreError, OperationType } from '../lib/firebase';
import { ProviderFeedbackPanel } from './ProviderFeedbackPanel';
import { MyActivityLists } from './MyActivityLists';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from '../data/departments';
import { honeybeeOnboardingUrl } from '../config';

export interface CartItem {
  product: PharmacyProduct;
  quantity: number;
}

export const DoctorBookingModal: React.FC<{
  doctor: DoctorProfile;
  department: ClinicalDepartment;
  onClose: () => void;
  onSignInPrompt: () => void;
}> = ({ doctor, department, onClose, onSignInPrompt }) => {
  const [patientName, setPatientName] = useState(auth.currentUser?.displayName || '');
  const [patientPhone, setPatientPhone] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [admit, setAdmit] = useState<AdmitInfo | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);
  // No hours on the profile: say so, rather than let a time be guessed.
  const visitTime = doctor.timings || 'Ask the clinic for the time';
  const confirmed = (ref: string) => {
    setErrorMsg(null);
    setStatusMsg(`Priority Pass Confirmed! Ref: ${ref}`);
    setAdmit({
      ref,
      patientName,
      doctorName: doctor.name,
      department: department.nameEn,
      date: appointmentDate,
      time: visitTime,
      place: doctor.isSample || /^sample/i.test(doctor.hospital) ? undefined : doctor.hospital,
      patientPhone,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await getAuthUser();
    if (!user) {
      onSignInPrompt();
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/appointments/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: doctor.id,
          doctorName: doctor.name,
          specialty: department.nameEn,
          ...(doctor.feePkr ? { consultationFee: doctor.feePkr } : {}),
          appointmentDate,
          appointmentTime: visitTime,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          notes: notes.trim(),
          mode: 'opd_priority',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        confirmed(String(data.appointmentDocId));
      } else {
        setErrorMsg(data.error || 'Could not confirm booking. Please check your details and try again.');
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'appointments');
      } catch {
        setErrorMsg('Network error while submitting booking. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper title={`Book Priority Pass — ${doctor.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200 text-xs space-y-1">
          <div className="text-emerald-900 font-courier font-semibold">
            {department.nameEn} · {doctor.pmdcNumber}
          </div>
          <div className="text-stone-700">{doctor.hospital}</div>
          {doctor.feePkr ? (
            <div className="text-amber-900 font-semibold tabular-nums">Fee: PKR {doctor.feePkr.toLocaleString()}</div>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="booking-patient-name" className="text-xs font-semibold text-stone-700 block">
            Patient Full Name
          </label>
          <input
            id="booking-patient-name"
            required
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Patient Full Name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="booking-patient-phone" className="text-xs font-semibold text-stone-700 block">
            WhatsApp Phone
          </label>
          <input
            id="booking-patient-phone"
            required
            type="tel"
            value={patientPhone}
            onChange={(e) => setPatientPhone(e.target.value)}
            placeholder="WhatsApp Phone (e.g. 03001234567)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <PhonePrivacyNote />
        <div className="space-y-1">
          <label htmlFor="booking-appointment-date" className="text-xs font-semibold text-stone-700 block">
            Appointment Date
          </label>
          <input
            id="booking-appointment-date"
            type="date"
            min={todayIso}
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="booking-notes" className="text-xs font-semibold text-stone-700 block">
            Symptoms or Visit Notes (Optional)
          </label>
          <textarea
            id="booking-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Brief symptoms or visit notes"
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-900 text-white font-bold text-sm hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? 'Confirming...' : 'Confirm Priority Appointment'}
        </button>
      </form>
      {admit && <AdmitCard info={admit} />}
      <ProviderFeedbackPanel
        providerId={doctor.id}
        providerName={doctor.name}
        onSignInPrompt={onSignInPrompt}
      />
    </ModalWrapper>
  );
};

export const PharmacyDispatchModal: React.FC<{
  cart: CartItem[];
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onClose: () => void;
  onSignInPrompt: () => void;
}> = ({ cart, onRemoveItem, onClearCart, onClose, onSignInPrompt }) => {
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [rxFileName, setRxFileName] = useState('');
  const [rxFileDataUrl, setRxFileDataUrl] = useState<string | null>(null);
  const [rxMimeType, setRxMimeType] = useState<string | null>(null);
  const [rxScanning, setRxScanning] = useState(false);
  const [rxExtracted, setRxExtracted] = useState<{
    medicines: Array<{ name: string; dosage: string; frequency: string }>;
    doctorName: string | null;
    notes: string;
    disclaimer: string;
  } | null>(null);
  const [patientNotes, setPatientNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subtotal = cart.reduce((acc, c) => acc + c.product.subsidizedPricePkr * c.quantity, 0);
  // Delivery is free (owner's decision, 3 Dec 2026), matching every 'free doorstep delivery' line on the site.
  const total = subtotal;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMsg(null);
    setRxExtracted(null);
    if (!file) {
      setRxFileName('');
      setRxFileDataUrl(null);
      setRxMimeType(null);
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setErrorMsg('Please attach a JPG, PNG, WebP image, or PDF prescription.');
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setErrorMsg('Prescription file must be smaller than 3.5 MB.');
      return;
    }
    setRxFileName(file.name);
    setRxMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRxFileDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleScanPrescription = async () => {
    if (!rxFileDataUrl || !rxMimeType) return;
    const user = await getAuthUser();
    if (!user) {
      onSignInPrompt();
      return;
    }
    setRxScanning(true);
    setErrorMsg(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/prescriptions/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          imageBase64: rxFileDataUrl,
          mimeType: rxMimeType,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.extracted) {
        setRxExtracted(data.extracted);
      } else {
        setErrorMsg(data.error || 'Could not auto-read prescription. You can still submit your request for manual pharmacist review.');
      }
    } catch {
      setErrorMsg('Unable to reach prescription OCR right now. You can still submit your notes for pharmacist review.');
    } finally {
      setRxScanning(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    if (cart.length === 0 && !rxFileName && !patientNotes.trim()) {
      setErrorMsg('Add at least one item to your cart, attach a prescription, or enter medicine notes before submitting.');
      return;
    }

    const user = await getAuthUser();
    if (!user) {
      onSignInPrompt();
      return;
    }
    setLoading(true);
    try {
      const token = await user.getIdToken();
      if (rxFileName || (cart.length === 0 && patientNotes.trim())) {
        const rxRes = await fetch('/api/prescriptions/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fileName: rxFileName || null,
            patientNotes: patientNotes.trim(),
            patientPhone: phone.trim(),
            patientAddress: address.trim(),
            doctorName: rxExtracted?.doctorName || null,
            detectedMedicines: rxExtracted?.medicines || [],
            estimatedTotal: total,
          }),
        });
        const rxData = await rxRes.json().catch(() => ({}));
        if (!rxRes.ok || !rxData.success) {
          setErrorMsg(rxData.error || 'Failed to submit prescription request.');
          return;
        }
      }

      if (cart.length > 0) {
        const res = await fetch('/api/orders/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: cart.map((c) => ({
              id: c.product.id,
              quantity: c.quantity,
            })),
            deliveryAddress: address.trim(),
            contactPhone: phone.trim(),
            notes: patientNotes.trim(),
            paymentMethod: 'cash_on_delivery',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || 'Failed to create dispatch order. Please try again.');
          return;
        }
        onClearCart();
      }
      setStatusMsg('ShafiPharm Express request received. Free doorstep delivery starts in Model Town and is being added union council by union council across Gujranwala.');
    } catch {
      setErrorMsg('Network error while submitting your dispatch request. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper title="ShafiPharm Express Dispatch &amp; Rx Upload" onClose={onClose}>
      <form onSubmit={handleCheckout} className="space-y-4">
        {cart.length > 0 ? (
          <div className="space-y-2 max-h-44 overflow-auto">
            {cart.map((c) => (
              <div
                key={c.product.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F0] border border-stone-200 text-xs"
              >
                <div>
                  <div className="font-semibold text-stone-900">{c.product.nameEn}</div>
                  <div className="text-emerald-900 font-courier tabular-nums">
                    {c.quantity} × Rs. {c.product.subsidizedPricePkr.toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${c.product.nameEn} from cart`}
                  onClick={() => onRemoveItem(c.product.id)}
                  className="text-stone-500 hover:text-red-700 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-[#FAF7F0] border border-stone-200 text-xs text-stone-600">
            Cart is empty. You can attach a prescription below or list medicines for pharmacist verification.
          </div>
        )}

        <div className="space-y-2">
          <label className="block p-3 rounded-xl border border-dashed border-emerald-800/40 bg-emerald-50/50 text-xs text-emerald-900 cursor-pointer">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {rxFileName ? `Selected Rx: ${rxFileName}` : 'Attach Prescription Photo / PDF (JPG, PNG, WebP, PDF · max 3.5 MB)'}
              </span>
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          {rxFileDataUrl && (
            <button
              type="button"
              onClick={handleScanPrescription}
              disabled={rxScanning}
              className="w-full py-2 rounded-lg border border-emerald-800/40 bg-white text-emerald-900 text-xs font-semibold hover:bg-emerald-50 disabled:opacity-60"
            >
              {rxScanning ? 'Reading prescription with AI OCR...' : 'Scan Prescription with AI OCR'}
            </button>
          )}
          {rxExtracted && (
            <div className="p-3 rounded-xl bg-[#FAF7F0] border border-emerald-800/30 text-xs space-y-1.5">
              <div className="font-semibold text-emerald-900">Extracted Medicines Preview</div>
              {rxExtracted.doctorName && (
                <div className="text-stone-700">Prescriber: {rxExtracted.doctorName}</div>
              )}
              {rxExtracted.medicines.length > 0 ? (
                <ul className="list-disc pl-4 space-y-0.5 text-stone-800">
                  {rxExtracted.medicines.map((m, idx) => (
                    <li key={idx}>
                      <strong>{m.name}</strong>
                      {m.dosage ? ` — ${m.dosage}` : ''}
                      {m.frequency ? ` (${m.frequency})` : ''}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-stone-600">{rxExtracted.notes || 'No legible medicine lines detected.'}</p>
              )}
              <p className="text-[11px] text-amber-900">{rxExtracted.disclaimer}</p>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="rx-delivery-address" className="text-xs font-semibold text-stone-700 block">
            Gujranwala Union Council / Street Address
          </label>
          <input
            id="rx-delivery-address"
            required
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Gujranwala Union Council / Street Address"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="rx-contact-phone" className="text-xs font-semibold text-stone-700 block">
            Contact Phone
          </label>
          <input
            id="rx-contact-phone"
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contact Phone"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <PhonePrivacyNote />
        <div className="space-y-1">
          <label htmlFor="rx-patient-notes" className="text-xs font-semibold text-stone-700 block">
            Medicine Notes or Brand Preference
          </label>
          <input
            id="rx-patient-notes"
            type="text"
            value={patientNotes}
            onChange={(e) => setPatientNotes(e.target.value)}
            placeholder="Medicine notes or brand preference"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>

        <div className="flex justify-between text-xs font-courier text-stone-700 pt-2 border-t border-stone-200 tabular-nums">
          <span>Subtotal: Rs. {subtotal.toLocaleString()} + Delivery: Free</span>
          <span className="text-emerald-900 font-bold">Total: Rs. {total.toLocaleString()}</span>
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-900 text-white font-bold text-sm hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? 'Dispatching...' : 'Confirm Cash-on-Delivery Order'}
        </button>
      </form>
    </ModalWrapper>
  );
};

export const CivilianRegistrationModal: React.FC<{
  onClose: () => void;
  onSignInPrompt: () => void;
}> = ({ onClose, onSignInPrompt }) => {
  const [fullName, setFullName] = useState(auth.currentUser?.displayName || '');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Gujranwala');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await getAuthUser();
    if (!user) {
      onSignInPrompt();
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/patients/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fullName, phone, district, bloodGroup }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatusMsg(`Civilian Health Pass Issued: ${data.patientId}`);
      } else {
        setErrorMsg(data.error || 'Unable to register patient pass. Please verify your details and try again.');
      }
    } catch {
      setErrorMsg('Unable to register pass right now. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper title="Issue Civilian Patient Pass" onClose={onClose}>
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label htmlFor="civ-full-name" className="text-xs font-medium text-stone-700 block mb-1">
            Full Name
          </label>
          <input
            id="civ-full-name"
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div>
          <label htmlFor="civ-phone" className="text-xs font-medium text-stone-700 block mb-1">
            WhatsApp Number
          </label>
          <input
            id="civ-phone"
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="WhatsApp Number"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <PhonePrivacyNote />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="civ-district" className="text-xs font-medium text-stone-700 block mb-1">
              District / Tehsil
            </label>
            <input
              id="civ-district"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="District / Tehsil"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="civ-blood-group" className="text-xs font-medium text-stone-700 block mb-1">
              Blood Group
            </label>
            <select
              id="civ-blood-group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg}>{bg}</option>
              ))}
            </select>
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-900 text-white font-bold text-sm hover:bg-emerald-800 disabled:opacity-50"
        >
          {loading ? 'Issuing Pass...' : 'Activate Patient Pass'}
        </button>
      </form>
    </ModalWrapper>
  );
};

export const DoctorRegistrationModal: React.FC<{
  onClose: () => void;
  onSignInPrompt: () => void;
}> = ({ onClose, onSignInPrompt }) => {
  const [fullName, setFullName] = useState('');
  const [pmdcNumber, setPmdcNumber] = useState('');
  const [specialty, setSpecialty] = useState('Internal Medicine & Adult Care');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [promoCode, setPromoCode] = useState('SHAFI50');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [fee, setFee] = useState(5000);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validatePromo = async () => {
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.valid) {
        setFee(data.discountedFee ?? 2500);
        setPromoFeedback(data.message || 'Promo code applied!');
      } else {
        setFee(5000);
        setPromoFeedback(data.error || 'Invalid promo code.');
      }
    } catch {
      setPromoFeedback('Could not validate promo code.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disclaimerAccepted) {
      setErrorMsg('Please confirm that your PMDC credentials are accurate before submitting.');
      return;
    }
    const user = await getAuthUser();
    if (!user) {
      onSignInPrompt();
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/doctors/verify-and-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          pmdcNumber,
          specialty,
          whatsappPhone,
          appliedPromoCode: promoCode,
          disclaimerAccepted,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatusMsg(`Application queued for PMDC review! App ID: ${data.appId}`);
      } else {
        setErrorMsg(data.error || 'Submission failed.');
      }
    } catch {
      setErrorMsg('Network error submitting doctor registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper title="PMDC Doctor Onboarding Pass" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="doc-reg-name" className="text-xs font-medium text-stone-700 block mb-1">
            Doctor Full Name
          </label>
          <input
            id="doc-reg-name"
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Doctor Full Name (e.g. Dr. Ahmed Raza)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div>
          <label htmlFor="doc-reg-pmdc" className="text-xs font-medium text-stone-700 block mb-1">
            PMDC Registration Number
          </label>
          <input
            id="doc-reg-pmdc"
            required
            type="text"
            value={pmdcNumber}
            onChange={(e) => setPmdcNumber(e.target.value)}
            placeholder="PMDC Registration Number"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div>
          <label htmlFor="doc-reg-specialty" className="text-xs font-medium text-stone-700 block mb-1">
            Clinical Specialty
          </label>
          <input
            id="doc-reg-specialty"
            required
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Clinical Specialty"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <div>
          <label htmlFor="doc-reg-phone" className="text-xs font-medium text-stone-700 block mb-1">
            WhatsApp Phone
          </label>
          <input
            id="doc-reg-phone"
            required
            type="tel"
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
            placeholder="WhatsApp Phone"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
        </div>
        <PhonePrivacyNote />

        <div>
          <label htmlFor="doc-reg-promo" className="text-xs font-medium text-stone-700 block mb-1">
            Promo Code
          </label>
          <div className="flex gap-2">
            <input
              id="doc-reg-promo"
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Promo Code"
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-amber-900 font-courier font-bold"
            />
            <button
              type="button"
              onClick={validatePromo}
              className="px-4 py-2 rounded-xl border border-amber-700/40 bg-amber-50 text-amber-900 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Apply</span>
            </button>
          </div>
        </div>

        <div className="text-xs font-courier text-stone-700 tabular-nums">
          Onboarding Fee: <span className="text-emerald-900 font-bold">PKR {fee.toLocaleString()}</span>
          {promoFeedback && <span className="ml-2 text-emerald-800">· {promoFeedback}</span>}
        </div>

        <label htmlFor="doc-reg-disclaimer" className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer">
          <input
            id="doc-reg-disclaimer"
            type="checkbox"
            required
            checked={disclaimerAccepted}
            onChange={(e) => setDisclaimerAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-400 text-amber-800"
          />
          <span>
            I confirm that my PMDC registration details are accurate and consent to manual verification before listing.
          </span>
        </label>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-amber-800 text-white font-bold text-sm hover:bg-amber-900 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit for PMDC Verification'}
        </button>
      </form>

      {/* Gateway to Honeybee Code Studio for secure institutional credentialing */}
      <div className="mt-5 rounded-xl border border-amber-700/35 bg-[#FFFDF7] p-4 space-y-2">
        <div className="text-[11px] font-courier uppercase tracking-wider text-amber-900 font-bold">
          Gateway · Secure Institutional Credentialing
        </div>
        <p className="text-xs text-stone-700 leading-relaxed">
          Full PMDC document verification and clinic credentialing are handled on the Honeybee Code Studio portal.
        </p>
        {honeybeeOnboardingUrl(promoCode) ? (
          <a
            href={honeybeeOnboardingUrl(promoCode)!}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
          >
            Continue on Honeybee Code Studio →
          </a>
        ) : (
          <p className="text-[11px] text-stone-500 italic">
            Portal link not configured yet (set VITE_HONEYBEE_ONBOARDING_URL).
          </p>
        )}
      </div>
    </ModalWrapper>
  );
};

export const MyHealthDashboardModal: React.FC<{
  onClose: () => void;
  onSignInPrompt: () => void;
}> = ({ onClose, onSignInPrompt }) => {
  const user = auth.currentUser;
  const [monthlyPkr, setMonthlyPkr] = useState(2500);
  const [members, setMembers] = useState(4);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const saveWallet = async () => {
    if (!user) {
      onSignInPrompt();
      return;
    }
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/wallets/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ monthlyPkr, members }),
      });
      const data = await res.json();
      setSavedMsg(data.success ? 'Health Wallet preferences synced.' : data.error);
    } catch {
      setSavedMsg('Unable to sync wallet right now.');
    }
  };

  return (
    <ModalWrapper title="My Health Sovereign Dashboard" onClose={onClose}>
      {!user ? (
        <div className="space-y-4 text-center py-4">
          <p className="text-sm text-stone-600">
            Sign in with your Google account to manage your family Health Wallet, appointments,
            and Health Coins.
          </p>
          <button
            onClick={onSignInPrompt}
            className="px-5 py-2.5 rounded-xl bg-emerald-900 text-white font-bold text-sm"
          >
            Sign In with Google
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#FAF7F0] border border-stone-200 space-y-1 text-xs">
            <div className="text-emerald-800 font-semibold uppercase">Signed in with Google</div>
            <div className="text-base font-bold text-stone-900">{user.displayName}</div>
            <div className="text-stone-600">{user.email}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="wallet-monthly-pkr" className="text-xs text-stone-600 block mb-1">Monthly Health Budget (PKR)</label>
              <input
                id="wallet-monthly-pkr"
                type="number"
                min={0}
                max={500000}
                value={monthlyPkr}
                onChange={(e) => setMonthlyPkr(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="wallet-members" className="text-xs text-stone-600 block mb-1">Family Members</label>
              <input
                id="wallet-members"
                type="number"
                min={1}
                max={20}
                value={members}
                onChange={(e) => setMembers(Math.min(20, Math.max(1, Math.trunc(Number(e.target.value) || 1))))}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
              />
            </div>
          </div>

          {savedMsg && (
            <div role="status" className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900">
              {savedMsg}
            </div>
          )}

          <button
            onClick={saveWallet}
            className="w-full py-2.5 rounded-xl bg-emerald-900 text-white font-bold text-sm hover:bg-emerald-800"
          >
            Save Family Health Wallet
          </button>

          <div className="pt-4 border-t border-stone-200">
            <MyActivityLists />
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

const ModalWrapper: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => (
  <Sheet title={title} onClose={onClose}>
    {children}
  </Sheet>
);
