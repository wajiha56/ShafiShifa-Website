import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

const currentUser: { value: any } = { value: null };
vi.mock('../lib/firebase', () => ({
  auth: {
    get currentUser() {
      return currentUser.value;
    },
  },
  getAuthUser: () => Promise.resolve(currentUser.value),
}));

import { ProviderFeedbackPanel } from '../components/ProviderFeedbackPanel';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as any;
  currentUser.value = { getIdToken: () => Promise.resolve('tok') };
});
afterEach(cleanup);

const json = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body)));

describe('ProviderFeedbackPanel', () => {
  it('hides the score until 10 responses, then shows it', async () => {
    fetchMock.mockReturnValueOnce(json({ success: true, display: false, total: 3 }));
    render(<ProviderFeedbackPanel providerId="d1" providerName="Dr A" onSignInPrompt={vi.fn()} />);
    expect(await screen.findByText(/after 10 patient responses/)).toBeTruthy();
    cleanup();

    fetchMock.mockReturnValueOnce(json({ success: true, display: true, total: 12, percentage: 75 }));
    render(<ProviderFeedbackPanel providerId="d1" providerName="Dr A" onSignInPrompt={vi.fn()} />);
    expect(await screen.findByText('75% of 12 patients found this doctor helpful.')).toBeTruthy();
  });

  it('sends helpful feedback with the sign-in token', async () => {
    fetchMock.mockReturnValueOnce(json({ success: true, display: false }));
    fetchMock.mockReturnValueOnce(json({ success: true }));
    render(<ProviderFeedbackPanel providerId="d1" providerName="Dr A" onSignInPrompt={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Yes/ }));
    expect(await screen.findByText(/feedback was recorded/)).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/feedback/submit');
    expect(init.headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(init.body)).toEqual({ providerId: 'd1', helpful: true });
  });

  it('asks a signed-out visitor to sign in instead of sending', async () => {
    currentUser.value = null;
    fetchMock.mockReturnValueOnce(json({ success: true, display: false }));
    const onSignInPrompt = vi.fn();
    render(<ProviderFeedbackPanel providerId="d1" providerName="Dr A" onSignInPrompt={onSignInPrompt} />);
    fireEvent.click(screen.getByRole('button', { name: /No/ }));
    await waitFor(() => expect(onSignInPrompt).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends a problem report', async () => {
    fetchMock.mockReturnValueOnce(json({ success: true, display: false }));
    fetchMock.mockReturnValueOnce(json({ success: true, reportId: 'r1' }));
    render(<ProviderFeedbackPanel providerId="d1" providerName="Dr A" onSignInPrompt={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Report a problem/ }));
    fireEvent.change(screen.getByLabelText('What went wrong?'), {
      target: { value: 'Charged more than the listed fee' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Report' }));
    expect(await screen.findByText(/Report sent/)).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/reports/create');
    expect(JSON.parse(init.body)).toMatchObject({ providerId: 'd1', providerName: 'Dr A', reason: 'Charged more than the listed fee' });
  });
});
