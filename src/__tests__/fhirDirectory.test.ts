import { describe, expect, it, vi } from "vitest";
import type { AddressInfo } from "node:net";
import express from "express";
import { loadFhirSource } from "../../server/fhir/loadFhirSource";
import { makeFhirId, mapSourceToFhirDirectory } from "../../server/fhir/map";
import { mountFhir } from "../../server/fhir/mountFhir";
import type { FhirSource } from "../../server/fhir/types";

function createSampleSource(): FhirSource {
  return {
    departments: [
      { slug: "pediatrics", nameEn: "Pediatrics", nameUr: "بچوں کے امراض" },
      { slug: "orthopedics", nameEn: "Orthopedics", nameUr: "ہڈی جوڑ" },
    ],
    doctors: [
      {
        id: "doc-1",
        fullName: "Dr. Ayesha Tariq",
        credentials: ["MBBS", "FCPS"],
        departmentSlug: "pediatrics",
        isFemale: true,
        pmdcNumber: "PMDC-12345",
        pmdcChecked: true,
      },
      {
        id: "doc-unchecked",
        fullName: "Dr. Bilal Ahmed",
        credentials: ["MBBS"],
        departmentSlug: null,
        isFemale: false,
        pmdcNumber: "PMDC-99999",
        pmdcChecked: false,
      },
    ],
    facilities: [
      {
        id: "fac-1",
        name: "Model Town Clinic",
        address: "Block B, Model Town, Gujranwala",
        areaName: "Model Town",
      },
    ],
    shifts: [
      {
        id: "shift-overnight",
        doctorId: "doc-1",
        facilityId: "fac-1",
        daysOfWeek: [6], // Saturday
        start: "18:00",
        end: "02:00",
      },
      {
        id: "shift-missing-doc",
        doctorId: "non-existent-doc",
        facilityId: "fac-1",
        daysOfWeek: [1],
        start: "09:00",
        end: "13:00",
      },
      {
        id: "shift-missing-fac",
        doctorId: "doc-1",
        facilityId: "non-existent-fac",
        daysOfWeek: [2],
        start: "09:00",
        end: "13:00",
      },
    ],
    providers: [
      {
        id: "lab-checked",
        kind: "lab",
        name: "Shafi Diagnostic Lab",
        address: "GT Road, Gujranwala",
        areaName: "GT Road",
        licenceNumber: "LAB-777",
        licenceCheckedAt: "2026-11-01",
        isDemo: false,
      },
      {
        id: "pharm-unchecked",
        kind: "pharmacy",
        name: "Unchecked Pharmacy",
        address: "Satellite Town, Gujranwala",
        areaName: "Satellite Town",
        licenceNumber: "PHARM-000",
        licenceCheckedAt: null,
        isDemo: false,
      },
      {
        id: "lab-demo",
        kind: "lab",
        name: "Demo Test Lab 0300-1234567",
        address: "Demo Street",
        areaName: "Demo Area",
        licenceNumber: "DEMO-111",
        licenceCheckedAt: "2026-10-01",
        isDemo: true,
      },
    ],
  };
}

async function call(path: string, init: RequestInit = {}, extra: Partial<Parameters<typeof mountFhir>[1]> = {}) {
  const app = express();
  mountFhir(app, { enabled: true, loadSource: createSampleSource, ...extra });
  const server = app.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/fhir/r4${path}`, init);
    return { status: res.status, type: res.headers.get("content-type"), body: (await res.json()) as any };
  } finally {
    server.close();
  }
}

describe("FHIR R4 Provider Directory", () => {
  it("produces required fields and ensures every reference resolves", () => {
    const source = createSampleSource();
    const mapped = mapSourceToFhirDirectory(source);

    expect(mapped.codeSystem.resourceType).toBe("CodeSystem");
    expect(mapped.codeSystem.url).toContain("shafishifa.com");
    expect(mapped.practitioners.length).toBe(2);
    expect(mapped.practitionerRoles.length).toBe(1);

    const validRefs = new Set<string>([
      ...mapped.practitioners.map((p) => `Practitioner/${p.id}`),
      ...mapped.organizations.map((o) => `Organization/${o.id}`),
      ...mapped.locations.map((l) => `Location/${l.id}`),
      ...mapped.healthcareServices.map((s) => `HealthcareService/${s.id}`),
    ]);

    for (const role of mapped.practitionerRoles) {
      expect(role.practitioner?.reference).toBeDefined();
      expect(validRefs.has(role.practitioner!.reference)).toBe(true);
      expect(role.organization?.reference).toBeDefined();
      expect(validRefs.has(role.organization!.reference)).toBe(true);
      for (const loc of role.location || []) {
        expect(validRefs.has(loc.reference)).toBe(true);
      }
      for (const svc of role.healthcareService || []) {
        expect(validRefs.has(svc.reference)).toBe(true);
      }
    }

    for (const svc of mapped.healthcareServices) {
      if (svc.providedBy) {
        expect(validRefs.has(svc.providedBy.reference)).toBe(true);
      }
      for (const loc of svc.location || []) {
        expect(validRefs.has(loc.reference)).toBe(true);
      }
    }
  });

  it("excludes demo records, phone numbers, and unchecked licences", () => {
    const source = createSampleSource();
    const mapped = mapSourceToFhirDirectory(source);
    const serialized = JSON.stringify(mapped);

    expect(serialized).not.toContain("Demo Test Lab");
    expect(serialized).not.toContain("0300-1234567");
    expect(serialized).not.toContain("PMDC-99999");
    expect(serialized).not.toContain("PHARM-000");
    expect(serialized).toContain("PMDC-12345");
    expect(serialized).toContain("LAB-777");
  });

  it("splits overnight shift from Saturday night into Sunday", () => {
    const source = createSampleSource();
    const mapped = mapSourceToFhirDirectory(source);

    expect(mapped.practitionerRoles.length).toBe(1);
    const available = mapped.practitionerRoles[0].availableTime || [];
    expect(available.length).toBe(2);

    expect(available[0]).toEqual({
      daysOfWeek: ["sat"],
      availableStartTime: "18:00:00",
      availableEndTime: "23:59:59",
    });
    expect(available[1]).toEqual({
      daysOfWeek: ["sun"],
      availableStartTime: "00:00:00",
      availableEndTime: "02:00:00",
    });
  });

  it("answers GET, pages with a next link, and refuses POST", async () => {
    const first = await call("/Practitioner?_count=1&junk=1");
    expect(first.type).toContain("application/fhir+json");
    expect(first.body).toMatchObject({ resourceType: "Bundle", total: 2 });
    expect(first.body.link[0].url).not.toContain("junk");
    const next = new URL(first.body.link[1].url);
    expect((await call(`/Practitioner${next.search}`)).body.entry[0].resource.name[0].text).toBe("Dr. Bilal Ahmed");
    const post = await call("/Practitioner", { method: "POST" });
    expect(post).toMatchObject({ status: 405, body: { resourceType: "OperationOutcome" } });
  });

  it("answers 404 when disabled, stops at the rate limit, and hides database errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await call("/metadata", {}, { enabled: false })).status).toBe(404);
    expect((await call("/Practitioner", {}, { rateLimiter: (_q, r) => void r.status(429).json({}) })).status).toBe(429);
    const down = await call("/Practitioner", {}, { loadSource: () => Promise.reject(new Error("secret table")) });
    expect(down.status).toBe(503);
    expect(JSON.stringify(down.body)).not.toContain("secret");
  });

  it("keeps ids valid, unique and the same in any order", () => {
    const ids = (list: string[]) => {
      const used = new Set<string>();
      return Object.fromEntries(list.map((x) => [x, makeFhirId(x, used)]));
    };
    const list = ["shift_a", "dr/ali", "dr ali", "x".repeat(90)];
    expect(ids(list)).toEqual(ids([...list].reverse()));
    expect(new Set(Object.values(ids(list))).size).toBe(4);
    for (const id of Object.values(ids(list))) expect(id).toMatch(/^[A-Za-z0-9.-]{1,64}$/);
  });

  it("loads the roster and public labs, without phones", async () => {
    const ctx = {
      rosterServices: {
        directory: {
          load: async () => ({
            doctors: [{ doctor_id: "d1", full_name: "Dr. A", credentials: [], primary_specialty: "cardiology", phone_public: "0553251111" }],
            facilities: [{ facility_id: "f1", facility_name: "City Care", city: "Gujranwala", area_or_uc: "Model Town" }],
            shifts: [{ shift_id: "s1", doctor_id: "d1", facility_id: "f1", days_of_week: [1], start_time_local: "18:00", end_time_local: "00:00" }],
          }),
        },
      },
    } as any;
    const docs = async (c: string) => (c === "labs_public" ? [{ id: "wa-1", fullName: "City Lab", whatsappPhone: "923001234567", isDemo: false }] : []);
    const mapped = mapSourceToFhirDirectory(await loadFhirSource(ctx, docs));
    expect(JSON.stringify(mapped)).not.toMatch(/0553251111|3001234567/);
    expect(mapped.organizations.map((o) => o.name)).toEqual(["City Care", "City Lab"]);
    expect(mapped.practitionerRoles[0].specialty).toHaveLength(1);
    expect(mapped.practitionerRoles[0].availableTime).toHaveLength(1);
  });
});
