export async function sendWhatsAppCloudReply(params: {
  toPhone: string;
  body: string;
  phoneNumberId?: string;
  accessToken?: string;
  graphApiVersion?: string;
}): Promise<void> {
  const phoneNumberId =
    params.phoneNumberId ?? process.env.WHATSAPP_PHONE_NUMBER_ID ?? "";
  const accessToken =
    params.accessToken ?? process.env.WHATSAPP_ACCESS_TOKEN ?? "";
  const version =
    params.graphApiVersion ?? process.env.WHATSAPP_GRAPH_API_VERSION ?? "v21.0";

  if (!phoneNumberId || !accessToken) {
    throw new Error(
      "Missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN for Shafi Shifa (شافی شفا) reply."
    );
  }

  const endpoint = `https://graph.facebook.com/${version}/${phoneNumberId}/messages`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: params.toPhone.replace(/[^\d]/g, ""),
      type: "text",
      text: { preview_url: false, body: params.body },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `WhatsApp Cloud API send failed (${response.status}): ${await response.text()}`
    );
  }
}
