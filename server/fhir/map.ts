import crypto from "node:crypto";
import type {
  FhirAvailableTime,
  FhirCodeableConcept,
  FhirCodeSystem,
  FhirCodeSystemConcept,
  FhirDepartmentInput,
  FhirDirectoryBundle,
  FhirFacilityInput,
  FhirHealthcareService,
  FhirHumanName,
  FhirIdentifier,
  FhirLocation,
  FhirOrganization,
  FhirPractitioner,
  FhirPractitionerRole,
  FhirProviderInput,
  FhirShiftInput,
  FhirSource,
} from "./types.ts";

export const SPECIALTY_CODESYSTEM_URL =
  "https://shafishifa.com/fhir/CodeSystem/department-specialty";

export const ID_SYSTEMS = {
  doctor: "https://shafishifa.com/fhir/id/doctor",
  pmdc: "https://shafishifa.com/fhir/id/pmdc-licence",
  facility: "https://shafishifa.com/fhir/id/facility",
  provider: "https://shafishifa.com/fhir/id/provider",
  providerLicence: "https://shafishifa.com/fhir/id/provider-licence",
} as const;

const FHIR_DAY_CODES: readonly ("sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat")[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

/**
 * A valid FHIR id ([A-Za-z0-9-.], at most 64). "_" becomes "."; an id that needs any other change, or is too
 * long, gets a short hash of the original, so it stays the same whatever order the records load in.
 */
export function makeFhirId(raw: string, usedIds: Set<string>): string {
  const dotted = raw.trim().replace(/_/g, ".");
  const cleaned = dotted.replace(/[^A-Za-z0-9.-]/g, "-");
  const hashed = () => `${cleaned.slice(0, 51)}-${crypto.createHash("sha256").update(raw).digest("hex").slice(0, 12)}`;
  const id = cleaned === dotted && cleaned.length <= 64 && !usedIds.has(cleaned) ? cleaned : hashed();
  usedIds.add(id);
  return id;
}

function normalizeTime(hhmm: string | null | undefined): string | undefined {
  if (!hhmm) return undefined;
  const trimmed = hhmm.trim();
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!match) return undefined;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] !== undefined ? Number(match[3]) : 0;
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    Number.isNaN(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return undefined;
  }
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

/**
 * Splits overnight shifts (where end <= start, e.g., "18:00" to "02:00")
 * into two day entries:
 * - Day D: start -> "23:59:59"
 * - Day (D + 1) % 7: "00:00:00" -> end
 */
export function expandShiftToAvailableTimes(shift: FhirShiftInput): FhirAvailableTime[] {
  const startNorm = normalizeTime(shift.start);
  const endNorm = normalizeTime(shift.end);

  if (!startNorm || !endNorm) {
    return [];
  }

  const validDays = Array.from(
    new Set(
      (shift.daysOfWeek || []).filter(
        (d): d is number => Number.isInteger(d) && d >= 0 && d <= 6
      )
    )
  );

  if (validDays.length === 0) {
    return [];
  }

  const isOvernight = endNorm <= startNorm;
  const items: FhirAvailableTime[] = [];

  for (const dayIdx of validDays) {
    const dayCode = FHIR_DAY_CODES[dayIdx];
    if (endNorm === startNorm && startNorm === "00:00:00") {
      items.push({ daysOfWeek: [dayCode], allDay: true });
    } else if (!isOvernight) {
      items.push({
        daysOfWeek: [dayCode],
        availableStartTime: startNorm,
        availableEndTime: endNorm,
      });
    } else {
      items.push({
        daysOfWeek: [dayCode],
        availableStartTime: startNorm,
        availableEndTime: "23:59:59",
      });
      if (endNorm === "00:00:00") continue; // ends at midnight: nothing is left for the next day
      const nextDayCode = FHIR_DAY_CODES[(dayIdx + 1) % 7];
      items.push({
        daysOfWeek: [nextDayCode],
        availableStartTime: "00:00:00",
        availableEndTime: endNorm,
      });
    }
  }

  return items;
}

function buildSpecialtyConcept(
  dept: FhirDepartmentInput | undefined
): FhirCodeableConcept | undefined {
  if (!dept) return undefined;
  const display = dept.nameEn?.trim() || dept.slug.trim();

  return {
    coding: [
      {
        system: SPECIALTY_CODESYSTEM_URL,
        code: dept.slug,
        display,
      },
    ],
    text: display,
  };
}

export function buildCodeSystem(departments: FhirDepartmentInput[]): FhirCodeSystem {
  const concepts: FhirCodeSystemConcept[] = (departments || [])
    .filter((d) => Boolean(d.slug && d.slug.trim()))
    .map((d) => {
      const display = d.nameEn?.trim() || d.slug.trim();
      const urName = d.nameUr?.trim();
      return {
        code: d.slug.trim(),
        display,
        ...(urName
          ? {
              designation: [
                {
                  language: "ur",
                  value: urName,
                },
              ],
            }
          : {}),
      };
    });

  return {
    resourceType: "CodeSystem",
    id: "shafi-shifa-departments",
    url: SPECIALTY_CODESYSTEM_URL,
    version: "1.0.0",
    name: "ShafiShifaDepartments",
    title: "Shafi Shifa Clinical Departments",
    status: "active",
    content: "complete",
    ...(concepts.length > 0 ? { concept: concepts } : {}),
  };
}

export function mapSourceToFhirDirectory(source: FhirSource): FhirDirectoryBundle {
  const usedIds = new Set<string>();
  const codeSystem = buildCodeSystem(source.departments || []);

  const deptBySlug = new Map<string, FhirDepartmentInput>();
  for (const dept of source.departments || []) {
    if (dept.slug) {
      deptBySlug.set(dept.slug.trim(), dept);
    }
  }

  const practitioners: FhirPractitioner[] = [];
  const practitionerIdMap = new Map<string, string>();
  const practitionerDeptMap = new Map<string, string | null>();
  const practitionerNameMap = new Map<string, string>();

  for (const doc of source.doctors || []) {
    if (!doc.id || !doc.fullName || !doc.fullName.trim()) continue;
    const fhirId = makeFhirId(`prac-${doc.id}`, usedIds);
    practitionerIdMap.set(doc.id, fhirId);
    practitionerDeptMap.set(doc.id, doc.departmentSlug ?? null);
    practitionerNameMap.set(doc.id, doc.fullName.trim());

    const identifiers: FhirIdentifier[] = [
      {
        system: ID_SYSTEMS.doctor,
        value: doc.id,
      },
    ];

    if (doc.pmdcChecked && doc.pmdcNumber && doc.pmdcNumber.trim()) {
      identifiers.push({
        system: ID_SYSTEMS.pmdc,
        value: doc.pmdcNumber.trim(),
      });
    }

    const humanName: FhirHumanName = {
      text: doc.fullName.trim(),
    };

    const gender: FhirPractitioner["gender"] | undefined =
      doc.isFemale === true
        ? "female"
        : doc.isFemale === false
        ? "male"
        : undefined;

    const qualifications = (doc.credentials || [])
      .map((c) => c.trim())
      .filter(Boolean)
      .map((cred) => ({
        code: {
          text: cred,
        },
      }));

    practitioners.push({
      resourceType: "Practitioner",
      id: fhirId,
      active: true,
      identifier: identifiers,
      name: [humanName],
      ...(gender ? { gender } : {}),
      ...(qualifications.length > 0 ? { qualification: qualifications } : {}),
    });
  }

  const organizations: FhirOrganization[] = [];
  const locations: FhirLocation[] = [];
  const healthcareServices: FhirHealthcareService[] = [];

  const facilityOrgIdMap = new Map<string, string>();
  const facilityLocIdMap = new Map<string, string>();
  const facilityServiceIdMap = new Map<string, string>();
  const facilityNameMap = new Map<string, string>();

  for (const fac of (source.facilities || []) as FhirFacilityInput[]) {
    if (!fac.id || !fac.name || !fac.name.trim()) continue;
    const facName = fac.name.trim();
    facilityNameMap.set(fac.id, facName);

    const orgFhirId = makeFhirId(`org-fac-${fac.id}`, usedIds);
    facilityOrgIdMap.set(fac.id, orgFhirId);

    organizations.push({
      resourceType: "Organization",
      id: orgFhirId,
      active: true,
      identifier: [
        {
          system: ID_SYSTEMS.facility,
          value: fac.id,
        },
      ],
      type: [
        {
          coding: [
            {
              system: "https://shafishifa.com/fhir/organization-type",
              code: "facility",
              display: "Healthcare Facility",
            },
          ],
          text: "Healthcare Facility",
        },
      ],
      name: facName,
    });

    const hasAddress = Boolean(fac.address && fac.address.trim());
    const hasArea = Boolean(fac.areaName && fac.areaName.trim());
    const locFhirId = makeFhirId(`loc-fac-${fac.id}`, usedIds);
    facilityLocIdMap.set(fac.id, locFhirId);

    locations.push({
      resourceType: "Location",
      id: locFhirId,
      status: "active",
      name: facName,
      ...(hasAddress || hasArea
        ? {
            address: { text: [fac.address, fac.areaName].map((x) => x?.trim()).filter(Boolean).join(", ") },
          }
        : {}),
    });

    const svcFhirId = makeFhirId(`svc-fac-${fac.id}`, usedIds);
    facilityServiceIdMap.set(fac.id, svcFhirId);

    healthcareServices.push({
      resourceType: "HealthcareService",
      id: svcFhirId,
      active: true,
      providedBy: {
        reference: `Organization/${orgFhirId}`,
        display: facName,
      },
      location: [
        {
          reference: `Location/${locFhirId}`,
          display: facName,
        },
      ],
      name: facName,
    });
  }

  for (const prov of (source.providers || []) as FhirProviderInput[]) {
    if (prov.isDemo) continue;
    if (!prov.id || !prov.name || !prov.name.trim()) continue;

    const provName = prov.name.trim();
    const orgFhirId = makeFhirId(`org-${prov.kind}-${prov.id}`, usedIds);

    const identifiers: FhirIdentifier[] = [
      {
        system: ID_SYSTEMS.provider,
        value: prov.id,
      },
    ];

    if (
      prov.licenceCheckedAt &&
      prov.licenceCheckedAt.trim() &&
      prov.licenceNumber &&
      prov.licenceNumber.trim()
    ) {
      identifiers.push({
        system: ID_SYSTEMS.providerLicence,
        value: prov.licenceNumber.trim(),
      });
    }

    const kindLabel =
      prov.kind === "lab" ? "Diagnostic Laboratory" : "Pharmacy";

    organizations.push({
      resourceType: "Organization",
      id: orgFhirId,
      active: true,
      identifier: identifiers,
      type: [
        {
          coding: [
            {
              system: "https://shafishifa.com/fhir/organization-type",
              code: prov.kind,
              display: kindLabel,
            },
          ],
          text: kindLabel,
        },
      ],
      name: provName,
    });

    const locFhirId = makeFhirId(`loc-${prov.kind}-${prov.id}`, usedIds);
    const hasAddress = Boolean(prov.address && prov.address.trim());
    const hasArea = Boolean(prov.areaName && prov.areaName.trim());

    locations.push({
      resourceType: "Location",
      id: locFhirId,
      status: "active",
      name: provName,
      ...(hasAddress || hasArea
        ? {
            address: { text: [prov.address, prov.areaName].map((x) => x?.trim()).filter(Boolean).join(", ") },
          }
        : {}),
    });

    const svcFhirId = makeFhirId(`svc-${prov.kind}-${prov.id}`, usedIds);

    healthcareServices.push({
      resourceType: "HealthcareService",
      id: svcFhirId,
      active: true,
      providedBy: {
        reference: `Organization/${orgFhirId}`,
        display: provName,
      },
      location: [
        {
          reference: `Location/${locFhirId}`,
          display: provName,
        },
      ],
      category: [
        {
          coding: [
            {
              system: "https://shafishifa.com/fhir/service-category",
              code: prov.kind,
              display: kindLabel,
            },
          ],
          text: kindLabel,
        },
      ],
      name: `${provName} (${kindLabel})`,
    });
  }

  const practitionerRoles: FhirPractitionerRole[] = [];

  for (const shift of (source.shifts || []) as FhirShiftInput[]) {
    const pracFhirId = practitionerIdMap.get(shift.doctorId);
    const orgFhirId = facilityOrgIdMap.get(shift.facilityId);
    const locFhirId = facilityLocIdMap.get(shift.facilityId);
    const svcFhirId = facilityServiceIdMap.get(shift.facilityId);

    // Skip any shift whose doctor or facility is missing
    if (!pracFhirId || !orgFhirId) continue;

    const availableTime = expandShiftToAvailableTimes(shift);
    const roleFhirId = makeFhirId(`role-${shift.id}`, usedIds);

    const deptSlug = practitionerDeptMap.get(shift.doctorId) ?? null;
    const dept = deptSlug ? deptBySlug.get(deptSlug) : undefined;
    const specialty = buildSpecialtyConcept(dept);

    const pracDisplay = practitionerNameMap.get(shift.doctorId);
    const facDisplay = facilityNameMap.get(shift.facilityId);

    practitionerRoles.push({
      resourceType: "PractitionerRole",
      id: roleFhirId,
      active: true,
      practitioner: {
        reference: `Practitioner/${pracFhirId}`,
        ...(pracDisplay ? { display: pracDisplay } : {}),
      },
      organization: {
        reference: `Organization/${orgFhirId}`,
        ...(facDisplay ? { display: facDisplay } : {}),
      },
      ...(locFhirId
        ? {
            location: [
              {
                reference: `Location/${locFhirId}`,
                ...(facDisplay ? { display: facDisplay } : {}),
              },
            ],
          }
        : {}),
      ...(svcFhirId
        ? {
            healthcareService: [
              {
                reference: `HealthcareService/${svcFhirId}`,
                ...(facDisplay ? { display: facDisplay } : {}),
              },
            ],
          }
        : {}),
      ...(specialty ? { specialty: [specialty] } : {}),
      ...(availableTime.length > 0 ? { availableTime } : {}),
    });
  }

  return {
    practitioners,
    practitionerRoles,
    organizations,
    locations,
    healthcareServices,
    codeSystem,
  };
}
