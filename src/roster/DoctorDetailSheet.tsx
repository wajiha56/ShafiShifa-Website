import React, { useEffect, useRef } from "react";
import { EvaluatedRosterCard } from "./evaluateHourlyRoster";
import { formatMinutesTo12h } from "./formatTime";
import { ClinicalZone } from "../theme/ClinicalZone";
import { ClinicalStatusBadge, statusKindForCard } from "./ClinicalStatusBadge";
import { PreVisitPredictabilityBadges } from "./PreVisitPredictabilityBadges";
import { FamilyTriageShareCard, buildFamilyShareMessage, whatsappShareUrl } from "./FamilyTriageShareCard";
import { ContextualCareKitCard } from "./ContextualCareKitCard";
import { recordDoorstepIntent } from "../lib/doorstepTruth";
import { specialtyLabel } from "./specialtyLabels";
import { pickVisitFacts } from "../shared/doctorFields";
import { ReportWrongInfo } from "./ReportWrongInfo";
import { useDialogFocus } from "../lib/useDialogFocus";

export { formatMinutesTo12h };

interface DoctorDetailSheetProps {
  card: EvaluatedRosterCard | null;
  onClose: () => void;
  lang?: "en" | "ur";
}

const T = {
  en: { close: "Close", facility: "Clinic", area: "Area", window: "Timing", delay: "Running late", call: "Call reception", map: "Directions", whatsapp: "WhatsApp family", covering: (n: string) => `Covering for ${n}`, mins: (m: number) => `+${m} min` },
  ur: { close: "بند کریں", facility: "کلینک", area: "علاقہ", window: "اوقات", delay: "تاخیر", call: "ریسیپشن کو کال", map: "راستہ", whatsapp: "واٹس ایپ", covering: (n: string) => `${n} کی جگہ`, mins: (m: number) => `${m} منٹ` },
};

export const DoctorDetailSheet: React.FC<DoctorDetailSheetProps> = ({ card, onClose, lang = "en" }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  // Focus in, Tab stays inside, focus back to the card that opened it (GAP-16).
  useDialogFocus(dialogRef, Boolean(card));
  useEffect(() => {
    if (!card) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [card, onClose]);

  if (!card) return null;
  const t = T[lang];
  const kind = statusKindForCard(card);
  const startLabel = formatMinutesTo12h(card.effective_start_minutes);
  const endLabel = formatMinutesTo12h(card.effective_end_minutes);
  // A generic portrait only when the clinic told us the doctor's gender; never a guess (AUDIT-19).
  const female = pickVisitFacts(card.doctor as unknown as Record<string, unknown>).isFemaleDoctor;
  const portrait = female === true ? "/products/doctor-female.webp" : female === false ? "/products/doctor-male.webp" : null;
  const intent = (action: "call" | "directions") =>
    recordDoorstepIntent({ shiftId: card.shift_id, doctorId: card.doctor.doctor_id, doctorName: card.doctor.full_name, facilityId: card.facility.facility_id, action });

  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={card.doctor.full_name} onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <ClinicalZone
        onClick={(e) => e.stopPropagation()}
        dir={lang === "ur" ? "rtl" : "ltr"}
        className="bg-roster-surface border-roster-rule-strong w-full max-w-lg rounded-t-3xl border p-5 shadow-xl sm:rounded-2xl space-y-4 max-h-[92dvh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          {portrait && (
            <img src={portrait} alt="" width={56} height={56} loading="lazy" data-testid="doctor-portrait"
              className="border-roster-rule h-14 w-14 shrink-0 rounded-2xl border object-cover" />
          )}
          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="bg-roster-elevated text-roster-secondary border-roster-rule rounded-full border px-2.5 py-0.5 text-[11px] font-semibold">
              {specialtyLabel(card.specialty, lang)}
            </span>
            <h2 className="text-roster-primary text-xl font-bold">{card.doctor.full_name}</h2>
            <p className="text-roster-secondary text-xs">{card.doctor.credentials.join(" · ")}</p>
            <ClinicalStatusBadge kind={kind} lang={lang} updatedAt={kind === "live" ? card.confirmed_at : undefined} />
            {card.doctor.pmdc_verified && card.doctor.pmdc_number && (
              <div><ClinicalStatusBadge kind="verified" lang={lang} label={`PMDC ${card.doctor.pmdc_number}`} /></div>
            )}
            {card.is_reliever_covering && card.relieved_doctor_name && (
              <p className="text-roster-muted text-[11px]">{t.covering(card.relieved_doctor_name)}</p>
            )}
          </div>
          <button type="button" onClick={onClose}
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong rounded-xl border px-3 py-1.5 text-xs font-semibold">
            {t.close}
          </button>
        </div>

        <PreVisitPredictabilityBadges doctor={card.doctor} facility={card.facility} lang={lang} />

        <div className="bg-roster-elevated border-roster-rule space-y-2 rounded-2xl border p-3.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-roster-muted font-medium">{t.facility}</span>
            <span className="text-roster-primary font-semibold">{card.facility.facility_name}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-roster-muted font-medium">{t.area}</span>
            <span className="text-roster-primary font-semibold">{card.facility.area_or_uc}, {card.facility.city}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-roster-muted font-medium">{t.window}</span>
            <span className="text-roster-primary font-semibold tabular-nums" dir="ltr">{startLabel} – {endLabel} PKT</span>
          </div>
          {card.is_delayed && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-roster-muted font-medium">{t.delay}</span>
              <span className="text-delayed-fg font-semibold tabular-nums">{t.mins(card.delay_minutes)}</span>
            </div>
          )}
        </div>

        {/* Arrival triad (AUDIT-40): stays at the bottom of the sheet, in thumb reach, until scrolled past.
            Bottom padding clears gesture pills and 3-button navigation bars (AUDIT-46). */}
        <div data-testid="arrival-triad"
          className="bg-roster-surface border-roster-rule sticky bottom-0 z-10 -mx-5 grid grid-cols-3 gap-2 border-t px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <a href={`tel:${card.doctor.phone_public.replace(/[^\d+]/g, "")}`} onClick={() => intent("call")}
            className="bg-now-bg text-now-fg border-now-border flex min-h-12 items-center justify-center rounded-xl border px-2 py-2.5 text-center text-sm font-bold">
            {t.call}
          </a>
          <a href={card.facility.maps_url} target="_blank" rel="noopener noreferrer" onClick={() => intent("directions")}
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong flex min-h-12 items-center justify-center rounded-xl border px-2 py-2.5 text-center text-sm font-bold">
            {t.map}
          </a>
          <a href={whatsappShareUrl(buildFamilyShareMessage(card))} target="_blank" rel="noopener noreferrer"
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong flex min-h-12 items-center justify-center rounded-xl border px-2 py-2.5 text-center text-sm font-bold">
            {t.whatsapp}
          </a>
        </div>

        <FamilyTriageShareCard card={card} lang={lang} />
        <ReportWrongInfo lang={lang} doctorName={card.doctor.full_name} facilityName={card.facility.facility_name} shiftId={card.shift_id} />
        <ContextualCareKitCard specialty={card.specialty} doctorName={card.doctor.full_name} facilityName={card.facility.facility_name} lang={lang} />
      </ClinicalZone>
    </div>
  );
};
