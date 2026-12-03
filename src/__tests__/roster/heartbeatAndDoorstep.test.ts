// @vitest-environment node
import { describe, it, expect } from "vitest";
import type { AddressInfo } from "node:net";
import express from "express";
import type { AuthorizedSenderRule } from "../../roster/createGujranwalaWebhook";
import { extractButtonReplies } from "../../roster/whatsappRosterRoute";
import { validateDoctorInput, validateFacilityInput } from "../../roster/validateAdminPayload";
import {
  DECAY_AFTER_MS,
  NUDGE_AFTER_MS,
  handleHeartbeatButton,
  heartbeatMessage,
  heartbeatRecipients,
  mayAnswerFor,
  parseHeartbeatButton,
  runHeartbeatTick,
  type DecayReason,
  type HeartbeatStoreAdapter,
  type LiveOverrideRow,
} from "../../../server/roster/rosterHeartbeat";
import { createHeartbeatCronRouter } from "../../../server/roster/rosterHeartbeatCron";
import {
  hashReporter,
  karachiDate,
  recordDoorstepReport,
  validateDoorstepReport,
  type DoorstepAuditStore,
  type StoredDoorstepReport,
} from "../../../server/roster/doorstepTruth";
import { createDoorstepTruthRouter } from "../../../server/roster/doorstepTruthRoute";
import { buildButtonPayload } from "../../../server/roster/sendWhatsAppButtons";
import { tryHandleRosterPayload } from "../../../server/roster/rosterWebhook";

const NOW = new Date("2026-12-03T14:00:00+05:00");
const minsAgo = (m: number) => new Date(NOW.getTime() - m * 60_000).toISOString();

const DESK: AuthorizedSenderRule = { phoneNormalized: "923001112222", role: "clinic_desk", allowedFacilityIds: ["fac_a"] };
const OTHER_DESK: AuthorizedSenderRule = { phoneNormalized: "923009998888", role: "clinic_desk", allowedFacilityIds: ["fac_b"] };

function row(id: string, updatedMinsAgo: number, extra: Partial<LiveOverrideRow> = {}): LiveOverrideRow {
  return {
    override_id: id,
    shift_id: `shift_${id}`,
    doctor_id: "doc_1",
    facility_id: "fac_a",
    updated_at: minsAgo(updatedMinsAgo),
    expires_at: new Date(NOW.getTime() + 4 * 3600_000).toISOString(),
    nudge_sent_at: null,
    confirmed_by_phone: null,
    ...extra,
  };
}

/** In-memory heartbeat + doorstep store, recording every change. */
function memoryStore(rows: LiveOverrideRow[], senders: AuthorizedSenderRule[] = [DESK, OTHER_DESK]) {
  const live = new Map(rows.map((r) => [r.override_id, { ...r }]));
  const log = { nudged: [] as string[], decayed: [] as { id: string; reason: DecayReason }[], extended: [] as string[] };
  const reports: StoredDoorstepReport[] = [];
  const points = new Map<string, number>();
  const store: HeartbeatStoreAdapter & DoorstepAuditStore = {
    async listLiveOverrides(now) {
      return [...live.values()].filter((r) => Date.parse(r.expires_at) > now.getTime());
    },
    async getOverride(id) {
      const r = live.get(id);
      return r && Date.parse(r.expires_at) > NOW.getTime() ? r : null;
    },
    async markNudged(id, at) {
      live.get(id)!.nudge_sent_at = at.toISOString();
      log.nudged.push(id);
    },
    async decay(id, reason, at) {
      live.get(id)!.expires_at = at.toISOString();
      log.decayed.push({ id, reason });
    },
    async extend(id, until, at) {
      Object.assign(live.get(id)!, { updated_at: at.toISOString(), expires_at: until.toISOString(), nudge_sent_at: null });
      log.extended.push(id);
    },
    async authorizedSenders() {
      return senders;
    },
    async insertReport(r) {
      const dup = reports.some(
        (x) => x.intent_id === r.intent_id || (x.shift_id === r.shift_id && x.effective_date === r.effective_date && x.reporter_hash === r.reporter_hash)
      );
      if (dup) return "duplicate";
      reports.push(r);
      return "inserted";
    },
    async countDistinctClosers(shiftId, since) {
      return new Set(
        reports.filter((r) => r.shift_id === shiftId && r.outcome === "closed_mismatch" && Date.parse(r.answered_at) >= since.getTime()).map((r) => r.reporter_hash)
      ).size;
    },
    async awardPoint(h) {
      points.set(h, (points.get(h) ?? 0) + 1);
    },
    async findLiveOverrideId(shiftId, now) {
      return [...live.values()].find((r) => r.shift_id === shiftId && Date.parse(r.expires_at) > now.getTime())?.override_id ?? null;
    },
  };
  return { store, live, log, reports, points };
}

describe("roster heartbeat", () => {
  it("asks at 2.5 hours, once, and ends the live state at 3 hours", async () => {
    const { store, log } = memoryStore([row("fresh", 30), row("due", 155), row("asked", 160, { nudge_sent_at: minsAgo(5) }), row("stale", 181)]);
    const sent: { to: string; ids: string[] }[] = [];
    const result = await runHeartbeatTick({
      store,
      now: NOW,
      sendButtons: async (to, _body, buttons) => void sent.push({ to, ids: buttons.map((b) => b.id) }),
    });
    expect(result.nudged).toEqual(["due"]);
    expect(result.decayed).toEqual(["stale"]);
    expect(result.skipped.sort()).toEqual(["asked", "fresh"]);
    expect(sent).toEqual([{ to: "923001112222", ids: ["HB_EXTEND_2H:due", "HB_CLOSE_NOW:due"] }]);
    expect(log.decayed).toEqual([{ id: "stale", reason: "heartbeat_timeout" }]);
    expect(NUDGE_AFTER_MS).toBe(150 * 60_000);
    expect(DECAY_AFTER_MS).toBe(180 * 60_000);
  });

  it("asks the number that set the row when it is known, and only desks for that clinic otherwise", () => {
    expect(heartbeatRecipients(row("x", 0, { confirmed_by_phone: "03001234567" }), [DESK])).toEqual(["923001234567"]);
    expect(heartbeatRecipients(row("x", 0), [DESK, OTHER_DESK])).toEqual(["923001112222"]);
    // a coordinator with no facility list is not spammed with every clinic's question
    expect(heartbeatRecipients(row("x", 0), [{ phoneNormalized: "923005550000", role: "coordinator" }])).toEqual([]);
  });

  it("skips a row with nobody to ask, and keeps going when one send fails", async () => {
    const { store } = memoryStore([row("a", 155), row("b", 155, { facility_id: "fac_none" })]);
    const result = await runHeartbeatTick({ store, now: NOW, sendButtons: async () => { throw new Error("meta down"); } });
    expect(result.failed).toEqual(["a"]);
    expect(result.skipped).toEqual(["b"]);
  });

  it("writes the question in English and Urdu, with buttons that fit WhatsApp", () => {
    const msg = heartbeatMessage(row("ovr_9", 150), "Dr. A");
    expect(msg.body).toMatch(/Usual hours, call to confirm/);
    expect(msg.body).toMatch(/کیا Dr\. A ابھی بھی بیٹھے ہیں/);
    expect(msg.body).not.toMatch(/[\u0900-\u097F]/);
    for (const b of msg.buttons) expect(b.title.length).toBeLessThanOrEqual(20);
    const payload = buildButtonPayload("+92 300 1112222", msg.body, msg.buttons);
    expect(payload.to).toBe("923001112222");
    expect(payload.interactive.action.buttons[0]).toEqual({ type: "reply", reply: { id: "HB_EXTEND_2H:ovr_9", title: "Yes, 2 more hours" } });
  });

  it("parses only our button ids", () => {
    expect(parseHeartbeatButton("HB_EXTEND_2H:ovr_1")).toEqual({ action: "extend", overrideId: "ovr_1" });
    expect(parseHeartbeatButton("HB_CLOSE_NOW:ovr_1")).toEqual({ action: "close", overrideId: "ovr_1" });
    expect(parseHeartbeatButton("ONBOARD_YES")).toBeNull();
    expect(parseHeartbeatButton("HB_EXTEND_2H:bad id")).toBeNull();
  });

  it("extends for 2 hours or closes on a tap, and refuses numbers from another clinic", async () => {
    const { store, live, log } = memoryStore([row("ovr_1", 155, { expires_at: minsAgo(-30) }), row("ovr_2", 155)]);
    expect(await handleHeartbeatButton({ store, fromPhone: "923009998888", buttonId: "HB_EXTEND_2H:ovr_1", now: NOW })).toMatch(/Unauthorized/);
    expect(await handleHeartbeatButton({ store, fromPhone: "+923001112222", buttonId: "HB_EXTEND_2H:ovr_1", now: NOW })).toMatch(/2 more hours/);
    expect(Date.parse(live.get("ovr_1")!.expires_at)).toBe(NOW.getTime() + 2 * 3600_000);
    expect(live.get("ovr_1")!.updated_at).toBe(NOW.toISOString());
    expect(await handleHeartbeatButton({ store, fromPhone: "923001112222", buttonId: "HB_CLOSE_NOW:ovr_2", now: NOW })).toMatch(/call to confirm/);
    expect(log.decayed).toEqual([{ id: "ovr_2", reason: "closed_by_desk" }]);
    expect(await handleHeartbeatButton({ store, fromPhone: "923001112222", buttonId: "HB_CLOSE_NOW:ovr_2", now: NOW })).toMatch(/already ended/);
    expect(await handleHeartbeatButton({ store, fromPhone: "923001112222", buttonId: "OTHER", now: NOW })).toBeNull();
  });

  it("checks who may answer", () => {
    expect(mayAnswerFor(row("x", 0), "923001112222", [DESK])).toBe(true);
    expect(mayAnswerFor(row("x", 0), "923009998888", [DESK, OTHER_DESK])).toBe(false);
    expect(mayAnswerFor(row("x", 0, { confirmed_by_phone: "923007770000" }), "923007770000", [])).toBe(true);
  });

  it("runs the tick only with the cron secret", async () => {
    const { store } = memoryStore([]);
    const app = express();
    app.use("/hb", createHeartbeatCronRouter({ store, sendButtons: async () => {}, cronSecret: "s".repeat(24) }));
    app.use("/off", createHeartbeatCronRouter({ store, sendButtons: async () => {}, cronSecret: "" }));
    const server = app.listen(0);
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    try {
      expect((await fetch(`${base}/hb/tick`, { method: "POST" })).status).toBe(401);
      expect((await fetch(`${base}/hb/tick`, { method: "POST", headers: { "x-roster-cron-secret": "wrong" } })).status).toBe(401);
      const ok = await fetch(`${base}/hb/tick`, { method: "POST", headers: { "x-roster-cron-secret": "s".repeat(24) } });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toMatchObject({ success: true, nudged: [], decayed: [] });
      expect((await fetch(`${base}/off/tick`, { method: "POST" })).status).toBe(404);
    } finally {
      server.close();
    }
  });
});

describe("WhatsApp button replies", () => {
  const payload = (messages: unknown[]) => ({ entry: [{ changes: [{ value: { messages } }] }] });
  const tap = (from: string, id: string) => ({ id: "wamid", from, type: "interactive", interactive: { type: "button_reply", button_reply: { id, title: "x" } } });

  it("extracts button taps and ignores other message types", () => {
    expect(extractButtonReplies(payload([tap("923001112222", "HB_CLOSE_NOW:ovr_1"), { from: "1", type: "text", text: { body: "hi" } }]))).toEqual([
      { id: "wamid", from: "923001112222", buttonId: "HB_CLOSE_NOW:ovr_1" },
    ]);
    expect(extractButtonReplies({})).toEqual([]);
  });

  it("handles heartbeat taps before text commands, and leaves other buttons to the onboarding bot", async () => {
    const { store, log } = memoryStore([row("ovr_1", 155)]);
    const replies: string[] = [];
    const services = {
      heartbeat: store,
      handleCommand: async () => ({ status: "applied" as const, replyText: "ok" }),
      reply: async (_to: string, body: string) => void replies.push(body),
    };
    expect(await tryHandleRosterPayload(services, payload([tap("923001112222", "HB_CLOSE_NOW:ovr_1")]))).toBe(true);
    expect(log.decayed[0]).toEqual({ id: "ovr_1", reason: "closed_by_desk" });
    expect(replies[0]).toMatch(/call to confirm/);
    expect(await tryHandleRosterPayload(services, payload([tap("923001112222", "ONBOARD_START")]))).toBe(false);
  });
});

describe("doorstep truth", () => {
  const tapped = new Date(NOW.getTime() - 30 * 60_000);
  const report = (over: Record<string, unknown> = {}) => ({
    intentId: "11111111-aaaa-bbbb-cccc-000000000001",
    shiftId: "shift_ovr_1",
    doctorId: "doc_1",
    facilityId: "fac_a",
    outcome: "closed_mismatch",
    reporterId: "22222222-aaaa-bbbb-cccc-000000000001",
    tappedAt: tapped.toISOString(),
    answeredAt: NOW.toISOString(),
    ...over,
  });

  it("accepts answers only 25 minutes or more after the tap", () => {
    expect(validateDoorstepReport(report(), NOW).ok).toBe(true);
    const tooSoon = validateDoorstepReport(report({ tappedAt: new Date(NOW.getTime() - 10 * 60_000).toISOString() }), NOW);
    expect(tooSoon).toEqual({ ok: false, error: expect.stringMatching(/too soon/) });
    expect(validateDoorstepReport(report({ outcome: "maybe" }), NOW).ok).toBe(false);
    expect(validateDoorstepReport(report({ intentId: "x" }), NOW).ok).toBe(false);
    expect(validateDoorstepReport(report({ answeredAt: new Date(NOW.getTime() + 3600_000).toISOString(), tappedAt: NOW.toISOString() }), NOW).ok).toBe(false);
  });

  it("never stores the phone's id, only a salted hash", () => {
    const h = hashReporter("phone-id-123", "salt");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).not.toBe(hashReporter("phone-id-123", "other salt"));
    expect(karachiDate(new Date("2026-12-02T20:30:00Z"))).toBe("2026-12-03");
  });

  async function send(store: ReturnType<typeof memoryStore>["store"], over: Record<string, unknown>) {
    const v = validateDoorstepReport(report(over), NOW);
    if (v.ok === false) throw new Error(v.error);
    return recordDoorstepReport({ input: v.value, tapped: v.tapped, answered: v.answered, audit: store, heartbeat: store, salt: "salt", now: NOW });
  }

  it("ends the live state when two different phones say closed within an hour", async () => {
    const m = memoryStore([row("ovr_1", 20)]);
    expect(await send(m.store, {})).toEqual({ status: "accepted", downgraded: false });
    // same phone again, new tap: counted once only
    expect(await send(m.store, { intentId: "11111111-aaaa-bbbb-cccc-000000000002" })).toEqual({ status: "duplicate", downgraded: false });
    expect(m.log.decayed).toEqual([]);
    expect(await send(m.store, { intentId: "11111111-aaaa-bbbb-cccc-000000000003", reporterId: "33333333-aaaa-bbbb-cccc-000000000001" })).toEqual({
      status: "accepted",
      downgraded: true,
    });
    expect(m.log.decayed).toEqual([{ id: "ovr_1", reason: "doorstep_mismatch" }]);
    expect([...m.points.values()]).toEqual([1, 1]);
    expect(JSON.stringify(m.reports)).not.toContain("22222222-aaaa");
  });

  it("does not downgrade on 'open' answers", async () => {
    const m = memoryStore([row("ovr_1", 20)]);
    await send(m.store, { outcome: "open_confirmed" });
    await send(m.store, { outcome: "open_confirmed", intentId: "11111111-aaaa-bbbb-cccc-000000000004", reporterId: "44444444-aaaa-bbbb-cccc-000000000001" });
    expect(m.log.decayed).toEqual([]);
  });

  it("answers 201, 409, 400 and 503 the way the phone's outbox expects", async () => {
    const m = memoryStore([row("ovr_1", 20)]);
    const app = express();
    app.use("/on", createDoorstepTruthRouter({ audit: m.store, heartbeat: m.store, salt: "salt", now: () => NOW }));
    app.use("/off", createDoorstepTruthRouter({ audit: null, heartbeat: null, salt: "" }));
    const server = app.listen(0);
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const post = (p: string, body: unknown) =>
      fetch(base + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    try {
      expect((await post("/on", report())).status).toBe(201);
      expect((await post("/on", report())).status).toBe(409);
      expect((await post("/on", { nope: true })).status).toBe(400);
      expect((await post("/off", report())).status).toBe(503);
    } finally {
      server.close();
    }
  });
});

describe("admin visit facts", () => {
  const doctor = { doctor_id: "doc_1", full_name: "Dr. A", primary_specialty: "pediatrics", phone_public: "03001234567" };
  const clinic = { facility_id: "fac_a", facility_name: "Clinic", facility_type: "private_clinic", area_or_uc: "Model Town", maps_url: "https://maps.google.com/?q=1" };

  it("writes only the facts the admin sent, and never a default", () => {
    const plain = validateDoctorInput(doctor);
    expect(plain.ok && "fee_pkr" in plain.value).toBe(false);
    expect(plain.ok && "pmdc_verified" in plain.value).toBe(false);
    const withFee = validateDoctorInput({ ...doctor, fee_pkr: 1500, is_female_doctor: true });
    expect(withFee.ok && withFee.value).toMatchObject({ fee_pkr: 1500, is_female_doctor: true });
    const cleared = validateDoctorInput({ ...doctor, fee_pkr: "" });
    expect(cleared.ok && cleared.value).toMatchObject({ fee_pkr: null });
  });

  it("refuses a verified mark without a PMDC number, and bad values", () => {
    expect(validateDoctorInput({ ...doctor, pmdc_verified: true }).ok).toBe(false);
    expect(validateDoctorInput({ ...doctor, pmdc_verified: true, pmdc_number: "12345-P" }).ok).toBe(true);
    expect(validateDoctorInput({ ...doctor, fee_pkr: -5 }).ok).toBe(false);
    expect(validateFacilityInput({ ...clinic, queue_mode: "lottery" }).ok).toBe(false);
    expect(validateFacilityInput({ ...clinic, lat: 200 }).ok).toBe(false);
    const ok = validateFacilityInput({ ...clinic, queue_mode: "token", avg_wait_minutes: 40, ground_floor_accessible: false, lat: 32.16, lng: 74.19 });
    expect(ok.ok && ok.value).toMatchObject({ queue_mode: "token", avg_wait_minutes: 40, ground_floor_accessible: false, lat: 32.16, lng: 74.19 });
  });
});
