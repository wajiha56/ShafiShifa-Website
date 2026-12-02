import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('../lib/firebase', () => ({
  auth: { currentUser: { getIdToken: () => Promise.resolve('tok') } },
  getAuthUser: () => Promise.resolve({ getIdToken: () => Promise.resolve('tok') }),
}));

import { MyActivityLists } from '../components/MyActivityLists';

afterEach(cleanup);

describe('MyActivityLists', () => {
  it("lists the user's referrals and reports with readable statuses", async () => {
    globalThis.fetch = vi.fn((url: string) =>
      Promise.resolve(
        new Response(
          JSON.stringify(
            url.includes('reports')
              ? { success: true, reports: [{ id: 'r1', providerName: 'Dr A', reason: 'Wrong details', status: 'pending' }] }
              : { success: true, referrals: [{ id: 'f1', category: 'Cardiology Consult', urgency: 'urgent', status: 'accepted' }] }
          )
        )
      )
    ) as any;
    render(<MyActivityLists />);
    expect(await screen.findByText(/Cardiology Consult/)).toBeTruthy();
    expect(screen.getByText('Accepted')).toBeTruthy();
    expect(screen.getByText(/Dr A: Wrong details/)).toBeTruthy();
    expect(screen.getByText('Under review')).toBeTruthy();
  });

  it('shows empty states', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ success: true, reports: [], referrals: [] })))
    ) as any;
    render(<MyActivityLists />);
    expect(await screen.findByText('No referrals yet.')).toBeTruthy();
    expect(screen.getByText(/haven't reported any problems/)).toBeTruthy();
  });
});
