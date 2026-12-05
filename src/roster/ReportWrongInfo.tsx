import React from "react";
import { SUPPORT_WHATSAPP } from "../config";
import type { RosterLang } from "./specialtyLabels";

/**
 * "Info wrong?" on every doctor sheet (GAP-06). One tap opens WhatsApp to Shafi Shifa with the doctor,
 * shift and reason already written, so a wasted trip becomes a fix instead of lost trust.
 * Hidden until VITE_SUPPORT_WHATSAPP is set. Sends nothing by itself: the patient presses send.
 */
const REASONS: Array<{ key: string; en: string; ur: string }> = [
  { key: "closed", en: "Clinic was closed / wrong timing", ur: "کلینک بند تھا / وقت غلط ہے" },
  { key: "fee", en: "Wrong fee", ur: "فیس غلط ہے" },
  { key: "location", en: "Wrong location or map pin", ur: "پتہ یا نقشہ غلط ہے" },
  { key: "phone", en: "Wrong phone number", ur: "فون نمبر غلط ہے" },
];

export function reportWrongInfoUrl(params: {
  supportNumber: string;
  doctorName: string;
  facilityName: string;
  shiftId: string;
  reasonEn: string;
}): string {
  const text = [
    "Shafi Shifa · شافی شفا: wrong information report",
    `Doctor: ${params.doctorName}`,
    `Clinic: ${params.facilityName}`,
    `Shift: ${params.shiftId}`,
    `Problem: ${params.reasonEn}`,
  ].join("\n");
  return `https://wa.me/${params.supportNumber}?text=${encodeURIComponent(text)}`;
}

export const ReportWrongInfo: React.FC<{
  lang: RosterLang;
  doctorName: string;
  facilityName: string;
  shiftId: string;
  supportNumber?: string | null;
}> = ({ lang, doctorName, facilityName, shiftId, supportNumber = SUPPORT_WHATSAPP }) => {
  if (!supportNumber) return null;
  const ur = lang === "ur";
  return (
    <details data-testid="report-wrong-info" className="border-roster-rule rounded-xl border px-3 py-2 text-sm">
      <summary className="text-roster-secondary min-h-11 cursor-pointer py-2 font-semibold">
        {ur ? "معلومات غلط ہیں؟ ہمیں بتائیں" : "Info wrong? Tell us"}
      </summary>
      <ul className="mt-1 grid gap-2 pb-1">
        {REASONS.map((r) => (
          <li key={r.key}>
            <a
              href={reportWrongInfoUrl({ supportNumber, doctorName, facilityName, shiftId, reasonEn: r.en })}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-roster-elevated text-roster-primary border-roster-rule-strong flex min-h-11 items-center rounded-lg border px-3 py-2"
            >
              {ur ? r.ur : r.en}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
};
