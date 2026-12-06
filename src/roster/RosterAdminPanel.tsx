import React, { useState } from "react";
import { PLAIN_LABELS, SPECIALTY_LABELS, specialtyLabel } from "./specialtyLabels";
import { buildMandatoryRelays } from "./coverage24x7";
import { rowToDoctor, rowToFacility, rowToShift } from "./rosterRowMappers";

type Row = Record<string, unknown>;
type Directory = { doctors: Row[]; facilities: Row[]; shifts: Row[]; senders: Row[] };
type Kind = "doctor" | "facility" | "shift" | "sender";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SPECIALTIES = Object.entries(SPECIALTY_LABELS);

const EMPTY = {
  doctor: { doctor_id: "", full_name: "", credentials: "MBBS", primary_specialty: "general_medicine", phone_public: "", is_active: true },
  facility: { facility_id: "", facility_name: "", facility_type: "private_clinic", city: "Gujranwala", area_or_uc: "", maps_url: "https://maps.google.com/?q=", supports_night_cover: false, is_active: true },
  shift: { shift_id: "", doctor_id: "", facility_id: "", specialty: "general_medicine", days_of_week: [0, 1, 2, 3, 4, 5, 6], start_time_local: "17:00", end_time_local: "21:00", lookahead_minutes: 180, coverage_mode: "regular", reliever_doctor_id: "", is_active: true },
  sender: { phone: "", label: "", role: "clinic_desk", allowed_facility_ids: "", allowed_doctor_ids: "", is_active: true },
};

const asText = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v));

/**
 * Roster admin for Honeybee Code Studio. Mount at /admin/roster.
 * The token lives only in this tab's memory; it is never saved.
 */
export function RosterAdminPanel({ onBack }: { onBack?: () => void } = {}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else if (typeof window !== "undefined") window.location.assign("/");
  };
  const [token, setToken] = useState("");
  const [dir, setDir] = useState<Directory | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; lines: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [doctor, setDoctor] = useState<Row>(EMPTY.doctor);
  const [facility, setFacility] = useState<Row>(EMPTY.facility);
  const [shift, setShift] = useState<Row>(EMPTY.shift);
  const [sender, setSender] = useState<Row>(EMPTY.sender);

  async function call(path: string, body?: Row) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/roster/${path}`, {
        method: body ? "POST" : "GET",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((json.errors ?? [json.error ?? `HTTP ${res.status}`]).join("\n"));
      return json;
    } finally {
      setBusy(false);
    }
  }

  async function loadDirectory() {
    try {
      setDir(await call("directory"));
      setMsg({ ok: true, lines: ["Directory loaded."] });
    } catch (e) {
      setMsg({ ok: false, lines: String((e as Error).message).split("\n") });
    }
  }

  async function save(kind: Kind, body: Row) {
    try {
      await call(kind, body);
      setMsg({ ok: true, lines: [`Saved ${kind}. The live page picks it up within a minute.`] });
      if (dir) await loadDirectory();
    } catch (e) {
      setMsg({ ok: false, lines: String((e as Error).message).split("\n") });
    }
  }

  const field = (state: Row, set: (r: Row) => void, key: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="ssl-search">
      {label}
      <input {...props} value={asText(state[key])} onChange={(e) => set({ ...state, [key]: e.target.value })} />
    </label>
  );
  const check = (state: Row, set: (r: Row) => void, key: string, label: string) => (
    <label className="ssl-admin-check">
      <input type="checkbox" checked={Boolean(state[key])} onChange={(e) => set({ ...state, [key]: e.target.checked })} />
      {label}
    </label>
  );
  const specialtySelect = (state: Row, set: (r: Row) => void, key: string) => (
    <label className="ssl-select">
      Specialty
      <select value={asText(state[key])} onChange={(e) => set({ ...state, [key]: e.target.value })}>
        {SPECIALTIES.map(([k, v]) => <option key={k} value={k}>{PLAIN_LABELS[k]?.en ?? v.en} ({v.en}) · {PLAIN_LABELS[k]?.ur ?? v.ur}</option>)}
      </select>
    </label>
  );
  const idOptions = (rows: Row[] | undefined, idKey: string, nameKey: string) =>
    (rows ?? []).map((r) => <option key={asText(r[idKey])} value={asText(r[idKey])}>{asText(r[nameKey])} ({asText(r[idKey])})</option>);

  const days = (shift.days_of_week as number[]) ?? [];

  return (
    <div className="ssl-root">
      <div className="ssl-wrap">
        <header className="ssl-head">
          <div className="ssl-brand">
            <span className="ssl-brand-en">Roster admin</span>
            <span className="ssl-brand-ur" lang="ur">شافی شفا</span>
          </div>
          <div className="ssl-head-right">
            <button type="button" className="ssl-lang" onClick={handleBack} aria-label="Back page">
              ← Back / واپس
            </button>
            <label className="ssl-select">
              Admin token
              <input type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} />
            </label>
            <button type="button" className="ssl-lang" disabled={!token || busy} onClick={loadDirectory}>Load directory</button>
          </div>
        </header>

        {msg && (
          <div role="status" className={msg.ok ? "ssl-admin-msg" : "ssl-admin-msg ssl-admin-msg--err"}>
            {msg.lines.map((l) => <div key={l}>{l}</div>)}
          </div>
        )}

        {dir && (
          <p className="ssl-admin-summary">
            {dir.doctors.length} doctors · {dir.facilities.length} clinics · {dir.shifts.length} shifts · {dir.senders.length} WhatsApp numbers.
            Pick one below to edit it.
          </p>
        )}

        {dir && <CoverageCheck dir={dir} />}

        <div className="ssl-admin-grid">
          <form className="ssl-area" onSubmit={(e) => { e.preventDefault(); save("doctor", doctor); }}>
            <h2>Doctor</h2>
            {dir && (
              <label className="ssl-select">Edit existing
                <select value="" onChange={(e) => { const r = dir.doctors.find((d) => d.doctor_id === e.target.value); if (r) setDoctor({ ...r, credentials: asText(r.credentials) }); }}>
                  <option value="">Choose…</option>{idOptions(dir.doctors, "doctor_id", "full_name")}
                </select>
              </label>
            )}
            {field(doctor, setDoctor, "doctor_id", "Doctor ID (no spaces)", { required: true, pattern: "[A-Za-z0-9_-]{2,64}" })}
            {field(doctor, setDoctor, "full_name", "Full name", { required: true })}
            {field(doctor, setDoctor, "credentials", "Credentials (comma separated)")}
            {specialtySelect(doctor, setDoctor, "primary_specialty")}
            {field(doctor, setDoctor, "phone_public", "Public reception phone", { required: true, inputMode: "tel" })}
            {field(doctor, setDoctor, "firestore_doctor_id", "Firestore doctor ID (optional, links the verified profile)", { pattern: "[A-Za-z0-9_-]{1,128}" })}
            {check(doctor, setDoctor, "is_active", "Show on live page")}
            <button type="submit" className="ssl-lang" disabled={!token || busy}>Save doctor</button>
          </form>

          <form className="ssl-area" onSubmit={(e) => { e.preventDefault(); save("facility", facility); }}>
            <h2>Clinic or hospital</h2>
            {dir && (
              <label className="ssl-select">Edit existing
                <select value="" onChange={(e) => { const r = dir.facilities.find((f) => f.facility_id === e.target.value); if (r) setFacility(r); }}>
                  <option value="">Choose…</option>{idOptions(dir.facilities, "facility_id", "facility_name")}
                </select>
              </label>
            )}
            {field(facility, setFacility, "facility_id", "Facility ID (no spaces)", { required: true, pattern: "[A-Za-z0-9_-]{2,64}" })}
            {field(facility, setFacility, "facility_name", "Name", { required: true })}
            <label className="ssl-select">Type
              <select value={asText(facility.facility_type)} onChange={(e) => setFacility({ ...facility, facility_type: e.target.value })}>
                <option value="private_clinic">Private clinic</option>
                <option value="private_hospital">Private hospital</option>
                <option value="medical_complex">Medical complex</option>
                <option value="public_hospital">Public hospital</option>
              </select>
            </label>
            {field(facility, setFacility, "area_or_uc", "Area / Union Council", { required: true })}
            {field(facility, setFacility, "maps_url", "Google Maps link (https://)", { required: true, type: "url" })}
            {check(facility, setFacility, "supports_night_cover", "Has night cover")}
            {check(facility, setFacility, "is_active", "Show on live page")}
            <button type="submit" className="ssl-lang" disabled={!token || busy}>Save clinic</button>
          </form>

          <form className="ssl-area" onSubmit={(e) => { e.preventDefault(); save("shift", shift); }}>
            <h2>Shift timing</h2>
            {dir && (
              <label className="ssl-select">Edit existing
                <select value="" onChange={(e) => { const r = dir.shifts.find((s) => s.shift_id === e.target.value); if (r) setShift({ ...r, reliever_doctor_id: r.reliever_doctor_id ?? "" }); }}>
                  <option value="">Choose…</option>{idOptions(dir.shifts, "shift_id", "shift_id")}
                </select>
              </label>
            )}
            {field(shift, setShift, "shift_id", "Shift ID (no spaces, used in WhatsApp)", { required: true, pattern: "[A-Za-z0-9_-]{2,64}" })}
            <label className="ssl-select">Doctor
              <input list="ssl-admin-doctors" value={asText(shift.doctor_id)} required onChange={(e) => setShift({ ...shift, doctor_id: e.target.value })} />
            </label>
            <label className="ssl-select">Clinic
              <input list="ssl-admin-facilities" value={asText(shift.facility_id)} required onChange={(e) => setShift({ ...shift, facility_id: e.target.value })} />
            </label>
            {specialtySelect(shift, setShift, "specialty")}
            {field(shift, setShift, "start_time_local", "Starts (PKT)", { type: "time", required: true })}
            {field(shift, setShift, "end_time_local", "Ends (PKT; earlier than start = past midnight)", { type: "time", required: true })}
            <fieldset className="ssl-admin-days">
              <legend>Days</legend>
              {DAYS.map((d, i) => (
                <label key={d} className="ssl-admin-check">
                  <input type="checkbox" checked={days.includes(i)} onChange={(e) =>
                    setShift({ ...shift, days_of_week: e.target.checked ? [...days, i].sort() : days.filter((x) => x !== i) })} />
                  {d}
                </label>
              ))}
            </fieldset>
            <label className="ssl-select">Coverage
              <select value={asText(shift.coverage_mode)} onChange={(e) => setShift({ ...shift, coverage_mode: e.target.value })}>
                <option value="regular">Regular OPD</option>
                <option value="night_early_am">Night / early morning</option>
                <option value="on_call_fallback">On call (backup line)</option>
              </select>
            </label>
            <label className="ssl-select">Standing reliever (optional)
              <input list="ssl-admin-doctors" value={asText(shift.reliever_doctor_id)} onChange={(e) => setShift({ ...shift, reliever_doctor_id: e.target.value })} />
            </label>
            {check(shift, setShift, "is_active", "Active")}
            <button type="submit" className="ssl-lang" disabled={!token || busy}>Save shift</button>
          </form>

          <form className="ssl-area" onSubmit={(e) => { e.preventDefault(); save("sender", sender); }}>
            <h2>WhatsApp number allowed to update</h2>
            {dir && (
              <label className="ssl-select">Edit existing
                <select value="" onChange={(e) => { const r = dir.senders.find((s) => s.phone_normalized === e.target.value); if (r) setSender({ ...r, phone: r.phone_normalized, allowed_facility_ids: asText(r.allowed_facility_ids), allowed_doctor_ids: asText(r.allowed_doctor_ids) }); }}>
                  <option value="">Choose…</option>{idOptions(dir.senders, "phone_normalized", "label")}
                </select>
              </label>
            )}
            {field(sender, setSender, "phone", "Mobile number (e.g. 0300 1234567)", { required: true, inputMode: "tel" })}
            {field(sender, setSender, "label", "Who is this? (e.g. Model Town reception)")}
            <label className="ssl-select">Role
              <select value={asText(sender.role)} onChange={(e) => setSender({ ...sender, role: e.target.value })}>
                <option value="clinic_desk">Clinic desk</option>
                <option value="coordinator">Coordinator</option>
                <option value="doctor">Doctor (own shifts only)</option>
              </select>
            </label>
            {field(sender, setSender, "allowed_facility_ids", "Clinic IDs it may update (blank = all)")}
            {field(sender, setSender, "allowed_doctor_ids", "Doctor IDs it may update (blank = all)")}
            {check(sender, setSender, "is_active", "Active")}
            <button type="submit" className="ssl-lang" disabled={!token || busy}>Save number</button>
          </form>
        </div>

        <datalist id="ssl-admin-doctors">{idOptions(dir?.doctors, "doctor_id", "full_name")}</datalist>
        <datalist id="ssl-admin-facilities">{idOptions(dir?.facilities, "facility_id", "facility_name")}</datalist>
      </div>
    </div>
  );
}

const pkt = (ms: number) =>
  new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(ms));

/** Gaps in the 24/7 departments over the next 7 days, so they can be filled before patients find them. */
function CoverageCheck({ dir }: { dir: Directory }) {
  const relays = buildMandatoryRelays(
    new Date(),
    {
      doctors: dir.doctors.filter((d) => d.is_active !== false).map(rowToDoctor),
      facilities: dir.facilities.filter((f) => f.is_active !== false).map(rowToFacility),
      shifts: dir.shifts.filter((s) => s.is_active !== false).map(rowToShift),
    },
    24 * 7
  );
  return (
    <section className="ssl-area" aria-label="24/7 coverage check">
      <h2>24/7 coverage check · next 7 days</h2>
      <ul className="ssl-admin-cover">
        {relays.map((r) => {
          const gaps = r.segments.filter((s) => !s.doctor);
          return (
            <li key={r.specialty}>
              <b>{specialtyLabel(r.specialty, "en")}</b>{" "}
              {gaps.length === 0 ? (
                <span className="ssl-relay-ok">fully covered</span>
              ) : (
                <span className="ssl-relay-missing">
                  {gaps.length} gap{gaps.length > 1 ? "s" : ""}:{" "}
                  {gaps.slice(0, 4).map((g) => `${pkt(g.startMs)}–${pkt(g.endMs)}`).join(", ")}
                  {gaps.length > 4 ? " …" : ""}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default RosterAdminPanel;
