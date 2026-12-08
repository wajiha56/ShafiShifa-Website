import { describe, expect, it } from "vitest";
import {
  emergencyText,
  getCountryPack,
  isFeatureOn,
  normalizePhone,
  PK_COUNTRY_PACK,
  type CountryPack,
} from "../shared/country";

function makeTestPackXX(overrides: Partial<CountryPack> = {}): CountryPack {
  return {
    code: "XX",
    name: "Testland",
    dialCode: "44",
    mobileRegex: /^447[0-9]{9}$/,
    emergency: {
      number: "999",
      label: {
        en: "Emergency Services",
        local: "ہنگامی خدمات",
      },
    },
    timezone: "Europe/London",
    currency: "GBP",
    languages: [
      { code: "en", dir: "ltr" },
      { code: "ur", dir: "rtl" },
    ],
    registers: [
      {
        id: "xx-med",
        name: "Test Medical Council",
        category: "Doctor",
        url: null,
      },
    ],
    features: {
      providerOnboarding: true,
      patientMenu: true,
      pharmacyListing: true,
      deviceListing: true,
    },
    legalReviewedAt: null,
    legalReviewer: null,
    ...overrides,
  };
}

describe("Country packs — PK and test pack XX", () => {
  it("normalizes PK phone numbers identically to the reference Pakistan normalizer", () => {
    const pk = getCountryPack("PK");
    expect(pk).toBe(PK_COUNTRY_PACK);
    expect(getCountryPack("")).toBe(PK_COUNTRY_PACK);
    expect(getCountryPack(undefined)).toBe(PK_COUNTRY_PACK);

    expect(normalizePhone(pk, "0300-1234567")).toBe("923001234567");
    expect(normalizePhone(pk, "+92 300 1234567")).toBe("923001234567");
    expect(normalizePhone(pk, "00923001234567")).toBe("923001234567");
    expect(normalizePhone(pk, "447700900123")).toBe("447700900123");
  });

  it("handles non-PK phone normalization without altering PK rules", () => {
    const xx = makeTestPackXX();
    expect(normalizePhone(xx, "07700 900123")).toBe("447700900123");
    expect(normalizePhone(xx, "+44 7700 900123")).toBe("447700900123");
    expect(normalizePhone(xx, "00447700900123")).toBe("447700900123");
    expect(normalizePhone(xx, "923001234567")).toBe("923001234567");
  });

  it("keeps non-PK pack XX features off until both legalReviewedAt and legalReviewer are non-empty", () => {
    const unreviewed = makeTestPackXX({
      legalReviewedAt: null,
      legalReviewer: null,
    });
    expect(isFeatureOn(unreviewed, "providerOnboarding")).toBe(false);
    expect(isFeatureOn(unreviewed, "patientMenu")).toBe(false);
    expect(isFeatureOn(unreviewed, "pharmacyListing")).toBe(false);
    expect(isFeatureOn(unreviewed, "deviceListing")).toBe(false);

    const blankStrings = makeTestPackXX({
      legalReviewedAt: "   ",
      legalReviewer: "   ",
    });
    expect(isFeatureOn(blankStrings, "providerOnboarding")).toBe(false);

    const onlyDate = makeTestPackXX({
      legalReviewedAt: "2026-12-08",
      legalReviewer: null,
    });
    expect(isFeatureOn(onlyDate, "providerOnboarding")).toBe(false);

    const onlyReviewer = makeTestPackXX({
      legalReviewedAt: null,
      legalReviewer: "Counsel A. Reviewer",
    });
    expect(isFeatureOn(onlyReviewer, "providerOnboarding")).toBe(false);

    const approved = makeTestPackXX({
      legalReviewedAt: "2026-12-08",
      legalReviewer: "Counsel A. Reviewer",
    });
    expect(isFeatureOn(approved, "providerOnboarding")).toBe(true);
    expect(isFeatureOn(approved, "patientMenu")).toBe(true);
    expect(isFeatureOn(approved, "pharmacyListing")).toBe(true);
    expect(isFeatureOn(approved, "deviceListing")).toBe(true);
  });

  it("formats emergency text and never includes 1122 in XX emergency text", () => {
    const xx = makeTestPackXX();
    const enText = emergencyText(xx, "en");
    const localText = emergencyText(xx, "local");

    expect(emergencyText(PK_COUNTRY_PACK)).toBe("Rescue 1122");
    expect(enText).toBe("Emergency Services: 999");
    expect(localText).toBe("ہنگامی خدمات: 999");
    expect(enText).not.toContain("1122");
    expect(localText).not.toContain("1122");
  });

  it("throws a clear error for an unknown country pack code", () => {
    expect(() => getCountryPack("ZZ")).toThrow(/Unknown country pack/i);
  });
});
