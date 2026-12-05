import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import {
  HONEYCOMB_36_NODES,
  buildSampleTop6,
  buildWhatsAppShareUrl,
} from '../data/honeycombNodes';
import { HoneycombHub } from '../honeycomb/HoneycombHub';

const MISSPELLED_URDU_BRAND = '\u0634\u0641\u06CC\u0639';

describe('Shafi Shifa 36-Node Honeycomb Hub (UI & Data)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/api/home-shifa')) {
          return new Response(
            JSON.stringify({
              mode: 'live', // a booking the server really saved; only those get a ticket
              status: 'Home Shifa Dispatch Requested',
              booking: [
                {
                  id: 'HS-TEST-101',
                  node_id: 1,
                  service_type: 'Home Nursing & IV Drip',
                  preferred_slot: 'Today · 4:00 PM – 6:00 PM',
                  created_at: '2026-12-05T10:00:00.000Z',
                },
              ],
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defines all 36 unique Gujranwala Division nodes with bilingual names and canonical Urdu branding', () => {
    expect(HONEYCOMB_36_NODES).toHaveLength(36);
    const ids = new Set(HONEYCOMB_36_NODES.map((n) => n.node_id));
    expect(ids.size).toBe(36);
    expect(Math.min(...ids)).toBe(1);
    expect(Math.max(...ids)).toBe(36);

    const tehsils = new Set(HONEYCOMB_36_NODES.map((n) => n.tehsil));
    expect(tehsils).toEqual(
      new Set(['Gujranwala City', 'Gujranwala Saddar', 'Kamoke', 'Wazirabad', 'Nowshera Virkan'])
    );

    const serialized = JSON.stringify(HONEYCOMB_36_NODES);
    expect(/[\u0900-\u097F]/.test(serialized)).toBe(false);
    expect(serialized).not.toContain(MISSPELLED_URDU_BRAND);
  });

  it('builds strict Top 6 specialists and Top 6 facilities with safe wa.me share URLs', () => {
    const sample = buildSampleTop6(1, 'Cardiology');
    expect(sample.specialists).toHaveLength(6);
    expect(sample.facilities).toHaveLength(6);
    expect(sample.specialists.every((s) => s.entity_type === 'Specialist')).toBe(true);
    expect(sample.facilities.every((f) => f.entity_type === 'Facility')).toBe(true);

    const url = buildWhatsAppShareUrl('Shafi Shifa Node 1 Booking');
    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
  });

  it('renders all 6 mobile-first tabs and shows Offline / Sample Mode badge when Supabase is not configured', () => {
    render(<HoneycombHub lang="en" />);

    expect(screen.getByTestId('supabase-mode-badge').textContent).toMatch(/Offline \/ Sample Mode/i);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(6);
    expect(screen.getByRole('tab', { name: /AI Triage/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Home Shifa/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Top 6 Matchmaker/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /36-Node UC/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Allied Health/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Pharmacy HBCS/i })).toBeTruthy();
  });

  it('renders strictly Top 6 Specialists and Top 6 Facilities in Tab 3 with Sample Only badges and WhatsApp links', async () => {
    render(<HoneycombHub lang="en" initialTab="matchmaker" />);

    await waitFor(() => {
      expect(screen.getByTestId('top6-specialists-list')).toBeTruthy();
      expect(screen.getByTestId('top6-facilities-list')).toBeTruthy();
    });

    const specList = screen.getByTestId('top6-specialists-list');
    const facList = screen.getByTestId('top6-facilities-list');

    const specWaLinks = within(specList)
      .getAllByRole('link')
      .filter((el) => el.getAttribute('href')?.startsWith('https://wa.me/?text='));
    const facWaLinks = within(facList)
      .getAllByRole('link')
      .filter((el) => el.getAttribute('href')?.startsWith('https://wa.me/?text='));

    expect(specWaLinks).toHaveLength(6);
    expect(facWaLinks).toHaveLength(6);
    expect(screen.getByText(/Sample Only — Verification Pending/i)).toBeTruthy();
  });

  it('dispatches a Home Shifa at-home care booking in Tab 2 and produces a WhatsApp share ticket', async () => {
    render(<HoneycombHub lang="en" initialTab="home-shifa" />);

    const phoneInput = screen.getByPlaceholderText(/0300-1234567/i);
    fireEvent.change(phoneInput, { target: { value: '0300-5551234' } });

    const submitBtn = screen.getByRole('button', { name: /Request Home Shifa Dispatch Token/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      const statusCard = screen.getByRole('status');
      expect(statusCard.textContent).toContain('Home Shifa Dispatch Token Issued');
    });

    const waLink = screen.getByRole('link', { name: /Book & Confirm via WhatsApp/i });
    expect(waLink.getAttribute('href')?.startsWith('https://wa.me/?text=')).toBe(true);
  });

  it('renders RTL Nastaliq Urdu layout cleanly with canonical شافی شفا branding', () => {
    const { container } = render(<HoneycombHub lang="ur" />);
    const section = container.querySelector('#honeycomb-hub');
    expect(section?.getAttribute('dir')).toBe('rtl');
    expect(container.textContent).toContain('شافی شفا');
    expect(container.textContent).not.toContain(MISSPELLED_URDU_BRAND);
  });
});
