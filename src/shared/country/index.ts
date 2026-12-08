import { normalizePakistanPhone, PK_COUNTRY_PACK } from "./PK.ts";
import type { CountryFeatureKey, CountryPack } from "./types.ts";

export type {
  CountryFeatureKey,
  CountryFeatures,
  CountryPack,
  EmergencyContact,
  LanguageConfig,
  LocalizedLabel,
  ProviderRegisterCategory,
  RegisterConfig,
  TextDirection,
} from "./types.ts";
export { PK_COUNTRY_PACK };

const COUNTRY_PACKS: Record<string, CountryPack> = {
  PK: PK_COUNTRY_PACK,
};

export function getCountryPack(code?: string | null): CountryPack {
  if (code === undefined || code === null) {
    return PK_COUNTRY_PACK;
  }
  const normalized = code.trim().toUpperCase();
  if (normalized === "") {
    return PK_COUNTRY_PACK;
  }
  const pack = COUNTRY_PACKS[normalized];
  if (!pack) {
    throw new Error(`Unknown country pack: "${code}". Supported pack: PK.`);
  }
  return pack;
}

function hasLegalSignOff(pack: CountryPack): boolean {
  return (
    typeof pack.legalReviewedAt === "string" &&
    pack.legalReviewedAt.trim().length > 0 &&
    typeof pack.legalReviewer === "string" &&
    pack.legalReviewer.trim().length > 0
  );
}

export function isFeatureOn(pack: CountryPack, feature: CountryFeatureKey): boolean {
  if (!pack.features[feature]) {
    return false;
  }
  if (pack.code !== "PK" && !hasLegalSignOff(pack)) {
    return false;
  }
  return true;
}

export function normalizePhone(pack: CountryPack, raw: string): string {
  if (pack.code === "PK") {
    return normalizePakistanPhone(raw);
  }

  const digits = raw.replace(/[^\d]/g, "");
  const dialCode = pack.dialCode.replace(/[^\d]/g, "");

  if (!dialCode) {
    return digits;
  }

  const intlPrefix = `00${dialCode}`;
  if (digits.startsWith(intlPrefix)) {
    return `${dialCode}${digits.slice(intlPrefix.length)}`;
  }

  if (digits.startsWith(dialCode)) {
    return digits;
  }

  if (digits.startsWith("0") && !digits.startsWith("00") && digits.length > 1) {
    return `${dialCode}${digits.slice(1)}`;
  }

  return digits;
}

export function emergencyText(pack: CountryPack, lang: "en" | "local" = "en"): string {
  const rawLabel = lang === "local" ? pack.emergency.label.local : pack.emergency.label.en;
  const label = rawLabel.trim();
  const number = pack.emergency.number.trim();
  if (!label) return number;
  if (!number || label.includes(number)) return label; // "Rescue 1122", not "Rescue 1122: 1122"
  return `${label}: ${number}`;
}
