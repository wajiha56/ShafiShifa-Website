import { describe, it, expect, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import React from 'react';
import { Sheet } from '../components/Sheet';

describe('back gesture closes the open sheet', () => {
  it('adds one history entry while open and Back closes it', () => {
    const onClose = vi.fn();
    const before = window.history.length;
    render(<Sheet title="Book" onClose={onClose}>body</Sheet>);
    expect(window.history.state?.ssSheet).toBe(true);
    expect(window.history.length).toBe(before + 1);
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closing with X steps back over its own entry', async () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const { unmount } = render(<Sheet title="Book" onClose={() => {}}>body</Sheet>);
    expect(window.history.state?.ssSheet).toBe(true);
    unmount();
    await new Promise((r) => setTimeout(r, 5));
    expect(back).toHaveBeenCalledTimes(1);
    back.mockRestore();
  });

  it('a second sheet opening straight away keeps the entry', async () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const a = render(<Sheet title="A" onClose={() => {}}>a</Sheet>);
    a.unmount();
    const b = render(<Sheet title="B" onClose={() => {}}>b</Sheet>);
    await new Promise((r) => setTimeout(r, 5));
    expect(back).not.toHaveBeenCalled();
    b.unmount();
    await new Promise((r) => setTimeout(r, 5));
    expect(back).toHaveBeenCalledTimes(1);
    back.mockRestore();
  });
});
