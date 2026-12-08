import crypto from 'node:crypto';
import express from 'express';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { memoryHoneybeeStore, registerHoneybeeRoutes } from '../../server/honeybeeLock';
import { ClinicianSearchPanel } from '../components/ClinicianSearchPanel';
import { DoctorBookingModal } from '../components/EcosystemModals';
import { LicenceCheckedBadge } from '../components/LicenceCheckedBadge';
import { NoProviderYet } from '../components/NoProviderYet';
import { SparkPremiumGatewayConsole } from '../components/SparkPremiumGatewayConsole';
import { TopVerifiedSpecialistsRadialHub } from '../components/TopVerifiedSpecialistsRadialHub';
import { ALL_DEPARTMENTS } from '../data/departments';
import { signingPayload } from '../honeybee/protocol';
import { visibleSamples } from '../honeybee/sampleRetirement';
import type { CertifiedProfile } from '../honeybee/useHoneybee';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const first = ALL_DEPARTMENTS[0];
const doctor = (n: number, over: Partial<CertifiedProfile> = {}): CertifiedProfile => ({
  id: `hb-${n}`, name: `Dr. Test ${n}`, gender: 'female', pmdcNumber: `${n}-P`, qualifications: 'MBBS', hospital: 'Test Clinic',
  zone: '', feePkr: null, timings: '', onCall247: false, experienceYears: null, empathyScore: 0, precisionScore: 0,
  quoteEn: '', quoteUr: '', isSample: false, departmentSlug: first.slug, pmdcVerifiedAt: '2026-12-01T00:00:00Z',
  licenceCheckedAt: null, licenceCheckedRegister: null, honeybeeCertified: true, ...over,
});
const hub = (certified: CertifiedProfile[], extra = {}) =>
  render(<TopVerifiedSpecialistsRadialHub lang="en" onBookDoctor={() => {}} certifiedProfiles={certified} showExtendedSamples {...extra} />);

describe('certified doctors', () => {
  it('shows nothing for a missing fee, experience, hours or quote', () => {
    const { container } = hub([doctor(1)], { showSamples: false });
    fireEvent.click(screen.getAllByRole('button', { name: 'Dossier' })[0]);
    const text = document.body.textContent ?? '';
    expect(text).toContain('Dr. Test 1');
    expect(text).not.toMatch(/PKR|Rs\.|Free\b|yrs exp|Consultation Fee|Hours|null|“”/);
    expect(container.textContent).not.toMatch(/verified|trusted/i);
  });

  it('books without a fee and without an invented time', () => {
    render(<DoctorBookingModal doctor={doctor(1)} department={first} onClose={() => {}} onSignInPrompt={() => {}} />);
    expect(document.body.textContent).not.toMatch(/Fee:|PKR/);
  });

  it('shows the licence line only with both the date and the register, in Karachi time', () => {
    const line = (checkedAt: string | null, register: string | null, lang: 'en' | 'ur' = 'en') => {
      cleanup();
      return render(<LicenceCheckedBadge lang={lang} checkedAt={checkedAt} register={register} />).container.textContent;
    };
    expect(line('2026-12-07T20:00:00Z', 'PMDC')).toBe('Licence checked by Shafi Shifa on 8 December 2026 (PMDC)');
    expect(line('2026-12-07T20:00:00Z', 'PMDC', 'ur')).toMatch(/^لائسنس شافی شفا نے .+ کو چیک کیا \(PMDC\)$/);
    expect(line(null, 'PMDC')).toBe('');
    expect(line('2026-12-07T20:00:00Z', null)).toBe('');
    expect(line('not a date', 'PMDC')).toBe('');
  });
});

describe('sample retirement', () => {
  it('leaves one department at its first certified doctor, and all at 10', () => {
    const legacy = ALL_DEPARTMENTS.find((d) => d.legacySlugs.length > 0)!;
    expect(visibleSamples(first, [])).toHaveLength(6);
    expect(visibleSamples(first, [doctor(1)])).toEqual([]);
    expect(visibleSamples(ALL_DEPARTMENTS[1], [doctor(1)])).toHaveLength(6);
    expect(visibleSamples(legacy, [doctor(1, { departmentSlug: legacy.legacySlugs[0] })])).toEqual([]);
    expect(visibleSamples(ALL_DEPARTMENTS[1], Array.from({ length: 9 }, (_, i) => doctor(i)))).toHaveLength(6);
    expect(visibleSamples(ALL_DEPARTMENTS[1], Array.from({ length: 10 }, (_, i) => doctor(i)))).toEqual([]);
    expect(visibleSamples(first, [], false)).toEqual([]);
  });

  it('at 10 certified doctors no sample is left anywhere, and empty departments invite doctors', async () => {
    const ten = Array.from({ length: 10 }, (_, i) => doctor(i));
    const { container } = hub(ten);
    expect(container.textContent).not.toMatch(/Sample/);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: String(ALL_DEPARTMENTS[1].id) } });
    expect(screen.getByRole('status').textContent).toMatch(/No provider has joined here yet\./);
    cleanup();

    for (const gateway of ['directory', 'matchmaker']) {
      const view = render(
        <SparkPremiumGatewayConsole lang="en" activeGateway={gateway as never} onSelectGateway={() => {}} onAddToCart={() => {}}
          onOpenPrescriptionModal={() => {}} onBookDoctor={() => {}} certifiedProfiles={ten} />,
      );
      expect(view.container.textContent).toMatch(/No provider has joined here yet/);
      expect(view.container.textContent).not.toMatch(/Sample listing/);
      cleanup();
    }

    const seen = vi.fn();
    window.addEventListener('ss:directory-search', seen);
    render(<ClinicianSearchPanel lang="en" certifiedProfiles={ten} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'heart' } });
    fireEvent.click(screen.getByRole('button', { name: 'See doctors in the directory' }));
    window.removeEventListener('ss:directory-search', seen);
    expect(seen.mock.calls[0][0].detail).toBe('heart');
    expect(screen.queryByTestId('clinician-results')).toBeNull();
  });

  it('does not crash with no doctors and no samples at all', () => {
    hub([], { showSamples: false });
    expect(screen.getByRole('status').textContent).toMatch(/No provider has joined here yet/);
  });

  it('links to WhatsApp only when our number is set', () => {
    render(<NoProviderYet lang="en" supportWhatsApp={null} />);
    expect(screen.queryByRole('link')).toBeNull();
    cleanup();
    render(<NoProviderYet lang="ur" supportWhatsApp="923001234567" />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://wa.me/923001234567?text=JOIN%20DOCTOR');
  });
});

describe('certificates', () => {
  it('accepts an old certificate with fee 0 and a new one with null fee and the licence check', async () => {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    vi.stubEnv('HONEYBEE_PUBLIC_KEY', publicKey.export({ type: 'spki', format: 'pem' }).toString());
    const sign = (doc: object) => ({
      ...doc,
      signature: { alg: 'Ed25519', keyId: 't', value: crypto.sign(null, Buffer.from(signingPayload(doc)), privateKey).toString('base64') },
    });
    const base = {
      protocol: 'honeybee-lock/1', issuer: 'honeybee-code-studio',
      issuedAt: new Date(Date.now() - 1000).toISOString(), expiresAt: new Date(Date.now() + 864e5).toISOString(),
    };
    const cert = (profileId: string, feePkr: number | null, extra = {}) => sign({
      ...base, type: 'doctor-profile', profileId, departmentSlug: first.slug, pmdcVerifiedAt: base.issuedAt,
      profile: { name: 'Dr. T', gender: 'male', pmdcNumber: '1-P', qualifications: '', hospital: 'C', zone: '', feePkr, timings: '', experienceYears: feePkr, photoConsent: false },
      ...extra,
    });
    const app = express().use(express.json());
    registerHoneybeeRoutes(app, memoryHoneybeeStore());
    const server = app.listen(0);
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/honeybee`;
    const post = (path: string, body: object) =>
      fetch(`${url}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.status);
    try {
      expect(await post('manifest', sign({
        ...base, site: 'shafishifa.com', mode: 'soft-launch', revokedProfileIds: [],
        features: { doctorProfiles: true, booking: false, sampleProfiles: true },
      }))).toBeLessThan(300);
      expect(await post('certificates', cert('old', 0))).toBeLessThan(300);
      expect(await post('certificates', cert('new', null, { licenceCheckedAt: '2026-12-07T20:00:00.000Z', licenceCheckedRegister: 'PMDC' }))).toBeLessThan(300);
      expect(await post('certificates', { ...cert('bad', null), licenceCheckedRegister: 'PMDC' })).toBe(401);
      const { profiles } = await (await fetch(`${url}/profiles`)).json();
      const by = (id: string) => profiles.find((p: { profileId: string }) => p.profileId === id);
      expect(by('old')).toMatchObject({ feePkr: 0, licenceCheckedAt: null, licenceCheckedRegister: null });
      expect(by('new')).toMatchObject({ feePkr: null, licenceCheckedAt: '2026-12-07T20:00:00.000Z', licenceCheckedRegister: 'PMDC' });
    } finally {
      server.close();
    }
  });
});
