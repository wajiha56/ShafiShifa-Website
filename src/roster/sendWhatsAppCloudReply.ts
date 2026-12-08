import { resolveWhatsAppCredentials, sendText, type OutgoingMessageKind } from "../../server/whatsapp/cloudApi";

/** Server only (imported by server/roster/rosterWebhook.ts). Throws when the message was not accepted. */
export async function sendWhatsAppCloudReply(params: {
  toPhone: string;
  body: string;
  phoneNumberId?: string;
  accessToken?: string;
  graphApiVersion?: string;
  /** Default "proactive": the STOP list is checked. */
  messageKind?: OutgoingMessageKind;
}): Promise<void> {
  const env = resolveWhatsAppCredentials();
  const phoneNumberId = params.phoneNumberId ?? env.phoneNumberId;
  const accessToken = params.accessToken ?? env.accessToken;
  if (!phoneNumberId || !accessToken) {
    throw new Error("Missing META_PHONE_NUMBER_ID or META_ACCESS_TOKEN for Shafi Shifa (شافی شفا) reply.");
  }
  const res = await sendText({ phone: params.toPhone }, params.body, {
    phoneNumberId,
    accessToken,
    graphApiVersion: params.graphApiVersion,
    messageKind: params.messageKind,
  });
  if (res.ok === false) throw new Error(`WhatsApp Cloud API send failed (${res.reason})`);
}
