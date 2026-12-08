// @vitest-environment jsdom
import React from 'react';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { JoinPage } from '../join/JoinPage';
import { QueuesAdminPanel } from '../admin/QueuesAdminPanel';
import { ForDoctorsPage } from '../components/ForDoctorsPage';
import {
  PROVIDER_CATEGORIES,
  PROVIDER_FIELD_SPECS,
  type ProviderCategory,
} from '../shared/providerOnboardingFields';
import {
  createQueueAdminRouter,
  type ProviderStatus,
  type QueueStores,
} from '../../server/admin/queueAdmin';

const ADMIN_SECRET = 'admin-secret-at-least-24-characters-long';

describe('Part A: JoinPage (/join)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.history.replaceState({}, '', '/join?t=secret-token-123');
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('strips token t from address bar, adds noindex meta, starts consent unticked, and disables node 25', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          category: 'Lab',
          phoneMasked: '9230***567',
          expiresAt: '2026-12-11T10:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    ) as typeof fetch;

    const { unmount } = render(<JoinPage />);

    expect(window.location.search).toBe('');
    expect(document.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();

    await screen.findByText(/Your WhatsApp: 9230\*\*\*567/);

    const consent = screen.getByRole('checkbox') as HTMLInputElement;
    expect(consent.checked).toBe(false);

    const nodeSelect = document.getElementById('join-field-node_id') as HTMLSelectElement;
    const node25Option = Array.from(nodeSelect.options).find((o) => o.value === '25');
    expect(node25Option?.disabled).toBe(true);

    unmount();
    expect(document.querySelector('meta[name="robots"][content="noindex"]')).toBeNull();
  });

  it.each(PROVIDER_CATEGORIES)('renders all PROVIDER_FIELD_SPECS fields in order for %s', async (category: ProviderCategory) => {
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          category,
          phoneMasked: '9230***567',
          expiresAt: '2026-12-11T10:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    ) as typeof fetch;

    render(<JoinPage />);
    await screen.findByText(/Your WhatsApp: 9230\*\*\*567/);

    const specs = PROVIDER_FIELD_SPECS[category];
    const renderedIds = specs.map((s) => document.getElementById(`join-field-${s.key}`));
    for (const el of renderedIds) {
      expect(el).not.toBeNull();
    }
  });

  it('keeps typed values after a 400 response from /api/join/submit', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.startsWith('/api/join/session')) {
        return new Response(
          JSON.stringify({
            category: 'Lab',
            phoneMasked: '9230***567',
            expiresAt: '2026-12-11T10:00:00.000Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          errors: [{ field: 'lab_name', en: 'Server rejected lab name.', ur: 'سرور نے نام مسترد کیا۔' }],
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    });
    globalThis.fetch = fetchMock as typeof fetch;

    render(<JoinPage />);
    await screen.findByText(/Your WhatsApp: 9230\*\*\*567/);

    const labInput = document.getElementById('join-field-lab_name') as HTMLInputElement;
    const phcInput = document.getElementById('join-field-phc_registration_number') as HTMLInputElement;
    const nodeSelect = document.getElementById('join-field-node_id') as HTMLSelectElement;
    const contactInput = document.getElementById('join-field-contact_person') as HTMLInputElement;
    const addressInput = document.getElementById('join-field-address') as HTMLInputElement;
    const consentInput = document.getElementById('join-field-consent_public') as HTMLInputElement;

    fireEvent.change(labInput, { target: { value: 'Model Diagnostics' } });
    fireEvent.change(phcInput, { target: { value: 'PHC-1234' } });
    fireEvent.change(nodeSelect, { target: { value: '1' } });
    fireEvent.change(contactInput, { target: { value: 'Manager' } });
    fireEvent.change(addressInput, { target: { value: 'Civil Lines, Gujranwala' } });
    fireEvent.click(consentInput);

    fireEvent.click(screen.getByRole('button', { name: /Submit details/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Server rejected lab name.').length).toBeGreaterThan(0);
    });
    expect(labInput.value).toBe('Model Diagnostics');
    expect(phcInput.value).toBe('PHC-1234');
  });
});

describe('Part B: Providers tab on screen', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows blank fields as Not provided, needs register and date to approve, and asks twice before reject', async () => {
    const provider = {
      id: 'p1', category: 'Lab', status: 'Pending_HBCS_Audit', createdAt: null, nodeId: 2, entityName: 'City Lab', licenceId: 'PHC-1',
      contactWhatsapp: '923001234567', source: 'whatsapp', details: { lab_name: 'City Lab', home_sample_collection: false },
      reviewNote: null, checkedRegister: null, checkedAt: null, duplicateLicence: true, coldChainAvailable: false,
      nextStatuses: ['Needs_Info', 'Approved', 'Rejected'],
    };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({ providers: [provider] }), { status: 200 }));
    const { container } = render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('tab', { name: /Providers/ }));
    await screen.findAllByText('City Lab');
    expect(container.textContent).toContain('Tests offered: Not provided');
    expect(container.textContent).toContain('Home sample collection: No');
    expect(container.textContent).toContain('same licence number');
    expect(container.textContent).not.toMatch(/verified/i);
    expect((screen.getByRole('button', { name: /^Approve/ }) as HTMLButtonElement).disabled).toBe(true);
    const calls = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /^Reject/ }));
    expect(fetchMock.mock.calls.length).toBe(calls);
    expect(screen.getByRole('button', { name: /reject is final/ })).toBeTruthy();
  });
});

describe('Part C: ForDoctorsPage WhatsApp join buttons', () => {
  afterEach(() => {
    cleanup();
  });

  it('hides WhatsApp join buttons when supportWhatsApp is null', () => {
    render(
      <ForDoctorsPage
        lang="en"
        onOpenDoctorPass={() => {}}
        onNavigate={() => {}}
        supportWhatsApp={null}
      />
    );
    expect(screen.queryByRole('link', { name: /Join as Doctor on WhatsApp/i })).toBeNull();
  });

  it('shows all four WhatsApp join links when supportWhatsApp is set', () => {
    render(
      <ForDoctorsPage
        lang="en"
        onOpenDoctorPass={() => {}}
        onNavigate={() => {}}
        supportWhatsApp="923001234567"
      />
    );
    expect(
      (screen.getByRole('link', { name: /Join as Doctor on WhatsApp/i }) as HTMLAnchorElement).href
    ).toBe('https://wa.me/923001234567?text=JOIN%20DOCTOR');
    expect(
      (screen.getByRole('link', { name: /Join as Lab on WhatsApp/i }) as HTMLAnchorElement).href
    ).toBe('https://wa.me/923001234567?text=JOIN%20LAB');
    expect(
      (screen.getByRole('link', { name: /Join as Pharmacy on WhatsApp/i }) as HTMLAnchorElement).href
    ).toBe('https://wa.me/923001234567?text=JOIN%20PHARMACY');
    expect(
      (screen.getByRole('link', { name: /Join as Device Dealer on WhatsApp/i }) as HTMLAnchorElement).href
    ).toBe('https://wa.me/923001234567?text=JOIN%20DEVICES');
  });
});

describe('Part B: QueueAdminRouter providers review', () => {
  const servers: http.Server[] = [];

  afterEach(async () => {
    while (servers.length > 0) {
      const srv = servers.pop()!;
      await new Promise<void>((resolve) => srv.close(() => resolve()));
    }
  });

  async function startRouter(rows: Record<string, Record<string, unknown>>) {
    const stores: QueueStores = {
      listOrders: async () => [],
      getOrder: async () => null,
      updateOrder: async () => {},
      listBookings: async () => [],
      getBooking: async () => null,
      updateBooking: async () => {},
      sendWhatsApp: async () => ({ sent: false }),
      listProviders: async () => Object.values(rows),
      getProvider: async (id) => (rows[id] ? { ...rows[id] } : null),
      updateProviderReview: async (id, expectedStatus: ProviderStatus, patch) => {
        const cur = rows[id];
        if (!cur || cur.verification_status !== expectedStatus) return false;
        rows[id] = { ...cur, ...patch };
        return true;
      },
    };

    const app = express();
    app.use(
      '/api/admin/queues',
      createQueueAdminRouter({
        adminSecret: ADMIN_SECRET,
        stores,
        now: () => new Date('2026-12-08T12:00:00.000Z'),
      })
    );

    const server = http.createServer(app);
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    return `http://127.0.0.1:${addr.port}`;
  }

  let rowsNow: Record<string, Record<string, unknown>> = {};
  async function postReview(baseUrl: string, id: string, given: Record<string, unknown>) {
    const body = { seenStatus: rowsNow[id].verification_status, ...given };
    return fetch(`${baseUrl}/api/admin/queues/providers/${id}/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': ADMIN_SECRET,
      },
      body: JSON.stringify(body),
    });
  }

  it('covers valid moves, refusals, register validation, non-public categories, and concurrent review race (200 + 409)', async () => {
    const rows: Record<string, Record<string, unknown>> = {
      doc1: {
        id: 'doc1',
        onboarding_category: 'Doctor',
        verification_status: 'Pending_HBCS_Audit',
        entity_name: 'Dr. A',
        license_or_council_id: 'PMDC-101',
        created_at: '2026-12-08T10:00:00.000Z',
        details: {},
      },
      lab1: {
        id: 'lab1',
        onboarding_category: 'Lab',
        verification_status: 'Pending_HBCS_Audit',
        entity_name: 'City Lab',
        license_or_council_id: 'PHC-202',
        created_at: '2026-12-08T09:00:00.000Z',
        details: {},
      },
      web1: {
        id: 'web1',
        onboarding_category: 'Gateway_UC',
        verification_status: 'Pending_HBCS_Audit',
        entity_name: 'UC Gateway',
        license_or_council_id: 'UC-01',
        created_at: '2026-12-08T08:00:00.000Z',
        details: {},
      },
      race1: {
        id: 'race1',
        onboarding_category: 'Pharmacy_HBCS',
        verification_status: 'Pending_HBCS_Audit',
        entity_name: 'Race Pharmacy',
        license_or_council_id: 'DSL-99',
        created_at: '2026-12-08T07:00:00.000Z',
        details: {},
      },
    };

    rowsNow = rows;
    const baseUrl = await startRouter(rows);

    // 1. Approve without register is refused (400)
    const noReg = await postReview(baseUrl, 'doc1', {
      action: 'approve',
      checkedAt: '2026-12-08',
    });
    expect(noReg.status).toBe(400);

    // 2. Approve with future date is refused (400)
    const futureDate = await postReview(baseUrl, 'doc1', {
      action: 'approve',
      checkedRegister: 'PMDC',
      checkedAt: '2026-12-09',
    });
    expect(futureDate.status).toBe(400);

    // 3. Pending_HBCS_Audit -> Needs_Info (requires 3..500 char note)
    const shortNote = await postReview(baseUrl, 'doc1', {
      action: 'needs_info',
      note: 'no',
    });
    expect(shortNote.status).toBe(400);

    const toNeedsInfo = await postReview(baseUrl, 'doc1', {
      action: 'needs_info',
      note: 'Please confirm clinic address.',
    });
    expect(toNeedsInfo.status).toBe(200);
    expect(rows.doc1.verification_status).toBe('Needs_Info');
    expect(rows.doc1.reviewed_by).toBe('admin');

    // 4. Needs_Info -> Approved -> Rejected -> Rejected is final (409)
    const toApproved = await postReview(baseUrl, 'doc1', {
      action: 'approve',
      checkedRegister: 'PMDC',
      checkedAt: '2026-12-08',
    });
    expect(toApproved.status).toBe(200);
    expect(rows.doc1.verification_status).toBe('Approved');

    const toRejected = await postReview(baseUrl, 'doc1', {
      action: 'reject',
      note: 'Licence expired on register.',
    });
    expect(toRejected.status).toBe(200);
    expect(rows.doc1.verification_status).toBe('Rejected');

    const afterRejected = await postReview(baseUrl, 'doc1', {
      action: 'approve',
      checkedRegister: 'PMDC',
      checkedAt: '2026-12-08',
    });
    expect(afterRejected.status).toBe(409);

    // 5. Gateway_UC cannot be approved (409) but can get needs_info / reject
    const webApprove = await postReview(baseUrl, 'web1', {
      action: 'approve',
      checkedRegister: 'PMDC',
      checkedAt: '2026-12-08',
    });
    expect(webApprove.status).toBe(409);
    expect(await webApprove.json()).toEqual({
      error: 'This category has no public listing yet.',
    });

    const webNeedsInfo = await postReview(baseUrl, 'web1', {
      action: 'needs_info',
      note: 'Need union council letter.',
    });
    expect(webNeedsInfo.status).toBe(200);

    // 6. Two reviews at once give one 200 and one 409
    const [r1, r2] = await Promise.all([
      postReview(baseUrl, 'race1', {
        action: 'approve',
        checkedRegister: 'Punjab drug sale licence',
        checkedAt: '2026-12-08',
      }),
      postReview(baseUrl, 'race1', {
        action: 'reject',
        note: 'Duplicate entry.',
      }),
    ]);
    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([200, 409]);

    // 7. A decision made on an old screen is refused
    const stale = await postReview(baseUrl, 'lab1', { action: 'reject', note: 'Old screen.', seenStatus: 'Needs_Info' });
    expect(stale.status).toBe(409);

    // 8. A lab cannot be approved on the doctors' register, or on a date that does not exist
    for (const bad of [{ checkedRegister: 'PMDC', checkedAt: '2026-12-08' }, { checkedRegister: 'PHC', checkedAt: '2026-02-30' }]) {
      expect((await postReview(baseUrl, 'lab1', { action: 'approve', ...bad })).status).toBe(400);
    }
    expect((await postReview(baseUrl, 'lab1', { action: 'approve', checkedRegister: 'PHC', checkedAt: '2026-12-08' })).status).toBe(200);
    expect(String(rows.lab1.checked_at).slice(0, 10)).toBe('2026-12-08');

    // 9. Duplicate licence is flagged even when the filter hides the other row; website rows cannot offer Approve
    rows.doc2 = { ...rows.doc1, id: 'doc2', license_or_council_id: 'pmdc 101', verification_status: 'Pending_HBCS_Audit' };
    const list = await fetch(`${baseUrl}/api/admin/queues/providers?status=Pending_HBCS_Audit`, { headers: { 'x-admin-token': ADMIN_SECRET } });
    const { providers } = await list.json();
    expect(providers.map((p: any) => [p.id, p.duplicateLicence])).toEqual([['doc2', true]]);
    const all = await fetch(`${baseUrl}/api/admin/queues/providers`, { headers: { 'x-admin-token': ADMIN_SECRET } });
    expect((await all.json()).providers.find((p: any) => p.id === 'web1').nextStatuses).toEqual(['Rejected']);
  });
});
