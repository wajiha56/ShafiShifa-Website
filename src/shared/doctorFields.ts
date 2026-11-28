const PRIVATE_FIELDS = new Set([
  'cnicNumber',
  'cnicFrontFileName',
  'cnicFrontDataUrl',
  'cnicBackFileName',
  'cnicBackDataUrl',
  'pmdcCardFileName',
  'pmdcCardFileNames',
  'pmdcCardDataUrls',
  'paymentReceiptFileName',
  'paymentReceiptDataUrl',
  'paymentMethod',
  'transactionId',
  'paymentReferenceNumber',
  'registrationFee',
  'originalFee',
  'appliedPromoCode',
  'discountPercent',
  'emailAddress',
  'email',
  'verificationAudit',
  'whatsappNumber',
]);

export function splitDoctorFields(record: Record<string, any>) {
  const publicData: Record<string, any> = {};
  const privateData: Record<string, any> = {};

  for (const [key, value] of Object.entries(record || {})) {
    if (value === undefined) continue;
    if (PRIVATE_FIELDS.has(key)) {
      privateData[key] = value;
    } else {
      publicData[key] = value;
    }
  }

  return { publicData, privateData };
}
