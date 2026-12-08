import QRCode from 'qrcode';
import { HONEYCOMB_36_NODES, isNodeInPilot, type HoneycombNode } from '../data/honeycombNodes';

export type QrCardTypeId = 'doctor' | 'lab' | 'pharmacy' | 'device_dealer' | 'patient_menu';

export interface QrCardTypeSpec {
  id: QrCardTypeId;
  keyword: string;
  labelEn: string;
  labelUr: string;
  afterScanEn: string;
  afterScanUr: string;
}

export const QR_CARD_TYPES: readonly QrCardTypeSpec[] = [
  {
    id: 'doctor',
    keyword: 'JOIN DOCTOR',
    labelEn: 'Join as doctor',
    labelUr: 'ڈاکٹر کے طور پر شامل ہوں',
    afterScanEn: 'Scan to send JOIN DOCTOR on WhatsApp and get your one-time sign-up link.',
    afterScanUr: 'واٹس ایپ پر JOIN DOCTOR بھیجنے اور رجسٹریشن لنک حاصل کرنے کے لیے اسکین کریں۔',
  },
  {
    id: 'lab',
    keyword: 'JOIN LAB',
    labelEn: 'Join as lab',
    labelUr: 'لیبارٹری کے طور پر شامل ہوں',
    afterScanEn: 'Scan to send JOIN LAB on WhatsApp and get your one-time sign-up link.',
    afterScanUr: 'واٹس ایپ پر JOIN LAB بھیجنے اور رجسٹریشن لنک حاصل کرنے کے لیے اسکین کریں۔',
  },
  {
    id: 'pharmacy',
    keyword: 'JOIN PHARMACY',
    labelEn: 'Join as pharmacy',
    labelUr: 'فارمیسی کے طور پر شامل ہوں',
    afterScanEn: 'Scan to send JOIN PHARMACY on WhatsApp and get your one-time sign-up link.',
    afterScanUr: 'واٹس ایپ پر JOIN PHARMACY بھیجنے اور رجسٹریشن لنک حاصل کرنے کے لیے اسکین کریں۔',
  },
  {
    id: 'device_dealer',
    keyword: 'JOIN DEVICES',
    labelEn: 'Join as device dealer',
    labelUr: 'طبی آلات ڈیلر کے طور پر شامل ہوں',
    afterScanEn: 'Scan to send JOIN DEVICES on WhatsApp and get your one-time sign-up link.',
    afterScanUr: 'واٹس ایپ پر JOIN DEVICES بھیجنے اور رجسٹریشن لنک حاصل کرنے کے لیے اسکین کریں۔',
  },
  {
    id: 'patient_menu',
    keyword: 'MENU',
    labelEn: 'Patient menu',
    labelUr: 'مریضوں کا مینو',
    afterScanEn: 'Scan to send MENU on WhatsApp for clinic hours, doctors and local help.',
    afterScanUr: 'کلینک اوقات، ڈاکٹرز اور مقامی رہنمائی کے لیے واٹس ایپ پر MENU بھیجنے کے لیے اسکین کریں۔',
  },
] as const;

export function getQrCardType(id: QrCardTypeId): QrCardTypeSpec {
  return QR_CARD_TYPES.find((t) => t.id === id) ?? QR_CARD_TYPES[0];
}

/** Pilot areas only. */
export function getPilotNodes(): HoneycombNode[] {
  return HONEYCOMB_36_NODES.filter((node) => isNodeInPilot(node.node_id));
}

export interface TehsilNodeGroup {
  tehsil: string;
  nodes: HoneycombNode[];
}

/** Pilot nodes grouped by tehsil in canonical order. */
export function getPilotNodesByTehsil(): TehsilNodeGroup[] {
  const groups = new Map<string, HoneycombNode[]>();
  for (const node of getPilotNodes()) {
    const list = groups.get(node.tehsil) ?? [];
    list.push(node);
    groups.set(node.tehsil, list);
  }
  return Array.from(groups.entries()).map(([tehsil, nodes]) => ({ tehsil, nodes }));
}

/**
 * Builds the exact wa.me link for a QR card, or null if no valid Pakistani WhatsApp number is set.
 * The text parameter is strictly the exact keyword so the bot's whole-message matcher succeeds.
 */
export function buildWhatsAppQrUrl(
  whatsappNumber: string | null | undefined,
  cardTypeId: QrCardTypeId,
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/\D/g, '');
  if (!/^92\d{10}$/.test(digits)) return null;
  const spec = getQrCardType(cardTypeId);
  return `https://wa.me/${digits}?text=${encodeURIComponent(spec.keyword)}`;
}

/**
 * Generates a black-on-white QR code PNG data URL with a 4-module quiet zone,
 * or null when no valid WhatsApp number is configured.
 */
export async function generateCardQrDataUrl(
  whatsappNumber: string | null | undefined,
  cardTypeId: QrCardTypeId,
): Promise<string | null> {
  const url = buildWhatsAppQrUrl(whatsappNumber, cardTypeId);
  if (!url) return null;
  return QRCode.toDataURL(url, {
    width: 720,
    margin: 4,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

/** Splits cards into A4 sheets of 4 A6 cards each. */
export function chunkCardsForA4<T>(cards: readonly T[], perPage = 4): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < cards.length; i += perPage) {
    pages.push(cards.slice(i, i + perPage));
  }
  return pages;
}
