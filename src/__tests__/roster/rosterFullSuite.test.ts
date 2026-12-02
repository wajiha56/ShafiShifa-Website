// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import type { AddressInfo } from "node:net";
import express from "express";
import {
  DoctorProfile,
  evaluateHourlyRoster,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "../../roster/evaluateHourlyRoster";
import { parseClinicWhatsAppCommand } from "../../roster/parseClinicWhatsAppCommand";
import { verifyWhatsAppSignature256 } from "../../roster/verifyWhatsAppSignature";
import {
  exportShiftsToCsv,
  parseDoctorsFromCsv,
  parseFacilitiesFromCsv,
  parseShiftsFromCsv,
  validateProductionRosterConfig,
} from "../../roster/csvAndValidation";
import { InMemoryRosterOverrideStore } from "../../roster/InMemoryRosterOverrideStore";
import { createRosterWebhookHandler, normalizePakistanPhone } from "../../roster/createGujranwalaWebhook";
import { createWhatsAppRosterRouter } from "../../roster/whatsappRosterRoute";
import { createCableFallbackShift } from "../../roster/cableFallbackRoster";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_NIGHT_STATES as NIGHT_STATES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SENDERS as SENDERS,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const pkt = (local: string) => new Date(`${local}+05:00`);
const evaluateAt = (local: string, extra: { overrides?: LiveStatusOverride[]; shifts?: ShiftRule[]; nightCoverStates?: NightCoverStateInput[] } = {}) =>
  evaluateHourlyRoster({
    now: pkt(local),
    doctors: DOCTORS,
    facilities: FACILITIES,
    shifts: extra.shifts ?? SHIFTS,
    overrides: extra.overrides ?? [],
    nightCoverStates: extra.nightCoverStates ?? [],
  });
const parse = (rawMessage: string, local: string) =>
  parseClinicWhatsAppCommand({
    rawMessage,
    shifts: SHIFTS,
    knownDoctorIds: DOCTORS.map((d) => d.doctor_id),
    now: pkt(local),
    overrideIdFactory: () => "ovr_test",
  });

describe("Shafi Shifa (شفیع شفا) roster engine", () => {
  it("validates the sample Gujranwala config cleanly", () => {
    const res = validateProductionRosterConfig({
      doctors: DOCTORS,
      facilities: FACILITIES,
      shifts: SHIFTS,
      authorizedSenders: SENDERS,
    });
    assert.deepEqual(res.errors, []);
    assert.equal(res.ok, true);
  });

  it("shows sitting_now (delayed) and arriving_soon at 3:30 PM", () => {
    const g = evaluateAt("2026-12-02T15:30:00", { overrides: OVERRIDES, nightCoverStates: NIGHT_STATES });
    assert.equal(g.general_medicine?.[0]?.roster_state, "sitting_now");
    assert.equal(g.general_medicine?.[0]?.is_delayed, true);
    assert.equal(g.general_medicine?.[0]?.delay_minutes, 15);
    assert.equal(g.gynecology?.[0]?.roster_state, "arriving_soon");
    assert.equal(g.gynecology?.[0]?.minutes_until_start, 30);
  });

  it("shows night cover at 2 AM", () => {
    const g = evaluateAt("2026-12-02T02:00:00", { nightCoverStates: NIGHT_STATES });
    assert.equal(g.emergency_night?.[0]?.roster_state, "night_early_am_cover");
  });

  it("honours NIGHT ON with a 22:00–06:00 window that crosses midnight", () => {
    const doctors: DoctorProfile[] = [{
      doctor_id: "doc_t", full_name: "Dr. Tariq Mehmood", credentials: ["MBBS", "FCPS"],
      primary_specialty: "emergency_night", phone_public: "+92-55-0000301", last_verified_at: "2026-12-02T15:00:00+05:00",
    }];
    const facilities: FacilityLocation[] = [{
      facility_id: "fac_t", facility_name: "Model Town Test Hospital", facility_type: "private_hospital",
      city: "Gujranwala", area_or_uc: "Model Town", maps_url: "https://maps.google.com/?q=Model+Town+Gujranwala",
      supports_night_cover: true,
    }];
    const shifts: ShiftRule[] = [{
      shift_id: "shift_t_0900", doctor_id: "doc_t", facility_id: "fac_t", specialty: "emergency_night",
      days_of_week: [0, 1, 2, 3, 4, 5, 6], start_time_local: "09:00", end_time_local: "12:00",
      lookahead_minutes: 120, coverage_mode: "regular",
    }];
    const nightCoverStates: NightCoverStateInput[] = [{
      facilityId: "fac_t", specialty: "emergency_night", effectiveDate: "2026-12-02",
      active: true, window: { start: "22:00", end: "06:00" },
    }];
    const run = (local: string, states = nightCoverStates) =>
      evaluateHourlyRoster({ now: pkt(local), doctors, facilities, shifts, overrides: [], nightCoverStates: states });

    assert.equal(run("2026-12-02T23:30:00").emergency_night?.[0]?.roster_state, "night_early_am_cover");
    assert.equal((run("2026-12-02T15:30:00").emergency_night ?? []).length, 0);
    const off = [{ ...nightCoverStates[0], active: false }];
    assert.equal((run("2026-12-02T23:30:00", off).emergency_night ?? []).length, 0);
  });

  it("an OFF on one shift does not hide the same doctor's other shift (per-shift overrides)", () => {
    const off = parse("OFF shift_sample_peds_1900 Family emergency", "2026-12-02T17:00:00");
    assert.equal(off.ok, true);
    const overrides = [off.action!.override!];

    // Paediatrics 7 PM: standing reliever (Dr. Nasir) covers.
    const evening = evaluateAt("2026-12-02T19:30:00", { overrides });
    assert.equal(evening.pediatrics?.[0]?.doctor.doctor_id, "doc_sample_gjw_03");
    assert.equal(evening.pediatrics?.[0]?.is_reliever_covering, true);

    // Same doctor's midnight emergency shift is untouched.
    const night = evaluateAt("2026-12-02T01:00:00", { overrides });
    assert.equal(night.emergency_night?.[0]?.doctor.doctor_id, "doc_sample_gjw_01");
  });

  it("a DELAY on one shift does not delay the same doctor's other shift", () => {
    const delay = parse("DELAY shift_sample_peds_1900 +45m", "2026-12-02T17:00:00");
    const g = evaluateAt("2026-12-02T23:30:00", { overrides: [delay.action!.override!] });
    // 00:00 night shift arrives in 30 min, not 75.
    assert.equal(g.emergency_night?.[0]?.minutes_until_start, 30);
    assert.equal(g.emergency_night?.[0]?.is_delayed, false);
  });

  it("runs overnight shifts (22:00–02:00) past midnight on the correct weekday", () => {
    // Wed 2 Dec 23:00 and Thu 3 Dec 01:00 (Wednesday's shift) → sitting.
    assert.equal(evaluateAt("2026-12-02T23:00:00").orthopedics?.[0]?.roster_state, "sitting_now");
    assert.equal(evaluateAt("2026-12-03T01:00:00").orthopedics?.[0]?.roster_state, "sitting_now");
    // Sun 6 Dec 01:00 belongs to Saturday, which is not scheduled.
    assert.equal(evaluateAt("2026-12-06T01:00:00").orthopedics, undefined);
    // Ends at 02:00.
    assert.equal(evaluateAt("2026-12-03T02:30:00").orthopedics, undefined);
  });

  it("pins overnight commands to the shift's start date and real end time", () => {
    const late = parse("DELAY shift_sample_ortho_2200 +20m", "2026-12-02T21:00:00");
    assert.equal(late.action?.override?.effective_date, "2026-12-02");
    assert.equal(late.action?.override?.expires_at, "2026-12-02T21:00:00.000Z"); // 02:00 PKT on 3 Dec

    const afterMidnight = parse("OFF shift_sample_ortho_2200 Called to OT", "2026-12-03T01:00:00");
    assert.equal(afterMidnight.action?.override?.effective_date, "2026-12-02");
    const g = evaluateAt("2026-12-03T01:10:00", { overrides: [afterMidnight.action!.override!] });
    assert.equal(g.orthopedics, undefined); // no reliever → hidden
  });

  it("looks ahead across midnight", () => {
    const shifts: ShiftRule[] = [{
      shift_id: "shift_x_0030", doctor_id: "doc_sample_gjw_03", facility_id: "fac_sample_civil_lines",
      specialty: "general_medicine", days_of_week: [0, 1, 2, 3, 4, 5, 6], start_time_local: "00:30",
      end_time_local: "03:00", lookahead_minutes: 180, coverage_mode: "regular",
    }];
    const g = evaluateAt("2026-12-02T23:00:00", { shifts });
    assert.equal(g.general_medicine?.[0]?.roster_state, "arriving_soon");
    assert.equal(g.general_medicine?.[0]?.minutes_until_start, 90);
  });

  it("RELIEVE uses the named reliever and rejects unknown doctors", () => {
    const ok = parse("RELIEVE shift_sample_peds_1900 doc_sample_gjw_04", "2026-12-02T19:10:00");
    const g = evaluateAt("2026-12-02T19:15:00", { overrides: [ok.action!.override!] });
    assert.equal(g.pediatrics?.[0]?.doctor.full_name, "Dr. Zohaib Akhtar");
    assert.equal(g.pediatrics?.[0]?.relieved_doctor_name, "Dr. Usman Ghani");

    assert.equal(parse("RELIEVE shift_sample_peds_1900 doc_nobody", "2026-12-02T19:10:00").ok, false);
    assert.equal(parse("RELIEVE shift_sample_peds_1900 doc_sample_gjw_01", "2026-12-02T19:10:00").ok, false);
  });
});

describe("Shafi Shifa (شفیع شفا) WhatsApp commands", () => {
  it("parses DELAY, OFF, NIGHT ON/OFF and CLEAR", () => {
    const at = "2026-12-02T16:00:00";
    assert.equal(parse("DELAY shift_sample_peds_1900 +25m Ward round", at).action?.override?.delay_minutes, 25);
    assert.equal(parse("delay shift_sample_peds_1900 19:40", at).action?.override?.delay_minutes, 40);
    assert.equal(parse("OFF shift_sample_med_1500", at).action?.override?.status, "off_duty");
    assert.equal(parse("NIGHT OFF fac_sample_model_town emergency_night", at).action?.nightActive, false);
    assert.deepEqual(
      parse("NIGHT ON fac_sample_model_town emergency_night 22:00-06:00", at).action?.nightWindow,
      { start: "22:00", end: "06:00" }
    );
    const clear = parse("CLEAR shift_sample_peds_1900", at);
    assert.equal(clear.action?.kind, "clear_override");
    assert.equal(clear.action?.effectiveDate, "2026-12-02");
  });

  it("rejects bad input with a helpful message", () => {
    const at = "2026-12-02T16:00:00";
    assert.equal(parse("", at).ok, false);
    assert.equal(parse("HELLO", at).ok, false);
    assert.equal(parse("DELAY shift_missing +10m", at).ok, false);
    assert.equal(parse("DELAY shift_sample_peds_1900 +900m", at).ok, false);
    assert.equal(parse("NIGHT ON fac_sample_model_town emergency_night 25:00-06:00", at).ok, false);
  });

  it("normalises Pakistani numbers", () => {
    assert.equal(normalizePakistanPhone("0300-9990001"), "923009990001");
    assert.equal(normalizePakistanPhone("+92 300 9990001"), "923009990001");
    assert.equal(normalizePakistanPhone("00923009990001"), "923009990001");
  });

  it("enforces sender permissions in the webhook handler", async () => {
    const store = new InMemoryRosterOverrideStore();
    const handle = createRosterWebhookHandler({
      store,
      loadConfig: () => ({
        authorizedSenders: SENDERS,
        shifts: SHIFTS,
        doctorIds: DOCTORS.map((d) => d.doctor_id),
      }),
    });
    const receivedAt = pkt("2026-12-02T16:00:00");
    const send = (fromPhone: string, messageText: string) => handle({ fromPhone, messageText, receivedAt });

    assert.equal((await send("923001112222", "OFF shift_sample_med_1500")).status, "unauthorized");
    // Doctor number: own shift yes, colleague's shift no, night toggle no.
    assert.equal((await send("03009990002", "DELAY shift_sample_peds_1900 +10m")).status, "applied");
    assert.equal((await send("03009990002", "OFF shift_sample_med_1500")).status, "rejected");
    assert.equal((await send("03009990002", "NIGHT OFF fac_sample_model_town emergency_night")).status, "rejected");
    // Civil Lines desk cannot touch Model Town.
    assert.equal((await send("923009990003", "OFF shift_sample_med_1500")).status, "rejected");
    // Model Town desk can.
    assert.equal((await send("923009990001", "NIGHT OFF fac_sample_model_town emergency_night")).status, "applied");

    const active = await store.getActiveOverrides(receivedAt);
    assert.equal(active.length, 1);
    assert.equal(active[0].shift_id, "shift_sample_peds_1900");
    assert.equal((await store.getNightCoverStates("2026-12-02"))[0].active, false);

    await send("923009990001", "CLEAR shift_sample_peds_1900");
    assert.equal((await store.getActiveOverrides(receivedAt)).length, 0);
  });

  it("always answers Meta with 200 and ignores redelivered messages", async () => {
    let calls = 0;
    const replies: string[] = [];
    const app = express();
    app.use(express.json());
    app.use(createWhatsAppRosterRouter({
      verifyToken: "tok",
      handleCommand: async () => {
        calls += 1;
        return { status: "rejected", replyText: "nope" };
      },
      sendWhatsAppReply: async (_to, body) => { replies.push(body); },
    }));
    const server = app.listen(0);
    const port = (server.address() as AddressInfo).port;
    const body = {
      entry: [{ changes: [{ value: { messages: [{ id: "wamid.1", from: "923009990001", type: "text", text: { body: "HELLO" } }] } }] }],
    };
    try {
      for (let i = 0; i < 2; i += 1) {
        const res = await fetch(`http://127.0.0.1:${port}/webhooks/whatsapp/roster`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        assert.equal(res.status, 200);
      }
      await new Promise((r) => setTimeout(r, 50));
      assert.equal(calls, 1);
      assert.deepEqual(replies, ["nope"]);

      const verify = await fetch(`http://127.0.0.1:${port}/webhooks/whatsapp/roster?hub.mode=subscribe&hub.verify_token=tok&hub.challenge=42`);
      assert.equal(await verify.text(), "42");
    } finally {
      server.close();
    }
  });
});

describe("Shafi Shifa (شفیع شفا) utilities", () => {
  it("verifies X-Hub-Signature-256", () => {
    const secret = "test_secret_gjw";
    const payload = '{"from":"923009990001","text":"CLEAR shift_sample_peds_1900"}';
    const sig = "sha256=" + crypto.createHmac("sha256", secret).update(payload).digest("hex");
    assert.equal(verifyWhatsAppSignature256({ rawBody: payload, signatureHeader: sig, appSecret: secret }), true);
    assert.equal(verifyWhatsAppSignature256({ rawBody: payload + " ", signatureHeader: sig, appSecret: secret }), false);
    assert.equal(verifyWhatsAppSignature256({ rawBody: payload, signatureHeader: "sha256=zz", appSecret: secret }), false);
    assert.equal(verifyWhatsAppSignature256({ rawBody: payload, signatureHeader: undefined, appSecret: secret }), false);
  });

  it("round-trips shifts through CSV and parses doctors/facilities", () => {
    const reimported = parseShiftsFromCsv(exportShiftsToCsv(SHIFTS));
    assert.deepEqual(
      reimported.map((s) => ({ ...s, reliever_doctor_id: s.reliever_doctor_id ?? undefined })),
      SHIFTS.map((s) => ({ ...s, reliever_doctor_id: s.reliever_doctor_id ?? undefined }))
    );
    const docs = parseDoctorsFromCsv(
      "﻿doctor_id,full_name,credentials,primary_specialty\ndoc_1,\"Dr. Test, Jr\",MBBS|FCPS,Pediatrics"
    );
    assert.equal(docs[0].full_name, "Dr. Test, Jr");
    assert.deepEqual(docs[0].credentials, ["MBBS", "FCPS"]);
    assert.equal(docs[0].primary_specialty, "pediatrics");
    const facs = parseFacilitiesFromCsv(
      "facility_id,facility_name,facility_type,city,area_or_uc,maps_url,supports_night_cover\nfac_1,Test Center,private_hospital,Gujranwala,Model Town,,true"
    );
    assert.equal(facs[0].supports_night_cover, true);
  });

  it("flags bad config", () => {
    const res = validateProductionRosterConfig({
      doctors: DOCTORS,
      facilities: FACILITIES,
      shifts: [...SHIFTS, { ...SHIFTS[0], shift_id: "bad shift", start_time_local: "25:00", reliever_doctor_id: "doc_ghost" }],
      authorizedSenders: SENDERS,
    });
    assert.equal(res.ok, false);
    assert.equal(res.errors.length, 3);
  });

  it("expires stale overrides in the in-memory store", async () => {
    const store = new InMemoryRosterOverrideStore([{ ...OVERRIDES[0], expires_at: "2026-12-02T12:00:00+05:00" }]);
    const now = pkt("2026-12-02T15:46:00");
    assert.equal(await store.cleanupExpired(now), 1);
    assert.equal((await store.getActiveOverrides(now)).length, 0);
  });

  it("builds a cable/backup-line fallback shift", () => {
    const s = createCableFallbackShift({ shiftId: "shift_cable_01", doctorId: "doc_sample_gjw_03", facilityId: "fac_sample_model_town" });
    assert.equal(s.coverage_mode, "on_call_fallback");
    const g = evaluateAt("2026-12-02T03:00:00", { shifts: [s] });
    assert.equal(g.general_medicine?.[0]?.roster_state, "sitting_now");
  });
});
