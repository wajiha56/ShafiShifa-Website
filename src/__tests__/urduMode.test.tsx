import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ALL_DEPARTMENTS, SHAFIPHARM_CATALOG } from '../data/departments';
import { SHOWCASE_ITEMS, HOME_KITS } from '../data/shafiFarmCatalog';
import { ITEM_UTILITY_UR, KIT_FOR_WHOM_UR } from '../data/shafiFarmCatalogUr';
import { say } from '../lib/urduLabels';
import { SparkPremiumGatewayConsole } from '../components/SparkPremiumGatewayConsole';
import { RegionalPresenceNodesSection } from '../components/RegionalPresenceNodesSection';

afterEach(cleanup);

// Urdu text must be Nastaliq (Arabic script): no Latin letters (Devanagari is checked in neuroUxAudit.test.tsx).
const LATIN = /[A-Za-z]/;
const isUrdu = (s: string) => s.trim().length > 0 && !LATIN.test(s);

describe('Urdu mode text', () => {
  it('gives every department an Urdu scope and Urdu common problems', () => {
    expect(ALL_DEPARTMENTS.length).toBeGreaterThan(0);
    for (const d of ALL_DEPARTMENTS) {
      expect(isUrdu(d.scopeUr), String(d.id)).toBe(true);
      expect(d.symptomsUr.length, String(d.id)).toBe(d.symptoms.length);
      d.symptomsUr.forEach((s) => expect(isUrdu(s), `${d.id}: ${s}`).toBe(true));
    }
  });

  it('gives every ShafiPharm product an Urdu badge and description', () => {
    for (const p of SHAFIPHARM_CATALOG) {
      expect(p.badgeUr.includes('50%'), String(p.id)).toBe(true);
      expect(isUrdu(p.descriptionUr), String(p.id)).toBe(true);
    }
  });

  it('gives every Shafi Farm item and kit an Urdu use line', () => {
    SHOWCASE_ITEMS.forEach((i) => expect(isUrdu(ITEM_UTILITY_UR[i.id] ?? ''), i.id).toBe(true));
    HOME_KITS.forEach((k) => expect(isUrdu(KIT_FOR_WHOM_UR[k.id] ?? ''), k.id).toBe(true));
  });

  it('translates sample area names only in Urdu mode', () => {
    expect(say('ur', 'Model Town')).toBe('ماڈل ٹاؤن');
    expect(say('en', 'Model Town')).toBe('Model Town');
  });

  it('shows ShafiPharm buttons in Urdu', () => {
    render(
      <SparkPremiumGatewayConsole
        lang="ur"
        activeGateway="shafipharm"
        onSelectGateway={vi.fn()}
        onAddToCart={vi.fn()}
        onOpenPrescriptionModal={vi.fn()}
        onBookDoctor={vi.fn()}
      />
    );
    expect(screen.getByText('نسخہ اپ لوڈ کریں')).toBeTruthy();
    expect(screen.queryByText('Upload Prescription')).toBeNull();
  });

  it('shows the area map labels in Urdu', () => {
    render(<RegionalPresenceNodesSection lang="ur" />);
    expect(screen.getByText('منتخب علاقہ')).toBeTruthy();
    expect(screen.getByText('ترسیل اور رسائی')).toBeTruthy();
    expect(screen.queryByText('Active Regional Node')).toBeNull();
    expect(screen.queryByText('Open UC Static Directory Page')).toBeNull();
  });
});
