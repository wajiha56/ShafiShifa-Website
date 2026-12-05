// A Home Shifa request that was not saved must say so, never show a dispatch ticket.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HoneycombHub } from '../honeycomb/HoneycombHub';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Home Shifa booking failure', () => {
  it('shows "NOT sent" and no ticket when the request could not be saved', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('/api/home-shifa')) {
          return new Response(JSON.stringify({ error: 'Home Shifa booking is not switched on yet. Your request was not saved.' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      })
    );

    render(<HoneycombHub lang="en" initialTab="home-shifa" />);
    fireEvent.change(screen.getByPlaceholderText(/0300-1234567/i), { target: { value: '0300-5551234' } });
    fireEvent.click(screen.getByRole('button', { name: /Request Home Shifa Dispatch Token/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/NOT sent/);
    });
    expect(screen.queryByText(/Home Shifa Dispatch Token Issued/i)).toBeNull();
  });
});
