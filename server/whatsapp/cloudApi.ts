/**
 * Shafi Shifa (شافی شفا) · The one sender for Meta's WhatsApp Cloud API (SS-1), with the one STOP check (SS-3).
 * A message is "proactive" unless the caller says otherwise: it is not sent when the person is on
 * whatsapp_opt_outs ("opted_out") or when that list cannot be read ("opt_out_check_failed").
 */
import { getDefaultOptOutStore, type OptOutStore } from './optOuts.ts';

/**
 * proactive: we start it. direct_reply: answers a message the person has just sent (the STOP
 * confirmation too). team_alert: to our own META_ADMIN_WHATSAPP_TO number, so a new booking alert
 * is not lost when the STOP list is down.
 */
export type OutgoingMessageKind = 'proactive' | 'direct_reply' | 'team_alert';

export type Recipient = { phone: string } | { bsuid: string };

export type CloudApiSendResult =
  | { ok: true; id: string }
  | { ok: false; reason: string };

export interface ListRowInput {
  id: string;
  title: string;
  description?: string;
}

export interface ListSectionInput {
  title?: string;
  rows: ListRowInput[];
}

export interface ButtonInput {
  id: string;
  title: string;
}

export interface CloudApiOptions {
  accessToken?: string;
  phoneNumberId?: string;
  graphApiVersion?: string;
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
  /** Default "proactive". */
  messageKind?: OutgoingMessageKind;
  /** For tests; default is the Supabase list. */
  optOutStore?: OptOutStore | null;
}

const DEFAULT_GRAPH_VERSION = 'v25.0';
const REQUEST_TIMEOUT_MS = 8000;

function pickEnv(
  env: Record<string, string | undefined>,
  ...names: string[]
): string {
  for (const name of names) {
    const val = env[name];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

export function graphVersion(
  env: Record<string, string | undefined> = process.env
): string {
  return pickEnv(env, 'WHATSAPP_GRAPH_API_VERSION') || DEFAULT_GRAPH_VERSION;
}

export function resolveWhatsAppCredentials(
  overrides: {
    accessToken?: string;
    phoneNumberId?: string;
    graphApiVersion?: string;
  } = {},
  env: Record<string, string | undefined> = process.env
): {
  accessToken: string;
  phoneNumberId: string;
  graphApiVersion: string;
} {
  const accessToken =
    (overrides.accessToken && overrides.accessToken.trim()) ||
    pickEnv(env, 'META_ACCESS_TOKEN', 'WHATSAPP_TOKEN', 'WHATSAPP_ACCESS_TOKEN');

  const phoneNumberId =
    (overrides.phoneNumberId && overrides.phoneNumberId.trim()) ||
    pickEnv(
      env,
      'META_PHONE_NUMBER_ID',
      'PHONE_NUMBER_ID',
      'WHATSAPP_PHONE_NUMBER_ID'
    );

  const version =
    (overrides.graphApiVersion && overrides.graphApiVersion.trim()) ||
    graphVersion(env);

  return { accessToken, phoneNumberId, graphApiVersion: version };
}

function formatRecipientFields(
  recipient: Recipient
): { to: string } | { recipient: string } | null {
  if ('phone' in recipient) {
    const digits = recipient.phone.replace(/[^\d]/g, '');
    if (!digits) return null;
    return { to: digits };
  }
  if ('bsuid' in recipient) {
    const id = recipient.bsuid.trim();
    if (!id) return null;
    return { recipient: id };
  }
  return null;
}

async function stopListBlock(recipient: Recipient, options: CloudApiOptions): Promise<string | null> {
  if ((options.messageKind ?? 'proactive') !== 'proactive') return null;
  const store = options.optOutStore !== undefined ? options.optOutStore : getDefaultOptOutStore(options.env);
  const status = store ? await store.isOptedOut(recipient).catch(() => null) : null;
  if (!status || status.ok === false) {
    console.error('[WhatsApp Cloud API] not sent: the STOP list could not be read (check RATE_LIMIT_HASH_SALT and whatsapp_opt_outs).');
    return 'opt_out_check_failed';
  }
  return status.optedOut ? 'opted_out' : null;
}

async function postGraphMessage(
  recipient: Recipient,
  payload: Record<string, unknown>,
  options: CloudApiOptions = {}
): Promise<CloudApiSendResult> {
  const env = options.env ?? process.env;
  const creds = resolveWhatsAppCredentials(
    {
      accessToken: options.accessToken,
      phoneNumberId: options.phoneNumberId,
      graphApiVersion: options.graphApiVersion,
    },
    env
  );

  if (!creds.accessToken || !creds.phoneNumberId) {
    return { ok: false, reason: 'whatsapp_not_configured' };
  }

  const blocked = await stopListBlock(recipient, options);
  if (blocked) return { ok: false, reason: blocked };

  const doFetch = options.fetchImpl ?? fetch;
  const endpoint = `https://graph.facebook.com/${creds.graphApiVersion}/${creds.phoneNumberId}/messages`;

  const attemptOnce = async (): Promise<
    | { kind: 'ok'; id: string }
    | { kind: 'retryable_5xx'; status: number }
    | { kind: 'fatal'; reason: string }
  > => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await doFetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${creds.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (response.status >= 500 && response.status < 600) {
        return { kind: 'retryable_5xx', status: response.status };
      }

      if (!response.ok) {
        // Meta's error code says why (131047 = outside the 24 hour window). Never log its text: it can hold a phone.
        const detail = (await response.json().catch(() => null)) as { error?: { code?: unknown } } | null;
        console.warn(`[WhatsApp Cloud API] refused: http ${response.status}, Meta code ${Number(detail?.error?.code) || 'unknown'}`);
        return { kind: 'fatal', reason: `http_${response.status}` };
      }

      let id = '';
      try {
        const data = (await response.json()) as {
          messages?: Array<{ id?: string }>;
        };
        id = typeof data?.messages?.[0]?.id === 'string' ? data.messages[0].id : '';
      } catch {
        id = '';
      }
      return { kind: 'ok', id };
    } catch (err: unknown) {
      if (
        err &&
        typeof err === 'object' &&
        'name' in err &&
        (err as { name?: string }).name === 'AbortError'
      ) {
        return { kind: 'fatal', reason: 'timeout' };
      }
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message || 'network_error')
          : 'network_error';
      return { kind: 'fatal', reason: message || 'network_error' };
    } finally {
      clearTimeout(timer);
    }
  };

  const first = await attemptOnce();
  if (first.kind === 'ok') {
    return { ok: true, id: first.id };
  }
  if (first.kind === 'fatal') {
    return { ok: false, reason: first.reason };
  }

  // Retry once on 5xx only
  const second = await attemptOnce();
  if (second.kind === 'ok') {
    return { ok: true, id: second.id };
  }
  if (second.kind === 'retryable_5xx') {
    return { ok: false, reason: `http_${second.status}` };
  }
  return { ok: false, reason: second.reason };
}

export async function sendText(
  recipient: Recipient,
  body: string,
  options?: CloudApiOptions
): Promise<CloudApiSendResult> {
  const target = formatRecipientFields(recipient);
  if (!target) {
    return { ok: false, reason: 'invalid_recipient' };
  }

  return postGraphMessage(
    recipient,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      ...target,
      type: 'text',
      text: { preview_url: false, body },
    },
    options
  );
}

export async function sendButtons(
  recipient: Recipient,
  body: string,
  buttons: ButtonInput[],
  options?: CloudApiOptions
): Promise<CloudApiSendResult> {
  const target = formatRecipientFields(recipient);
  if (!target) {
    return { ok: false, reason: 'invalid_recipient' };
  }

  const trimmedButtons = buttons.slice(0, 3);
  if (trimmedButtons.length === 0) {
    return { ok: false, reason: 'no_buttons' };
  }

  return postGraphMessage(
    recipient,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      ...target,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: body.slice(0, 1024) },
        action: {
          buttons: trimmedButtons.map((b) => ({
            type: 'reply',
            reply: {
              id: b.id.slice(0, 256),
              title: b.title.slice(0, 20),
            },
          })),
        },
      },
    },
    options
  );
}

export async function sendList(
  recipient: Recipient,
  body: string,
  buttonText: string,
  sections: ListSectionInput[],
  options?: CloudApiOptions
): Promise<CloudApiSendResult> {
  const target = formatRecipientFields(recipient);
  if (!target) {
    return { ok: false, reason: 'invalid_recipient' };
  }

  let remainingRows = 10;
  const boundedSections: Array<{
    title?: string;
    rows: Array<{ id: string; title: string; description?: string }>;
  }> = [];

  for (const section of sections) {
    if (remainingRows <= 0) break;
    const slice = section.rows.slice(0, remainingRows);
    if (slice.length === 0) continue;
    remainingRows -= slice.length;
    boundedSections.push({
      ...(section.title ? { title: section.title.slice(0, 24) } : {}),
      rows: slice.map((r) => ({
        id: r.id.slice(0, 200),
        title: r.title.slice(0, 24),
        ...(r.description !== undefined
          ? { description: r.description.slice(0, 72) }
          : {}),
      })),
    });
  }

  if (boundedSections.length === 0) {
    return { ok: false, reason: 'no_list_rows' };
  }

  return postGraphMessage(
    recipient,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      ...target,
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: body.slice(0, 1024) },
        action: {
          button: buttonText.slice(0, 20),
          sections: boundedSections,
        },
      },
    },
    options
  );
}

export async function sendTemplate(
  recipient: Recipient,
  name: string,
  languageCode: string,
  bodyParams: string[] = [],
  buttonPayloads: string[] = [],
  options?: CloudApiOptions
): Promise<CloudApiSendResult> {
  const target = formatRecipientFields(recipient);
  if (!target) {
    return { ok: false, reason: 'invalid_recipient' };
  }

  const components: Array<Record<string, unknown>> = [];

  if (bodyParams.length > 0) {
    components.push({
      type: 'body',
      parameters: bodyParams.map((text) => ({ type: 'text', text })),
    });
  }

  buttonPayloads.forEach((payload, index) => {
    components.push({
      type: 'button',
      sub_type: 'quick_reply',
      index: String(index),
      parameters: [{ type: 'payload', payload }],
    });
  });

  return postGraphMessage(
    recipient,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      ...target,
      type: 'template',
      template: {
        name,
        language: { code: languageCode },
        ...(components.length > 0 ? { components } : {}),
      },
    },
    options
  );
}

export async function sendContactRequest(
  recipient: Recipient,
  body: string,
  options?: CloudApiOptions
): Promise<CloudApiSendResult> {
  if (!('bsuid' in recipient) || !recipient.bsuid.trim()) {
    return { ok: false, reason: 'bsuid_required' };
  }

  return postGraphMessage(
    recipient,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      recipient: recipient.bsuid.trim(),
      type: 'interactive',
      interactive: {
        type: 'request_contact_info',
        body: { text: body },
        action: { name: 'request_contact_info' },
      },
    },
    options
  );
}
