import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(__dirname, '../../public/dashboard/mizan.html'), 'utf8');

describe('Mizan self-check page', () => {
  it('uses the website 10 dimensions in order', () => {
    const names = [...html.matchAll(/\{n:"(\d+)\. ([^"(]+)/g)].map((m) => `${m[1]}. ${m[2].trim()}`);
    expect(names).toEqual([
      '1. جسمانی صحت', '2. ذہنی صحت', '3. جذباتی صحت', '4. روحانی صحت', '5. سماجی صحت',
      '6. زچہ بچہ اور خاندانی صحت', '7. مالی صحت', '8. ماحولیاتی صحت', '9. فکری صحت', '10. پیشہ ورانہ صحت',
    ]);
  });

  it('shows emergency and helpline numbers and sends nothing', () => {
    expect(html).toContain('1122');
    expect(html).toContain('0311-7786264');
    expect(html).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
  });
});

const en = readFileSync(resolve(__dirname, '../../public/dashboard/mizan-en.html'), 'utf8');

describe('English Mizan self-check page', () => {
  it('uses the website 10 dimensions in order', () => {
    const names = [...en.matchAll(/^\["([^"]+)","/gm)].map((m) => m[1]);
    expect(names).toEqual([
      'Physical', 'Mental', 'Emotional', 'Spiritual', 'Social',
      'Maternal & Family', 'Financial', 'Environmental', 'Intellectual', 'Occupational',
    ]);
  });

  it('shows emergency and helpline numbers, links to Urdu, and sends nothing', () => {
    expect(en).toContain('1122');
    expect(en).toContain('0311-7786264');
    expect(en).toContain('/dashboard/mizan.html');
    expect(en).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
  });
});
