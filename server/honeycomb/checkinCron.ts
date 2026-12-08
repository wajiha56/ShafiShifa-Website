/**
 * Shafi Shifa (شافی شفا) · 8:30 AM WhatsApp check-in and 9:00 AM downgrade logic (SS-3).
 *
 * Pure/injectable handlers used by server/honeycomb/mountHoneycomb.ts and unit-tested in Vitest
 * without network calls.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';
import { getHoneycombNode, isNodeInPilot } from '../../src/data/honeycombNodes.ts';
import {
  sendTemplate,
  type CloudApiOptions,
  type CloudApiSendResult,
  type Recipient,
} from '../whatsapp/cloudApi.ts';
import { CONFIRM_EMERALD_PREFIX, karachi8AmTodayIso } from '../whatsapp/checkinButton.ts';

export interface CheckinClinicRecord {
  id: string;
  name: string;
  node_id: number;
  contact_whatsapp: string | null;
}

export interface CheckinCronResult {
  status: string;
  total_pilot_clinics: number;
  messages_sent: number;
  opted_out_skipped: number;
  errors: Array<{ id: string; reason: string }>;
}

export async function run830amCheckin(params: {
  clinics: CheckinClinicRecord[];
  templateName: string;
  sendTemplateFn?: (
    recipient: Recipient,
    name: string,
    languageCode: string,
    bodyParams: string[],
    buttonPayloads: string[],
    options?: CloudApiOptions
  ) => Promise<CloudApiSendResult>;
  cloudApiOptions?: CloudApiOptions;
}): Promise<CheckinCronResult> {
  const send = params.sendTemplateFn ?? sendTemplate;
  const pilotClinics = params.clinics.filter((c) => isNodeInPilot(Number(c.node_id)));

  let messagesSent = 0;
  let optedOutSkipped = 0;
  const errors: Array<{ id: string; reason: string }> = [];

  for (const clinic of pilotClinics) {
    const phone = normalizePakistanPhone(String(clinic.contact_whatsapp || ''));
    if (!phone) continue;

    let areaName = `Node ${clinic.node_id}`;
    try {
      const node = getHoneycombNode(Number(clinic.node_id));
      if (node?.area_en) areaName = node.area_en;
    } catch {
      // keep fallback areaName
    }

    const res = await send(
      { phone },
      params.templateName,
      'en',
      [clinic.name, areaName],
      [`${CONFIRM_EMERALD_PREFIX}${clinic.id}`],
      { ...params.cloudApiOptions, messageKind: 'proactive' }
    );

    if (res.ok) {
      messagesSent += 1;
    } else if (res.ok === false && res.reason === 'opted_out') {
      optedOutSkipped += 1;
    } else if (res.ok === false) {
      errors.push({ id: String(clinic.id), reason: res.reason });
    }
  }

  return {
    status: '8:30 AM Check-In Broadcast Complete',
    total_pilot_clinics: pilotClinics.length,
    messages_sent: messagesSent,
    opted_out_skipped: optedOutSkipped,
    errors,
  };
}

/** 9:00 AM: grey out clinics that have not confirmed since 8:00 Karachi time today. Never touches Crimson or an empty status. */
export async function run9amDowngradeSupabase(
  sb: SupabaseClient,
  now: Date = new Date()
): Promise<{ updatedCount: number }> {
  const cutoffIso = karachi8AmTodayIso(now);
  const { data, error } = await sb
    .from('top6_directory')
    .update({ live_status_color: 'Slate Gray' })
    .neq('live_status_color', 'Crimson')
    .or(`last_confirmed_at.is.null,last_confirmed_at.lt."${cutoffIso}"`)
    .select('id');

  if (error) {
    throw new Error(error.message);
  }
  return { updatedCount: (data ?? []).length };
}
