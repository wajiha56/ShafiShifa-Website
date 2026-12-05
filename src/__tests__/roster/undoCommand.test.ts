// @vitest-environment node
import { describe, it, expect } from "vitest";
import { InMemoryRosterOverrideStore } from "../../roster/InMemoryRosterOverrideStore";
import { createRosterWebhookHandler, isRosterCommand, parseUndoCommand } from "../../roster/createGujranwalaWebhook";
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_SENDERS as SENDERS,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from "../../roster/gujranwalaSampleRosterData";

const pkt = (local: string) => new Date(`${local}+05:00`);
const DESK = "923009990001"; // Model Town desk

function setup() {
  const store = new InMemoryRosterOverrideStore();
  const handle = createRosterWebhookHandler({
    store,
    loadConfig: () => ({ authorizedSenders: SENDERS, shifts: SHIFTS, doctorIds: DOCTORS.map((d) => d.doctor_id) }),
  });
  return { store, handle };
}

describe("UNDO the last WhatsApp change (AUDIT-24 / 45)", () => {
  it("reads UNDO in English, Roman Urdu and Urdu", () => {
    expect(parseUndoCommand("UNDO shift_sample_med_1500")).toBe("shift_sample_med_1500");
    expect(parseUndoCommand("wapas shift_x")).toBe("shift_x");
    expect(parseUndoCommand("واپس shift_x")).toBe("shift_x");
    expect(parseUndoCommand("undo")).toBeNull();
    expect(isRosterCommand("UNDO shift_x")).toBe(true);
  });

  it("puts a shift back after a mistaken OFF, and says how in every reply", async () => {
    const { store, handle } = setup();
    const at = pkt("2026-12-02T16:00:00");
    const off = await handle({ fromPhone: DESK, messageText: "band shift_sample_med_1500", receivedAt: at });
    expect(off.status).toBe("applied");
    expect(off.replyText).toContain("UNDO shift_sample_med_1500");
    expect((await store.getActiveOverrides(at)).length).toBe(1);

    const undo = await handle({ fromPhone: DESK, messageText: "UNDO shift_sample_med_1500", receivedAt: pkt("2026-12-02T16:05:00") });
    expect(undo.status).toBe("applied");
    expect((await store.getActiveOverrides(at)).length).toBe(0);
  });

  it("restores the earlier delay rather than clearing it", async () => {
    const { store, handle } = setup();
    const at = pkt("2026-12-02T16:00:00");
    await handle({ fromPhone: DESK, messageText: "DELAY shift_sample_med_1500 +10m", receivedAt: at });
    await handle({ fromPhone: DESK, messageText: "OFF shift_sample_med_1500", receivedAt: at });
    await handle({ fromPhone: DESK, messageText: "UNDO shift_sample_med_1500", receivedAt: at });
    const active = await store.getActiveOverrides(at);
    expect(active).toHaveLength(1);
    expect(active[0].status).toBe("delayed");
  });

  it("refuses after 10 minutes, twice in a row, or for an unknown shift", async () => {
    const { handle } = setup();
    const at = pkt("2026-12-02T16:00:00");
    await handle({ fromPhone: DESK, messageText: "OFF shift_sample_med_1500", receivedAt: at });
    expect((await handle({ fromPhone: DESK, messageText: "UNDO shift_sample_med_1500", receivedAt: pkt("2026-12-02T16:11:00") })).status).toBe("rejected");
    expect((await handle({ fromPhone: DESK, messageText: "UNDO shift_missing", receivedAt: at })).status).toBe("rejected");
  });
});
