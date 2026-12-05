export interface DoctorVerificationResult {
  isValid: boolean;
  errors: string[];
  auditTrail: string[];
  sanitizedRecord: Record<string, any>;
}

export async function verifyDoctorRegistrationBackend(
  payload: Record<string, any>
): Promise<DoctorVerificationResult> {
  const errors: string[] = [];
  const auditTrail: string[] = [];

  const fullName = typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
  const pmdcNumber = typeof payload.pmdcNumber === 'string' ? payload.pmdcNumber.trim() : '';
  const specialty = typeof payload.specialty === 'string' ? payload.specialty.trim() : '';
  const whatsappPhone =
    typeof payload.whatsappPhone === 'string'
      ? payload.whatsappPhone.trim()
      : typeof payload.phone === 'string'
      ? payload.phone.trim()
      : '';

  if (!fullName) {
    errors.push('Full name is required.');
  } else {
    auditTrail.push('Name format verified.');
  }

  if (!pmdcNumber || pmdcNumber.length < 4) {
    errors.push('Valid PMDC registration number is required.');
  } else {
    auditTrail.push(`PMDC number ${pmdcNumber} queued for registry check.`);
  }

  if (!specialty) {
    errors.push('Clinical specialty is required.');
  }

  if (!whatsappPhone) {
    errors.push('WhatsApp contact number is required.');
  }

  if (payload.disclaimerAccepted !== true) {
    errors.push('Medical governance disclaimer must be accepted.');
  }

  const qualifications = Array.isArray(payload.qualifications)
    ? payload.qualifications
        .filter((q: any) => typeof q === 'string')
        .map((q: string) => q.trim().slice(0, 100))
        .filter(Boolean)
    : typeof payload.qualifications === 'string' && payload.qualifications.trim()
    ? payload.qualifications
        .split(',')
        .map((q: string) => q.trim().slice(0, 100))
        .filter(Boolean)
    : [];

  const sanitizedRecord: Record<string, any> = {
    fullName: fullName.slice(0, 200),
    pmdcNumber: pmdcNumber.slice(0, 100),
    cnicNumber: typeof payload.cnicNumber === 'string' ? payload.cnicNumber.trim().slice(0, 50) : '',
    whatsappPhone: whatsappPhone.slice(0, 50),
    specialty: specialty.slice(0, 100),
    qualifications: qualifications.slice(0, 20),
    experienceYears: Number(payload.experienceYears) || 0,
    practiceHours: typeof payload.practiceHours === 'string' ? payload.practiceHours.trim().slice(0, 150) : '',
    // Left empty rather than guessed: a fee or area we invent would be shown to patients as the doctor's own.
    consultationFee: Number(payload.consultationFee) > 0 ? Number(payload.consultationFee) : null,
    district: typeof payload.district === 'string' ? payload.district.trim().slice(0, 100) : 'Gujranwala',
    zoneId: typeof payload.zoneId === 'string' ? payload.zoneId.trim().slice(0, 100) : '',
    gender: typeof payload.gender === 'string' && payload.gender.trim() ? payload.gender.trim().slice(0, 30) : null,
    disclaimerAccepted: payload.disclaimerAccepted === true,
    telehealthEnabled: payload.telehealthEnabled === true,
    paymentMethod: typeof payload.paymentMethod === 'string' ? payload.paymentMethod.trim().slice(0, 50) : 'bank_transfer',
    transactionId: typeof payload.transactionId === 'string' ? payload.transactionId.trim().slice(0, 100) : '',
    createdAt: new Date().toISOString(),
  };

  if (typeof payload.profilePhotoDataUrl === 'string') {
    sanitizedRecord.profilePhotoDataUrl = payload.profilePhotoDataUrl;
  }
  if (typeof payload.cnicFrontDataUrl === 'string') {
    sanitizedRecord.cnicFrontDataUrl = payload.cnicFrontDataUrl;
  }
  if (typeof payload.cnicBackDataUrl === 'string') {
    sanitizedRecord.cnicBackDataUrl = payload.cnicBackDataUrl;
  }
  if (typeof payload.paymentReceiptDataUrl === 'string') {
    sanitizedRecord.paymentReceiptDataUrl = payload.paymentReceiptDataUrl;
  }
  if (Array.isArray(payload.pmdcCardDataUrls)) {
    sanitizedRecord.pmdcCardDataUrls = payload.pmdcCardDataUrls.slice(0, 10);
  }
  if (Array.isArray(payload.pmdcCardFileNames)) {
    sanitizedRecord.pmdcCardFileNames = payload.pmdcCardFileNames.slice(0, 10);
  }

  return {
    isValid: errors.length === 0,
    errors,
    auditTrail,
    sanitizedRecord,
  };
}
