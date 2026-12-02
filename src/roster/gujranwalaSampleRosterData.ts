// SAMPLE DATA ONLY. Names, numbers and clinics are invented. Replace before go-live.
import {
  DoctorProfile,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { AuthorizedSenderRule } from "./createGujranwalaWebhook";

const VERIFIED = "2026-12-02T15:00:00+05:00";

export const SAMPLE_PRODUCTION_DOCTORS: DoctorProfile[] = [
  {
    doctor_id: "doc_sample_gjw_01",
    full_name: "Dr. Usman Ghani",
    credentials: ["MBBS", "FCPS"],
    primary_specialty: "pediatrics",
    secondary_specialties: ["emergency_night"],
    phone_public: "+92-55-0000201",
    last_verified_at: VERIFIED,
  },
  {
    doctor_id: "doc_sample_gjw_02",
    full_name: "Dr. Ayesha Siddique",
    credentials: ["MBBS", "FCPS"],
    primary_specialty: "gynecology",
    phone_public: "+92-55-0000202",
    last_verified_at: VERIFIED,
  },
  {
    doctor_id: "doc_sample_gjw_03",
    full_name: "Dr. Nasir Mahmood",
    credentials: ["MBBS", "MD"],
    primary_specialty: "general_medicine",
    secondary_specialties: ["emergency_night"],
    phone_public: "+92-55-0000203",
    last_verified_at: VERIFIED,
  },
  {
    doctor_id: "doc_sample_gjw_04",
    full_name: "Dr. Zohaib Akhtar",
    credentials: ["MBBS", "MS Ortho"],
    primary_specialty: "orthopedics",
    phone_public: "+92-55-0000204",
    last_verified_at: VERIFIED,
  },
];

export const SAMPLE_PRODUCTION_FACILITIES: FacilityLocation[] = [
  {
    facility_id: "fac_sample_model_town",
    facility_name: "Shafi Model Town Care Center (Sample)",
    facility_type: "private_hospital",
    city: "Gujranwala",
    area_or_uc: "Model Town",
    maps_url: "https://maps.google.com/?q=Model+Town+Gujranwala",
    supports_night_cover: true,
  },
  {
    facility_id: "fac_sample_civil_lines",
    facility_name: "Civil Lines Specialist Clinic (Sample)",
    facility_type: "private_clinic",
    city: "Gujranwala",
    area_or_uc: "Civil Lines",
    maps_url: "https://maps.google.com/?q=Civil+Lines+Gujranwala",
    supports_night_cover: false,
  },
  {
    facility_id: "fac_sample_satellite_town",
    facility_name: "Satellite Town Ortho & Medical Hub (Sample)",
    facility_type: "medical_complex",
    city: "Gujranwala",
    area_or_uc: "Satellite Town",
    maps_url: "https://maps.google.com/?q=Satellite+Town+Gujranwala",
    supports_night_cover: true,
  },
];

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

export const SAMPLE_PRODUCTION_SHIFTS: ShiftRule[] = [
  {
    shift_id: "shift_sample_med_1500",
    doctor_id: "doc_sample_gjw_03",
    facility_id: "fac_sample_model_town",
    specialty: "general_medicine",
    days_of_week: EVERY_DAY,
    start_time_local: "15:00",
    end_time_local: "18:00",
    lookahead_minutes: 180,
    coverage_mode: "regular",
    reliever_doctor_id: "doc_sample_gjw_01",
  },
  {
    shift_id: "shift_sample_peds_1900",
    doctor_id: "doc_sample_gjw_01",
    facility_id: "fac_sample_model_town",
    specialty: "pediatrics",
    days_of_week: EVERY_DAY,
    start_time_local: "19:00",
    end_time_local: "22:00",
    lookahead_minutes: 180,
    coverage_mode: "regular",
    reliever_doctor_id: "doc_sample_gjw_03",
  },
  {
    shift_id: "shift_sample_gyn_1600",
    doctor_id: "doc_sample_gjw_02",
    facility_id: "fac_sample_civil_lines",
    specialty: "gynecology",
    days_of_week: EVERY_DAY,
    start_time_local: "16:00",
    end_time_local: "19:00",
    lookahead_minutes: 180,
    coverage_mode: "regular",
  },
  {
    // Same doctor + facility as the 19:00 paediatrics shift: overrides must be per shift.
    shift_id: "shift_sample_night_0000",
    doctor_id: "doc_sample_gjw_01",
    facility_id: "fac_sample_model_town",
    specialty: "emergency_night",
    days_of_week: EVERY_DAY,
    start_time_local: "00:00",
    end_time_local: "06:00",
    lookahead_minutes: 180,
    coverage_mode: "night_early_am",
  },
  {
    shift_id: "shift_sample_ortho_2200",
    doctor_id: "doc_sample_gjw_04",
    facility_id: "fac_sample_satellite_town",
    specialty: "orthopedics",
    days_of_week: [1, 2, 3, 4, 5],
    start_time_local: "22:00",
    end_time_local: "02:00", // crosses midnight
    lookahead_minutes: 120,
    coverage_mode: "regular",
  },
];

export const SAMPLE_PRODUCTION_OVERRIDES: LiveStatusOverride[] = [
  {
    override_id: "ovr_sample_01",
    shift_id: "shift_sample_med_1500",
    doctor_id: "doc_sample_gjw_03",
    facility_id: "fac_sample_model_town",
    effective_date: "2026-12-02",
    status: "delayed",
    delay_minutes: 15,
    status_note: "Sample OPD delay (+15m)",
    expires_at: "2026-12-02T18:00:00+05:00",
  },
];

export const SAMPLE_PRODUCTION_NIGHT_STATES: NightCoverStateInput[] = [
  {
    facilityId: "fac_sample_model_town",
    specialty: "emergency_night",
    effectiveDate: "2026-12-02",
    active: true,
    window: { start: "00:00", end: "06:00" },
  },
];

export const SAMPLE_PRODUCTION_SENDERS: AuthorizedSenderRule[] = [
  { phoneNormalized: "923009990001", role: "clinic_desk", allowedFacilityIds: ["fac_sample_model_town"] },
  {
    phoneNormalized: "923009990002",
    role: "doctor",
    allowedFacilityIds: ["fac_sample_model_town"],
    allowedDoctorIds: ["doc_sample_gjw_01"],
  },
  { phoneNormalized: "923009990003", role: "clinic_desk", allowedFacilityIds: ["fac_sample_civil_lines"] },
];
