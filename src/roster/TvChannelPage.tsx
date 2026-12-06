import React, { useEffect, useMemo, useState } from "react";
import "./tv-channel.css";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DoctorProfile,
  evaluateHourlyRoster,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { useLiveGujranwalaRoster } from "./useLiveGujranwalaRoster";
import { buildLiveFeed, filterRosterCards } from "./buildLiveCityView";
import { buildTvTiles, coverageSummary, paginateTvTiles, tvSpecialtyLabel, TvTile } from "./tvChannel";
import { specialtyLabel } from "./specialtyLabels";
import { formatMinutesTo12h } from "./formatTime";
import { SpecialtyIcon } from "./specialtyIcons";

function pkt(d: Date, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", ...opts }).format(d);
}

export interface TvChannelViewProps {
  now: Date;
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides: LiveStatusOverride[];
  nightCoverStates: NightCoverStateInput[];
  pageIndex: number;
  lastSyncedAt?: Date | null;
  syncError?: string | null;
}

function Tile({ tile }: { tile: TvTile }) {
  const c = tile.card;
  return (
    <div className={`tv-tile tv-tile--${tile.state}`}>
      <div className="tv-tile-head">
        <SpecialtyIcon specialty={tile.specialty} className="tv-icon" />
        <span className="tv-spec">{tvSpecialtyLabel(tile.specialty)}</span>
        <span className="tv-spec-ur" lang="ur">{specialtyLabel(tile.specialty, "ur")}</span>
      </div>
      {c ? (
        <>
          <div className="tv-name">{c.doctor.full_name}</div>
          <div className="tv-meta">{c.doctor.credentials.join(", ")}</div>
          <div className="tv-meta">{c.facility.facility_name} · {c.facility.area_or_uc}</div>
          <div className="tv-tile-foot">
            <span className="tv-time">
              {formatMinutesTo12h(c.effective_start_minutes)} – {formatMinutesTo12h(c.effective_end_minutes)}
            </span>
            {tile.moreCount > 0 && <span className="tv-more">+{tile.moreCount} more</span>}
            <span className={c.is_delayed ? "tv-pill tv-pill--late" : "tv-pill"}>
              {tile.state === "arriving"
                ? `In ${c.minutes_until_start >= 60 ? `${Math.floor(c.minutes_until_start / 60)}h ${c.minutes_until_start % 60}m` : `${c.minutes_until_start} min`}`
                : c.is_delayed
                  ? `Late +${c.delay_minutes} min`
                  : c.roster_state === "night_early_am_cover"
                    ? "Night cover"
                    : "On duty now"}
            </span>
          </div>
        </>
      ) : (
        <div className="tv-none">
          <div>No specialist listed right now</div>
          <div lang="ur" className="tv-none-ur">اس وقت کوئی ماہر دستیاب نہیں</div>
          <div className="tv-meta">Urgent? Go to the nearest emergency or call 1122</div>
        </div>
      )}
    </div>
  );
}

/** 16:9 broadcast screen for the Gujranwala cable channel. No interaction, readable from a sofa. */
export function TvChannelView(props: TvChannelViewProps) {
  const grouped = useMemo(
    () =>
      evaluateHourlyRoster({
        now: props.now,
        doctors: props.doctors,
        facilities: props.facilities,
        shifts: props.shifts,
        overrides: props.overrides,
        nightCoverStates: props.nightCoverStates,
      }),
    [props.now, props.doctors, props.facilities, props.shifts, props.overrides, props.nightCoverStates]
  );
  const tiles = useMemo(() => buildTvTiles(filterRosterCards(grouped)), [grouped]);
  const pages = paginateTvTiles(tiles, 9);
  const page = pages[props.pageIndex % pages.length];
  const summary = coverageSummary(tiles);
  const feed = buildLiveFeed({
    overrides: props.overrides,
    shifts: props.shifts,
    doctors: props.doctors,
    facilities: props.facilities,
    limit: 8,
  });
  const tickerItems = feed.length
    ? feed.map((f) =>
        f.kind === "delayed"
          ? `${pkt(new Date(f.at), { hour: "numeric", minute: "2-digit" }).toUpperCase()}  ${f.doctorName} running ${f.delayMinutes} min late · ${f.area}`
          : f.kind === "sitting"
            ? `${pkt(new Date(f.at), { hour: "numeric", minute: "2-digit" }).toUpperCase()}  ${f.doctorName} is now sitting · ${f.area}`
            : `${pkt(new Date(f.at), { hour: "numeric", minute: "2-digit" }).toUpperCase()}  ${f.doctorName} not available${f.coveringDoctorName ? ` · ${f.coveringDoctorName} covering` : ""} · ${f.area}`
      )
    : ["All listed doctors are on their normal timings."];

  return (
    <div className="tv-root">
      <header className="tv-top">
        <div className="tv-brand">
          <span className="tv-brand-en">Shafi Shifa</span>
          <span className="tv-brand-ur" lang="ur">شافی شفا</span>
          <span className="tv-sub">Gujranwala specialist doctors · live, 24 hours</span>
        </div>
        <div className="tv-clock">
          <span className="tv-live"><span className="tv-live-dot" />LIVE</span>
          <span className="tv-time-big">{pkt(props.now, { hour: "numeric", minute: "2-digit" }).toUpperCase()}</span>
          <span className="tv-date">{pkt(props.now, { weekday: "long", day: "numeric", month: "long" })}</span>
        </div>
      </header>

      <div className="tv-status">
        <span><b>{summary.covered}</b> of {summary.total} specialties on duty now</span>
        <span><b>{summary.arriving}</b> arriving soon</span>
        <span className="tv-status-page">Page {page.index + 1} of {pages.length}</span>
        {props.syncError && <span className="tv-status-warn">Updating… showing last known timings</span>}
      </div>

      <main className="tv-grid">
        {page.tiles.map((t) => <Tile key={t.specialty} tile={t} />)}
      </main>

      <footer className="tv-bottom">
        <div className="tv-ticker" aria-hidden="true">
          <div className="tv-ticker-track">
            {tickerItems.map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>
        <div className="tv-legal">
          Timings are sent by the clinics and can change. Call before you go. In an emergency call <b>1122</b>.
          Listed by time and availability only. Full list: <b>shafishifa.com/live-gujranwala</b>
        </div>
      </footer>
    </div>
  );
}

export interface TvChannelPageProps {
  supabase: SupabaseClient;
  /** Seconds each page stays on screen. */
  pageSeconds?: number;
  onBack?: () => void;
}

/** Full-screen route for the cable feed: open /tv in a kiosk browser on the playout PC. */
export function TvChannelPage({ supabase, pageSeconds = 12, onBack }: TvChannelPageProps) {
  const live = useLiveGujranwalaRoster({ supabase, pollIntervalMs: 60_000 });
  const [now, setNow] = useState(() => new Date());
  const [pageIndex, setPageIndex] = useState(0);

  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else if (typeof window !== "undefined") window.location.assign("/");
  };

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 15_000);
    const pager = window.setInterval(() => setPageIndex((p) => p + 1), pageSeconds * 1000);
    // A 24x7 screen: reload once a day at about 4 AM PKT to clear memory.
    const reload = window.setInterval(() => {
      const h = Number(pkt(new Date(), { hour: "numeric", hour12: false }));
      if (h === 4) window.location.reload();
    }, 55 * 60 * 1000);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(pager);
      window.clearInterval(reload);
    };
  }, [pageSeconds]);

  return (
    <>
      <TvChannelView
        now={now}
        doctors={live.doctors}
        facilities={live.facilities}
        shifts={live.shifts}
        overrides={live.overrides}
        nightCoverStates={live.nightCoverStates}
        pageIndex={pageIndex}
        lastSyncedAt={live.lastSyncedAt}
        syncError={live.error}
      />
      <button
        type="button"
        onClick={handleBack}
        className="tv-back"
        aria-label="Back page"
      >
        ← Back / واپس
      </button>
    </>
  );
}

export default TvChannelPage;
