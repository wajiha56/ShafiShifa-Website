// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CARE_CLUSTERS, clusterForDepartment, clusterGaps } from "../../roster/careClusters";
import { countByDepartment, DepartmentsView } from "../../roster/DepartmentsPage";
import { SHAFI_SHIFA_40_DEPARTMENTS } from "../../roster/specialtyLabels";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const NOW = new Date("2026-12-02T16:15:00+05:00");
const counts = countByDepartment({ now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] });
const cards = (html: string) => (html.match(/class="ssl-dept ssl-dept--/g) ?? []).length;

describe("Care groups", () => {
  it("are 8 groups that hold each of the 40 departments exactly once", () => {
    assert.equal(CARE_CLUSTERS.length, 8);
    assert.deepEqual(clusterGaps(), { missing: [], repeated: [] });
    assert.equal(CARE_CLUSTERS.reduce((n, c) => n + c.departments.length, 0), SHAFI_SHIFA_40_DEPARTMENTS.length);
  });

  it("open on everyday care and keep cancer last", () => {
    assert.equal(CARE_CLUSTERS[0].departments[0], "general_medicine");
    assert.equal(CARE_CLUSTERS.at(-1)!.id, "cancer-blood");
    assert.equal(clusterForDepartment("pediatrics")!.id, "women-children");
    assert.equal(clusterForDepartment("emergency_night"), undefined);
  });

  it("have Urdu names in Urdu script only", () => {
    for (const c of CARE_CLUSTERS) {
      assert.match(c.ur, /^[؀-ۿ\s،]+$/);
      assert.doesNotMatch(c.ur + c.en, /[\u0900-\u097F]/);
    }
  });
});

describe("Departments page by care group", () => {
  it("is the default view: 8 sections, a jump row with live counts, all 40 tiles", () => {
    const html = renderToStaticMarkup(<DepartmentsView counts={counts} />);
    assert.equal(cards(html), 40);
    assert.equal((html.match(/id="care-/g) ?? []).length, 8);
    assert.match(html, /href="#care-everyday"/);
    assert.match(html, /Everyday care &amp; tests/);
    assert.match(html, /1 on duty/);
    assert.match(html, /aria-pressed="true"[^>]*>By care group/);
  });

  it("keeps the medical / surgical layout one tap away", () => {
    const html = renderToStaticMarkup(<DepartmentsView counts={counts} initialView="type" />);
    assert.equal(cards(html), 40);
    assert.match(html, /Medical &amp; diagnostic/);
    assert.match(html, /aria-pressed="true"[^>]*>Medical \/ surgical/);
    assert.doesNotMatch(html, /id="care-/);
  });

  it("names the groups in Urdu", () => {
    const html = renderToStaticMarkup(<DepartmentsView counts={{}} initialLang="ur" />);
    assert.match(html, /خواتین اور بچے/);
    assert.match(html, /علاج کی قسم کے لحاظ سے/);
  });
});
