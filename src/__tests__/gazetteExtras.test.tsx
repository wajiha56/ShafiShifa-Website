import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { seasonFor, SEASONS } from '../gazette/seasons';
import { bmi, bmiBand, waterRange, dueDate } from '../gazette/calculators';
import { AdmitCard, admitMessage, whatsappShareUrl, type AdmitInfo } from '../gazette/AdmitCard';
import { REMEDIES, RemediesColumn } from '../gazette/RemediesColumn';
import { SeasonalNotice } from '../gazette/SeasonalNotice';
import { HealthCalculators } from '../gazette/HealthCalculators';
import { FamilyKeepsake } from '../gazette/FamilyKeepsake';
import { TextSizeToggle } from '../gazette/TextSize';

afterEach(cleanup);

describe('Seasonal notice', () => {
  it('picks the season from the date, with Ramadan first', () => {
    expect(seasonFor(new Date(2026, 11, 2))).toBe('smog');
    expect(seasonFor(new Date(2026, 8, 15))).toBe('dengue');
    expect(seasonFor(new Date(2026, 5, 1))).toBe('heat');
    expect(seasonFor(new Date(2026, 2, 1))).toBe('ramadan'); // 11 Ramadan 1447
  });

  it('ends every notice with the emergency number and no diagnosis', () => {
    render(<SeasonalNotice lang="en" today={new Date(2026, 11, 2)} />);
    expect(screen.getByText(/Rescue 1122/)).toBeTruthy();
    expect(SEASONS).toHaveLength(4);
  });
});

describe('Health calculators', () => {
  it('uses the South Asian BMI cut-offs', () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmiBand(22.9)).toBe('healthy');
    expect(bmiBand(23)).toBe('over');
    expect(bmiBand(25)).toBe('obese');
    expect(bmiBand(18.4)).toBe('under');
    expect(bmi(0, 170)).toBeNull();
  });

  it('gives water as a range and a due date 280 days on', () => {
    expect(waterRange(60)).toEqual([1.8, 2.1]);
    const r = dueDate(new Date(2026, 0, 1), new Date(2026, 2, 5))!;
    expect(r.due.toDateString()).toBe(new Date(2026, 9, 8).toDateString());
    expect([r.weeks, r.days]).toEqual([9, 0]);
    expect(dueDate(new Date(2027, 0, 1), new Date(2026, 0, 1))).toBeNull();
  });

  it('shows the kidney and heart caveat for water', () => {
    render(<HealthCalculators lang="en" />);
    expect(screen.getByText(/Kidney or heart patients/)).toBeTruthy();
    fireEvent.change(screen.getAllByLabelText(/Weight \(kg\)/)[0], { target: { value: '80' } });
    fireEvent.change(screen.getByLabelText(/Height \(cm\)/), { target: { value: '175' } });
    expect(screen.getByText('26.1')).toBeTruthy();
    expect(screen.getByText(/Obesity \(Asian cut-off\)/)).toBeTruthy();
    // A calm next step, not just a label.
    expect(screen.getByRole('button', { name: 'Find a general physician' })).toBeTruthy();
  });

  it('adds no next-step button in the healthy range', () => {
    render(<HealthCalculators lang="en" />);
    fireEvent.change(screen.getAllByLabelText(/Weight \(kg\)/)[0], { target: { value: '70' } });
    fireEvent.change(screen.getByLabelText(/Height \(cm\)/), { target: { value: '175' } });
    expect(screen.getByText(/Healthy range/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Find a general physician' })).toBeNull();
  });
});

describe('Admit card', () => {
  const info: AdmitInfo = {
    ref: 'SS-1234',
    patientName: 'Test Patient',
    doctorName: 'Dr Test',
    department: 'Cardiology',
    date: '3 Dec 2026',
    time: '10:00',
  };

  it('shares on WhatsApp with no phone number set', () => {
    expect(whatsappShareUrl(info).startsWith('https://wa.me/?text=')).toBe(true);
    expect(admitMessage(info)).not.toMatch(/Where:/);
    render(<AdmitCard info={info} />);
    const link = screen.getByRole('link', { name: /Share on WhatsApp/ });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=/);
  });
});

describe('Old sayings column', () => {
  it('never shows honey as safe for babies under 12 months', () => {
    const honey = REMEDIES.find((r) => /honey/i.test(r.claimEn))!;
    expect(honey.doEn).toMatch(/Never give honey to a baby under 12 months/);
    render(<RemediesColumn lang="en" />);
    expect(screen.getByText(/not medical advice/i)).toBeTruthy();
  });
});

describe('Family keepsake', () => {
  it('is labelled as a keepsake, not a record', () => {
    render(<FamilyKeepsake lang="en" />);
    expect(screen.getAllByText(/keepsake/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/archive/i)).toBeNull();
  });
});

describe('Large print', () => {
  it('sets the text size on the page and remembers it', () => {
    render(<TextSizeToggle lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'A++' }));
    expect(document.documentElement.dataset.textSize).toBe('larger');
    expect(localStorage.getItem('ss_text')).toBe('larger');
    fireEvent.click(screen.getByRole('button', { name: 'A' }));
    expect(document.documentElement.dataset.textSize).toBeUndefined();
  });
});
