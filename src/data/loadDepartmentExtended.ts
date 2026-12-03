/**
 * The 40-department sample registry (departmentsExtended.ts, about 63 KB) loads on demand, so it never
 * delays the first screen. Every caller shares one download.
 */
export type DepartmentExtendedModule = typeof import('./departmentsExtended');

let pending: Promise<DepartmentExtendedModule> | null = null;

export function loadDepartmentExtended(): Promise<DepartmentExtendedModule> {
  pending ??= import('./departmentsExtended');
  return pending;
}
