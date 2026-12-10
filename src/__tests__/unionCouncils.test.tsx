import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MISSING_LISTS, districtGroups, resetUcCache, ucCount, type UcFile } from '../data/unionCouncils';
import { PUNJAB_DISTRICTS, KP_DISTRICTS } from '../data/cityRollout';
import { UnionCouncilPanel } from '../components/UnionCouncilPanel';
import { UcPakistanCard } from '../components/UcPakistanCard';
import { CityRolloutSection } from '../components/CityRolloutSection';

const FILE: UcFile = JSON.parse(readFileSync(join(process.cwd(), 'public/data/punjab-union-councils.json'), 'utf8'));
const okFetch = (() => Promise.resolve({ ok: true, json: () => Promise.resolve(FILE) })) as unknown as typeof fetch;
const district = (en: string) => PUNJAB_DISTRICTS.find((d) => d.en === en)!;

beforeEach(() => resetUcCache());
afterEach(cleanup);

describe('Punjab union council file', () => {
  it('matches the gazette totals: 6,598 UCs in 41 districts', () => {
    expect(FILE.total).toBe(6598);
    expect(Object.keys(FILE.districts)).toHaveLength(41);
    const sum = Object.keys(FILE.districts).reduce((n, d) => n + ucCount(districtGroups(FILE, d)), 0);
    expect(sum).toBe(6598);
  });

  it('uses the same 41 district names as the rollout comb', () => {
    expect(Object.keys(FILE.districts).sort()).toEqual(PUNJAB_DISTRICTS.map((d) => d.en).sort());
  });

  it('groups by local government and filters by name', () => {
    const g = districtGroups(FILE, 'Gujranwala');
    expect(ucCount(g)).toBe(226);
    expect(g.map((x) => x.name)).toContain('Municipal Corporation Kamoke');
    expect(districtGroups(FILE, 'Gujranwala', 'kamoke').every((x) => /Kamoke/i.test(x.name))).toBe(true);
    expect(districtGroups(FILE, 'Gujranwala', 'zzzz')).toEqual([]);
  });

  it("marks Mianwali's tehsil council list as not provided yet", () => {
    expect(MISSING_LISTS.Mianwali[0].en).toBe('Tehsil Council Mianwali');
    expect(districtGroups(FILE, 'Mianwali').map((g) => g.name)).not.toContain('Tehsil Council Mianwali');
  });
});

describe('Union council panel', () => {
  it('loads only when asked, then lists the district by local government', async () => {
    const f = vi.fn(okFetch);
    render(<UnionCouncilPanel district={district('Gujranwala')} lang="en" fetcher={f} />);
    expect(f).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: "Show Gujranwala's union councils" }));
    expect((await screen.findByTestId('uc-count')).textContent).toMatch(/226 union councils in 13 local governments/);
    expect(f).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Pilot district')).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText('Find a union council…'), { target: { value: 'satellite' } });
    expect(screen.getAllByRole('listitem').every((li) => /satellite/i.test(li.textContent ?? ''))).toBe(true);
  });

  it('shows the Mianwali gap and says coming soon for districts outside the pilot', async () => {
    render(<UnionCouncilPanel district={district('Mianwali')} lang="en" fetcher={okFetch} />);
    expect(screen.getByText('Coming soon, inshallah')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Show Mianwali/ }));
    expect((await screen.findByTestId('uc-missing')).textContent).toMatch(/District Election Commissioner/);
  });

  it('offers a retry when the list fails to load', async () => {
    const bad = (() => Promise.resolve({ ok: false, status: 503 })) as unknown as typeof fetch;
    render(<UnionCouncilPanel district={district('Lahore')} lang="en" fetcher={bad} />);
    fireEvent.click(screen.getByRole('button', { name: /Show Lahore/ }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/did not load/);
  });

  it('says KP councils come later', () => {
    render(<UnionCouncilPanel district={KP_DISTRICTS[0]} lang="en" />);
    expect(screen.getByTestId('uc-panel').textContent).toMatch(/Punjab first/);
  });

  it('works in Urdu', () => {
    render(<UnionCouncilPanel district={district('Gujranwala')} lang="ur" fetcher={okFetch} />);
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('گوجرانوالہ کی یونین کونسلیں');
  });
});

describe('UC Pakistan card', () => {
  it('says the umbrella app is coming, with no link or date', () => {
    render(<UcPakistanCard lang="en" />);
    const card = screen.getByTestId('uc-pakistan');
    expect(card.textContent).toMatch(/Part of UC Pakistan/);
    expect(card.textContent).toMatch(/coming soon, inshallah/);
    expect(within(card).queryAllByRole('link')).toHaveLength(0);
    expect(card.textContent).not.toMatch(/20\d\d|Anthropic/);
  });

  it('is in Urdu script in Urdu mode', () => {
    render(<UcPakistanCard lang="ur" />);
    const card = screen.getByTestId('uc-pakistan');
    expect(card.getAttribute('dir')).toBe('rtl');
    expect(/[A-Za-z]/.test(card.textContent ?? '')).toBe(false);
  });

  it('sits in the rollout section', () => {
    render(<CityRolloutSection lang="en" />);
    expect(screen.getByTestId('uc-pakistan')).toBeTruthy();
    expect(screen.getByTestId('uc-panel')).toBeTruthy();
  });
});
