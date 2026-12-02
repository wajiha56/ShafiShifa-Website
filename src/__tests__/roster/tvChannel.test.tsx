// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluateHourlyRoster } from "../../roster/evaluateHourlyRoster";
import { filterRosterCards } from "../../roster/buildLiveCityView";
import { buildTvTiles, coverageSummary, paginateTvTiles, TV_PINNED_SPECIALTIES } from "../../roster/tvChannel";
import { TvChannelView } from "../../roster/TvChannelPage";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const NOW = new Date("2026-12-02T16:15:00+05:00");
const cards = filterRosterCards(
  evaluateHourlyRoster({ now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] })
);

describe("Gujranwala TV channel", () => {
  it("always shows pinned specialties, including honest gaps", () => {
    const tiles = buildTvTiles(cards);
    assert.equal(tiles.length, TV_PINNED_SPECIALTIES.length);
    assert.equal(tiles.find((t) => t.specialty === "general_medicine")?.state, "on_duty");
    assert.equal(tiles.find((t) => t.specialty === "pediatrics")?.state, "arriving");
    assert.equal(tiles.find((t) => t.specialty === "neurosurgery")?.state, "none");
    const s = coverageSummary(tiles);
    assert.equal(s.covered + s.arriving + s.gaps, s.total);
  });

  it("adds unpinned specialties after the pinned ones", () => {
    const extra = { ...cards[0], specialty: "dental", shift_id: "x" };
    const tiles = buildTvTiles([...cards, extra]);
    assert.equal(tiles.length, 42);
    assert.equal(tiles[tiles.length - 1].specialty, "dental");
  });

  it("prefers the doctor on duty over one arriving, and counts the rest", () => {
    const onDuty = cards.find((c) => c.roster_state === "sitting_now")!;
    const arriving = { ...onDuty, shift_id: "later", roster_state: "arriving_soon" as const, minutes_until_start: 30 };
    const tile = buildTvTiles([arriving, onDuty], [onDuty.specialty])[0];
    assert.equal(tile.card?.shift_id, onDuty.shift_id);
    assert.equal(tile.moreCount, 1);
  });

  it("pages nine tiles at a time", () => {
    const pages = paginateTvTiles(buildTvTiles(cards), 9);
    assert.equal(pages.length, 5); // emergency + 40 departments = 41 tiles
    assert.equal(pages[0].tiles.length, 9);
  });

  it("renders the broadcast screen and wraps page numbers", () => {
    const html = renderToStaticMarkup(
      <TvChannelView now={NOW} doctors={DOCTORS} facilities={FACILITIES} shifts={SHIFTS}
        overrides={OVERRIDES} nightCoverStates={[]} pageIndex={3} />
    );
    assert.match(html, /Page 4 of 5/);
    assert.match(html, /1122/);
    assert.match(html, /No specialist listed right now/);
  });
});

import { SHAFI_SHIFA_40_DEPARTMENTS, SPECIALTY_LABELS } from "../../roster/specialtyLabels";

describe("Shafi Shifa 40 departments", () => {
  it("lists 40 unique departments, each with English and Urdu names", () => {
    assert.equal(new Set(SHAFI_SHIFA_40_DEPARTMENTS).size, 40);
    for (const key of SHAFI_SHIFA_40_DEPARTMENTS) {
      assert.ok(SPECIALTY_LABELS[key]?.en && SPECIALTY_LABELS[key]?.ur, key);
    }
  });
});

import { specialtyIconKey } from "../../roster/specialtyIcons";
import fs from "node:fs";
import path from "node:path";

describe("department symbols", () => {
  it("has an icon file for each of the 40 departments, and aliases for the rest", () => {
    for (const key of SHAFI_SHIFA_40_DEPARTMENTS) {
      assert.ok(fs.existsSync(path.join(process.cwd(), "public/specialty-icons", `${key}.webp`)), key);
    }
    assert.equal(specialtyIconKey("emergency_night"), "trauma_surgery");
    assert.equal(specialtyIconKey("dental"), "oral_maxillofacial");
    assert.equal(specialtyIconKey("sports_medicine"), null);
  });

  it("puts the symbol on TV tiles", () => {
    const html = renderToStaticMarkup(
      <TvChannelView now={NOW} doctors={DOCTORS} facilities={FACILITIES} shifts={SHIFTS}
        overrides={[]} nightCoverStates={[]} pageIndex={0} />
    );
    assert.match(html, /\/specialty-icons\/cardiology\.webp/);
  });
});
