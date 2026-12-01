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
