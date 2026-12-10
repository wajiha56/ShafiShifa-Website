import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import {
  ALL_DISTRICTS,
  KP_DISTRICTS,
  PUNJAB_DISTRICTS,
  PILOT_DISTRICT_ID,
  comingSoonDistricts,
  matchDistricts,
  openDistricts,
} from '../data/cityRollout';
import { CityRolloutSection } from '../components/CityRolloutSection';
import { DEVANAGARI } from '../../scripts/bundleChecks.mjs';
import { HexConsole } from '../components/hex/HexConsole';

afterEach(cleanup);

const LATIN = /[A-Za-z]/;

describe('City rollout data', () => {
  it('lists all 41 Punjab districts once each', () => {
    expect(PUNJAB_DISTRICTS).toHaveLength(41);
    expect(new Set(PUNJAB_DISTRICTS.map((d) => d.id)).size).toBe(41);
  });

  it('opens only Gujranwala, the pilot, and lists it first', () => {
    expect(openDistricts().map((d) => d.id)).toEqual([PILOT_DISTRICT_ID]);
    expect(PUNJAB_DISTRICTS[0].en).toBe('Gujranwala');
    expect(comingSoonDistricts()).toHaveLength(40 + 24);
  });

  it('keeps Wazirabad as its own district, coming soon', () => {
    const w = PUNJAB_DISTRICTS.find((d) => d.id === 'wazirabad');
    expect(w?.status).toBe('coming-soon');
  });

  it('gives every district an Urdu name in Urdu script only', () => {
    for (const d of ALL_DISTRICTS) {
      expect(d.ur.trim().length).toBeGreaterThan(0);
      expect(DEVANAGARI.test(d.ur)).toBe(false);
      expect(LATIN.test(d.ur)).toBe(false);
    }
  });

  it('finds districts by English or Urdu name', () => {
    expect(matchDistricts('lah').map((d) => d.en)).toEqual(['Lahore']);
    expect(matchDistricts('وزیر').map((d) => d.en)).toEqual(['Wazirabad']);
    expect(matchDistricts('  ')).toHaveLength(41);
    expect(matchDistricts('zzz')).toHaveLength(0);
  });
});

describe('Khyber Pakhtunkhwa districts', () => {
  it('lists the 24 districts from the KP council file, none open yet', () => {
    expect(KP_DISTRICTS).toHaveLength(24);
    expect(KP_DISTRICTS.every((d) => d.status === 'coming-soon' && d.province === 'kp')).toBe(true);
    expect(KP_DISTRICTS.map((d) => d.en)).toContain('Peshawar');
    expect(new Set(ALL_DISTRICTS.map((d) => d.id)).size).toBe(65);
  });

  it('shows the KP comb from its tab, with the source of the list', () => {
    render(<CityRolloutSection lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'Khyber Pakhtunkhwa' }));
    const comb = screen.getByRole('list', { name: 'Districts of Khyber Pakhtunkhwa' });
    expect(within(comb).getAllByRole('button')).toHaveLength(24);
    expect(within(comb).getByRole('button', { name: 'Peshawar: Coming soon, inshallah' })).toBeTruthy();
    expect(screen.getByText(/Annex-D \(2015 list; merged districts not included\)/)).toBeTruthy();
  });

  it('finds a KP district from the search box while on the Punjab tab', () => {
    render(<CityRolloutSection lang="en" />);
    fireEvent.change(screen.getByPlaceholderText('Find your district…'), { target: { value: 'pesh' } });
    const comb = screen.getByRole('list', { name: 'Matching districts' });
    expect(within(comb).getAllByRole('button').map((b) => b.getAttribute('data-district'))).toEqual(['kp-peshawar']);
  });
});

describe('City rollout honeycomb', () => {
  it('shows Gujranwala open and the rest coming soon, inshallah', () => {
    render(<CityRolloutSection lang="en" />);
    expect(screen.getByRole('button', { name: 'Gujranwala: Open · pilot' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Lahore: Coming soon, inshallah' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Coming soon, inshallah/ })).toHaveLength(40);
    expect(screen.getByText(/Punjab Gazette, 6 Oct 2026/)).toBeTruthy();
  });

  it('reads out a tapped district in the console, with no dates promised', () => {
    render(<CityRolloutSection lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: /^Wazirabad:/ }));
    const readout = screen.getByTestId('city-readout');
    expect(within(readout).getByText('Wazirabad')).toBeTruthy();
    expect(readout.textContent).toMatch(/Coming soon, inshallah/);
    expect(readout.textContent).toMatch(/Rescue 1122/);
    expect(readout.textContent).not.toMatch(/20\d\d|month|week/i);
  });

  it('filters the comb from the search box', () => {
    render(<CityRolloutSection lang="en" />);
    fireEvent.change(screen.getByPlaceholderText('Find your district…'), { target: { value: 'sial' } });
    const comb = screen.getByRole('list', { name: 'Matching districts' });
    expect(within(comb).getAllByRole('button').map((b) => b.getAttribute('data-district'))).toEqual(['sialkot']);
    fireEvent.change(screen.getByPlaceholderText('Find your district…'), { target: { value: 'qqq' } });
    expect(screen.getByText('No district by that name.')).toBeTruthy();
  });

  it('works in Urdu, right to left, in Nastaliq', () => {
    const { container } = render(<CityRolloutSection lang="ur" />);
    const section = container.querySelector('#cities')!;
    expect(section.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('button', { name: 'گوجرانوالہ: کھلا ہے · پائلٹ' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'لاہور: جلد آ رہا ہے، ان شاء اللہ' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2 }).className).toMatch(/font-urdu/);
    expect(DEVANAGARI.test(section.textContent ?? '')).toBe(false);
  });
});

describe('HexConsole', () => {
  it('renders its title, status and label/value lines', () => {
    render(
      <HexConsole
        lang="en"
        labelledBy="t1"
        title="Status"
        status={{ text: 'Live', tone: 'live' }}
        lines={[{ label: 'Pilot', value: 'Gujranwala', tone: 'live' }]}
      />,
    );
    expect(screen.getByRole('group', { name: 'Status' })).toBeTruthy();
    expect(screen.getByText('Live')).toBeTruthy();
    expect(screen.getByText('Pilot').tagName).toBe('DT');
    expect(screen.getByText('Gujranwala').tagName).toBe('DD');
  });
});
