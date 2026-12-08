import type { Express, Request, RequestHandler, Response } from "express";
import {
  buildCodeSystem,
  mapSourceToFhirDirectory,
} from "./map.ts";
import type {
  FhirBundle,
  FhirCapabilityStatement,
  FhirDirectoryBundle,
  FhirDirectoryResource,
  FhirOperationOutcome,
  FhirSource,
} from "./types.ts";

const FHIR_JSON_CONTENT_TYPE = "application/fhir+json; charset=utf-8";
const CACHE_TTL_MS = 5 * 60 * 1000;

export type FhirMountOptions = {
  enabled: boolean;
  loadSource: () => Promise<FhirSource> | FhirSource;
  rateLimiter?: RequestHandler;
};

type SearchableResourceType =
  | "Practitioner"
  | "PractitionerRole"
  | "Organization"
  | "Location"
  | "HealthcareService"
  | "CodeSystem";

const SEARCHABLE_TYPES = new Set<string>([
  "Practitioner",
  "PractitionerRole",
  "Organization",
  "Location",
  "HealthcareService",
  "CodeSystem",
]);

function makeOperationOutcome(
  severity: FhirOperationOutcome["issue"][number]["severity"],
  code: FhirOperationOutcome["issue"][number]["code"],
  diagnostics: string
): FhirOperationOutcome {
  return {
    resourceType: "OperationOutcome",
    id: `oo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    issue: [
      {
        severity,
        code,
        diagnostics,
      },
    ],
  };
}

function buildCapabilityStatement(baseUrl: string): FhirCapabilityStatement {
  return {
    resourceType: "CapabilityStatement",
    id: "shafi-shifa-fhir-directory",
    url: `${baseUrl}/metadata`,
    version: "1.0.0",
    name: "ShafiShifaProviderDirectory",
    title: "Shafi Shifa Read-Only FHIR R4 Provider Directory",
    status: "active",
    date: "2026-12-08",
    kind: "instance",
    implementation: { description: "Shafi Shifa provider directory", url: baseUrl },
    fhirVersion: "4.0.1",
    format: ["application/fhir+json", "json"],
    description:
      "Read-only FHIR R4 provider directory for Shafi Shifa. This is a directory, not a patient record exchange.",
    rest: [
      {
        mode: "server",
        resource: [
          {
            type: "Practitioner",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "name", type: "string" },
              { name: "_count", type: "number" },
            ],
          },
          {
            type: "PractitionerRole",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "specialty", type: "token" },
              { name: "organization", type: "reference" },
              { name: "_count", type: "number" },
            ],
          },
          {
            type: "Organization",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "name", type: "string" },
              { name: "_count", type: "number" },
            ],
          },
          {
            type: "Location",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "name", type: "string" },
              { name: "_count", type: "number" },
            ],
          },
          {
            type: "HealthcareService",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "name", type: "string" },
              { name: "organization", type: "reference" },
              { name: "_count", type: "number" },
            ],
          },
          {
            type: "CodeSystem",
            interaction: [{ code: "read" }, { code: "search-type" }],
            searchParam: [
              { name: "name", type: "string" },
              { name: "_count", type: "number" },
            ],
          },
        ],
      },
    ],
  };
}

function parseCount(rawCount: unknown): { count: number; error?: string } {
  if (rawCount === undefined || rawCount === null || rawCount === "") {
    return { count: 20 };
  }
  const str = Array.isArray(rawCount) ? String(rawCount[0] ?? "") : String(rawCount);
  if (!/^-?\d+$/.test(str.trim())) {
    return { count: 20, error: "_count must be an integer between 1 and 50." };
  }
  const parsed = Number(str.trim());
  if (parsed < 1 || parsed > 50) {
    return { count: 20, error: "_count must be between 1 and 50." };
  }
  return { count: parsed };
}

function getQueryStringValue(query: Record<string, unknown>, key: string): string | undefined {
  const val = query[key];
  if (val === undefined || val === null) return undefined;
  if (Array.isArray(val)) {
    return val.length > 0 ? String(val[0]) : undefined;
  }
  return String(val);
}

function filterResources(
  resourceType: SearchableResourceType,
  resources: FhirDirectoryResource[],
  query: Record<string, unknown>
): FhirDirectoryResource[] {
  const nameParam = getQueryStringValue(query, "name")?.trim().toLowerCase();
  const specialtyParam = getQueryStringValue(query, "specialty")?.trim().toLowerCase();
  const orgParam = getQueryStringValue(query, "organization")?.trim();

  return resources.filter((res) => {
    if (nameParam) {
      if (res.resourceType === "Practitioner") {
        const names = (res.name || []).map((n) => n.text.toLowerCase());
        if (!names.some((t) => t.includes(nameParam))) return false;
      } else if (
        res.resourceType === "Organization" ||
        res.resourceType === "Location" ||
        res.resourceType === "HealthcareService"
      ) {
        const n = (res.name || "").toLowerCase();
        if (!n.includes(nameParam)) return false;
      } else if (res.resourceType === "CodeSystem") {
        const hay = `${res.name} ${res.title}`.toLowerCase();
        if (!hay.includes(nameParam)) return false;
      }
    }

    if (specialtyParam && resourceType === "PractitionerRole" && res.resourceType === "PractitionerRole") {
      const specs = res.specialty || [];
      const matchesSpecialty = specs.some((concept) => {
        if (concept.text && concept.text.toLowerCase().includes(specialtyParam)) {
          return true;
        }
        return (concept.coding || []).some((coding) => {
          const codeMatch = (coding.code || "").toLowerCase() === specialtyParam;
          const displayMatch = (coding.display || "").toLowerCase().includes(specialtyParam);
          const systemAndCode =
            coding.system && coding.code
              ? `${coding.system}|${coding.code}`.toLowerCase() === specialtyParam
              : false;
          return codeMatch || displayMatch || systemAndCode;
        });
      });
      if (!matchesSpecialty) return false;
    }

    if (orgParam) {
      const normalizedRef = orgParam.startsWith("Organization/")
        ? orgParam
        : `Organization/${orgParam}`;

      if (resourceType === "PractitionerRole" && res.resourceType === "PractitionerRole") {
        const ref = res.organization?.reference;
        if (ref !== normalizedRef && ref !== orgParam) return false;
      } else if (
        resourceType === "HealthcareService" &&
        res.resourceType === "HealthcareService"
      ) {
        const ref = res.providedBy?.reference;
        if (ref !== normalizedRef && ref !== orgParam) return false;
      }
    }

    return true;
  });
}

function buildSelfLink(
  baseUrl: string,
  resourceType: SearchableResourceType,
  query: Record<string, unknown>,
  count: number,
  offset: number
): string {
  const params = new URLSearchParams();
  const knownKeysByType: Record<SearchableResourceType, string[]> = {
    Practitioner: ["name"],
    PractitionerRole: ["specialty", "organization"],
    Organization: ["name"],
    Location: ["name"],
    HealthcareService: ["name", "organization"],
    CodeSystem: ["name"],
  };

  for (const key of knownKeysByType[resourceType]) {
    const val = getQueryStringValue(query, key);
    if (val !== undefined && val !== "") {
      params.set(key, val);
    }
  }
  params.set("_count", String(count));
  if (offset > 0) params.set("_offset", String(offset));

  const qs = params.toString();
  return `${baseUrl}/${resourceType}${qs ? `?${qs}` : ""}`;
}

export function mountFhir(app: Express, options: FhirMountOptions): void {
  let cachedDirectory: FhirDirectoryBundle | null = null;
  let cachedAt = 0;

  async function getDirectory(): Promise<FhirDirectoryBundle> {
    const now = Date.now();
    if (cachedDirectory && now - cachedAt < CACHE_TTL_MS) {
      return cachedDirectory;
    }
    const raw = await options.loadSource();
    const mapped = raw ? mapSourceToFhirDirectory(raw) : mapSourceToFhirDirectory({
      doctors: [],
      facilities: [],
      shifts: [],
      providers: [],
      departments: [],
    });
    cachedDirectory = mapped;
    cachedAt = now;
    return mapped;
  }

  function sendFhir(res: Response, statusCode: number, body: unknown): void {
    res.status(statusCode).type(FHIR_JSON_CONTENT_TYPE).json(body);
  }

  const gate: RequestHandler = (req, res, next) => {
    if (!options.enabled) {
      return sendFhir(res, 404, makeOperationOutcome("error", "not-found", "FHIR R4 provider directory is disabled."));
    }
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return sendFhir(res, 405, makeOperationOutcome("error", "not-supported", "Only GET is supported on /fhir/r4."));
    }
    next();
  };

  app.use("/fhir/r4", gate, ...(options.rateLimiter ? [options.rateLimiter] : []), async (req: Request, res: Response) => {
    try {
      const normalizedPath = req.path;
      const query = req.query as Record<string, unknown>;
      const baseUrl = "https://shafishifa.com/fhir/r4";

      if (normalizedPath === "/" || normalizedPath === "/metadata") {
        sendFhir(res, 200, buildCapabilityStatement(baseUrl));
        return;
      }

      const segments = normalizedPath.replace(/^\/+/, "").split("/").filter(Boolean);
      const resourceTypeRaw = segments[0];
      const resourceId = segments[1];

      if (!resourceTypeRaw || !SEARCHABLE_TYPES.has(resourceTypeRaw)) {
        sendFhir(
          res,
          404,
          makeOperationOutcome(
            "error",
            "not-found",
            `Unknown FHIR resource endpoint: ${normalizedPath}`
          )
        );
        return;
      }

      const resourceType = resourceTypeRaw as SearchableResourceType;
      const dir = await getDirectory();

      const collectionByType: Record<SearchableResourceType, FhirDirectoryResource[]> = {
        Practitioner: dir.practitioners,
        PractitionerRole: dir.practitionerRoles,
        Organization: dir.organizations,
        Location: dir.locations,
        HealthcareService: dir.healthcareServices,
        CodeSystem: [
          dir.codeSystem || buildCodeSystem([]),
        ],
      };

      const collection = collectionByType[resourceType];

      // Read by ID
      if (resourceId !== undefined) {
        if (segments.length > 2) {
          sendFhir(
            res,
            404,
            makeOperationOutcome(
              "error",
              "not-found",
              `Unsupported FHIR path: ${normalizedPath}`
            )
          );
          return;
        }

        const found = collection.find((item) => item.id === resourceId);
        if (!found) {
          sendFhir(
            res,
            404,
            makeOperationOutcome(
              "error",
              "not-found",
              `${resourceType}/${resourceId} not found.`
            )
          );
          return;
        }

        sendFhir(res, 200, found);
        return;
      }

      // Search
      const { count, error: countError } = parseCount(query._count);
      if (countError) {
        sendFhir(
          res,
          400,
          makeOperationOutcome("error", "invalid", countError)
        );
        return;
      }

      const matched = filterResources(resourceType, collection, query);
      const offset = Math.max(0, Math.trunc(Number(getQueryStringValue(query, "_offset"))) || 0);
      const sliced = matched.slice(offset, offset + count);

      const bundle: FhirBundle = {
        resourceType: "Bundle",
        id: `bundle-${resourceType.toLowerCase()}-${Date.now()}`,
        type: "searchset",
        total: matched.length,
        link: [
          {
            relation: "self",
            url: buildSelfLink(baseUrl, resourceType, query, count, offset),
          },
          ...(offset + count < matched.length
            ? [{ relation: "next" as const, url: buildSelfLink(baseUrl, resourceType, query, count, offset + count) }]
            : []),
        ],
        entry: sliced.map((resource) => ({
          fullUrl: `${baseUrl}/${resourceType}/${resource.id}`,
          resource,
        })),
      };

      sendFhir(res, 200, bundle);
    } catch (err) {
      console.error("[fhir] directory not loaded:", err instanceof Error ? err.message : err);
      sendFhir(res, 503, makeOperationOutcome("error", "transient", "The directory is not available right now."));
    }
  });
}
