import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('../lib/firebase', () => ({
  auth: {},
  db: {},
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
}));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, cb: (u: null) => void) => {
    cb(null);
    return () => {};
  },
}));
const addDoc = vi.fn();
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'col'),
  addDoc: (...args: unknown[]) => addDoc(...args),
}));

import { App } from '../App';

beforeEach(() => {
  window.history.pushState({}, '', '/');
  globalThis.fetch = vi.fn(() => Promise.resolve(new Response('{}'))) as any;
  window.scrollTo = vi.fn() as any;
  addDoc.mockReset();
});
afterEach(cleanup);

describe('App', () => {
  it('renders the home page without crashing', () => {
    render(<App />);
    expect(screen.getAllByRole('button', { name: /Issue Civilian Pass/i }).length).toBeGreaterThan(0);
  });

  it('prints the home page as six editions, 1854 to today, with the colour comic', () => {
    render(<App />);
    const ids = Array.from(document.querySelectorAll('[data-edition]')).map((el) => el.getAttribute('data-edition'));
    expect(ids).toEqual(['1854', '1893', '1934', '1947', '1975', 'today']);
    expect(document.querySelector('#edition-1934 #gama-comic')).toBeTruthy();
    // every existing section is still on the page
    for (const id of ['hero-corridor', 'departments', 'heritage', 'gateways', 'shafi-farm', 'nodes', 'passes']) {
      expect(document.getElementById(id)).toBeTruthy();
    }
  });

  it('splits the home page into two views and keeps the hidden one in the page', () => {
    localStorage.removeItem('ss_view');
    render(<App />);
    const heritage = document.getElementById('heritage')!;
    const departments = document.getElementById('departments')!;
    expect(departments.closest('[hidden]')).toBeNull();
    expect(heritage.closest('[hidden]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Heritage, Gazette and partners/ }));
    expect(heritage.closest('[hidden]')).toBeNull();
    expect(departments.closest('[hidden]')).toBeTruthy();
    expect(localStorage.getItem('ss_view')).toBe('heritage');
    // the footer shows in both views
    expect(screen.getByRole('button', { name: /Medical Disclaimer/i })).toBeTruthy();
    localStorage.removeItem('ss_view');
  });

  it('carries the gazette extras: season notice, calculators, old sayings, keepsake and the closing card', () => {
    render(<App />);
    for (const id of ['seasonal-notice', 'calculators', 'old-and-new', 'family-keepsake', 'tomorrow']) {
      expect(document.getElementById(id)).toBeTruthy();
    }
    expect(screen.getByRole('navigation', { name: 'Tap a year' })).toBeTruthy();
  });

  it('turns the whole layout right-to-left in Urdu', () => {
    localStorage.setItem('ss_lang', 'ur');
    render(<App />);
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ur');
    localStorage.removeItem('ss_lang');
  });

  it('opens the page for doctors and clinics', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /For doctors and clinics/ })[0]);
    expect(window.location.pathname).toBe('/for-doctors');
    expect(screen.getByRole('heading', { name: 'Join Shafi Shifa' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Apply as PMDC Doctor/ })).toBeTruthy();
  });

  it('links to the Mizan self-check page', () => {
    render(<App />);
    const links = screen.getAllByRole('link', { name: /Mizan Self-Check/i });
    expect(links[0].getAttribute('href')).toBe('/dashboard/mizan-en.html');
  });

  it('navigates to the medical disclaimer and back', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Medical Disclaimer/i })[0]);
    expect(screen.getByRole('heading', { name: 'Medical Disclaimer' })).toBeTruthy();
    expect(window.location.pathname).toBe('/medical-disclaimer');
    fireEvent.click(screen.getByRole('button', { name: /Back to Shafi Shifa/i }));
    expect(screen.queryByRole('heading', { name: 'Medical Disclaimer' })).toBeNull();
  });

  it('records an account deletion request', async () => {
    window.history.pushState({}, '', '/delete-account');
    addDoc.mockResolvedValue({});
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText('Registered Email or Phone'), { target: { value: '0300' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Deletion Request/i }));
    expect(await screen.findByText(/deletion request recorded/i)).toBeTruthy();
    expect(addDoc).toHaveBeenCalledWith('col', expect.objectContaining({ fullName: 'Test User', status: 'pending' }));
  });
});
