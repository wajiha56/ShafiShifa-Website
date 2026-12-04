// @vitest-environment node
import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DoctorsLive24x7View } from '../../roster/DoctorsLive24x7Section';
import type { DoctorProfile, FacilityLocation, ShiftRule } from '../../roster/evaluateHourlyRoster';

const doc = (id: string, name: string): DoctorProfile => ({
  doctor_id: id, full_name: name, credentials: ['MBBS', 'FCPS'], primary_specialty: 'emergency_night',
  phone_public: '+92-55-1234567', last_verified_at: '2026-12-01T00:00:00+05:00',
});
const fac = (id: string, name: string): FacilityLocation => ({
  facility_id: id, facility_name: name, facility_type: 'private_hospital', city: 'Gujranwala',
  area_or_uc: 'Model Town', maps_url: 'https://maps.google.com', supports_night_cover: true,
});
const shift = (id: string, d: string, f: string, spec: string, start: string, end: string): ShiftRule => ({
  shift_id: id, doctor_id: d, facility_id: f, specialty: spec, days_of_week: [0, 1, 2, 3, 4, 5, 6],
  start_time_local: start, end_time_local: end, coverage_mode: 'regular',
});
const data = {
  doctors: [doc('a', 'Dr. Night Cover'), doc('b', 'Dr. Day Cover')],
  facilities: [fac('h1', 'Hospital One'), fac('h2', 'Hospital Two')],
  shifts: [shift('s1', 'a', 'h1', 'emergency_night', '00:00', '08:00'), shift('s2', 'b', 'h2', 'emergency_night', '08:00', '00:00')],
  overrides: [],
};
const at2am = new Date('2026-12-03T02:00:00+05:00');

describe('Doctors live 24/7 section', () => {
  it('says the roster is starting soon and lists the eight departments when not switched on', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="en" now={at2am} data={null} />);
    expect(html).toMatch(/Live roster starting soon/);
    expect((html.match(/<li /g) ?? []).length).toBe(8);
    expect(html).toMatch(/Women &amp; pregnancy/);
    expect(html).toMatch(/tel:1122/);
  });

  it('treats a switched-on roster with no shifts yet the same way', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="en" now={at2am} data={{ ...data, shifts: [] }} />);
    expect(html).toMatch(/Live roster starting soon/);
  });

  it('shows who covers Emergency at 2 AM, at which hospital, with a Call button and the next hand-over', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="en" now={at2am} data={data} />);
    expect(html).toMatch(/Dr\. Night Cover/);
    expect(html).toMatch(/Hospital One/);
    expect(html).toMatch(/until 8:00 AM/);
    expect(html).toMatch(/Dr\. Day Cover/);
    expect(html).toMatch(/from 8:00 AM/);
    expect(html).toMatch(/href="tel:\+92551234567"/);
    expect(html).toMatch(/href="\/live-gujranwala"/);
  });

  it('shows departments without cover plainly', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="en" now={at2am} data={data} />);
    expect(html).toMatch(/No consultant listed/);
  });

  it('says a department has nobody for the next 24 hours, without a misleading end time', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="en" now={at2am} data={data} />);
    // Anaesthesia has no shifts at all in this data.
    const anaesthesia = html.slice(html.indexOf('Anaesthesia (for operations)'));
    const card = anaesthesia.slice(0, anaesthesia.indexOf('</li>'));
    expect(card).toMatch(/No consultant listed for the next 24 hours/);
    expect(card).not.toMatch(/until/);
  });

  it('works in Urdu', () => {
    const html = renderToStaticMarkup(<DoctorsLive24x7View lang="ur" now={at2am} data={data} />);
    expect(html).toMatch(/ڈاکٹر لائیو · 24\/7/);
    expect(html).toMatch(/dir="rtl"/);
  });
});
