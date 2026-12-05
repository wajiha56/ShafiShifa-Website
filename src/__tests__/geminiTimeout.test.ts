// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { withTimeout } from '../../server/geminiService';

describe('withTimeout (AUDIT-48)', () => {
  it('returns the answer when it arrives in time', async () => {
    await expect(withTimeout(Promise.resolve('ok'), 50, () => 'fallback')).resolves.toBe('ok');
  });

  it('returns the fallback when the call is too slow', async () => {
    const slow = new Promise<string>((resolve) => setTimeout(() => resolve('late'), 200));
    await expect(withTimeout(slow, 20, () => 'fallback')).resolves.toBe('fallback');
  });

  it('returns the fallback when the call fails', async () => {
    await expect(withTimeout(Promise.reject(new Error('boom')), 50, () => 'fallback')).resolves.toBe('fallback');
  });
});
