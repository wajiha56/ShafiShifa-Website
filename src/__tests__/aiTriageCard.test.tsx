import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AiTriageCard } from '../components/AiTriageCard';
import { whatsappSelfUrl } from '../gazette/AdmitCard';

describe('AiTriageCard (AUDIT-41)', () => {
  it('puts Rescue 1122 first when the words can mean an emergency', () => {
    render(<AiTriageCard query="seene mein dard" lang="en" />);
    expect(screen.getByRole('link', { name: /Rescue 1122/ }).getAttribute('href')).toBe('tel:1122');
    expect(screen.getByText(/not a diagnosis/)).toBeTruthy();
  });

  it('suggests a department from the site’s own everyday words', () => {
    render(<AiTriageCard query="flu" lang="en" />);
    expect(screen.getByText(/Suggested department/).textContent).toContain('Internal Medicine');
    expect(screen.queryByRole('link', { name: /Rescue 1122/ })).toBeNull();
  });

  it('shows nothing when the words point nowhere', () => {
    const { container } = render(<AiTriageCard query="qwerty" lang="en" />);
    expect(container.innerHTML).toBe('');
  });
});

describe('Send the admit card to my own WhatsApp (AUDIT-21)', () => {
  const base = { ref: 'SS-1', patientName: 'A', doctorName: 'Dr B', department: 'ENT', date: '2026-12-06', time: '5 PM' };
  it('opens the patient’s own chat for a Pakistani number', () => {
    expect(whatsappSelfUrl({ ...base, patientPhone: '0300-1234567' })).toMatch(/^https:\/\/wa\.me\/923001234567\?text=/);
    expect(whatsappSelfUrl({ ...base, patientPhone: '+92 300 1234567' })).toMatch(/^https:\/\/wa\.me\/923001234567\?/);
  });
  it('offers nothing without a usable number', () => {
    expect(whatsappSelfUrl(base)).toBeNull();
    expect(whatsappSelfUrl({ ...base, patientPhone: '12345' })).toBeNull();
  });
});
