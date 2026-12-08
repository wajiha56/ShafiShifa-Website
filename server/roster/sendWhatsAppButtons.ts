import { sendButtons } from '../whatsapp/cloudApi.ts';
import type { HeartbeatButton } from './rosterHeartbeat';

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
    throw new Error(
      'Missing META_ACCESS_TOKEN or META_PHONE_NUMBER_ID for Shafi Shifa (شافی شفا) heartbeat.'
    );
  }
  const res = await sendButtons(
    { phone: params.toPhone },
    params.body,
    params.buttons,
    {
      accessToken: params.accessToken,
      phoneNumberId: params.phoneNumberId,
      graphApiVersion: params.graphApiVersion,
      fetchImpl: params.fetchImpl,
    }
  );
  if (res.ok === false) {
    throw new Error(`WhatsApp button send failed (${res.reason})`);
  }
}

export function buildButtonPayload(
  toPhone: string,
  body: string,
  buttons: HeartbeatButton[]
) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: toPhone.replace(/[^\d]/g, ''),
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: body.slice(0, 1024) },
      action: {
        buttons: buttons.slice(0, 3).map((b) => ({
          type: 'reply',
          reply: { id: b.id.slice(0, 256), title: b.title.slice(0, 20) },
        })),
      },
    },
  };
}
