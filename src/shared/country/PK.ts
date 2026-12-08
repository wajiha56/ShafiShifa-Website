import type { CountryPack } from "./types.ts";

export const PK_COUNTRY_PACK: CountryPack = {
  code: "PK",
  name: "Pakistan",
  dialCode: "92",
  mobileRegex: /^92[0-9]{10}$/,
  emergency: {
    number: "1122",
    label: {
      en: "Rescue 1122",
      local: "ریسکیو 1122",
    },
  },
  timezone: "Asia/Karachi",
  currency: "PKR",
  languages: [
    { code: "en", dir: "ltr" },
    { code: "ur", dir: "rtl" },
  ],
  registers: [
    {
      id: "pk-pmdc",
      name: "PMDC",
      category: "Doctor",
      url: null,
    },
    {
      id: "pk-phc",
      name: "PHC",
      category: "Lab",
      url: null,
    },
    {
      id: "pk-punjab-drug-sale",
      name: "Punjab drug sale licence",
      category: "Pharmacy_HBCS",
      url: null,
    },
    {
      id: "pk-drap",
      name: "DRAP",
      category: "Device_Dealer",
      url: null,
    },
  ],
  features: {
    providerOnboarding: true,
    patientMenu: true, // also needs WHATSAPP_PATIENT_MENU=true
    pharmacyListing: true,
    deviceListing: false,
  },
  legalReviewedAt: null,
  legalReviewer: null,
};

/** "0300-1234567", "+92 300 1234567" and "00923001234567" all become 923001234567. */
export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("0092")) return digits.slice(2);
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `92${digits.slice(1)}`;
  return digits;
}
