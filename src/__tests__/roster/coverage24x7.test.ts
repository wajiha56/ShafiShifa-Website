// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { buildDepartmentRelay, buildMandatoryRelays } from "../../roster/coverage24x7";
import type { DoctorProfile, FacilityLocation, ShiftRule } from "../../roster/evaluateHourlyRoster";
import { MANDATORY_24X7_DEPARTMENTS } from "../../roster/specialtyLabels";

const doc = (id: string, name: string): DoctorProfile => ({
  doctor_id: id, full_name: name, credentials: ["MBBS", "FCPS"], primary_specialty: "emergency_night",
  phone_public: "+92-55-1234567", last_verified_at: "2026-12-01T00:00:00+05:00",
});
const fac = (id: string, name: string): FacilityLocation => ({
  facility_id: id, facility_name: name, facility_type: "private_hospital", city: "Gujranwala",
  area_or_uc: name, maps_url: "https://maps.google.com", supports_night_cover: true,
});
const shift = (id: string, d: string, f: string, start: string, end: string): ShiftRule => ({
  shift_id: id, doctor_id: d, facility_id: f, specialty: "emergency_night", days_of_week: [0, 1, 2, 3, 4, 5, 6],
  start_time_local: start, end_time_local: end, coverage_mode: "regular",
});

const doctors = [doc("a", "Dr. A"), doc("b", "Dr. B"), doc("c", "Dr. C")];
const facilities = [fac("h1", "Hospital One"), fac("h2", "Hospital Two"), fac("h3", "Hospital Three")];
const NOW = new Date("2026-12-02T10:00:00+05:00");

describe("24x7 relay across hospitals", () => {
  it("stitches three hospitals into full 24-hour cover", () => {
    const shifts = [shift("s1", "a", "h1", "08:00", "16:00"), shift("s2", "b", "h2", "16:00", "00:00"), shift("s3", "c", "h3", "00:00", "08:00")];
    const r = buildDepartmentRelay("emergency_night", NOW, { shifts, doctors, facilities });
    assert.equal(r.fullyCovered, true);
    assert.deepEqual(r.segments.map((s) => s.doctor?.full_name), ["Dr. A", "Dr. B", "Dr. C", "Dr. A"]);
    assert.equal(r.now.facility?.facility_name, "Hospital One");
    assert.equal(r.next?.doctor?.full_name, "Dr. B");
  });

  it("shows a gap honestly", () => {
    const shifts = [shift("s1", "a", "h1", "08:00", "16:00"), shift("s3", "c", "h3", "00:00", "08:00")];
    const r = buildDepartmentRelay("emergency_night", NOW, { shifts, doctors, facilities });
    assert.equal(r.fullyCovered, false);
    assert.equal(r.gapMinutes, 8 * 60);
    assert.equal(r.next?.doctor, null); // after Dr. A: nobody 4 PM – 12 AM
  });

  it("an OFF with no reliever opens a gap; RELIEVE fills it", () => {
    const shifts = [shift("s1", "a", "h1", "00:00", "00:00".replace("00:00", "23:59"))];
    const off = { override_id: "o", shift_id: "s1", doctor_id: "a", facility_id: "h1", effective_date: "2026-12-02",
      status: "off_duty" as const, expires_at: "2026-12-02T23:59:00+05:00" };
    const gap = buildDepartmentRelay("emergency_night", NOW, { shifts, doctors, facilities, overrides: [off] });
    assert.equal(gap.now.doctor, null);
    const relieved = buildDepartmentRelay("emergency_night", NOW, {
      shifts, doctors, facilities, overrides: [{ ...off, status: "relieved", reliever_doctor_id: "b" }],
    });
    assert.equal(relieved.now.doctor?.full_name, "Dr. B");
  });

  it("covers every mandatory department", () => {
    const relays = buildMandatoryRelays(NOW, { shifts: [], doctors, facilities });
    assert.deepEqual(relays.map((r) => r.specialty), [...MANDATORY_24X7_DEPARTMENTS]);
    assert.ok(relays.every((r) => r.gapMinutes === 24 * 60));
  });
});
