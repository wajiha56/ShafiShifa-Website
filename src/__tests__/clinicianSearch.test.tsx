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

  it('labels every card as a sample and filters by search', () => {
    render(<ClinicianSearchPanel lang="en" />);
    expect(screen.getByRole('note').textContent).toMatch(/not real doctors/);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'urology' } });
    const cards = screen.getByTestId('clinician-results').querySelectorAll('li');
    expect(cards.length).toBe(2);
    cards.forEach((c) => expect(c.textContent).toMatch(/Sample/));
  });

  it('shows an empty state with the emergency number when nothing matches', () => {
    render(<ClinicianSearchPanel lang="en" />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz-no-such-doctor' } });
    const status = screen.getByRole('status');
    expect(status.textContent).toMatch(/No match/);
    expect(status.querySelector('a[href="tel:1122"]')).not.toBeNull();
  });
});
