import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { renderUcHtml, type UcZone } from '../../server/ucPages';
import { verifyDoctorRegistrationBackend } from '../../server/doctorVerification';
import { Sheet } from '../components/Sheet';

afterEach(cleanup);

const zone: UcZone = {
  id: 'gw-test',
  slug: 'test-town',
  nameEn: 'Test Town',
  nameUr: 'ٹیسٹ ٹاؤن',
  tehsil: 'Gujranwala City',
  segment: 'North',
  lat: 0,
  lng: 0,
  verified: false,
};

describe('Area pages', () => {
  it('say plainly when no doctor is listed, with no invented names, fees or "verified" claims', () => {
    const html = renderUcHtml(zone, [], 'https://shafishifa.com');
    expect(html).toMatch(/No doctors are listed in this area yet/);
    expect(html).not.toMatch(/verified/i);
    expect(html).not.toMatch(/PKR|Fee:/);
    expect(html).toContain('href="tel:1122"');
    expect(html).toContain('<link rel="canonical" href="https://shafishifa.com/uc/test-town" />');
  });

  it('show only the fields a listing has, escaped', () => {
    const html = renderUcHtml(zone, [{ fullName: 'Dr <b>A</b>', specialty: 'Cardiology', hospital: '', feeRange: '' }], 'https://x');
    expect(html).toContain('Dr &lt;b&gt;A&lt;/b&gt;');
    expect(html).not.toContain('Fee:');
    expect(html).toMatch(/1 doctor listed in Test Town/);
  });
});

describe('Doctor sign-up record', () => {
  const base = { fullName: 'Dr Test', pmdcNumber: '12345-P', specialty: 'Cardiology', whatsappPhone: '03001234567' };

  it('never fills in a fee, hours or area the doctor did not give', async () => {
    const r = await verifyDoctorRegistrationBackend({ ...base, disclaimerAccepted: true });
    expect(r.sanitizedRecord.consultationFee).toBeNull();
    expect(r.sanitizedRecord.practiceHours).toBe('');
    expect(r.sanitizedRecord.zoneId).toBe('');
    expect(r.sanitizedRecord.telehealthEnabled).toBe(false);
  });

  it('needs the disclaimer to be accepted, not assumed', async () => {
    const r = await verifyDoctorRegistrationBackend({ ...base });
    expect(r.isValid).toBe(false);
    expect(r.sanitizedRecord.disclaimerAccepted).toBe(false);
  });
});

describe('Pop-up sheet', () => {
  it('closes when the grab bar is dragged down far enough', () => {
    const onClose = vi.fn();
    render(
      <Sheet title="Book" onClose={onClose}>
        <p>Body</p>
      </Sheet>,
    );
    const head = screen.getByText('Book').parentElement!;
    fireEvent.touchStart(head, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(head, { touches: [{ clientY: 150 }] });
    fireEvent.touchEnd(head);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.touchStart(head, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(head, { touches: [{ clientY: 260 }] });
    fireEvent.touchEnd(head);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
