export type FhirDoctorInput = {
  id: string;
  fullName: string;
  credentials: string[];
  departmentSlug: string | null;
  isFemale: boolean | null;
  pmdcNumber: string | null;
  pmdcChecked: boolean;
};

export type FhirFacilityInput = {
  id: string;
  name: string;
  address: string | null;
  areaName: string | null;
};

export type FhirShiftInput = {
  id: string;
  doctorId: string;
  facilityId: string;
  daysOfWeek: number[]; // 0 = Sunday .. 6 = Saturday
  start: string; // e.g. "18:00"
  end: string; // e.g. "02:00" = next day when <= start
};

export type FhirProviderInput = {
  id: string;
  kind: "lab" | "pharmacy";
  name: string;
  address: string | null;
  areaName: string | null;
  licenceNumber: string | null;
  licenceCheckedAt: string | null;
  isDemo: boolean;
};

export type FhirDepartmentInput = {
  slug: string;
  nameEn: string;
  nameUr: string;
};

export type FhirSource = {
  doctors: FhirDoctorInput[];
  facilities: FhirFacilityInput[];
  shifts: FhirShiftInput[];
  providers: FhirProviderInput[];
  departments: FhirDepartmentInput[];
};

export type FhirResourceType =
  | "CapabilityStatement"
  | "Practitioner"
  | "PractitionerRole"
  | "Organization"
  | "Location"
  | "HealthcareService"
  | "CodeSystem"
  | "Bundle"
  | "OperationOutcome";

export type FhirIdentifier = {
  system: string;
  value: string;
  period?: {
    start?: string;
  };
};

export type FhirHumanName = {
  text: string;
  family?: string;
  given?: string[];
};

export type FhirCoding = {
  system?: string;
  code?: string;
  display?: string;
  _display?: {
    extension?: {
      url: string;
      valueString: string;
    }[];
  };
};

export type FhirCodeableConcept = {
  coding?: FhirCoding[];
  text?: string;
};

export type FhirReference = {
  reference: string;
  display?: string;
};

export type FhirAvailableTime = {
  daysOfWeek?: ("sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat")[];
  allDay?: boolean;
  availableStartTime?: string;
  availableEndTime?: string;
};

export type FhirPractitioner = {
  resourceType: "Practitioner";
  id: string;
  identifier?: FhirIdentifier[];
  active?: boolean;
  name?: FhirHumanName[];
  gender?: "male" | "female" | "other" | "unknown";
  qualification?: {
    code: FhirCodeableConcept;
  }[];
};

export type FhirPractitionerRole = {
  resourceType: "PractitionerRole";
  id: string;
  active?: boolean;
  practitioner?: FhirReference;
  organization?: FhirReference;
  location?: FhirReference[];
  healthcareService?: FhirReference[];
  specialty?: FhirCodeableConcept[];
  availableTime?: FhirAvailableTime[];
};

export type FhirOrganization = {
  resourceType: "Organization";
  id: string;
  identifier?: FhirIdentifier[];
  active?: boolean;
  type?: FhirCodeableConcept[];
  name?: string;
};

export type FhirLocation = {
  resourceType: "Location";
  id: string;
  status?: "active" | "suspended" | "inactive";
  name?: string;
  description?: string;
  address?: {
    text?: string;
    city?: string;
    district?: string;
  };
};

export type FhirHealthcareService = {
  resourceType: "HealthcareService";
  id: string;
  active?: boolean;
  providedBy?: FhirReference;
  location?: FhirReference[];
  category?: FhirCodeableConcept[];
  type?: FhirCodeableConcept[];
  name?: string;
};

export type FhirCodeSystemConcept = {
  code: string;
  display: string;
  designation?: {
    language: string;
    value: string;
  }[];
};

export type FhirCodeSystem = {
  resourceType: "CodeSystem";
  id: string;
  url: string;
  version?: string;
  name: string;
  title: string;
  status: "active" | "draft" | "retired" | "unknown";
  content: "complete" | "fragment" | "not-present" | "example";
  concept?: FhirCodeSystemConcept[];
};

export type FhirBundleEntry = {
  fullUrl?: string;
  resource?: FhirDirectoryResource;
};

export type FhirBundle = {
  resourceType: "Bundle";
  id: string;
  type: "searchset";
  total: number;
  link?: {
    relation: "self" | "next" | "previous";
    url: string;
  }[];
  entry?: FhirBundleEntry[];
};

export type FhirOperationOutcomeIssue = {
  severity: "fatal" | "error" | "warning" | "information";
  code:
    | "invalid"
    | "not-found"
    | "not-supported"
    | "processing" | "transient"
    | "forbidden"
    | "too-costly";
  diagnostics?: string;
};

export type FhirOperationOutcome = {
  resourceType: "OperationOutcome";
  id: string;
  issue: FhirOperationOutcomeIssue[];
};

export type FhirCapabilityStatementRestResource = {
  type:
    | "Practitioner"
    | "PractitionerRole"
    | "Organization"
    | "Location"
    | "HealthcareService"
    | "CodeSystem";
  interaction: { code: "read" | "search-type" }[];
  searchParam?: {
    name: string;
    type: "string" | "token" | "reference" | "number";
  }[];
};

export type FhirCapabilityStatement = {
  resourceType: "CapabilityStatement";
  id: string;
  url: string;
  version: string;
  name: string;
  title: string;
  status: "active" | "draft" | "retired" | "unknown";
  date: string;
  kind: "instance" | "capability" | "requirements";
  implementation: { description: string; url: string };
  fhirVersion: string;
  format: string[];
  description: string;
  rest: {
    mode: "server";
    resource: FhirCapabilityStatementRestResource[];
  }[];
};

export type FhirDirectoryResource =
  | FhirCapabilityStatement
  | FhirPractitioner
  | FhirPractitionerRole
  | FhirOrganization
  | fhirLocationOrAlias
  | FhirHealthcareService
  | FhirCodeSystem
  | FhirOperationOutcome;

type fhirLocationOrAlias = FhirLocation;

export type FhirDirectoryBundle = {
  practitioners: FhirPractitioner[];
  practitionerRoles: FhirPractitionerRole[];
  organizations: FhirOrganization[];
  locations: FhirLocation[];
  healthcareServices: FhirHealthcareService[];
  codeSystem: FhirCodeSystem;
};
