import crypto from 'node:crypto';
import { createInMemoryOptOutStore, setDefaultOptOutStore } from '../../server/whatsapp/optOuts.ts';

beforeEach(() => setDefaultOptOutStore(createInMemoryOptOutStore()));
afterEach(() => setDefaultOptOutStore(undefined));

import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  graphVersion,
  sendButtons,
  sendContactRequest,
  sendList,
  sendTemplate,
  sendText,
} from '../../server/whatsapp/cloudApi.ts';
import {
  extractHiddenNumberTexts,
  extractSharedContacts,
  extractTextMessages,
} from '../roster/whatsappRosterRoute.ts';
import {
  createInMemorySeenStore,
  createSupabaseSeenStore,
  filterUnseenWebhookPayload,
} from '../../server/whatsapp/seenMessages.ts';
import { mountWhatsApp } from '../../server/whatsapp/mountWhatsApp.ts';
import { sendMetaWhatsAppAlert } from '../../server/metaWhatsAppNotification.ts';
import { sendWhatsAppCloudReply } from '../roster/sendWhatsAppCloudReply.ts';
import { sendWhatsAppButtons } from '../../server/roster/sendWhatsAppButtons.ts';
import {
  HIDDEN_NUMBER_CONTACT_REQUEST_BODY,
  HIDDEN_NUMBER_ROSTER_REPLY,
} from '../../server/whatsapp/providerOnboarding.ts';

function signPayload(rawBody: string, secret: string): string {
  return (
    'sha256=' +
    crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex')
  );
}

function makeWebhookPayload(messages: unknown[], statuses?: unknown[]) {
  return {
    object: 'whatsapp_business_account',
    entry: [
      {
        id: '123456789',
        changes: [
          {
            field: 'messages',
            value: {
              messaging_product: 'whatsapp',
              metadata: {
                display_phone_number: '923001112233',
                phone_number_id: '987654321',
              },
              ...(messages.length > 0 ? { messages } : {}),
              ...(statuses ? { statuses } : {}),
            },
          },
        ],
      },
    ],
  };
}

describe('cloudApi & Graph API version standardization (SS-1)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.WHATSAPP_GRAPH_API_VERSION;
    delete process.env.META_GRAPH_API_VERSION;
    process.env.META_ACCESS_TOKEN = 'test_meta_token';
    process.env.META_PHONE_NUMBER_ID = '1122334455';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('defaults graphVersion() to v25.0 and ignores META_GRAPH_API_VERSION', () => {
    expect(graphVersion({})).toBe('v25.0');
    expect(graphVersion({ META_GRAPH_API_VERSION: 'v20.0' })).toBe('v25.0');
    expect(graphVersion({ WHATSAPP_GRAPH_API_VERSION: 'v26.0' })).toBe('v26.0');
  });

  it('sendText sends to digits-only phone or BSUID recipient, never both', async () => {
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    const fakeFetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({
        url: String(url),
        body: JSON.parse(String(init?.body ?? '{}')),
      });
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.1' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const r1 = await sendText({ phone: '+92 300-1234567' }, 'Assalam-o-Alaikum', {
      fetchImpl: fakeFetch,
    });
    expect(r1).toEqual({ ok: true, id: 'wamid.1' });
    expect(calls[0].url).toBe('https://graph.facebook.com/v25.0/1122334455/messages');
    expect(calls[0].body.to).toBe('923001234567');
    expect(calls[0].body.recipient).toBeUndefined();

    const r2 = await sendText(
      { bsuid: 'PK.13491208655302741918' },
      'Hello BSUID',
      { fetchImpl: fakeFetch }
    );
    expect(r2).toEqual({ ok: true, id: 'wamid.1' });
    expect(calls[1].body.recipient).toBe('PK.13491208655302741918');
    expect(calls[1].body.to).toBeUndefined();
  });

  it('sendButtons caps at 3 buttons and 20-char titles', async () => {
    let sentBody: any;
    const fakeFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      sentBody = JSON.parse(String(init?.body ?? '{}'));
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.btn' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const res = await sendButtons(
      { phone: '923001234567' },
      'Choose option',
      [
        { id: '1', title: '1234567890123456789012345' },
        { id: '2', title: 'Two' },
        { id: '3', title: 'Three' },
        { id: '4', title: 'Four' },
      ],
      { fetchImpl: fakeFetch }
    );

    expect(res).toEqual({ ok: true, id: 'wamid.btn' });
    expect(sentBody.interactive.action.buttons).toHaveLength(3);
    expect(sentBody.interactive.action.buttons[0].reply.title).toHaveLength(20);
  });

  it('sendList caps total rows at 10, title at 24, description at 72', async () => {
    let sentBody: any;
    const fakeFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      sentBody = JSON.parse(String(init?.body ?? '{}'));
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.lst' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const rows = Array.from({ length: 12 }, (_, i) => ({
      id: `row_${i}`,
      title: 'T'.repeat(30),
      description: 'D'.repeat(90),
    }));

    const res = await sendList(
      { bsuid: 'PK.999' },
      'Pick node',
      'Open List',
      [{ title: 'Section', rows }],
      { fetchImpl: fakeFetch }
    );

    expect(res).toEqual({ ok: true, id: 'wamid.lst' });
    const returnedRows = sentBody.interactive.action.sections[0].rows;
    expect(returnedRows).toHaveLength(10);
    expect(returnedRows[0].title).toHaveLength(24);
    expect(returnedRows[0].description).toHaveLength(72);
  });

  it('sendTemplate formats bodyParams and buttonPayloads', async () => {
    let sentBody: any;
    const fakeFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      sentBody = JSON.parse(String(init?.body ?? '{}'));
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.tpl' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const res = await sendTemplate(
      { phone: '923001234567' },
      'provider_application_update',
      'en',
      ['Dr. Sara', 'Approved'],
      ['tok_123'],
      { fetchImpl: fakeFetch }
    );

    expect(res).toEqual({ ok: true, id: 'wamid.tpl' });
    expect(sentBody.template.name).toBe('provider_application_update');
    expect(sentBody.template.components).toEqual([
      {
        type: 'body',
        parameters: [
          { type: 'text', text: 'Dr. Sara' },
          { type: 'text', text: 'Approved' },
        ],
      },
      {
        type: 'button',
        sub_type: 'quick_reply',
        index: '0',
        parameters: [{ type: 'payload', payload: 'tok_123' }],
      },
    ]);
  });

  it('sendContactRequest emits the exact Meta request_contact_info payload', async () => {
    let sentBody: any;
    const fakeFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      sentBody = JSON.parse(String(init?.body ?? '{}'));
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.cr' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const res = await sendContactRequest(
      { bsuid: 'PK.13491208655302741918' },
      HIDDEN_NUMBER_CONTACT_REQUEST_BODY,
      { fetchImpl: fakeFetch }
    );

    expect(res).toEqual({ ok: true, id: 'wamid.cr' });
    expect(sentBody).toEqual({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      recipient: 'PK.13491208655302741918',
      type: 'interactive',
      interactive: {
        type: 'request_contact_info',
        body: { text: HIDDEN_NUMBER_CONTACT_REQUEST_BODY },
        action: { name: 'request_contact_info' },
      },
    });
  });

  it('retries once on 5xx and never retries on network error or timeout', async () => {
    let attempts5xx = 0;
    const fetch5xx = (async () => {
      attempts5xx += 1;
      if (attempts5xx === 1) {
        return new Response('Bad Gateway', { status: 502 });
      }
      return new Response(JSON.stringify({ messages: [{ id: 'wamid.recovered' }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const okAfterRetry = await sendText({ phone: '923001234567' }, 'hi', {
      fetchImpl: fetch5xx,
    });
    expect(attempts5xx).toBe(2);
    expect(okAfterRetry).toEqual({ ok: true, id: 'wamid.recovered' });

    let attemptsNet = 0;
    const fetchNetErr = (async () => {
      attemptsNet += 1;
      throw new Error('socket hang up');
    }) as typeof fetch;

    const netRes = await sendText({ phone: '923001234567' }, 'hi', {
      fetchImpl: fetchNetErr,
    });
    expect(attemptsNet).toBe(1);
    expect(netRes).toEqual({ ok: false, reason: 'socket hang up' });

    let attemptsAbort = 0;
    const fetchAbort = (async () => {
      attemptsAbort += 1;
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    }) as typeof fetch;

    const abortRes = await sendText({ phone: '923001234567' }, 'hi', {
      fetchImpl: fetchAbort,
    });
    expect(attemptsAbort).toBe(1);
    expect(abortRes).toEqual({ ok: false, reason: 'timeout' });
  });

  it('preserves thin wrapper signatures and return/throw contracts', async () => {
    process.env.WHATSAPP_BOT_ENABLED = 'true';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ messages: [{ id: 'wamid.wrap1' }] }), {
        status: 200,
      })
    );
    const alertRes = await sendMetaWhatsAppAlert({
      to: '923001234567',
      text: 'Alert',
    });
    expect(alertRes).toEqual({ sent: true });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Forbidden', { status: 403 })
    );
    await expect(
      sendWhatsAppCloudReply({
        toPhone: '923001234567',
        body: 'Reply',
      })
    ).rejects.toThrow(/WhatsApp Cloud API send failed/);

    const btnFetch = (async () =>
      new Response(JSON.stringify({ messages: [{ id: 'wamid.wrap3' }] }), {
        status: 200,
      })) as typeof fetch;

    await expect(
      sendWhatsAppButtons({
        toPhone: '923001234567',
        body: 'Confirm?',
        buttons: [{ id: 'yes', title: 'Yes' }],
        accessToken: 'tok',
        phoneNumberId: '123',
        fetchImpl: btnFetch,
      })
    ).resolves.toBeUndefined();
  });

  it('no source file contains deprecated Graph versions v17.0, v20.0, or v21.0', () => {
    const roots = ['server', 'src'];
    const offenders: string[] = [];

    const walk = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
          walk(full);
        } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
          const content = fs.readFileSync(full, 'utf8');
          if (/\b(v17\.0|v20\.0|v21\.0)\b/.test(content)) {
            offenders.push(full);
          }
        }
      }
    };

    for (const r of roots) walk(path.resolve(process.cwd(), r));
    expect(offenders).toEqual([]);
  });
});

describe('Hidden numbers (BSUID), shared contacts, and webhook deduplication', () => {
  const secret = 'test_meta_app_secret_1234567890';
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.META_APP_SECRET = secret;
    process.env.META_VERIFY_TOKEN = 'verify_tok';
    // Sign-up counts as "on"; these tests never reach the database.
    process.env.SUPABASE_URL = 'http://127.0.0.1:9';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
    process.env.ONBOARDING_LINK_SECRET = 'x'.repeat(40);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('extracts standard texts, hidden-number BSUID texts, and contact_request contacts only', () => {
    const payload = makeWebhookPayload([
      {
        id: 'm1',
        from: '923001234567',
        type: 'text',
        text: { body: 'JOIN LAB' },
      },
      {
        id: 'm2',
        from_user_id: 'PK.13491208655302741918',
        type: 'text',
        text: { body: 'JOIN DOCTOR' },
      },
      {
        id: 'm3',
        from_user_id: 'PK.13491208655302741918',
        type: 'contacts',
        contacts: [
          {
            origin: 'contact_request',
            phones: [{ phone: '+92 300 7654321', wa_id: '923007654321' }],
          },
        ],
      },
      {
        id: 'm4',
        from_user_id: 'PK.13491208655302741918',
        type: 'contacts',
        contacts: [
          {
            origin: 'other',
            phones: [{ phone: '+92 300 9999999', wa_id: '923009999999' }],
          },
        ],
      },
    ]);

    expect(extractTextMessages(payload)).toEqual([
      { id: 'm1', from: '923001234567', body: 'JOIN LAB' },
    ]);
    expect(extractHiddenNumberTexts(payload)).toEqual([
      { id: 'm2', bsuid: 'PK.13491208655302741918', body: 'JOIN DOCTOR' },
    ]);
    expect(extractSharedContacts(payload)).toEqual([
      { id: 'm3', bsuid: 'PK.13491208655302741918', phone: '923007654321' },
    ]);
  });

  it('hidden-number JOIN sends one contact request; STOP replies to BSUID; roster command asks for phone; other-origin contact is ignored', async () => {
    const sentTexts: Array<{ recipient: unknown; body: string }> = [];
    const sentContactReqs: Array<{ recipient: unknown; body: string }> = [];
    const rosterCalls: unknown[] = [];

    const app = express();
    app.use(
      express.json({
        verify: (req: any, _res, buf) => {
          req.rawBody = buf;
        },
      })
    );

    mountWhatsApp(
      app,
      {
        rosterServices: {
          handleCommand: async (cmd: unknown) => {
            rosterCalls.push(cmd);
            return { status: 'applied', replyText: 'OK' };
          },
          reply: async (toPhone: string, body: string) => {
            sentTexts.push({ recipient: { phone: toPhone }, body });
          },
        },
      } as any,
      {
        seenStore: createInMemorySeenStore(),
        sendTextFn: async (recipient, body) => {
          sentTexts.push({ recipient, body });
        },
        sendContactRequestFn: async (recipient, body) => {
          sentContactReqs.push({ recipient, body });
        },
      }
    );

    const server = app.listen(0);
    const port = (server.address() as { port: number }).port;
    const postWebhook = async (payload: unknown) => {
      const raw = JSON.stringify(payload);
      const res = await fetch(`http://127.0.0.1:${port}/api/whatsapp/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-hub-signature-256': signPayload(raw, secret),
        },
        body: raw,
      });
      await new Promise((r) => setTimeout(r, 60));
      return res;
    };

    try {
      // 1. Hidden-number JOIN sends one contact request
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.join.bsuid',
            from_user_id: 'PK.13491208655302741918',
            type: 'text',
            text: { body: 'JOIN LAB' },
          },
        ])
      );
      expect(sentContactReqs).toHaveLength(1);
      expect(sentContactReqs[0]).toEqual({
        recipient: { bsuid: 'PK.13491208655302741918' },
        body: HIDDEN_NUMBER_CONTACT_REQUEST_BODY,
      });

      // 2. Same webhook delivered twice sends nothing extra
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.join.bsuid',
            from_user_id: 'PK.13491208655302741918',
            type: 'text',
            text: { body: 'JOIN LAB' },
          },
        ])
      );
      expect(sentContactReqs).toHaveLength(1);

      // 3. Shared contact with origin "other" is ignored
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.contact.other',
            from_user_id: 'PK.13491208655302741918',
            type: 'contacts',
            contacts: [
              {
                origin: 'other',
                phones: [{ wa_id: '923001111111' }],
              },
            ],
          },
        ])
      );
      expect(sentTexts).toHaveLength(0);

      // 4. Shared contact with origin "contact_request" replies with JOIN keywords to normalized PK phone
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.contact.valid',
            from_user_id: 'PK.13491208655302741918',
            type: 'contacts',
            contacts: [
              {
                origin: 'contact_request',
                phones: [{ phone: '0300 2223334' }],
              },
            ],
          },
        ])
      );
      expect(sentTexts).toHaveLength(1);
      expect(sentTexts[0].recipient).toEqual({ phone: '923002223334' });
      expect(sentTexts[0].body).toContain('JOIN DOCTOR');
      expect(sentTexts[0].body).toContain('JOIN LAB');

      // 5. Hidden-number STOP sends bilingual confirmation to BSUID
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.stop.bsuid',
            from_user_id: 'PK.13491208655302741918',
            type: 'text',
            text: { body: 'STOP' },
          },
        ])
      );
      expect(sentTexts).toHaveLength(2);
      expect(sentTexts[1].recipient).toEqual({
        bsuid: 'PK.13491208655302741918',
      });
      expect(sentTexts[1].body).toContain('You will get no more messages from Shafi Shifa');

      // 6. Hidden-number roster command never executes roster handler, asks desk to share number
      await postWebhook(
        makeWebhookPayload([
          {
            id: 'wamid.roster.bsuid',
            from_user_id: 'PK.13491208655302741918',
            type: 'text',
            text: { body: 'DELAY shift_1 15' },
          },
        ])
      );
      expect(rosterCalls).toHaveLength(0);
      expect(sentTexts).toHaveLength(2);
      expect(sentContactReqs[1]).toEqual({
        recipient: { bsuid: 'PK.13491208655302741918' },
        body: HIDDEN_NUMBER_ROSTER_REPLY,
      });

      // 7. Status-only webhook does nothing
      await postWebhook(
        makeWebhookPayload([], [{ id: 'wamid.status.1', status: 'delivered' }])
      );
      expect(sentTexts).toHaveLength(2);
      expect(sentContactReqs).toHaveLength(2);

      // 8. One payload with a normal roster command and a hidden-number JOIN: both are answered
      await postWebhook(
        makeWebhookPayload([
          { id: 'mix.1', from: '923001234567', type: 'text', text: { body: 'OFF shift_1' } },
          { id: 'mix.2', from_user_id: 'PK.2', type: 'text', text: { body: 'JOIN LAB' } },
        ])
      );
      expect(rosterCalls).toHaveLength(1);
      expect(sentContactReqs[2].recipient).toEqual({ bsuid: 'PK.2' });

      // 9. Sign-up switched off: nobody is asked for a number
      process.env.ONBOARDING_LINK_SECRET = '';
      await postWebhook(
        makeWebhookPayload([{ id: 'off.1', from_user_id: 'PK.3', type: 'text', text: { body: 'JOIN LAB' } }])
      );
      expect(sentContactReqs).toHaveLength(3);
    } finally {
      server.close();
    }
  });

  it('Supabase seen store: another instance already claimed, database error, and repeat after an outage', async () => {
    let mode: 'taken' | 'ok' | 'down' = 'taken';
    const sb = {
      from: () => ({
        upsert: (rows: Array<{ message_id: string }>) => ({
          select: () => ({
            abortSignal: async () => {
              if (mode === 'down') throw new Error('database down');
              return { data: mode === 'ok' ? rows : [], error: null };
            },
          }),
        }),
        delete: () => ({ lt: () => ({ abortSignal: async () => ({ error: null }) }) }),
      }),
    } as any;
    const store = createSupabaseSeenStore(sb);
    expect(await store.claimUnseenIds(['a'])).toEqual([]);
    mode = 'ok';
    expect(await store.claimUnseenIds(['b'])).toEqual(['b']);
    mode = 'down';
    expect(await store.claimUnseenIds(['b', 'c'])).toEqual(['c']);
  });

  it('filterUnseenWebhookPayload preserves unseen messages in mixed duplicate payloads', async () => {
    const store = createInMemorySeenStore();
    const first = makeWebhookPayload([
      { id: 'dup_1', from: '923001111111', type: 'text', text: { body: 'hi' } },
    ]);
    await filterUnseenWebhookPayload(first, store);

    const mixed = makeWebhookPayload([
      { id: 'dup_1', from: '923001111111', type: 'text', text: { body: 'hi' } },
      { id: 'new_2', from: '923002222222', type: 'text', text: { body: 'hello' } },
    ]);
    const filtered = await filterUnseenWebhookPayload(mixed, store);
    expect(extractTextMessages(filtered)).toEqual([
      { id: 'new_2', from: '923002222222', body: 'hello' },
    ]);
  });
});
