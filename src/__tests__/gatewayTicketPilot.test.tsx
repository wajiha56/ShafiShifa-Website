import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GatewayTicket } from '../components/GatewayTicket';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';

const noop = () => {};
afterEach(cleanup);

describe('GatewayTicket hero: pilot area and honest numbers', () => {
  for (const lang of ['en', 'ur'] as const) {
    it(`(${lang}) leaves out Wazirabad and the invented 240-doctor count, and shows the real area count`, () => {
      const { container } = render(
        <GatewayTicket lang={lang} onSelectGateway={noop} onOpenCivilianPass={noop} onOpenDoctorPass={noop} />
      );
      const text = container.textContent ?? '';
      expect(text).not.toMatch(/wazirabad|وزیر ?آباد/i);
      expect(text).not.toContain('240');
      expect(text).not.toContain('تصدیق شدہ ڈاکٹرز');
      expect(text).toContain(String(PILOT_ZONE_COUNT));
    });
  }
});
