import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { withTimeout } from '../../server/geminiService';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('error screen', () => {
  function Boom(): never {
    throw new Error('test crash');
  }

  it('is calm and bilingual, offers reload and Rescue 1122, and keeps the raw error folded away', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    globalThis.fetch = vi.fn(() => Promise.resolve(new Response('{}'))) as typeof fetch;
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Reload/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Rescue 1122/ }).getAttribute('href')).toBe('tel:1122');
    expect(screen.getByText(/آپ کا محفوظ کیا ہوا کچھ ضائع نہیں ہوا/)).toBeTruthy();
    // The technical message sits inside a closed <details>, not on the face of the screen.
    expect(screen.getByText('test crash').closest('details')).not.toBeNull();
  });
});

describe('Gemini timeout', () => {
  it('passes a fast answer through', async () => {
    await expect(withTimeout(Promise.resolve('ok'), 50, () => 'fallback')).resolves.toBe('ok');
  });

  it('answers with the fallback when Gemini is too slow', async () => {
    vi.useFakeTimers();
    const never = new Promise<string>(() => {});
    const result = withTimeout(never, 100, () => 'fallback');
    await vi.advanceTimersByTimeAsync(101);
    await expect(result).resolves.toBe('fallback');
  });
});

describe('phone keyboard', () => {
  it('resizes the page for the keyboard and hides the bottom bar while typing', () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    expect(html).toMatch(/interactive-widget=resizes-content/);
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8');
    expect(css).toMatch(/:focus\)\s*\.ss-bottom-bar\s*\{\s*display:\s*none/);
  });
});
