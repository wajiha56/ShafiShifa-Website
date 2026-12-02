// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { countByDepartment, DepartmentsView } from "../../roster/DepartmentsPage";
import { LiveGujranwalaView } from "../../roster/LiveGujranwalaPage";
import { MEDICAL_DEPARTMENTS, SURGICAL_DEPARTMENTS } from "../../roster/specialtyLabels";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const NOW = new Date("2026-12-02T16:15:00+05:00");
const base = { now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] };

describe("Departments page", () => {
  it("splits the 40 into 20 medical and 20 surgical", () => {
    assert.equal(MEDICAL_DEPARTMENTS.length, 20);
    assert.equal(SURGICAL_DEPARTMENTS.length, 20);
    assert.equal(SURGICAL_DEPARTMENTS[0], "general_surgery");
  });

  it("counts doctors on duty and arriving per department", () => {
    const counts = countByDepartment(base);
    assert.deepEqual(counts.general_medicine, { onDuty: 1, arriving: 0 });
    assert.deepEqual(counts.pediatrics, { onDuty: 0, arriving: 1 });
  });

  it("renders all 40 with symbols, corrected names and links to the live page", () => {
    const html = renderToStaticMarkup(<DepartmentsView counts={countByDepartment(base)} />);
    assert.equal((html.match(/class="ssl-dept ssl-dept--/g) ?? []).length, 40);
    assert.match(html, /Gynaecology &amp; Obstetrics/);
    assert.doesNotMatch(html, /Cynecology/i);
    assert.match(html, /href="\/live-gujranwala\?specialty=cardiology"/);
    assert.match(html, /\/specialty-icons\/cardiology\.webp/);
    assert.match(html, /1 on duty now/);
  });

  it("shows a loading state, and works in Urdu", () => {
    assert.match(renderToStaticMarkup(<DepartmentsView counts={null} />), /Checking…/);
    assert.match(renderToStaticMarkup(<DepartmentsView counts={{}} initialLang="ur" />), /۴۰ طبی و جراحی شعبے/);
  });

  it("opens the live page filtered to the department, even if nobody is on duty", () => {
    const html = renderToStaticMarkup(<LiveGujranwalaView {...base} initialSpecialty="neurosurgery" />);
    assert.match(html, /aria-pressed="true"[^>]*>(<img[^>]*>)?Brain &amp; spine operations/);
    assert.match(html, /No consultant matches right now/);
  });
});
