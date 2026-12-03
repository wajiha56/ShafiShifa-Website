import type { HeartbeatButton } from "./rosterHeartbeat";

/** Sends a WhatsApp Cloud API interactive message with up to 3 reply buttons (titles max 20 characters). */
export async function sendWhatsAppButtons(params: {
  toPhone: string;
  body: string;
  buttons: HeartbeatButton[];
  accessToken: string;
  phoneNumberId: string;
  graphApiVersion?: string;
  fetchImpl?: typeof fetch;
}): Promise<void> {
  if (!params.accessToken || !params.phoneNumberId) {
    throw new Error("Missing META_ACCESS_TOKEN or META_PHONE_NUMBER_ID for Shafi Shifa (شافی شفا) heartbeat.");
  }
  const version = params.graphApiVersion || "v21.0";
  const doFetch = params.fetchImpl ?? fetch;
  const res = await doFetch(`https://graph.facebook.com/${version}/${params.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${params.accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildButtonPayload(params.toPhone, params.body, params.buttons)),
  });
  if (!res.ok) throw new Error(`WhatsApp button send failed (${res.status}): ${await res.text()}`);
}

export function buildButtonPayload(toPhone: string, body: string, buttons: HeartbeatButton[]) {
  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toPhone.replace(/[^\d]/g, ""),
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: body.slice(0, 1024) },
      action: {
        buttons: buttons.slice(0, 3).map((b) => ({ type: "reply", reply: { id: b.id.slice(0, 256), title: b.title.slice(0, 20) } })),
      },
    },
  };
}
