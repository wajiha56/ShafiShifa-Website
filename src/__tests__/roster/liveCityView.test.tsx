// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluateHourlyRoster, LiveStatusOverride } from "../../roster/evaluateHourlyRoster";
import {
  buildLiveFeed,
  computeLiveCityStats,
  filterRosterCards,
  groupCardsByArea,
} from "../../roster/buildLiveCityView";
import { medicalLabel, specialtyLabel } from "../../roster/specialtyLabels";
import { LiveGujranwalaView } from "../../roster/LiveGujranwalaPage";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const NOW = new Date("2026-12-02T16:15:00+05:00");
const grouped = evaluateHourlyRoster({
  now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [],
});

describe("Live Gujranwala view", () => {
  it("counts who is on duty, arriving and late across the city", () => {
    const stats = computeLiveCityStats(filterRosterCards(grouped));
    assert.deepEqual(stats, { onDutyNow: 2, arrivingSoon: 1, lateOrReplaced: 1, areas: 2 });
  });

  it("groups by area, busiest area first, sitting doctors before arriving ones", () => {
    const areas = groupCardsByArea(filterRosterCards(grouped));
    assert.equal(areas[0].area, "Model Town");
    assert.deepEqual(areas[0].cards.map((c) => c.roster_state), ["sitting_now", "arriving_soon"]);
  });

  it("filters by search text in English or Urdu, area and specialty", () => {
    assert.equal(filterRosterCards(grouped, { search: "civil" }).length, 1);
    assert.equal(filterRosterCards(grouped, { search: "امراضِ اطفال" }).length, 1);
    assert.equal(filterRosterCards(grouped, { area: "Model Town" }).length, 2);
    assert.equal(filterRosterCards(grouped, { specialty: "gynecology" }).length, 1);
    assert.equal(filterRosterCards(grouped, { onlyNow: true }).length, 2);
  });

  it("builds the live feed newest first and never exposes notes", () => {
    const overrides: LiveStatusOverride[] = [
      { ...OVERRIDES[0], updated_at: "2026-12-02T15:02:00+05:00" },
      {
        override_id: "ovr_2", shift_id: "shift_sample_peds_1900", doctor_id: "doc_sample_gjw_01",
        facility_id: "fac_sample_model_town", effective_date: "2026-12-02", status: "off_duty",
        status_note: "private note", expires_at: "2026-12-02T22:00:00+05:00", updated_at: "2026-12-02T15:40:00+05:00",
      },
    ];
    const feed = buildLiveFeed({ overrides, shifts: SHIFTS, doctors: DOCTORS, facilities: FACILITIES });
    assert.equal(feed[0].kind, "off");
    assert.equal(feed[0].coveringDoctorName, "Dr. Nasir Mahmood");
    assert.equal(feed[1].kind, "delayed");
    assert.equal(feed[1].delayMinutes, 15);
    assert.ok(!JSON.stringify(feed).includes("private note"));
  });

  it("labels specialties in both languages", () => {
    assert.equal(specialtyLabel("pediatrics", "ur"), "بچوں کے امراض");
    assert.equal(specialtyLabel("cardiology", "en"), "Heart");
    assert.equal(medicalLabel("cardiology", "en"), "Cardiology");
    assert.equal(specialtyLabel("sports_medicine", "en"), "Sports Medicine");
  });

  it("renders the page in English and Urdu", () => {
    const props = {
      now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS,
      overrides: OVERRIDES, nightCoverStates: [],
    };
    const en = renderToStaticMarkup(<LiveGujranwalaView {...props} />);
    assert.match(en, /Who is sitting where in Gujranwala/);
    assert.match(en, /Dr\. Nasir Mahmood/);
    assert.match(en, /Delayed \+15 min/);
    assert.match(en, /Usual hours: in 2 h 45 min/);

    const ur = renderToStaticMarkup(<LiveGujranwalaView {...props} initialLang="ur" />);
    assert.match(ur, /dir="rtl"/);
    assert.match(ur, /گوجرانوالہ میں اس وقت کون کہاں بیٹھا ہے/);
  });
});
