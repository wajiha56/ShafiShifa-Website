// A provider sign-up that was not saved must say so, never show a confirmation ID.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { OnboardingWizard } from '../honeycomb/OnboardingWizards';
import { HONEYCOMB_36_NODES, COMING_LATER_TEHSILS } from '../data/honeycombNodes';
import { submitHbcsOnboarding } from '../lib/supabaseClient';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function fillAndSubmit(container: HTMLElement) {
  fireEvent.change(container.querySelector('#entity-Pharmacy_HBCS')!, { target: { value: 'Test Pharmacy' } });
  fireEvent.change(container.querySelector('#lic-Pharmacy_HBCS')!, { target: { value: 'LIC-1' } });
  fireEvent.change(screen.getByPlaceholderText('923001234567'), { target: { value: '923001112222' } });
  fireEvent.submit(container.querySelector('form')!);
}

function renderWizard() {
  return render(
    <OnboardingWizard mode="Pharmacy_HBCS" nodes={HONEYCOMB_36_NODES} selectedNodeId={1} onSelectNode={() => {}} lang="en" />
  );
}

describe('Provider sign-up honesty', () => {
  it('shows "NOT saved" and no confirmation ID when the server could not save', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes('/api/onboarding')
          ? json({ error: 'Provider sign-up is not switched on yet. Your details were not saved.' }, 503)
          : json({ ok: true }, 200)
      )
    );
    const { container } = renderWizard();
    fillAndSubmit(container);
    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/NOT saved/);
    });
    expect(screen.queryByText(/Submitted to Honeybee Code Studio Audit Queue/i)).toBeNull();
    expect(container.textContent).not.toMatch(/HBCS-/);
  });

  it('shows the confirmation only with the ID of the saved row', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes('/api/onboarding')
          ? json({ mode: 'live', record: [{ id: 'row-77', created_at: '2026-12-06T00:00:00Z', verification_status: 'Pending_HBCS_Audit' }] }, 201)
          : json({ ok: true }, 200)
      )
    );
    const { container } = renderWizard();
    fillAndSubmit(container);
    await waitFor(() => {
      expect(screen.getByText(/Submitted to Honeybee Code Studio Audit Queue/i)).toBeTruthy();
    });
    expect(container.textContent).toMatch(/ID: row-77/);
    expect(container.textContent).not.toMatch(/Sample/i);
  });

  it('refuses nodes outside the pilot without calling the server', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const outside = HONEYCOMB_36_NODES.find((n) => COMING_LATER_TEHSILS.has(n.tehsil))!;
    await expect(
      submitHbcsOnboarding({
        onboarding_category: 'Pharmacy_HBCS',
        node_id: outside.node_id,
        entity_name: 'X',
        contact_whatsapp: '923001112222',
        license_or_council_id: 'L',
        cold_chain_available: false,
        hbcs_sync_ready: false,
      })
    ).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
