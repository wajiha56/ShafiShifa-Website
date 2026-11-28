export async function sendMetaWhatsAppAlert({
  text,
  to,
}: {
  text: string;
  to?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const enabled = process.env.WHATSAPP_BOT_ENABLED === 'true';
  const token = process.env.META_ACCESS_TOKEN;
  const phoneId = process.env.META_PHONE_NUMBER_ID;
  const recipient = to || process.env.META_ADMIN_WHATSAPP_TO;

  if (!enabled || !token || !phoneId || !recipient) {
    return { sent: false, reason: 'whatsapp_not_configured' };
  }

  try {
    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { body: text },
      }),
    });

    if (!response.ok) {
      return { sent: false, reason: `http_${response.status}` };
    }
    return { sent: true };
  } catch (err: any) {
    return { sent: false, reason: err?.message || 'network_error' };
  }
}
