import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import { EDITIONS, editionAnchor } from '../eras/eras';
import { PERIOD_PHOTOS, photosFor } from '../eras/periodPhotos';
import { Edition } from '../eras/Edition';
import { GamaComic, GAMA_PANELS } from '../eras/GamaComic';
import { PressPlate, shouldShowPressPlate } from '../eras/PressPlate';
import { RootsSpread, ROOTS } from '../eras/RootsSpread';

afterEach(cleanup);

describe('Time-Press editions', () => {
  it('runs in date order from 1854 and ends with the modern edition', () => {
    const years = EDITIONS.map((e) => e.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(EDITIONS[0].id).toBe('1854');
    expect(EDITIONS.at(-1)?.modern).toBe(true);
    expect(EDITIONS.filter((e) => e.modern)).toHaveLength(1);
  });

  it('gives every edition English and Urdu text', () => {
    for (const e of EDITIONS) {
      for (const b of [e.name, e.masthead, e.span, e.ear, e.lead.headline, e.lead.body]) {
        expect(b.en.length).toBeGreaterThan(0);
        expect(b.ur.length).toBeGreaterThan(0);
      }
    }
  });

  it('only points at photo slots that exist, and each slot belongs to its edition', () => {
    for (const e of EDITIONS) {
      expect(photosFor(e.photos)).toHaveLength(e.photos.length);
      for (const p of photosFor(e.photos)) expect(p.edition).toBe(e.id);
    }
    const ids = PERIOD_PHOTOS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('prints an empty photo slot as a captioned placeholder, never a broken image', () => {
    render(
      <Edition id="1854" lang="en" enabled first>
        <p>section</p>
      </Edition>
    );
    // 1854 has one empty slot (the dispensary) and one artist's impression (the city gate)
    expect(screen.getAllByText('Photograph to come').length).toBe(1);
    expect(document.querySelectorAll(`#${editionAnchor('1854')} img`).length).toBe(1);
    expect(screen.getByText(/Artist’s impression, not a photograph/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Skip to today/i }).getAttribute('href')).toBe('#edition-today');
  });

  it('renders the sections untouched when eras are off (Neon theme)', () => {
    render(
      <Edition id="1893" lang="en" enabled={false}>
        <p>plain section</p>
      </Edition>
    );
    expect(screen.getByText('plain section')).toBeTruthy();
    expect(document.querySelector('[data-edition]')).toBeNull();
  });

  it('puts the comic outside the black-and-white print filter', () => {
    render(
      <Edition id="1934" lang="en" enabled supplement={<GamaComic lang="en" />}>
        <p>heritage</p>
      </Edition>
    );
    const comic = document.getElementById('gama-comic');
    expect(comic).toBeTruthy();
    expect(comic?.closest('.edition-print')).toBeNull();
    expect(comic?.closest('.edition-supplement')).toBeTruthy();
  });
});

describe('Gama comic', () => {
  it('has six panels in English and Urdu, in date order', () => {
    expect(GAMA_PANELS).toHaveLength(6);
    const years = GAMA_PANELS.map((p) => Number(p.year));
    expect(years).toEqual([...years].sort((a, b) => a - b));
    for (const p of GAMA_PANELS) {
      expect(p.caption.en.length).toBeGreaterThan(0);
      expect(p.caption.ur.length).toBeGreaterThan(0);
    }
  });

  it('keeps out the claims the fact check removed', () => {
    const text = GAMA_PANELS.map((p) => p.caption.en).join(' ');
    expect(text).not.toMatch(/Mohni Road/i);
    expect(text).not.toMatch(/border/i);
    expect(text).not.toMatch(/plaque|inscription/i);
    expect(text).toMatch(/1 min 40 s/);
    expect(text).toMatch(/23 May 1960/);
  });

  it('renders in Urdu right to left', () => {
    render(<GamaComic lang="ur" />);
    expect(document.getElementById('gama-comic')?.getAttribute('dir')).toBe('rtl');
    expect(screen.getByText('گاما پہلوان')).toBeTruthy();
  });
});

describe('Premium layer', () => {
  it('gives every past edition an Echo that points at a real section, and prints it in colour', () => {
    for (const e of EDITIONS.filter((x) => !x.modern)) {
      expect(e.echo, e.id).toBeTruthy();
      expect(['departments', 'hero-corridor', 'gateways', 'nodes']).toContain(e.echo!.target);
    }
    render(
      <Edition id="1947" lang="en" enabled>
        <p>services</p>
      </Edition>
    );
    const echo = screen.getByRole('complementary', { name: 'Then and now' });
    expect(echo.closest('.edition-print')).toBeNull();
    expect(screen.getByRole('link', { name: /Open ShafiPharm/ }).getAttribute('href')).toBe('#gateways');
  });

  it('shows the press plate once per session and lifts it on a tap', () => {
    sessionStorage.clear();
    expect(shouldShowPressPlate()).toBe(true);
    render(<PressPlate lang="en" show />);
    const plate = screen.getByTestId('press-plate');
    expect(plate.getAttribute('aria-hidden')).toBe('true');
    expect(shouldShowPressPlate()).toBe(false);
    act(() => {
      fireEvent.click(plate);
    });
    expect(plate.className).toMatch(/is-lift/);
  });

  it('prints the four sourced numbers in Rooted here, with both calls to action', () => {
    const join = vi.fn();
    render(<RootsSpread lang="en" onFindDoctor={() => {}} onJoinAsDoctor={join} />);
    expect(ROOTS.map((r) => r.year)).toEqual(['1854', '1893', '1934', '2022']);
    expect(screen.getByText('25,334')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Put your clinic in the story/ }));
    expect(join).toHaveBeenCalled();
  });
});

describe('artist impressions', () => {
  it('labels every generated period picture and never fills the Gama portrait with one', async () => {
    const { PERIOD_PHOTOS } = await import('../eras/periodPhotos');
    for (const p of PERIOD_PHOTOS) if (p.file && !p.credit) expect(p.impression).toBe(true);
    expect(PERIOD_PHOTOS.find((p) => p.id === 'gama-portrait')!.file).toBeNull();
  });
});

describe('Edition V lead story', () => {
  it('is the sourced 1972 smallpox story, with a link to the WHO report', async () => {
    const { EDITIONS } = await import('../eras/eras');
    const v = EDITIONS.find((e) => e.id === '1975')!;
    expect(v.lead.headline.en).toMatch(/Smallpox/);
    expect(v.lead.source).toMatch(/SE\/WP\/PAK\/72\.4/);
    expect(v.lead.sourceUrl).toBe('https://iris.who.int/handle/10665/68169');
  });
});
