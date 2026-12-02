// @vitest-environment node
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import type { AddressInfo } from "node:net";
import express from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSafeHttpsUrl,
  validateDoctorInput,
  validateFacilityInput,
  validateSenderInput,
  validateShiftInput,
} from "../../roster/validateAdminPayload";
import { isRosterCommand } from "../../roster/createGujranwalaWebhook";
import { rowToSender, rowToShift } from "../../roster/rosterRowMappers";
import { createWhatsAppRosterRouter } from "../../roster/whatsappRosterRoute";
import { SupabaseRosterDirectory } from "../../../server/roster/SupabaseRosterDirectory";
import { createRosterAdminRouter } from "../../../server/roster/rosterAdminRoutes";
import { readRosterEnv } from "../../../server/roster/rosterWebhook";

/** Tiny stand-in for the Supabase query builder: awaitable, eq() chains, upsert() records. */
function fakeSupabase(tables: Record<string, Record<string, unknown>[]>, opts: { failSelect?: boolean } = {}) {
  const calls = { selects: 0, upserts: [] as { table: string; value: unknown; onConflict?: string }[] };
  const client = {
    from(table: string) {
      const result = () =>
        opts.failSelect
          ? { data: null, error: { message: "boom" } }
          : { data: tables[table] ?? [], error: null };
      const builder = {
        select() { calls.selects += 1; return builder; },
        eq() { return builder; },
        then(resolve: (v: unknown) => void) { resolve(result()); },
        upsert(value: unknown, o?: { onConflict?: string }) {
          calls.upserts.push({ table, value, onConflict: o?.onConflict });
          return Promise.resolve({ error: null });
        },
      };
      return builder;
    },
  };
  return { client: client as unknown as SupabaseClient, calls, opts };
}

async function withServer(app: express.Express, fn: (base: string) => Promise<void>) {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try { await fn(base); } finally { server.close(); }
}

describe("admin payload validation", () => {
  it("accepts a good doctor and strips unknown fields", () => {
    const r = validateDoctorInput({
      doctor_id: "doc_gjw_01", full_name: "Dr. Test", credentials: "MBBS, FCPS",
      primary_specialty: "Pediatrics", phone_public: "+92-55-1234567", role: "admin",
    });
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.deepEqual(r.value.credentials, ["MBBS", "FCPS"]);
      assert.equal(r.value.primary_specialty, "pediatrics");
      assert.equal("role" in r.value, false);
    }
  });

  it("rejects ids with spaces, unknown specialties and bad phones", () => {
    const r = validateDoctorInput({ doctor_id: "doc 1", full_name: "", primary_specialty: "magic", phone_public: "12" });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.errors.length, 4);
  });

  it("only allows https map links (blocks javascript: links)", () => {
    assert.equal(isSafeHttpsUrl("https://maps.google.com/?q=Model+Town"), true);
    assert.equal(isSafeHttpsUrl("javascript:alert(1)"), false);
    assert.equal(isSafeHttpsUrl("http://maps.google.com"), false);
    const r = validateFacilityInput({
      facility_id: "fac_1", facility_name: "Test", facility_type: "public_hospital",
      area_or_uc: "Model Town", maps_url: "javascript:alert(1)",
    });
    assert.equal(r.ok, false);
  });

  it("checks shift times, days and reliever", () => {
    const ok = validateShiftInput({
      shift_id: "shift_1", doctor_id: "doc_1", facility_id: "fac_1", specialty: "ent",
      days_of_week: [5, 1, 1], start_time_local: "22:00", end_time_local: "02:00",
    });
    assert.equal(ok.ok, true);
    if (ok.ok) assert.deepEqual(ok.value.days_of_week, [1, 5]);
    const bad = validateShiftInput({
      shift_id: "shift_1", doctor_id: "doc_1", facility_id: "fac_1", specialty: "ent",
      days_of_week: [7], start_time_local: "9:00", end_time_local: "12:00", reliever_doctor_id: "doc_1",
    });
    assert.equal(bad.ok, false);
    if (!bad.ok) assert.equal(bad.errors.length, 3);
  });

  it("normalises sender phones and requires doctor ids for doctor numbers", () => {
    const r = validateSenderInput({ phone: "0300 9990001", role: "clinic_desk", allowed_facility_ids: "fac_a, fac_b" });
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.value.phone_normalized, "923009990001");
      assert.deepEqual(r.value.allowed_facility_ids, ["fac_a", "fac_b"]);
    }
    assert.equal(validateSenderInput({ phone: "03009990001", role: "doctor" }).ok, false);
  });
});

describe("server wiring", () => {
  it("recognises roster commands so a shared webhook can route them", () => {
    assert.equal(isRosterCommand("delay shift_x +10m"), true);
    assert.equal(isRosterCommand("NIGHT ON fac emergency_night"), true);
    assert.equal(isRosterCommand("Assalam o alaikum, appointment chahiye"), false);
    assert.equal(isRosterCommand("OFFICE timing?"), false);
  });

  it("maps database rows", () => {
    const s = rowToShift({ shift_id: "s1", doctor_id: "d1", facility_id: "f1", specialty: "ENT", days_of_week: [1, 2],
      start_time_local: "09:00", end_time_local: "12:00", lookahead_minutes: 120, coverage_mode: "regular", reliever_doctor_id: null });
    assert.equal(s.specialty, "ent");
    assert.equal(s.reliever_doctor_id, null);
    const snd = rowToSender({ phone_normalized: "923001112222", role: "clinic_desk", allowed_facility_ids: [], allowed_doctor_ids: ["d1"] });
    assert.equal(snd.allowedFacilityIds, undefined);
    assert.deepEqual(snd.allowedDoctorIds, ["d1"]);
  });

  it("reads shafishifa.com env names, with older names as fallback", () => {
    const env = readRosterEnv({ VITE_SUPABASE_URL: "u", META_VERIFY_TOKEN: "v", WHATSAPP_ACCESS_TOKEN: "old", PHONE_NUMBER_ID: "p" } as NodeJS.ProcessEnv);
    assert.equal(env.supabaseUrl, "u");
    assert.equal(env.verifyToken, "v");
    assert.equal(env.accessToken, "old");
    assert.equal(env.phoneNumberId, "p");
  });

  it("caches the directory, refreshes after invalidate, and survives a failed reload", async () => {
    const tables = { roster_doctors: [{ doctor_id: "d1", full_name: "Dr. A", is_active: true }] };
    const fake = fakeSupabase(tables);
    const dir = new SupabaseRosterDirectory(fake.client, 60_000);
    const first = await dir.load();
    await dir.load();
    assert.equal(fake.calls.selects, 4); // 4 tables, fetched once
    assert.deepEqual(first.doctorIds, ["d1"]);
    dir.invalidate();
    fake.opts.failSelect = true;
    const fallback = await dir.load();
    assert.deepEqual(fallback.doctorIds, ["d1"]);
  });

  it("rejects unsigned webhook posts when an app secret is set", async () => {
    let handled = 0;
    const app = express();
    app.use("/api/whatsapp/roster", createWhatsAppRosterRouter({
      path: "/", appSecret: "s3cret", verifyToken: "tok",
      handleCommand: async () => { handled += 1; return { status: "applied", replyText: "ok" }; },
    }));
    const body = JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ id: "m1", from: "923009990001", type: "text", text: { body: "CLEAR x" } }] } }] }] });
    await withServer(app, async (base) => {
      const url = `${base}/api/whatsapp/roster`;
      const unsigned = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      assert.equal(unsigned.status, 401);
      const sig = "sha256=" + crypto.createHmac("sha256", "s3cret").update(body).digest("hex");
      const signed = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-hub-signature-256": sig }, body });
      assert.equal(signed.status, 200);
      await new Promise((r) => setTimeout(r, 30));
      assert.equal(handled, 1);
    });
  });

  it("protects the admin API with a token, rate-limits, validates and whitelists", async () => {
    const fake = fakeSupabase({});
    const secret = "x".repeat(32);
    assert.throws(() => createRosterAdminRouter({ supabaseAdmin: fake.client, adminSecret: "short" }));
    const app = express();
    app.use("/api/admin/roster", createRosterAdminRouter({ supabaseAdmin: fake.client, adminSecret: secret }));
    await withServer(app, async (base) => {
      const post = (token: string, body: unknown) =>
        fetch(`${base}/api/admin/roster/facility`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: JSON.stringify(body),
        });
      assert.equal((await post("wrong", {})).status, 401);

      const bad = await post(secret, { facility_id: "fac 1" });
      assert.equal(bad.status, 400);
      assert.ok(((await bad.json()) as { errors: string[] }).errors.length > 0);

      const good = await post(secret, {
        facility_id: "fac_mt", facility_name: "Model Town Clinic", facility_type: "private_clinic",
        area_or_uc: "Model Town", maps_url: "https://maps.google.com/?q=Model+Town", sneaky: "drop me",
      });
      assert.equal(good.status, 200);
      assert.equal(fake.calls.upserts.length, 1);
      assert.equal(fake.calls.upserts[0].onConflict, "facility_id");
      assert.equal("sneaky" in (fake.calls.upserts[0].value as object), false);

      for (let i = 0; i < 10; i += 1) await post("wrong", {});
      assert.equal((await post(secret, {})).status, 429);
    });
  });
});
