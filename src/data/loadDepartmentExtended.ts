/**
 * The 40-department sample registry (departmentsExtended.ts, about 63 KB) loads on demand, so it never
 * delays the first screen. Every caller shares one download.
 */
import { retryImport } from '../lib/retryImport';

export type DepartmentExtendedModule = typeof import('./departmentsExtended');

let pending: Promise<DepartmentExtendedModule> | null = null;

export function loadDepartmentExtended(): Promise<DepartmentExtendedModule> {
  if (!pending) {
    pending = retryImport(() => import('./departmentsExtended')).catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}
