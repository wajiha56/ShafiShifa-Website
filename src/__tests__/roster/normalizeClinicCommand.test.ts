// @vitest-environment node
import { describe, it, expect } from "vitest";
import { normalizeClinicCommand, looksLikeShiftId } from "../../roster/normalizeClinicCommand";
import { isRosterCommand } from "../../roster/createGujranwalaWebhook";

describe("normalizeClinicCommand (AUDIT-37)", () => {
  it("turns open words in English, Roman Urdu and Urdu into CLEAR", () => {
    expect(normalizeClinicCommand("OPEN shift_x")).toBe("CLEAR shift_x");
    expect(normalizeClinicCommand("  khula hai   shift_x ✅ ")).toBe("CLEAR shift_x");
    expect(normalizeClinicCommand("کھلا ہے shift_x")).toBe("CLEAR shift_x");
  });

  it("turns closed words into OFF, keeping any reason", () => {
    expect(normalizeClinicCommand("band shift_x")).toBe("OFF shift_x Closed");
    expect(normalizeClinicCommand("بند shift_x")).toBe("OFF shift_x Closed");
    expect(normalizeClinicCommand("shift_x band")).toBe("OFF shift_x Closed");
    expect(normalizeClinicCommand("OFF shift_x doctor on leave")).toBe("OFF shift_x doctor on leave");
  });

  it("reads delay minutes in many forms, defaulting to 15", () => {
    expect(normalizeClinicCommand("late shift_x 30")).toBe("DELAY shift_x +30m");
    expect(normalizeClinicCommand("late shift_x 30 min traffic")).toBe("DELAY shift_x +30m traffic");
    expect(normalizeClinicCommand("تاخیر shift_x ۳۰ منٹ")).toBe("DELAY shift_x +30m");
    expect(normalizeClinicCommand("delay shift_x")).toBe("DELAY shift_x +15m");
    expect(normalizeClinicCommand("DELAY shift_x +10m")).toBe("DELAY shift_x +10m");
    expect(normalizeClinicCommand("DELAY shift_x 19:30 on the way")).toBe("DELAY shift_x 19:30 on the way");
  });

  it("treats prayer and tea breaks as a short delay with a note", () => {
    expect(normalizeClinicCommand("namaz shift_x")).toBe("DELAY shift_x +20m Prayer / tea break");
    expect(normalizeClinicCommand("نماز shift_x 10")).toBe("DELAY shift_x +10m Prayer / tea break");
  });

  it("never mistakes a patient's message for a command (a shift id is required)", () => {
    expect(normalizeClinicCommand("band hai?")).toBeNull();
    expect(normalizeClinicCommand("late ho gaya")).toBeNull();
    expect(normalizeClinicCommand("khula hai clinic?")).toBeNull();
    expect(normalizeClinicCommand("OFFICE timing?")).toBeNull();
    expect(normalizeClinicCommand("Assalam o alaikum, appointment chahiye")).toBeNull();
    expect(normalizeClinicCommand("")).toBeNull();
  });

  it("leaves the strict commands it does not rewrite alone", () => {
    expect(normalizeClinicCommand("CLEAR shift_x")).toBeNull();
    expect(normalizeClinicCommand("RELIEVE shift_x dr_b")).toBeNull();
    expect(normalizeClinicCommand("NIGHT ON fac emergency_night")).toBeNull();
  });

  it("recognises shift ids only when they look like ids", () => {
    expect(looksLikeShiftId("shift_sample_med_1500")).toBe(true);
    expect(looksLikeShiftId("clinic")).toBe(false);
  });

  it("lets the shared webhook route everyday forms, and nothing else new", () => {
    expect(isRosterCommand("khula shift_x")).toBe(true);
    expect(isRosterCommand("shift_x بند")).toBe(true);
    expect(isRosterCommand("band hai?")).toBe(false);
    expect(isRosterCommand("OFFICE timing?")).toBe(false);
  });
});
