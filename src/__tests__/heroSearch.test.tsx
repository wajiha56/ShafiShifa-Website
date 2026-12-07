import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PremiumHero } from '../premium/PremiumBundle';

describe('hero search', () => {
  it('sends the typed query to the doctor search and keeps honest wording', () => {
    let got: unknown = null;
    const on = (e: Event) => (got = (e as CustomEvent<string>).detail);
    window.addEventListener('ss:hero-search', on);
    render(<PremiumHero lang="en" />);
    fireEvent.change(screen.getByLabelText('Search doctors or departments'), { target: { value: 'heart' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(got).toBe('heart');
    window.removeEventListener('ss:hero-search', on);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Shafi Shifa');
    expect(document.body.textContent).not.toMatch(/Serving since 1854|PMDC-checked/);
  });
});
