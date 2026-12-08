import { sendText, type OutgoingMessageKind } from './whatsapp/cloudApi.ts';

export async function sendMetaWhatsAppAlert({
  text,
  to,
  kind = to ? 'proactive' : 'team_alert',
}: {
  text: string;
  to?: string;
  kind?: OutgoingMessageKind;
}): Promise<{ sent: boolean; reason?: string }> {
  const enabled = process.env.WHATSAPP_BOT_ENABLED === 'true';
  const recipient = to || process.env.META_ADMIN_WHATSAPP_TO;

  if (!enabled || !recipient) {
    return { sent: false, reason: 'whatsapp_not_configured' };
  }

  const res = await sendText({ phone: recipient }, text, { messageKind: kind });
  if (res.ok === false) {
    return { sent: false, reason: res.reason };
  }
  return { sent: true };
}
