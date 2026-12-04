import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { EXTENDED_CLINICIANS, EXTENDED_DEPARTMENT_IDS } from '../data/departmentsExtended';
import { ALL_DEPARTMENTS as DEPARTMENTS } from '../data/departments';
import { ClinicianSearchPanel } from '../components/ClinicianSearchPanel';

afterEach(cleanup);

describe('40-department sample registry', () => {
  it('has 80 samples over 40 departments with no PMDC number or real hospital', () => {
    expect(EXTENDED_CLINICIANS).toHaveLength(80);
    expect(EXTENDED_DEPARTMENT_IDS).toHaveLength(40);
    for (const d of EXTENDED_CLINICIANS) {
      expect(d.isSample).toBe(true);
      expect(d.pmdcNumber).toBeNull();
      expect(d.hospitalAffiliation.en).toMatch(/^Sample listing/);
    }
  });

  it('keeps the older sample doctors off real hospitals and PMDC numbers too', () => {
    for (const dept of DEPARTMENTS) for (const doc of dept.doctors) {
      expect(doc.pmdcNumber).toBe('PMDC pending');
      expect(doc.hospital).toMatch(/^Sample listing/);
    }
  });

  it('labels every card as a sample and filters by search', async () => {
    render(<ClinicianSearchPanel lang="en" />);
    expect(screen.getByRole('note').textContent).toMatch(/not real doctors/);
    // Everyday name from the one department list (urology = "Kidney stones & urine problems").
    await screen.findByRole('option', { name: /Kidney stones/ });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'urology' } });
    const cards = screen.getByTestId('clinician-results').querySelectorAll('li');
    expect(cards.length).toBe(2);
    cards.forEach((c) => expect(c.textContent).toMatch(/Sample/));
  });

  it('shows an empty state with the emergency number when nothing matches', async () => {
    render(<ClinicianSearchPanel lang="en" />);
    await screen.findAllByText('Sample');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz-no-such-doctor' } });
    const status = screen.getByRole('status');
    expect(status.textContent).toMatch(/No match/);
    expect(status.querySelector('a[href="tel:1122"]')).not.toBeNull();
  });
});

import { TopVerifiedSpecialistsRadialHub } from '../components/TopVerifiedSpecialistsRadialHub';

describe('One doctor directory', () => {
  it('filters by specialty, then by area, and folds the extra samples into the same list', () => {
    render(<TopVerifiedSpecialistsRadialHub lang="en" onBookDoctor={() => {}} showExtendedSamples />);
    expect(screen.getByText('Step 1 · Specialty')).toBeTruthy();
    expect(screen.getByText('Step 2 · Area')).toBeTruthy();
    const before = screen.getAllByRole('button', { name: /^Book$/ }).length;
    fireEvent.click(screen.getByRole('button', { name: 'Model Town' }));
    const after = screen.getAllByRole('button', { name: /^Book$/ }).length;
    expect(after).toBeLessThan(before);
    expect(screen.getByText(/More sample listings by subspecialty/)).toBeTruthy();
  });
});
