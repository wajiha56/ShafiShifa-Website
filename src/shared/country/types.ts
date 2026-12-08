export type TextDirection = "ltr" | "rtl";

export type ProviderRegisterCategory =
  | "Doctor"
  | "Lab"
  | "Pharmacy_HBCS"
  | "Device_Dealer";

export type CountryFeatureKey =
  | "providerOnboarding"
  | "patientMenu"
  | "pharmacyListing"
  | "deviceListing";

export interface LocalizedLabel {
  en: string;
  local: string;
}

export interface EmergencyContact {
  number: string;
  label: LocalizedLabel;
}

export interface LanguageConfig {
  code: string;
  dir: TextDirection;
}

export interface RegisterConfig {
  id: string;
  name: string;
  category: ProviderRegisterCategory;
  url: string | null;
}

export interface CountryFeatures {
  providerOnboarding: boolean;
  patientMenu: boolean;
  pharmacyListing: boolean;
  deviceListing: boolean;
}

export interface CountryPack {
  code: string;
  name: string;
  dialCode: string;
  mobileRegex: RegExp;
  emergency: EmergencyContact;
  timezone: string;
  currency: string;
  languages: LanguageConfig[];
  registers: RegisterConfig[];
  features: CountryFeatures;
  legalReviewedAt: string | null;
  legalReviewer: string | null;
}
