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
