import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { samplesAllowed, mergeWithSamples, joinOnWhatsAppUrl, SAMPLE_RETIRE_AT } from '../lib/sampleRetirement';
import { RegistrationPassesSection } from '../components/RegistrationPassesSection';

afterEach(cleanup);

const real = (zone: string) => ({ id: `r-${zone}`, zone, isSample: false });
const sample = (zone: string) => ({ id: `s-${zone}`, zone, isSample: true });

describe('Rule R5-B: retire sample doctors as real providers arrive', () => {
  it('hides samples in an area once a real doctor of that specialty is there', () => {
    const out = mergeWithSamples([real('Model Town')], [sample('Model Town'), sample('Satellite Town')], true);
    expect(out.map((d) => d.id)).toEqual(['r-Model Town', 's-Satellite Town']);
  });

  it('turns samples off everywhere at 10 approved real providers', () => {
    expect(SAMPLE_RETIRE_AT).toBe(10);
    expect(samplesAllowed(true, 9)).toBe(true);
    expect(samplesAllowed(true, 10)).toBe(false);
    expect(samplesAllowed(false, 0)).toBe(false);
    expect(mergeWithSamples([], [sample('Cantt')], false)).toEqual([]);
  });

  it('builds a WhatsApp join link only when the owner set a number', () => {
    expect(joinOnWhatsAppUrl(null)).toBeNull();
    expect(joinOnWhatsAppUrl('923000000000')).toBe('https://wa.me/923000000000?text=JOIN%20DOCTOR');
  });

  it('labels the sample endorsements and hides them when samples are retired', () => {
    const props = { lang: 'en' as const, parts: ['info' as const], onOpenCivilianPass: vi.fn(), onOpenDoctorPass: vi.fn(), onNavigate: vi.fn() };
    const { rerender } = render(<RegistrationPassesSection {...props} />);
    expect(screen.getAllByText('Sample, not a real endorsement').length).toBeGreaterThan(0);
    rerender(<RegistrationPassesSection {...props} showSamples={false} />);
    expect(screen.queryByTestId('sample-endorsements')).toBeNull();
  });
});
