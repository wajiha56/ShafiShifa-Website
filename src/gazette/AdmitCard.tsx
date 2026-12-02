import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Calendar, MapPin, Printer, MessageCircle } from 'lucide-react';

export interface AdmitInfo {
  ref: string;
  patientName: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  /** The clinic or hospital, when it is a real place (sample listings have none). */
  place?: string;
}

/** The WhatsApp message. No number is set, so the patient chooses who receives it. */
export function admitMessage(a: AdmitInfo): string {
  return [
    '*Shafi Shifa · Admit card*',
    `Booking ref: *${a.ref}*`,
    `Patient: ${a.patientName}`,
    `Doctor: ${a.doctorName} (${a.department})`,
    `When: ${a.date} · ${a.time}`,
    a.place ? `Where: ${a.place}\nDirections: https://maps.google.com/?q=${encodeURIComponent(a.place)}` : '',
    'In an emergency call Rescue 1122.',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Print only the admit card (the print stylesheet hides the rest while html[data-print=admit] is set). */
export function printAdmitCard() {
  const root = document.documentElement;
  root.dataset.print = 'admit';
  const done = () => {
    delete root.dataset.print;
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

export const whatsappShareUrl = (a: AdmitInfo) => `https://wa.me/?text=${encodeURIComponent(admitMessage(a))}`;

/**
 * Admit card, shown only after a booking is confirmed. The QR code is a real, scannable code
 * (from the qrcode library) holding the booking reference; reception can read it with any phone camera.
 */
export const AdmitCard: React.FC<{ info: AdmitInfo }> = ({ info }) => {
  const [svg, setSvg] = useState<string>('');
  useEffect(() => {
    let live = true;
    QRCode.toString(`SHAFISHIFA:${info.ref}|${info.doctorName}|${info.date}`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
      .then((s) => live && setSvg(s))
      .catch(() => live && setSvg(''));
    return () => {
      live = false;
    };
  }, [info.ref, info.doctorName, info.date]);

  return (
    <section className="admit-card border-2 border-dashed border-stone-900 bg-[#FBF6E8] p-4 space-y-3 text-stone-900" aria-label="Admit card">
      <div className="flex items-start justify-between gap-4 border-b border-stone-300 pb-3">
        <div className="space-y-1 min-w-0">
          <p className="text-[11px] font-courier uppercase tracking-widest text-stone-600">Admit one patient · {info.ref}</p>
          <p className="font-gazette text-xl font-bold truncate">{info.patientName}</p>
          <p className="text-sm font-semibold">
            {info.doctorName} · {info.department}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-stone-700">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            {info.date} · {info.time}
          </p>
          {info.place && (
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(info.place)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold underline"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {info.place}
            </a>
          )}
        </div>
        <div
          className="w-24 h-24 shrink-0 bg-white border border-stone-900"
          role="img"
          aria-label={`QR code for booking ${info.ref}`}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      <div className="flex flex-wrap gap-2" data-no-print>
        <a
          href={whatsappShareUrl(info)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-lg text-white text-xs font-semibold"
          style={{ background: 'var(--whatsapp)' }}
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" /> Share on WhatsApp
        </a>
        <button
          type="button"
          onClick={printAdmitCard}
          className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-lg border border-stone-400 text-xs font-semibold"
        >
          <Printer className="w-4 h-4" aria-hidden="true" /> Print
        </button>
      </div>
      <p className="text-[11px] text-stone-600">Show this at reception. You choose who to send it to; nothing is sent automatically.</p>
    </section>
  );
};
