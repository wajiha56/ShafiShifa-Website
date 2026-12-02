import React, { useEffect } from "react";
import { EvaluatedRosterCard } from "./evaluateHourlyRoster";

interface DoctorDetailSheetProps {
  card: EvaluatedRosterCard | null;
  onClose: () => void;
}

export function formatMinutesTo12h(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const DoctorDetailSheet: React.FC<DoctorDetailSheetProps> = ({ card, onClose }) => {
  useEffect(() => {
    if (!card) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [card, onClose]);

  if (!card) return null;

  const startLabel = formatMinutesTo12h(card.effective_start_minutes);
  const endLabel = formatMinutesTo12h(card.effective_end_minutes);
  const whatsappShareText = encodeURIComponent(
    `Shafi Shifa (شافی شفا) Gujranwala Roster:\n` +
      `${card.doctor.full_name} (${card.doctor.credentials.join(", ")})\n` +
      `Facility: ${card.facility.facility_name}, ${card.facility.area_or_uc}\n` +
      `Timing: ${startLabel} – ${endLabel}\n` +
      `Map: ${card.facility.maps_url}`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={card.doctor.full_name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-roster-surface border-roster-rule-strong w-full max-w-lg rounded-t-3xl border p-5 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="bg-roster-elevated text-roster-secondary border-roster-rule rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize">
              {card.specialty.replaceAll("_", " ")}
            </span>
            <h2 className="font-broadsheet text-roster-primary mt-2 text-xl font-bold">
              {card.doctor.full_name}
            </h2>
            <p className="text-roster-secondary text-xs">{card.doctor.credentials.join(" · ")}</p>
            {card.is_reliever_covering && card.relieved_doctor_name && (
              <p className="text-roster-muted mt-1 text-[11px]">
                Covering for {card.relieved_doctor_name}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong rounded-xl border px-3 py-1.5 text-xs font-semibold"
          >
            Close
          </button>
        </div>

        <div className="bg-roster-elevated border-roster-rule mt-4 space-y-2 rounded-2xl border p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-roster-muted font-medium">Facility</span>
            <span className="text-roster-primary font-semibold">{card.facility.facility_name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-roster-muted font-medium">Area / UC</span>
            <span className="text-roster-primary font-semibold">
              {card.facility.area_or_uc}, {card.facility.city}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-roster-muted font-medium">Effective Window</span>
            <span className="text-roster-primary font-semibold tabular-nums">
              {startLabel} – {endLabel} PKT
            </span>
          </div>
          {card.is_delayed && (
            <div className="flex items-center justify-between">
              <span className="text-roster-muted font-medium">Delay Status</span>
              <span className="text-delayed-fg font-semibold tabular-nums">
                Delayed +{card.delay_minutes} mins
              </span>
            </div>
          )}
          {card.status_note && (
            <p className="border-roster-rule text-roster-secondary border-t pt-2">{card.status_note}</p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <a
            href={`tel:${card.doctor.phone_public.replace(/[^\d+]/g, "")}`}
            className="bg-now-bg text-now-fg border-now-border rounded-xl border px-3 py-2.5 text-center text-xs font-bold"
          >
            Call Reception
          </a>
          <a
            href={card.facility.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong rounded-xl border px-3 py-2.5 text-center text-xs font-bold"
          >
            Open Maps
          </a>
          <a
            href={`https://wa.me/?text=${whatsappShareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-roster-elevated text-roster-primary border-roster-rule-strong rounded-xl border px-3 py-2.5 text-center text-xs font-bold"
          >
            Share to Family
          </a>
        </div>
      </div>
    </div>
  );
};
