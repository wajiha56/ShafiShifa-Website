import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  buildSampleTop6,
  HONEYCOMB_36_NODES,
  tierColorForFacilityTier,
  type FacilityTier,
  type HoneycombNode,
  type Top6DirectoryEntry,
  COMING_LATER_TEXT,
  isNodeInPilot,
} from '../data/honeycombNodes';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Safe browser Supabase client for the Shafi Shifa 36-Node Honeycomb network.
 * Falls back cleanly to the local 36-node sample dataset whenever env vars are absent.
 */
export const supabaseClient: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, { auth: { persistSession: false } })
    : null;

export const isSupabaseLive = Boolean(supabaseClient);

export interface HomeShifaBookingInput {
  node_id: number;
  patient_phone: string;
  service_type: string;
  preferred_slot: string;
  triage_urgency?: string;
}

export interface HomeShifaBookingResult {
  id: string;
  mode: 'live' | 'sample';
  created_at: string;
  node_id: number;
  service_type: string;
  preferred_slot: string;
  triage_urgency: string;
  status: string;
}

export interface HbcsOnboardingInput {
  onboarding_category: 'Gateway_UC' | 'Allied_Health' | 'Pharmacy_HBCS';
  node_id: number;
  entity_name: string;
  contact_whatsapp: string;
  license_or_council_id: string;
  cold_chain_available?: boolean;
  hbcs_sync_ready?: boolean;
}

export interface HbcsOnboardingResult {
  id: string;
  mode: 'live';
  created_at: string;
  verification_status: string;
}

export async function fetchHoneycombNodes(): Promise<{ nodes: HoneycombNode[]; mode: 'live' | 'sample' }> {
  if (!supabaseClient) {
    return { nodes: HONEYCOMB_36_NODES, mode: 'sample' };
  }
  try {
    const { data, error } = await supabaseClient
      .from('honeycomb_nodes')
      .select('node_id, tehsil, uc_code, area_en, area_ur, facility_tier')
      .order('node_id', { ascending: true });

    if (error || !data || data.length === 0) {
      return { nodes: HONEYCOMB_36_NODES, mode: 'sample' };
    }

    const mapped: HoneycombNode[] = data.map((row: any) => {
      const tier: FacilityTier =
        row.facility_tier === 'Central Hub' || row.facility_tier === 'Tehsil Hub'
          ? row.facility_tier
          : 'Peripheral UC';
      return {
        node_id: Number(row.node_id),
        tehsil: String(row.tehsil || ''),
        uc_code: String(row.uc_code || ''),
        area_en: String(row.area_en || ''),
        area_ur: String(row.area_ur || ''),
        facility_tier: tier,
        tier_color: tierColorForFacilityTier(tier),
        status: 'Live Supabase Node',
      };
    });
    return { nodes: mapped, mode: 'live' };
  } catch {
    return { nodes: HONEYCOMB_36_NODES, mode: 'sample' };
  }
}

export async function fetchTop6Directory(
  nodeId: number,
  specialty: string
): Promise<{
  specialists: Top6DirectoryEntry[];
  facilities: Top6DirectoryEntry[];
  mode: 'live' | 'sample' | 'coming_later';
}> {
  // "Coming later" nodes (outside the current pilot, see isNodeInPilot): no listings, not even samples.
  if (!isNodeInPilot(nodeId)) return { specialists: [], facilities: [], mode: 'coming_later' };
  if (supabaseClient) {
    try {
      const [specRes, facRes] = await Promise.all([
        supabaseClient
          .from('top6_directory')
          .select('*')
          .eq('node_id', nodeId)
          .eq('specialty', specialty)
          .eq('entity_type', 'Specialist')
          .eq('is_verified', true)
          .order('rank_position', { ascending: true })
          .limit(6),
        supabaseClient
          .from('top6_directory')
          .select('*')
          .eq('node_id', nodeId)
          .eq('specialty', specialty)
          .eq('entity_type', 'Facility')
          .eq('is_verified', true)
          .order('rank_position', { ascending: true })
          .limit(6),
      ]);

      const specs = (specRes.data ?? []) as Top6DirectoryEntry[];
      const facs = (facRes.data ?? []) as Top6DirectoryEntry[];
      if (!specRes.error && !facRes.error && (specs.length > 0 || facs.length > 0)) {
        return {
          specialists: specs.slice(0, 6),
          facilities: facs.slice(0, 6),
          mode: 'live',
        };
      }
    } catch {
      // fall through to API / sample fallback
    }
  }

  // Try backend /api/top6/:nodeId/:specialty, then local sample builder
  try {
    const res = await fetch(`/api/top6/${encodeURIComponent(String(nodeId))}/${encodeURIComponent(specialty)}`);
    if (res.ok) {
      const body = await res.json();
      if (Array.isArray(body?.top_6_specialists) && Array.isArray(body?.top_6_facilities)) {
        return {
          specialists: body.top_6_specialists.slice(0, 6),
          facilities: body.top_6_facilities.slice(0, 6),
          mode: body.mode === 'live' ? 'live' : 'sample',
        };
      }
    }
  } catch {
    // offline fallback
  }

  const fallback = buildSampleTop6(nodeId, specialty);
  return { ...fallback, mode: 'sample' };
}

/**
 * Saves a Home Shifa request. Returns a ticket ONLY when the request was really saved.
 * Order: the server first (it also alerts the admin), then a direct Supabase insert (protected by RLS)
 * if the server cannot be reached. If both fail this throws: the patient must never be shown a ticket
 * for a visit nobody knows about.
 */
export async function createHomeShifaBooking(
  input: HomeShifaBookingInput
): Promise<HomeShifaBookingResult> {
  if (!isNodeInPilot(input.node_id)) {
    throw new Error(COMING_LATER_TEXT.notice.en);
  }
  const payload = {
    node_id: input.node_id,
    patient_phone: input.patient_phone.trim(),
    service_type: input.service_type.trim(),
    preferred_slot: input.preferred_slot.trim(),
    triage_urgency: input.triage_urgency || 'Routine',
  };
  const ticket = (row: { id?: unknown; created_at?: unknown; status?: unknown }): HomeShifaBookingResult => ({
    id: String(row.id),
    mode: 'live',
    created_at: String(row.created_at || new Date().toISOString()),
    node_id: payload.node_id,
    service_type: payload.service_type,
    preferred_slot: payload.preferred_slot,
    triage_urgency: payload.triage_urgency,
    status: String(row.status || 'Pending_Dispatch'),
  });

  try {
    const res = await fetch('/api/home-shifa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const body = await res.json();
      const row = Array.isArray(body?.booking) ? body.booking[0] : body?.booking;
      if (body?.mode === 'live' && row?.id) return ticket(row);
    } else if (res.status === 409 || res.status === 400) {
      const body = await res.json().catch(() => ({}));
      throw new Error(String(body?.error || 'Home Shifa request was refused.'));
    }
  } catch (err) {
    if (err instanceof Error && !(err instanceof TypeError)) throw err; // refused by the server: do not retry
    // network error: fall through to the direct insert
  }

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('home_shifa_bookings')
      .insert(payload)
      .select('id, created_at, status')
      .single();
    if (!error && data) return ticket(data);
  }

  throw new Error('Home Shifa request was not saved.');
}

export async function submitHbcsOnboarding(
  input: HbcsOnboardingInput
): Promise<HbcsOnboardingResult> {
  const payload = {
    onboarding_category: input.onboarding_category,
    node_id: input.node_id,
    entity_name: input.entity_name.trim(),
    contact_whatsapp: input.contact_whatsapp.trim(),
    license_or_council_id: input.license_or_council_id.trim(),
    cold_chain_available: Boolean(input.cold_chain_available),
    hbcs_sync_ready: Boolean(input.hbcs_sync_ready),
  };

  if (!isNodeInPilot(payload.node_id)) {
    throw new Error(COMING_LATER_TEXT.notice.en);
  }

  const result = (row: any): HbcsOnboardingResult => ({
    id: String(row.id),
    mode: 'live',
    created_at: String(row.created_at || new Date().toISOString()),
    verification_status: String(row.verification_status || 'Pending_HBCS_Audit'),
  });

  // Server first; a direct Supabase insert only when the server cannot be reached.
  // Never a made-up confirmation ID: a provider must only see one for a saved row.
  try {
    const res = await fetch('/api/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const body = await res.json();
      const row = Array.isArray(body?.record) ? body.record[0] : body?.record;
      if (body?.mode === 'live' && row?.id) return result(row);
    } else if (res.status === 409 || res.status === 400) {
      const body = await res.json().catch(() => ({}));
      throw new Error(String(body?.error || 'Sign-up was refused.'));
    }
  } catch (err) {
    if (err instanceof Error && !(err instanceof TypeError)) throw err; // refused by the server: do not retry
  }

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('hbcs_onboarding_queue')
      .insert(payload)
      .select('id, created_at, verification_status')
      .single();
    if (!error && data) return result(data);
  }

  throw new Error('Sign-up was not saved.');
}
