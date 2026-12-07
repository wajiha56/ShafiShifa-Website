import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

const addDoc = vi.fn();
vi.mock('../lib/firebase', () => ({
  auth: { currentUser: null },
  getAuthUser: () => Promise.resolve(null),
  onAuthChange: (cb: (u: null) => void) => {
    cb(null);
    return () => {};
  },
  addRecord: (...args: unknown[]) => addDoc(...args),
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
  handleFirestoreError: vi.fn(),
  OperationType: {},
}));

import { App } from '../App';

beforeEach(() => {
  window.history.pushState({}, '', '/');
  globalThis.fetch = vi.fn(() => Promise.resolve(new Response('{}'))) as any;
  window.scrollTo = vi.fn() as any;
  addDoc.mockReset();
});
afterEach(cleanup);

/** Sections below the first screen load in their own chunks, so wait until every skeleton has been replaced. */
async function renderReady() {
  const r = render(<App />);
  await waitFor(() => expect(screen.queryAllByTestId('lazy-skeleton')).toHaveLength(0), { timeout: 12000 });
  return r;
}

describe('App', () => {
  // The first render compiles every lazy chunk, so it gets more time than the tests after it.
  it('renders the home page without crashing', async () => {
    await renderReady();
    expect(screen.getAllByRole('button', { name: /Issue Civilian Pass/i }).length).toBeGreaterThan(0);
  }, 15000);

  it('prints the home page as six editions, 1854 to today, with the colour comic', async () => {
    await renderReady();
    const ids = Array.from(document.querySelectorAll('[data-edition]')).map((el) => el.getAttribute('data-edition'));
    expect(ids).toEqual(['1854', '1893', '1934', '1947', '1975', 'today']);
    expect(document.querySelector('#edition-1934 #gama-comic')).toBeTruthy();
    // every existing section is still on the page
    for (const id of ['hero-corridor', 'departments', 'heritage', 'gateways', 'shafi-farm', 'nodes', 'passes']) {
      expect(document.getElementById(id)).toBeTruthy();
    }
  });

  it('lays out the care view in the agreed order, and every menu target is a real section', async () => {
    await renderReady();
    const order = ['triage-search', 'seasonal-notice', 'hero-corridor', 'doctors-live-24x7', 'departments', 'nodes', 'gateways', 'shafi-farm', 'calculators', 'passes'];
    const els = order.map((id) => {
      const el = document.getElementById(id);
      expect(el, id).toBeTruthy();
      return el!;
    });
    for (let i = 1; i < els.length; i++) {
      // each section comes after the one before it in the page
      expect(els[i - 1].compareDocumentPosition(els[i]) & Node.DOCUMENT_POSITION_FOLLOWING, `${order[i - 1]} before ${order[i]}`).toBeTruthy();
    }
    // the sidebar's targets (src/components/Header.tsx) all exist
    for (const id of ['triage-search', 'departments', 'nodes', 'gateways', 'shafi-farm', 'calculators', 'heritage', 'info-gazette']) {
      expect(document.getElementById(id), id).toBeTruthy();
    }
  });

  it('sends the Sign of the Bee and Prism & Hive to Honey Bee Code Studio', async () => {
    await renderReady();
    expect(document.getElementById('bee-sign')).toBeNull();
    expect(document.getElementById('ten-dimensions')).toBeNull();
    const card = document.querySelector('#sign-of-the-bee a')!;
    expect(card.getAttribute('href')).toBe('https://www.honeybeecodestudio.com/sign-of-the-bee');
    expect(card.getAttribute('rel')).toContain('noopener');
    expect(card.closest('[data-view="heritage"]')).toBeTruthy();
  });

  it('splits the home page into two views and keeps the hidden one in the page', async () => {
    localStorage.removeItem('ss_view');
    await renderReady();
    const heritage = document.getElementById('heritage')!;
    const departments = document.getElementById('departments')!;
    // Which page view hides a section (the vintage editions also start as closed cards, checked separately).
    const viewHidden = (el: HTMLElement) => el.closest('[data-view]')!.hasAttribute('hidden');
    expect(viewHidden(departments)).toBe(false);
    expect(viewHidden(heritage)).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Heritage, Gazette and partners/ }));
    expect(viewHidden(heritage)).toBe(false);
    expect(viewHidden(departments)).toBe(true);
    expect(localStorage.getItem('ss_view')).toBe('heritage');
    // the footer shows in both views
    expect(screen.getByRole('button', { name: /Medical Disclaimer/i })).toBeTruthy();
    localStorage.removeItem('ss_view');
  });

  it('carries the gazette extras: season notice, calculators, old sayings, keepsake and the closing card', async () => {
    await renderReady();
    for (const id of ['seasonal-notice', 'calculators', 'old-and-new', 'family-keepsake', 'tomorrow']) {
      expect(document.getElementById(id)).toBeTruthy();
    }
    expect(screen.getByRole('navigation', { name: 'Tap a year' })).toBeTruthy();
  });

  it('turns the whole layout right-to-left in Urdu', async () => {
    localStorage.setItem('ss_lang', 'ur');
    await renderReady();
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ur');
    localStorage.removeItem('ss_lang');
  });

  it('opens the page for doctors and clinics', async () => {
    await renderReady();
    fireEvent.click(screen.getAllByRole('button', { name: /For doctors and clinics/ })[0]);
    expect(window.location.pathname).toBe('/for-doctors');
    expect(screen.getByRole('heading', { name: 'Join Shafi Shifa' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Apply as PMDC Doctor/ })).toBeTruthy();
  });

  it('links to the Mizan self-check page', async () => {
    await renderReady();
    const links = screen.getAllByRole('link', { name: /Mizan Self-Check/i });
    expect(links[0].getAttribute('href')).toBe('/dashboard/mizan-en.html');
  });

  it('navigates to the medical disclaimer and back', async () => {
    await renderReady();
    fireEvent.click(screen.getAllByRole('button', { name: /Medical Disclaimer/i })[0]);
    expect(screen.getByRole('heading', { name: 'Medical Disclaimer' })).toBeTruthy();
    expect(window.location.pathname).toBe('/medical-disclaimer');
    fireEvent.click(screen.getByRole('button', { name: /Back to Shafi Shifa/i }));
    expect(screen.queryByRole('heading', { name: 'Medical Disclaimer' })).toBeNull();
  });

  it('records an account deletion request', async () => {
    window.history.pushState({}, '', '/delete-account');
    addDoc.mockResolvedValue({});
    await renderReady();
    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText('Registered Email or Phone'), { target: { value: '0300' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Deletion Request/i }));
    expect(await screen.findByText(/deletion request recorded/i)).toBeTruthy();
    expect(addDoc).not.toHaveBeenCalled(); // T-01: no browser Firestore write
    const call = (globalThis.fetch as any).mock.calls.find((c: unknown[]) => c[0] === '/api/account-deletion');
    expect(call).toBeTruthy();
    expect(JSON.parse(call[1].body)).toMatchObject({ fullName: 'Test User', identifier: '0300' });
  });

  it('hides the top bar Back button on Home and shows it on sub-pages to navigate back', async () => {
    await renderReady();
    expect(screen.queryByTestId('app-back-button')).toBeNull();

    fireEvent.click(screen.getAllByRole('button', { name: /For doctors and clinics/ })[0]);
    expect(screen.getByRole('heading', { name: 'Join Shafi Shifa' })).toBeTruthy();
    expect(screen.getByTestId('app-back-button')).toBeTruthy();

    fireEvent.click(screen.getByTestId('app-back-button'));
    expect(screen.queryByRole('heading', { name: 'Join Shafi Shifa' })).toBeNull();
    expect(screen.queryByTestId('app-back-button')).toBeNull();
  });
});
