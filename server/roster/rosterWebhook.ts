import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createRosterWebhookHandler,
  isRosterCommand,
} from "../../src/roster/createGujranwalaWebhook";
import { SupabaseRosterOverrideStore } from "../../src/roster/SupabaseRosterOverrideStore";
import { createWhatsAppRosterRouter, extractButtonReplies, extractTextMessages } from "../../src/roster/whatsappRosterRoute";
import { sendWhatsAppCloudReply } from "../../src/roster/sendWhatsAppCloudReply";
import { SupabaseRosterDirectory } from "./SupabaseRosterDirectory";
import { SupabaseHeartbeatAdapter } from "./SupabaseHeartbeatAdapter";
import { handleHeartbeatButton, type HeartbeatButton, type HeartbeatStoreAdapter } from "./rosterHeartbeat";
import { sendWhatsAppButtons } from "./sendWhatsAppButtons";
import { graphVersion, type OutgoingMessageKind } from "../whatsapp/cloudApi";
import { maskPhone } from "../admin/queueAdmin";

export { isRosterCommand };

/** Reads shafishifa.com's env names, with the bundle's older names as fallbacks. */
export function readRosterEnv(env: NodeJS.ProcessEnv = process.env) {
  const pick = (...names: string[]) => names.map((n) => env[n]).find((v) => v && v.trim()) ?? "";
  return {
    supabaseUrl: pick("SUPABASE_URL", "VITE_SUPABASE_URL"),
    serviceRoleKey: pick("SUPABASE_SERVICE_ROLE_KEY"),
    verifyToken: pick("META_VERIFY_TOKEN", "WHATSAPP_VERIFY_TOKEN"),
    appSecret: pick("META_APP_SECRET", "WHATSAPP_APP_SECRET"),
    accessToken: pick("META_ACCESS_TOKEN", "WHATSAPP_TOKEN", "WHATSAPP_ACCESS_TOKEN"),
    phoneNumberId: pick("META_PHONE_NUMBER_ID", "PHONE_NUMBER_ID", "WHATSAPP_PHONE_NUMBER_ID"),
    graphApiVersion: graphVersion(env),
    adminSecret: pick("ROSTER_ADMIN_SECRET"),
    cronSecret: pick("ROSTER_CRON_SECRET"),
    doorstepSalt: pick("DOORSTEP_HASH_SALT", "ROSTER_CRON_SECRET"),
  };
}

export function createRosterServices(params: {
  supabaseAdmin: SupabaseClient;
  accessToken: string;
  phoneNumberId: string;
  graphApiVersion?: string;
}) {
  const directory = new SupabaseRosterDirectory(params.supabaseAdmin);
  const store = new SupabaseRosterOverrideStore(params.supabaseAdmin);
  const handleCommand = createRosterWebhookHandler({
    store,
    loadConfig: () => directory.load(),
  });
  /** Answers a message the person has just sent; pass "proactive" for a message we start. */
  const reply = (toPhone: string, body: string, messageKind: OutgoingMessageKind = "direct_reply") =>
    sendWhatsAppCloudReply({
      messageKind,
      toPhone,
      body,
      accessToken: params.accessToken,
      phoneNumberId: params.phoneNumberId,
      graphApiVersion: params.graphApiVersion,
    });
  const heartbeat = new SupabaseHeartbeatAdapter(params.supabaseAdmin, async () => (await directory.load()).authorizedSenders);
  const sendButtons = (toPhone: string, body: string, buttons: HeartbeatButton[]) =>
    sendWhatsAppButtons({
      toPhone,
      body,
      buttons,
      accessToken: params.accessToken,
      phoneNumberId: params.phoneNumberId,
      graphApiVersion: params.graphApiVersion,
    });
  return { directory, store, handleCommand, reply, heartbeat, sendButtons };
}

/** The parts of the roster services that tryHandleRosterPayload uses (lets tests pass fakes). */
export type RosterPayloadServices = Pick<ReturnType<typeof createRosterServices>, "handleCommand" | "reply"> & {
  heartbeat?: HeartbeatStoreAdapter;
};

/**
 * Option A: its own webhook URL, mounted at /api/whatsapp/roster.
 * Meta sends each app's messages to ONE callback URL, so use this only if the roster
 * has its own WhatsApp number/app. Otherwise use Option B, below.
 */
export function createRosterWebhookRouter(params: {
  services: ReturnType<typeof createRosterServices>;
  verifyToken: string;
  appSecret: string;
}) {
  if (!params.appSecret) throw new Error("META_APP_SECRET is required for the roster webhook");
  if (!params.verifyToken) throw new Error("META_VERIFY_TOKEN is required for the roster webhook");
  return createWhatsAppRosterRouter({
    path: "/",
    appSecret: params.appSecret,
    verifyToken: params.verifyToken,
    handleCommand: params.services.handleCommand,
    sendWhatsAppReply: params.services.reply,
  });
}

/**
 * Option B: share the existing WhatsApp webhook (whatsappOnboardingBot.ts).
 * Call this for each incoming text AFTER that webhook has verified the signature.
 * Returns true if the message was a roster command and has been handled.
 */
export async function tryHandleRosterMessage(
  services: RosterPayloadServices,
  msg: { from: string; text: string }
): Promise<boolean> {
  if (!isRosterCommand(msg.text)) return false;
  const result = await services.handleCommand({ fromPhone: msg.from, messageText: msg.text });
  console.log(`[Shafi Shifa Roster] ${result.status} from ${maskPhone(msg.from)}`);
  if (result.status !== "unauthorized") await services.reply(msg.from, result.replyText);
  return true;
}

/**
 * Option B for a whole Meta webhook payload: handles every roster command in it.
 * Returns true when ALL text messages in the payload were roster commands, so the
 * onboarding bot can skip the payload; mixed payloads still go to the bot.
 */
export async function tryHandleRosterPayload(
  services: RosterPayloadServices,
  body: unknown
): Promise<boolean> {
  // Heartbeat button taps first: they carry no text, so the text parser would never see them.
  const buttons = services.heartbeat ? extractButtonReplies(body) : [];
  const texts = extractTextMessages(body);
  if (texts.length === 0 && buttons.length === 0) return false;
  let handled = 0;
  for (const b of buttons) {
    try {
      const replyText = await handleHeartbeatButton({ store: services.heartbeat!, fromPhone: b.from, buttonId: b.buttonId });
      if (replyText === null) continue; // someone else's button: leave it to the onboarding bot
      handled += 1;
      await services.reply(b.from, replyText);
    } catch (err) {
      console.error("[Shafi Shifa Roster] heartbeat button failed", err);
      handled += 1;
    }
  }
  for (const m of texts) {
    try {
      if (await tryHandleRosterMessage(services, { from: m.from, text: m.body })) handled += 1;
    } catch (err) {
      console.error("[Shafi Shifa Roster] command failed", err);
      handled += isRosterCommand(m.body) ? 1 : 0;
    }
  }
  return handled === texts.length + buttons.length;
}
