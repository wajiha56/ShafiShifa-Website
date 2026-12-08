import { describe, expect, it } from 'vitest';
import {
  QR_CARD_TYPES,
  buildWhatsAppQrUrl,
  chunkCardsForA4,
  generateCardQrDataUrl,
  getPilotNodes,
  getPilotNodesByTehsil,
} from '../admin/qrCards';
import { isRosterRoute } from '../roster/rosterPaths';
import { shouldShowAppShell } from '../shell/shellRoutes';

describe('WhatsApp QR cards (SS-6)', () => {
  it('encodes wa.me links that decode to the exact bot keyword for every card type', () => {
    const phone = '923001234567';
    const expected: Record<string, string> = {
      doctor: 'JOIN DOCTOR',
      lab: 'JOIN LAB',
      pharmacy: 'JOIN PHARMACY',
      device_dealer: 'JOIN DEVICES',
      patient_menu: 'MENU',
    };

    for (const cardType of QR_CARD_TYPES) {
      const link = buildWhatsAppQrUrl(phone, cardType.id);
      expect(link).not.toBeNull();
      const parsed = new URL(link!);
      expect(parsed.origin).toBe('https://wa.me');
      expect(parsed.pathname).toBe(`/${phone}`);
      expect(parsed.searchParams.get('text')).toBe(expected[cardType.id]);
    }
  });

  it('never includes Wazirabad or nodes 25 to 30 in pilot areas', () => {
    const pilot = getPilotNodes();
    expect(pilot).toHaveLength(30);

    const ids = pilot.map((n) => n.node_id);
    for (const excludedId of [25, 26, 27, 28, 29, 30]) {
      expect(ids).not.toContain(excludedId);
    }

    const groups = getPilotNodesByTehsil();
    const tehsils = groups.map((g) => g.tehsil);
    expect(tehsils).not.toContain('Wazirabad');
    expect(tehsils).toEqual([
      'Gujranwala City',
      'Gujranwala Saddar',
      'Kamoke',
      'Nowshera Virkan',
    ]);
  });

  it('returns null and generates no QR when the WhatsApp number is missing or invalid', async () => {
    expect(buildWhatsAppQrUrl(null, 'doctor')).toBeNull();
    expect(buildWhatsAppQrUrl(undefined, 'patient_menu')).toBeNull();
    expect(buildWhatsAppQrUrl('', 'lab')).toBeNull();
    expect(buildWhatsAppQrUrl('03001234567', 'pharmacy')).toBeNull();

    await expect(generateCardQrDataUrl(null, 'doctor')).resolves.toBeNull();
    await expect(generateCardQrDataUrl('', 'patient_menu')).resolves.toBeNull();
  });

  it('generates a local PNG data URL when a valid WhatsApp number is provided', async () => {
    const dataUrl = await generateCardQrDataUrl('923001234567', 'doctor');
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('chunks all 30 pilot areas into 8 A4 sheets of 4 A6 cards', () => {
    const sheets = chunkCardsForA4(getPilotNodes(), 4);
    expect(sheets).toHaveLength(8);
    expect(sheets[0]).toHaveLength(4);
    expect(sheets[7]).toHaveLength(2);
  });

  it('registers /admin/qr-cards as a standalone route without the app shell', () => {
    expect(isRosterRoute('/admin/qr-cards')).toBe(true);
    expect(shouldShowAppShell('/admin/qr-cards')).toBe(false);
  });
});
