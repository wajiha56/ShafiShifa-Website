import React, { useEffect, useMemo, useState } from 'react';
import { BRAND, SUPPORT_WHATSAPP } from '../config';
import type { HoneycombNode } from '../data/honeycombNodes';
import {
  QR_CARD_TYPES,
  buildWhatsAppQrUrl,
  chunkCardsForA4,
  generateCardQrDataUrl,
  getPilotNodes,
  getPilotNodesByTehsil,
  getQrCardType,
  type QrCardTypeId,
} from './qrCards';
import './qr-cards-print.css';

const ALL_PILOT_VALUE = 'ALL_PILOT';

/**
 * Standalone printable WhatsApp QR cards page at /admin/qr-cards.
 * Holds no private data, so no admin token is required.
 */
export const QrCardsAdminPage: React.FC<{
  onBack?: () => void;
  whatsappNumber?: string | null;
}> = ({ onBack, whatsappNumber = SUPPORT_WHATSAPP }) => {
  const pilotNodes = useMemo(() => getPilotNodes(), []);
  const tehsilGroups = useMemo(() => getPilotNodesByTehsil(), []);

  const [areaSelection, setAreaSelection] = useState<string>(
    pilotNodes[0] ? String(pilotNodes[0].node_id) : ALL_PILOT_VALUE,
  );
  const [cardTypeId, setCardTypeId] = useState<QrCardTypeId>('doctor');
  const [fillSingleSheet, setFillSingleSheet] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const cardSpec = useMemo(() => getQrCardType(cardTypeId), [cardTypeId]);
  const qrLink = useMemo(
    () => buildWhatsAppQrUrl(whatsappNumber, cardTypeId),
    [whatsappNumber, cardTypeId],
  );

  useEffect(() => {
    let cancelled = false;
    if (!qrLink) {
      setQrDataUrl(null);
      return;
    }
    generateCardQrDataUrl(whatsappNumber, cardTypeId)
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [whatsappNumber, cardTypeId, qrLink]);

  const cardsToRender: HoneycombNode[] = useMemo(() => {
    if (areaSelection === ALL_PILOT_VALUE) {
      return pilotNodes;
    }
    const id = Number(areaSelection);
    const match = pilotNodes.find((n) => n.node_id === id);
    if (!match) return [];
    return fillSingleSheet ? [match, match, match, match] : [match];
  }, [areaSelection, pilotNodes, fillSingleSheet]);

  const sheets = useMemo(() => chunkCardsForA4(cardsToRender, 4), [cardsToRender]);

  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== 'undefined' && window.history.length > 1) window.history.back();
    else if (typeof window !== 'undefined') window.location.assign('/');
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  return (
    <div className="ssl-root">
      <div className="ssl-wrap">
        <header className="ssl-head no-print">
          <div className="ssl-brand">
            <span className="ssl-brand-en">WhatsApp QR cards</span>
            <span className="ssl-brand-ur font-urdu" lang="ur">
              {BRAND.ur}
            </span>
          </div>
          <div className="ssl-head-right">
            <button
              type="button"
              className="ssl-lang"
              style={{ minHeight: '44px', padding: '10px 14px', cursor: 'pointer' }}
              onClick={handleBack}
              aria-label="Back page"
            >
              ← Back / واپس
            </button>
            <button
              type="button"
              className="ssl-lang"
              style={{ minHeight: '44px', padding: '10px 14px', cursor: qrDataUrl ? 'pointer' : 'not-allowed' }}
              onClick={handlePrint}
              disabled={!qrDataUrl || cardsToRender.length === 0}
            >
              Print A4 / پرنٹ کریں
            </button>
          </div>
        </header>

        <section className="ssqr-controls no-print" aria-label="QR card options">
          <label className="ssqr-field" htmlFor="ssqr-area-select">
            <span>Area (Gujranwala pilot) / علاقہ</span>
            <select
              id="ssqr-area-select"
              value={areaSelection}
              onChange={(e) => setAreaSelection(e.target.value)}
            >
              <option value={ALL_PILOT_VALUE}>
                All pilot areas ({pilotNodes.length}) / تمام پائلٹ علاقے
              </option>
              {tehsilGroups.map((group) => (
                <optgroup key={group.tehsil} label={group.tehsil}>
                  {group.nodes.map((node) => (
                    <option key={node.node_id} value={String(node.node_id)}>
                      {node.uc_code} · {node.area_en} — {node.area_ur}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <label className="ssqr-field" htmlFor="ssqr-type-select">
            <span>Card type / کارڈ کی قسم</span>
            <select
              id="ssqr-type-select"
              value={cardTypeId}
              onChange={(e) => setCardTypeId(e.target.value as QrCardTypeId)}
            >
              {QR_CARD_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.labelEn} ({t.keyword}) — {t.labelUr}
                </option>
              ))}
            </select>
          </label>

          {areaSelection !== ALL_PILOT_VALUE && (
            <label className="ssqr-checkbox" htmlFor="ssqr-fill-sheet">
              <input
                id="ssqr-fill-sheet"
                type="checkbox"
                checked={fillSingleSheet}
                onChange={(e) => setFillSingleSheet(e.target.checked)}
              />
              <span>4 copies on 1 A4 sheet / ایک صفحے پر 4 کارڈ</span>
            </label>
          )}
        </section>

        {cardTypeId === 'patient_menu' && (
          <p className="ssqr-notice no-print">
            Print these only after the patient menu is switched on (WHATSAPP_PATIENT_MENU), or the scan gets no reply.
          </p>
        )}

        {!qrLink ? (
          <div role="alert" className="ssqr-notice">
            <div>Add the WhatsApp number first</div>
            <div className="font-urdu" lang="ur" dir="rtl" style={{ marginTop: '6px' }}>
              پہلے واٹس ایپ نمبر شامل کریں
            </div>
          </div>
        ) : (
          <div className="ssqr-sheets" aria-label="Printable A4 sheets">
            {sheets.map((sheetCards, pageIndex) => (
              <section
                key={`sheet-${pageIndex}`}
                className="ssqr-sheet"
                aria-label={`A4 sheet ${pageIndex + 1}`}
              >
                {sheetCards.map((node, cardIndex) => (
                  <article
                    key={`${node.node_id}-${cardIndex}`}
                    className="ssqr-card"
                    aria-label={`${node.area_en} ${cardSpec.labelEn}`}
                  >
                    <div className="ssqr-card-brand">
                      <div className="ssqr-brand-en">{BRAND.en}</div>
                      <div className="ssqr-brand-ur font-urdu" lang="ur" dir="rtl">
                        {BRAND.ur}
                      </div>
                    </div>

                    <div className="ssqr-card-area">
                      <div className="ssqr-area-en">{node.area_en}</div>
                      <div className="ssqr-area-ur font-urdu" lang="ur" dir="rtl">
                        {node.area_ur}
                      </div>
                      <div className="ssqr-area-tehsil">
                        {node.tehsil} · {node.uc_code}
                      </div>
                    </div>

                    <div className="ssqr-qr-wrap">
                      {qrDataUrl && (
                        <img
                          src={qrDataUrl}
                          alt={`WhatsApp QR code for ${cardSpec.keyword}`}
                          className="ssqr-qr-img"
                        />
                      )}
                    </div>

                    <div>
                      <div className="ssqr-card-type">
                        {cardSpec.labelEn} ·{' '}
                        <span className="font-urdu" lang="ur">
                          {cardSpec.labelUr}
                        </span>
                      </div>
                      <p className="ssqr-card-desc">{cardSpec.afterScanEn}</p>
                      <p className="ssqr-card-desc-ur font-urdu" lang="ur" dir="rtl">
                        {cardSpec.afterScanUr}
                      </p>
                    </div>

                    <div className="ssqr-card-footer">
                      <span>Emergency: {BRAND.emergencyPhone}</span>
                      <span className="font-urdu" lang="ur" dir="rtl">
                        ایمرجنسی: {BRAND.emergencyPhone}
                      </span>
                    </div>
                  </article>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
