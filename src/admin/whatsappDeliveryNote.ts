/**
 * Shafi Shifa (شافی شفا) · Admin queue WhatsApp delivery notice formatter (SS-3).
 * Used by QueuesAdminPanel.tsx.
 */
export interface WhatsAppDeliveryStatus {
  sent: boolean;
  reason?: string;
}

export const OPTED_OUT_ADMIN_NOTE = 'Not sent: this person sent STOP. Call them.';

export function formatWhatsAppDeliveryNote(status: WhatsAppDeliveryStatus): string {
  if (status.sent) return 'WhatsApp sent.';
  if (status.reason === 'opted_out') {
    return OPTED_OUT_ADMIN_NOTE;
  }
  if (status.reason === 'opt_out_check_failed') {
    return 'Not sent: STOP list could not be checked. Call them.';
  }
  if (status.reason === 'no_valid_phone') {
    return 'Not sent: no valid Pakistani mobile number.';
  }
  if (status.reason === 'no_message_for_status') {
    return 'No WhatsApp message is sent for this status.';
  }
  if (status.reason === 'whatsapp_not_configured') {
    return 'Not sent: WhatsApp is not switched on.';
  }
  return `Not sent (${status.reason || 'unknown error'}).`;
}
