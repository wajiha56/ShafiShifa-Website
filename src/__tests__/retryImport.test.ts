import { describe, it, expect, vi } from 'vitest';
import { isDynamicImportError, retryImport } from '../lib/retryImport';

describe('retryImport', () => {
  it('detects dynamic import fetch failures', () => {
    expect(isDynamicImportError(new TypeError('Failed to fetch dynamically imported module: /src/App.tsx'))).toBe(true);
    expect(isDynamicImportError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isDynamicImportError(new Error('Regular syntax error'))).toBe(false);
  });

  it('retries transient dynamic import failures and resolves when a retry succeeds', async () => {
    const loader = vi
      .fn<() => Promise<{ ok: boolean }>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module: /src/eras/HeritageBundle.tsx'))
      .mockResolvedValueOnce({ ok: true });

    const mod = await retryImport(loader, 2, 1);
    expect(mod).toEqual({ ok: true });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('does not retry non-fetch errors', async () => {
    const loader = vi.fn<() => Promise<unknown>>().mockRejectedValue(new Error('Unexpected runtime bug'));
    await expect(retryImport(loader, 2, 1)).rejects.toThrow('Unexpected runtime bug');
    expect(loader).toHaveBeenCalledTimes(1);
  });
});
