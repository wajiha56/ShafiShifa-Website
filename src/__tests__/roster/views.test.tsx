// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluateHourlyRoster } from "../../roster/evaluateHourlyRoster";
import { filterRosterCards, findEmergencyCover, groupCardsByDepartment, listConsultants } from "../../roster/buildLiveCityView";
import { LiveGujranwalaView } from "../../roster/LiveGujranwalaPage";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const at = (local: string) => new Date(`${local}+05:00`);
const cardsAt = (local: string) =>
  filterRosterCards(evaluateHourlyRoster({ now: at(local), doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] }));
const props = (local: string) => ({ now: at(local), doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] });

describe("Departmental and Consultant views", () => {
  it("groups by department with Emergency first", () => {
    const groups = groupCardsByDepartment(cardsAt("2026-12-02T23:30:00"));
    assert.equal(groups[0].specialty, "emergency_night");
  });

  it("lists consultants on duty before those arriving", () => {
    const list = listConsultants(cardsAt("2026-12-02T16:15:00"));
    assert.ok(list.length >= 2);
    assert.notEqual(list[0].roster_state, "arriving_soon");
    assert.equal(list[list.length - 1].roster_state, "arriving_soon");
  });

  it("finds the emergency consultant late at night", () => {
    const er = findEmergencyCover(cardsAt("2026-12-03T02:30:00"));
    assert.equal(er.now.length, 1);
    assert.equal(er.now[0].doctor.full_name, "Dr. Usman Ghani");
  });

  it("is honest about an emergency gap and names the next consultant", () => {
    const er = findEmergencyCover(cardsAt("2026-12-02T22:30:00"));
    assert.equal(er.now.length, 0);
    assert.equal(er.next?.doctor.full_name, "Dr. Usman Ghani"); // from 12:00 AM
  });

  it("renders both views and the emergency strip", () => {
    const dept = renderToStaticMarkup(<LiveGujranwalaView {...props("2026-12-03T02:30:00")} />);
    assert.match(dept, /Emergency consultant on call now/);
    assert.match(dept, /aria-selected="true"[^>]*>Departmental view/);
    assert.match(dept, /class="ssl-er-call"/);
    const cons = renderToStaticMarkup(<LiveGujranwalaView {...props("2026-12-02T16:15:00")} initialView="consultants" />);
    assert.match(cons, /aria-selected="true"[^>]*>Consultant view/);
    assert.match(cons, /class="ssl-cons-grid"/);
    const gap = renderToStaticMarkup(<LiveGujranwalaView {...props("2026-12-02T22:30:00")} />);
    assert.match(gap, /No emergency consultant is listed/);
    assert.match(gap, /call 1122/);
  });
});
