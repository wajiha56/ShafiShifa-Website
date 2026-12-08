import { useEffect, useState } from 'react';
import { HONEYBEE_PROTOCOL, LOCKED_FEATURES, type HoneybeeStatus } from './protocol';
import type { DoctorProfile } from '../data/departments';

export interface CertifiedProfile extends DoctorProfile {
  departmentSlug: string;
  pmdcVerifiedAt: string;
  licenceCheckedAt: string | null;
  licenceCheckedRegister: string | null;
  photoUrl?: string;
  honeybeeCertified: true;
}

const FAIL_CLOSED: HoneybeeStatus = {
  protocol: HONEYBEE_PROTOCOL,
  mode: 'locked',
  features: LOCKED_FEATURES,
  keyConfigured: false,
  manifestValid: false,
  reason: 'Honeybee status could not be loaded, so the site stays locked.',
  issuedAt: null,
  expiresAt: null,
  certifiedCount: 0,
  checkedAt: new Date(0).toISOString(),
};

/** Reads the server-verified Honeybee Lock status. Any error → LOCKED (fail closed). */
export function useHoneybee() {
  const [status, setStatus] = useState<HoneybeeStatus>(FAIL_CLOSED);
  const [profiles, setProfiles] = useState<CertifiedProfile[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const s = (await (await fetch('/api/honeybee/status', { cache: 'no-store' })).json()) as HoneybeeStatus;
        if (!alive || s?.protocol !== HONEYBEE_PROTOCOL) return;
        setStatus(s);
        if (s.features.doctorProfiles) {
          const p = await (await fetch('/api/honeybee/profiles', { cache: 'no-store' })).json();
          if (!alive) return;
          setProfiles(
            (p.profiles || []).map(
              (c: any): CertifiedProfile => ({
                id: `hb-${c.profileId}`,
                name: c.name,
                gender: c.gender,
                pmdcNumber: c.pmdcNumber,
                qualifications: c.qualifications,
                hospital: c.hospital,
                zone: c.zone,
                feePkr: c.feePkr || null, // old certificates used 0 for "not given"
                timings: c.timings,
                onCall247: false,
                experienceYears: c.experienceYears || null,
                empathyScore: 0,
                precisionScore: 0,
                quoteEn: '',
                quoteUr: '',
                isSample: false,
                departmentSlug: c.departmentSlug,
                pmdcVerifiedAt: c.pmdcVerifiedAt,
                licenceCheckedAt: c.licenceCheckedAt ?? null,
                licenceCheckedRegister: c.licenceCheckedRegister ?? null,
                photoUrl: c.photoUrl,
                honeybeeCertified: true,
              })
            )
          );
        }
      } catch {
        /* stay locked */
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  /** A doctor may be booked only if Honeybee certified them AND the signed manifest allows booking. */
  const canBook = (doctor: DoctorProfile) =>
    status.features.booking && (doctor as Partial<CertifiedProfile>).honeybeeCertified === true;

  return { status, profiles, loaded, canBook };
}
