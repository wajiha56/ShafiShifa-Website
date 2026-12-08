import { createInMemoryOptOutStore } from '../../server/whatsapp/optOuts.ts';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isRosterCommand } from '../roster/createGujranwalaWebhook.ts';
import { COMING_LATER_TEXT } from '../data/honeycombNodes.ts';
import {
  PROVIDER_FIELD_SPECS,
  validateProviderDetails,
  type ProviderCategory,
  type ValidationResult,
} from '../shared/providerOnboardingFields.ts';
import {
  JOIN_TOKEN_TTL_HOURS,
  mintJoinToken,
  readJoinToken,
} from '../../server/whatsapp/joinToken.ts';
import {
  FOREIGN_NUMBER_REPLY,
  handleOnboardingText,
  parseOnboardingKeyword,
  type SessionRow,
} from '../../server/whatsapp/providerOnboarding.ts';
import {
  mountJoinApi,
  type HbcsQueueInsertRow,
} from '../../server/whatsapp/mountJoinApi.ts';
import { processWhatsAppIncomingMessage } from '../../server/whatsappOnboardingBot.ts';

// The misspelled brand, written with escapes so the brand guard test does not flag this file.
const WRONG_BRAND = '\u0634\u0641\u06CC\u0639';

const errorsOf = (r: ValidationResult) => ('errors' in r ? r.errors : []);

const TEST_SECRET = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0';

function createInMemorySessionStore(initial: SessionRow[] = []) {
  const map = new Map<string, SessionRow>();
  for (const row of initial) {
    map.set(row.phone_normalized, { ...row });
  }
  return {
    map,
    async get(phone: string): Promise<SessionRow | null> {
      const found = map.get(phone);
      return found ? { ...found } : null;
    },
    async upsert(row: SessionRow): Promise<void> {
      map.set(row.phone_normalized, { ...row });
    },
  };
}

describe('parseOnboardingKeyword', () => {
  it('parses all English and Urdu join and stop keywords', () => {
    const cases: Array<[string, ReturnType<typeof parseOnboardingKeyword>]> = [
      ['JOIN', { kind: 'join', category: null }],
      ['join.', { kind: 'join', category: null }],
      ['JOIN DOCTOR', { kind: 'join', category: 'Doctor' }],
      ['  join   doctor . ', { kind: 'join', category: 'Doctor' }],
      ['JOIN LAB', { kind: 'join', category: 'Lab' }],
      ['JOIN PHARMACY', { kind: 'join', category: 'Pharmacy_HBCS' }],
      ['JOIN MEDICAL STORE', { kind: 'join', category: 'Pharmacy_HBCS' }],
      ['JOIN DEVICES', { kind: 'join', category: 'Device_Dealer' }],
      ['JOIN DEVICE', { kind: 'join', category: 'Device_Dealer' }],
      ['شامل', { kind: 'join', category: null }],
      ['شامل۔', { kind: 'join', category: null }],
      ['شامل ڈاکٹر', { kind: 'join', category: 'Doctor' }],
      ['شامل لیب۔', { kind: 'join', category: 'Lab' }],
      ['شامل فارمیسی', { kind: 'join', category: 'Pharmacy_HBCS' }],
      ['شامل میڈیکل اسٹور', { kind: 'join', category: 'Pharmacy_HBCS' }],
      ['شامل آلات', { kind: 'join', category: 'Device_Dealer' }],
      ['STOP', { kind: 'stop' }],
      ['stop.', { kind: 'stop' }],
      ['بند کریں', { kind: 'stop' }],
      ['بند کریں۔', { kind: 'stop' }],
    ];

    for (const [input, expected] of cases) {
      expect(parseOnboardingKeyword(input), `input="${input}"`).toEqual(expected); } });  it('rejects fuzzy sentences, bare بند, and empty strings', () => { const invalid = [ '', '   ', '.', '۔', 'please join lab', 'I want to join', 'join lab please', 'بند', 'hello', 'stop sending messages', ];  for (const input of invalid) { expect(parseOnboardingKeyword(input), `input="${input}"`).toBeNull();
    }
  });

  it('has zero collision with live roster commands', () => {
    const onboardingKeywords = [
      'JOIN',
      'JOIN DOCTOR',
      'JOIN LAB',
      'JOIN PHARMACY',
      'JOIN MEDICAL STORE',
      'JOIN DEVICES',
      'JOIN DEVICE',
      'STOP',
      'شامل',
      'شامل ڈاکٹر',
      'شامل لیب',
      'شامل فارمیسی',
      'شامل میڈیکل اسٹور',
      'شامل آلات',
      'بند کریں',
    ];

    for (const kw of onboardingKeywords) {
      expect(isRosterCommand(kw), `isRosterCommand("${kw}")`).toBe(false); }  const rosterCommands = [ 'DELAY shift_a 20', 'OFF shift_a', 'khula shift_a', 'shift_a بند', ];  for (const cmd of rosterCommands) { expect(parseOnboardingKeyword(cmd), `parseOnboardingKeyword("${cmd}")`).toBeNull();
    }
  });
});

describe('joinToken', () => {
  const fixedNow = new Date('2026-12-10T10:00:00.000Z');

  it('round-trips a valid token', () => {
    const minted = mintJoinToken({
      phone: '923001234567',
      category: 'Lab',
      now: fixedNow,
      secret: TEST_SECRET,
    });

    const read = readJoinToken(minted.token, TEST_SECRET, fixedNow);
    expect(read).toEqual({
      ok: true,
      phone: '923001234567',
      category: 'Lab',
      nonceHash: minted.nonceHash,
      expiresAt: minted.expiresAt,
    });
  });

  it('rejects a tampered payload as bad_signature', () => {
    const minted = mintJoinToken({
      phone: '923001234567',
      category: 'Lab',
      now: fixedNow,
      secret: TEST_SECRET,
    });
    const [payloadB64, sigB64] = minted.token.split('.');
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    decoded.p = '923009999999';
    const tamperedPayload = Buffer.from(JSON.stringify(decoded), 'utf8').toString('base64url');

    const read = readJoinToken(`${tamperedPayload}.${sigB64}`, TEST_SECRET, fixedNow);
    expect(read).toEqual({ ok: false, reason: 'bad_signature' });
  });

  it('rejects a tampered signature as bad_signature', () => {
    const minted = mintJoinToken({
      phone: '923001234567',
      category: 'Doctor',
      now: fixedNow,
      secret: TEST_SECRET,
    });
    const [payloadB64, sigB64] = minted.token.split('.');
    const flippedChar = sigB64[0] === 'A' ? 'B' : 'A';
    const tamperedSig = flippedChar + sigB64.slice(1);

    const read = readJoinToken(`${payloadB64}.${tamperedSig}`, TEST_SECRET, fixedNow);
    expect(read).toEqual({ ok: false, reason: 'bad_signature' });
  });

  it('expires after 23 hours + 1 second', () => {
    const minted = mintJoinToken({
      phone: '923001234567',
      category: 'Pharmacy_HBCS',
      now: fixedNow,
      secret: TEST_SECRET,
    });

    const atExact23h = new Date(
      fixedNow.getTime() + JOIN_TOKEN_TTL_HOURS * 60 * 60 * 1000
    );
    expect(readJoinToken(minted.token, TEST_SECRET, atExact23h).ok).toBe(true);

    const after23h1s = new Date(
      fixedNow.getTime() + (JOIN_TOKEN_TTL_HOURS * 60 * 60 + 1) * 1000
    );
    expect(readJoinToken(minted.token, TEST_SECRET, after23h1s)).toEqual({
      ok: false,
      reason: 'expired',
    });
  });

  it('rejects garbage tokens as malformed', () => {
    expect(readJoinToken('', TEST_SECRET, fixedNow)).toEqual({
      ok: false,
      reason: 'malformed',
    });
    expect(readJoinToken('not-a-token', TEST_SECRET, fixedNow)).toEqual({
      ok: false,
      reason: 'malformed',
    });
    expect(readJoinToken('a.b.c', TEST_SECRET, fixedNow)).toEqual({
      ok: false,
      reason: 'malformed',
    });
    expect(readJoinToken('$$$.###', TEST_SECRET, fixedNow)).toEqual({
      ok: false,
      reason: 'malformed',
    });
  });it('throws when secret is empty or shorter than 32 characters', () => {
    expect(() =>
      mintJoinToken({
        phone: '923001234567',
        category: 'Lab',
        now: fixedNow,
        secret: 'too-short',
      })
    ).toThrow();

    expect(() =>
      readJoinToken('abc.def', '', fixedNow)
    ).toThrow();
  });
});

describe('handleOnboardingText', () => {
  const t0 = new Date('2026-12-10T10:00:00.000Z');
  const t1 = new Date('2026-12-10T10:05:00.000Z');

  it('JOIN LAB creates a session with nonce hash and sends one bilingual reply with /join?t=', async () => {
    const sessions = createInMemorySessionStore();
    const replies: Array<{ to: string; body: string }> = [];

    const handled = await handleOnboardingText(
      { from: '0300 1234567', body: 'JOIN LAB' },
      {
        now: () => t0,
        secret: TEST_SECRET,
        joinBaseUrl: 'https://shafishifa.com/join',
        optOuts: createInMemoryOptOutStore(),
        sessions,
        reply: async (to, body) => {
          replies.push({ to, body });
        },
      }
    );

    expect(handled).toBe(true);
    expect(replies).toHaveLength(1);
    expect(replies[0].to).toBe('923001234567');
    expect(replies[0].body).toContain('https://shafishifa.com/join?t=');
    expect(replies[0].body).toContain('Shafi Shifa · Lab');
    expect(replies[0].body).toContain('شافی شفا · لیبارٹری');
    expect(replies[0].body).not.toContain(WRONG_BRAND);

    const saved = sessions.map.get('923001234567');
    expect(saved).toBeDefined();
    expect(saved?.category).toBe('Lab');
    expect(saved?.link_nonce_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(saved?.opted_out_at).toBeNull();
  });

  it('second JOIN replaces the nonce hash so the previous link dies', async () => {
    const sessions = createInMemorySessionStore();
    const reply = vi.fn(async () => {});

    await handleOnboardingText(
      { from: '923001234567', body: 'JOIN LAB' },
      {
        now: () => t0,
        secret: TEST_SECRET,
        joinBaseUrl: 'https://shafishifa.com/join',
        optOuts: createInMemoryOptOutStore(),
        sessions,
        reply,
      }
    );
    const firstHash = sessions.map.get('923001234567')?.link_nonce_hash;

    await handleOnboardingText(
      { from: '923001234567', body: 'JOIN DOCTOR' },
      {
        now: () => t1,
        secret: TEST_SECRET,
        joinBaseUrl: 'https://shafishifa.com/join',
        optOuts: createInMemoryOptOutStore(),
        sessions,
        reply,
      }
    );
    const second = sessions.map.get('923001234567');
    expect(second?.category).toBe('Doctor');
    expect(second?.link_nonce_hash).not.toBe(firstHash);
  });

  it('STOP sets opted_out_at, clears nonce hash, and sends one bilingual reply', async () => {
    const sessions = createInMemorySessionStore();
    const replies: Array<{ to: string; body: string }> = [];
    const deps = {
      now: () => t0,
      secret: TEST_SECRET,
      joinBaseUrl: 'https://shafishifa.com/join',
      optOuts: createInMemoryOptOutStore(),
      sessions,
      reply: async (to: string, body: string) => {
        replies.push({ to, body });
      },
    };

    await handleOnboardingText({ from: '923001234567', body: 'JOIN PHARMACY' }, deps);
    replies.length = 0;

    const handled = await handleOnboardingText(
      { from: '923001234567', body: 'STOP' },
      { ...deps, now: () => t1 }
    );

    expect(handled).toBe(true);
    expect(replies).toHaveLength(1);
    expect(replies[0].body).toContain('Shafi Shifa');
    expect(replies[0].body).toContain('شافی شفا');

    const saved = sessions.map.get('923001234567');
    expect(saved?.opted_out_at).toBe(t1.toISOString());
    expect(saved?.link_nonce_hash).toBeNull();
  });

  it('replies with Pakistan-only notice for foreign numbers and creates no session', async () => {
    const sessions = createInMemorySessionStore();
    const replies: Array<{ to: string; body: string }> = [];

    const handled = await handleOnboardingText(
      { from: '447700900123', body: 'JOIN LAB' },
      {
        now: () => t0,
        secret: TEST_SECRET,
        joinBaseUrl: 'https://shafishifa.com/join',
        optOuts: createInMemoryOptOutStore(),
        sessions,
        reply: async (to, body) => {
          replies.push({ to, body });
        },
      }
    );

    expect(handled).toBe(true);
    expect(replies).toHaveLength(1);
    expect(replies[0].body).toBe(
      FOREIGN_NUMBER_REPLY
    );
    expect(sessions.map.size).toBe(0);
  });

  it('returns false and sends nothing for unknown text', async () => {
    const sessions = createInMemorySessionStore();
    const reply = vi.fn(async () => {});

    const handled = await handleOnboardingText(
      { from: '923001234567', body: 'Assalam o Alaikum, is the clinic open?' },
      {
        now: () => t0,
        secret: TEST_SECRET,
        joinBaseUrl: 'https://shafishifa.com/join',
        optOuts: createInMemoryOptOutStore(),
        sessions,
        reply,
      }
    );

    expect(handled).toBe(false);
    expect(reply).not.toHaveBeenCalled();
    expect(sessions.map.size).toBe(0);
  });
});

describe('validateProviderDetails', () => {
  const baseCommon = {
    node_id: 1,
    contact_person: 'Contact Person',
    address: 'Main GT Road, Gujranwala',
    consent_public: true,
  };

  it('validates each category and maps blank optional fields to null', () => {
    const doctor = validateProviderDetails('Doctor', {
      ...baseCommon,
      full_name: 'Clinic Physician',
      pmdc_number: '12345-P',
      gender: 'female',
      department_slug: 'internal-medicine-adult-care',
      clinic_name: 'City Clinic',
      fee_pkr: '',
      timings: '   ',
      unknown_extra_key: 'should be stripped',
    });
    expect(doctor.ok).toBe(true);
    if (doctor.ok) {
      expect(doctor.entityName).toBe('Clinic Physician');
      expect(doctor.licenceId).toBe('12345-P');
      expect(doctor.nodeId).toBe(1);
      expect(doctor.details.fee_pkr).toBeNull();
      expect(doctor.details.timings).toBeNull();
      expect(doctor.details.specialty).toBeNull();
      expect(doctor.details.experience_years).toBeNull();
      expect(doctor.details.gender).toBe('female');
      expect('is_female_doctor' in doctor.details).toBe(false);
      expect('unknown_extra_key' in doctor.details).toBe(false);
    }

    const lab = validateProviderDetails('Lab', {
      ...baseCommon,
      lab_name: 'Central Diagnostics',
      phc_registration_number: 'PHC-GRW-101',
      home_sample_collection: true,
      tests_offered: 'CBC, HbA1c',
    });
    expect(lab.ok).toBe(true);
    if (lab.ok) {
      expect(lab.entityName).toBe('Central Diagnostics');
      expect(lab.licenceId).toBe('PHC-GRW-101');
      expect(lab.details.home_sample_collection).toBe(true);
    }

    const pharmacy = validateProviderDetails('Pharmacy_HBCS', {
      ...baseCommon,
      pharmacy_name: 'Town Pharmacy',
      drug_sale_licence_number: 'DSL-99/2026',
      cold_chain_available: true,
    });
    expect(pharmacy.ok).toBe(true);
    if (pharmacy.ok) {
      expect(pharmacy.entityName).toBe('Town Pharmacy');
      expect(pharmacy.licenceId).toBe('DSL-99/2026');
      expect(pharmacy.details.cold_chain_available).toBe(true);
      expect(pharmacy.details.home_delivery).toBeNull();
    }

    const dealer = validateProviderDetails('Device_Dealer', {
      ...baseCommon,
      business_name: 'Surgical Supplies Co',
      drap_establishment_licence_number: 'DRAP/EL-445',
      repair_service: false,
    });
    expect(dealer.ok).toBe(true);
    if (dealer.ok) {
      expect(dealer.entityName).toBe('Surgical Supplies Co');
      expect(dealer.licenceId).toBe('DRAP/EL-445');
      expect(dealer.details.repair_service).toBe(false);
      expect(dealer.details.device_categories).toBeNull();
    }
  });

  it('rejects Wazirabad node 25 with COMING_LATER_TEXT', () => {
    const res = validateProviderDetails('Lab', {
      ...baseCommon,
      node_id: 25,
      lab_name: 'North Lab',
      phc_registration_number: 'PHC-25',
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      const nodeErr = errorsOf(res).find((e) => e.field === 'node_id');
      expect(nodeErr).toEqual({
        field: 'node_id',
        en: COMING_LATER_TEXT.notice.en,
        ur: COMING_LATER_TEXT.notice.ur,
      });
    }
  });

  it('requires consent_public === true and ensures every error has en and ur', () => {
    const categories: ProviderCategory[] = [
      'Doctor',
      'Lab',
      'Pharmacy_HBCS',
      'Device_Dealer',
    ];
    for (const cat of categories) {
      const res = validateProviderDetails(cat, { node_id: 1, fee_pkr: 0 });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(errorsOf(res).some((e) => e.field === 'consent_public')).toBe(true);
        for (const err of errorsOf(res)) {
          expect(err.en.trim().length).toBeGreaterThan(0);
          expect(err.ur.trim().length).toBeGreaterThan(0);
          expect(err.en.toLowerCase()).not.toContain('verified');
          expect(err.ur).not.toContain(WRONG_BRAND);
        }
      }
    }
  });
});

describe('mountJoinApi', () => {
  const servers: http.Server[] = [];

  afterEach(async () => {
    while (servers.length > 0) {
      const srv = servers.pop()!;
      await new Promise<void>((resolve) => srv.close(() => resolve()));
    }
  });

  async function startTestServer(app: express.Express): Promise<string> {
    const server = http.createServer(app);
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    return `http://127.0.0.1:${addr.port}`;
  }

  it('enforces single-use token, token-bound phone, and handles insert failure honestly', async () => {
    const now = new Date('2026-12-10T10:00:00.000Z');
    const minted = mintJoinToken({
      phone: '923001234567',
      category: 'Lab',
      now,
      secret: TEST_SECRET,
    });

    const sessions = createInMemorySessionStore([
      {
        phone_normalized: '923001234567',
        category: 'Lab',
        link_nonce_hash: minted.nonceHash,
        link_expires_at: minted.expiresAt.toISOString(),
        window_opened_at: now.toISOString(),
        opted_out_at: null,
        last_queue_id: null,
        updated_at: now.toISOString(),
      },
    ]);

    const insertedRows: HbcsQueueInsertRow[] = [];
    let shouldFailInsert = true;
    const whatsappReplies: Array<{ to: string; body: string }> = [];
    const adminAlerts: string[] = [];

    const app = express();
    mountJoinApi(
      app,
      { rosterServices: null } as any,
      {
        secret: TEST_SECRET,
        sessions,
        now: () => new Date('2026-12-10T11:00:00.000Z'),
        rateLimiter: (_req, _res, next) => next(),
        insertQueueRow: async (row) => {
          if (shouldFailInsert) {
            throw new Error('DB connection reset');
          }
          insertedRows.push(row);
          return { id: '12345678-aaaa-bbbb-cccc-1234567890ab' };
        },
        replyWhatsApp: async (to, body) => {
          whatsappReplies.push({ to, body });
        },
        sendAdminAlert: async ({ text }) => {
          adminAlerts.push(text);
        },
      }
    );

    const baseUrl = await startTestServer(app);

    const sessionRes = await fetch(
      `${baseUrl}/api/join/session?t=${encodeURIComponent(minted.token)}`
    );
    expect(sessionRes.status).toBe(200);
    expect(sessionRes.headers.get('cache-control')).toBe('no-store');
    const sessionBody = await sessionRes.json();
    expect(sessionBody.category).toBe('Lab');
    expect(sessionBody.phoneMasked).not.toContain('923001234567');
    expect(sessionBody.phoneMasked).toContain('***');

    const submitPayload = {
      t: minted.token,
      fields: {
        node_id: 1,
        contact_person: 'Lab Manager',
        address: 'Model Town, Gujranwala',
        consent_public: true,
        lab_name: 'Model Diagnostics',
        phc_registration_number: 'PHC-001',
        contact_whatsapp: '923999999999',
      },
    };

    const failedRes = await fetch(`${baseUrl}/api/join/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(submitPayload), }); expect(failedRes.status).toBe(502); const failedBody = await failedRes.json(); expect(failedBody.ref).toBeUndefined(); expect(sessions.map.get('923001234567')?.link_nonce_hash).toBe(minted.nonceHash); expect(whatsappReplies).toHaveLength(0);  shouldFailInsert = false; const okRes = await fetch(`${baseUrl}/api/join/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submitPayload),
    });
    expect(okRes.status).toBe(201);
    const okBody = await okRes.json();
    expect(okBody).toEqual({
      ref: '12345678',
      status: 'Pending_HBCS_Audit',
    });

    expect(insertedRows).toHaveLength(1);
    expect(insertedRows[0].contact_whatsapp).toBe('923001234567');
    expect(insertedRows[0].source).toBe('whatsapp');
    expect(insertedRows[0].consent_text_version).toBe('wa-2026-12');
    expect(insertedRows[0].cold_chain_available).toBe(false);
    expect('contact_whatsapp' in insertedRows[0].details).toBe(false);

    expect(whatsappReplies).toHaveLength(1);
    expect(whatsappReplies[0].to).toBe('923001234567');
    expect(whatsappReplies[0].body).toContain('ref 12345678');

    expect(adminAlerts).toHaveLength(1);
    expect(adminAlerts[0]).not.toContain('923001234567');
    expect(adminAlerts[0]).toContain('Model Diagnostics');

    const reusedGet = await fetch(
      `${baseUrl}/api/join/session?t=${encodeURIComponent(minted.token)}`
    );
    expect(reusedGet.status).toBe(410);
    const reusedPost = await fetch(`${baseUrl}/api/join/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(submitPayload), }); expect(reusedPost.status).toBe(410); });  it('returns 410 when session has opted_out_at set', async () => { const now = new Date('2026-12-10T10:00:00.000Z'); const minted = mintJoinToken({ phone: '923001234567', category: 'Doctor', now, secret: TEST_SECRET, });  const sessions = createInMemorySessionStore([ { phone_normalized: '923001234567', category: 'Doctor', link_nonce_hash: minted.nonceHash, link_expires_at: minted.expiresAt.toISOString(), window_opened_at: now.toISOString(), opted_out_at: '2026-12-10T10:05:00.000Z', last_queue_id: null, updated_at: '2026-12-10T10:05:00.000Z', }, ]);  const app = express(); mountJoinApi( app, { rosterServices: null } as any, { secret: TEST_SECRET, sessions, now: () => new Date('2026-12-10T10:10:00.000Z'), rateLimiter: (_req, _res, next) => next(), insertQueueRow: async () => ({ id: 'unused' }), } );  const baseUrl = await startTestServer(app); const res = await fetch( `${baseUrl}/api/join/session?t=${encodeURIComponent(minted.token)}` ); expect(res.status).toBe(410); });  it('treats an empty or short secret as switched off (503), without crashing the server', async () => { for (const secret of ['', 'too-short-secret']) {
  const offApp = express(); mountJoinApi(offApp, { rosterServices: null } as any, { secret, rateLimiter: (_req, _res, next) => next(), }); const baseUrl = await startTestServer(offApp); const res = await fetch(`${baseUrl}/api/join/session?t=anything`);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: 'Provider sign-up by WhatsApp is not switched on yet. Nothing was saved.',
    });
  } });

  it('refuses a body over 32 kb with 413', async () => {
    const app = express();
    app.use(express.json({ limit: '1mb' }));
    mountJoinApi(app, { rosterServices: null } as any, {
      secret: TEST_SECRET,
      sessions: createInMemorySessionStore(),
      rateLimiter: (_req, _res, next) => next(),
      insertQueueRow: async () => ({ id: 'unused' }),
    });
    const baseUrl = await startTestServer(app);
    const res = await fetch(`${baseUrl}/api/join/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ t: 'x', fields: { address: 'a'.repeat(40_000) } }),
    });
    expect(res.status).toBe(413);
  });
});

describe('processWhatsAppIncomingMessage fallback', () => {
  it('stores nothing at all (rule R11)', async () => {
    const setMock = vi.fn(async () => {});
    const collection = vi.fn(() => ({ doc: () => ({ set: setMock }) }));
    await processWhatsAppIncomingMessage({ collection } as any, {
      entry: [{ changes: [{ value: { messages: [{ from: '923001234567', type: 'text', text: { body: 'Sensitive message text' } }] } }] }],
    });
    expect(collection).not.toHaveBeenCalled();
    expect(setMock).not.toHaveBeenCalled();
  });
});

describe('doctor fields for the Honeybee certificate', () => {
  const doctorBase = {
    node_id: 2,
    contact_person: 'Front desk',
    address: 'Model Town, Gujranwala',
    consent_public: true,
    full_name: 'Test Doctor',
    pmdc_number: '12345-P',
    clinic_name: 'Test Clinic',
  };

  it('requires gender and a known department', () => {
    const res = validateProviderDetails('Doctor', { ...doctorBase, department_slug: 'not-a-department' });
    const fields = errorsOf(res).map((e) => e.field);
    expect(fields).toContain('gender');
    expect(fields).toContain('department_slug');
  });

  it('keeps fee_pkr 0 out (must be 1 to 100000) and blank fee as null', () => {
    const zero = validateProviderDetails('Doctor', { ...doctorBase, gender: 'male', department_slug: 'internal-medicine-adult-care', fee_pkr: 0 });
    expect(errorsOf(zero).map((e) => e.field)).toContain('fee_pkr');
    const blank = validateProviderDetails('Doctor', { ...doctorBase, gender: 'male', department_slug: 'internal-medicine-adult-care' });
    expect(blank.ok).toBe(true);
    if (blank.ok) expect(blank.details.fee_pkr).toBeNull();
  });

  it('every field label has English and Urdu, and none says verified', () => {
    for (const specs of Object.values(PROVIDER_FIELD_SPECS)) {
      for (const f of specs) {
        expect(f.label.en.length).toBeGreaterThan(0);
        expect(f.label.ur.length).toBeGreaterThan(0);
        expect(`${f.label.en} ${f.hint?.en ?? ''}`.toLowerCase()).not.toContain('verified');
      }
    }
  });
});
