/** Sample doctors leave as real ones arrive: one department at a time, then everywhere. */
export const ALL_SAMPLES_RETIRE_AT = 10;

interface DepartmentSlugs {
  slug: string;
  legacySlugs: string[];
}
interface Certified {
  departmentSlug: string;
}

/** Old certificates may carry a slug from the previous department list. */
export const inDepartment = (dept: DepartmentSlugs, doctor: Certified): boolean =>
  doctor.departmentSlug === dept.slug || dept.legacySlugs.includes(doctor.departmentSlug);

/** False once Honeybee's manifest turns samples off, or 10 certified doctors are listed. */
export const samplesAllowed = (certified: readonly Certified[], showSamples = true): boolean =>
  showSamples && certified.length < ALL_SAMPLES_RETIRE_AT;

/** The samples a department may still show: none once it has a certified doctor. */
export function visibleSamples<T>(
  dept: DepartmentSlugs & { doctors: T[] },
  certified: readonly Certified[],
  showSamples = true,
): T[] {
  return samplesAllowed(certified, showSamples) && !certified.some((c) => inDepartment(dept, c)) ? dept.doctors : [];
}
