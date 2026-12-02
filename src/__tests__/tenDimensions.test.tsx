import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TEN_DIMENSIONS, SPECTRUM_CELLS, bySlot } from '../data/tenDimensions';
import { NEON_SPECTRUM } from '../theme/useTheme';
import { TenDimensions } from '../components/TenDimensions';

afterEach(cleanup);

describe('10 Dimensions: Prism & Hive', () => {
  it("uses the owner's ten, in the chosen order", () => {
    expect(TEN_DIMENSIONS.map((d) => d.shortEn)).toEqual([
      'Physical', 'Mental', 'Emotional', 'Spiritual', 'Social',
      'Family', 'Financial', 'Environment', 'Intellectual', 'Occupational',
    ]);
  });

  it('is 1 beam + 1 prism + 1 frame + 7 cells, with white never a cell', () => {
    const count = (r: string) => TEN_DIMENSIONS.filter((d) => d.role === r).length;
    expect([count('beam'), count('prism'), count('frame'), count('cell')]).toEqual([1, 1, 1, 7]);
    expect(TEN_DIMENSIONS.find((d) => d.role === 'beam')?.shortEn).toBe('Spiritual');
    expect(TEN_DIMENSIONS.find((d) => d.role === 'prism')?.shortEn).toBe('Physical');
    expect(TEN_DIMENSIONS.find((d) => d.role === 'frame')?.shortEn).toBe('Environment');
    expect(TEN_DIMENSIONS.filter((d) => d.role === 'cell').some((d) => d.color === '#FFFFFF')).toBe(false);
  });

  it('fills the seven cells in spectrum order, green at the centre', () => {
    expect(SPECTRUM_CELLS.map((s) => bySlot(s).color)).toEqual(NEON_SPECTRUM.map((c) => c.hex));
    expect(bySlot('centre').shortEn).toBe('Family');
    expect(new Set(SPECTRUM_CELLS).size).toBe(7);
  });

  it('opens a dimension when its part is tapped, and explores its service', () => {
    const explore = vi.fn();
    render(<TenDimensions lang="en" onExplore={explore} />);
    expect(screen.getByText('10 Dimensions of Health')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Occupational Health/ }));
    expect(screen.getByText(/Dimension 10 of 10/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Explore Service/ }));
    expect(explore).toHaveBeenCalledWith('allied');
  });
});

describe('Sign of the Bee', () => {
  it('tiers every link and always shows the infant honey warning', async () => {
    const { BeeSign } = await import('../components/BeeSign');
    const { BEE_LINKS } = await import('../data/beeSign');
    const { render, screen } = await import('@testing-library/react');
    render(<BeeSign lang="en" />);
    expect(BEE_LINKS.every((l) => ['T1', 'T2', 'T3'].includes(l.tier))).toBe(true);
    expect(screen.getByRole('note').textContent).toMatch(/under 12 months/);
    expect(screen.getByText(/do not claim the verses predict science/i)).toBeTruthy();
    expect(screen.getByText('109.47°')).toBeTruthy();
  });
});

describe('Option B hexagon prism and dimension strip', () => {
  it('selects a dimension from the strip', async () => {
    const { TenDimensions } = await import('../components/TenDimensions');
    const { render, screen, within, fireEvent } = await import('@testing-library/react');
    render(<TenDimensions lang="en" onExplore={() => {}} />);
    const strip = screen.getByTestId('dimension-strip');
    expect(within(strip).getAllByRole('button')).toHaveLength(10);
    fireEvent.click(within(strip).getByRole('button', { name: /Occupational/ }));
    expect(screen.getByText(/Dimension 10 of 10/)).toBeTruthy();
  });
});
