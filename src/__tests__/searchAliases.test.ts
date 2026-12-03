import { describe, it, expect } from 'vitest';
import { SEARCH_ALIASES, matchAliases, aliasMatchesDepartment, aliasMatchesDepartmentId } from '../data/searchAliases';
import { ALL_DEPARTMENTS } from '../data/departments';
import { EXTENDED_DEPARTMENT_IDS } from '../data/departmentsExtended';

describe('everyday search words', () => {
  it('finds Cardiology from English, Roman Urdu and Urdu', () => {
    for (const q of ['heart', 'dil', 'دل', 'Dil ']) {
      expect(aliasMatchesDepartment(q, 'Clinical Cardiology')).toBe(true);
      expect(aliasMatchesDepartmentId(q, 'cardiology')).toBe(true);
    }
  });

  it('reads "kan" as ear, not the start of "kansar"', () => {
    const hubs = matchAliases('kan').flatMap((a) => a.hub);
    expect(hubs).toContain('ENT, Head & Neck');
    expect(hubs).not.toContain('Medical Oncology');
  });

  it('does not send heart searches to ENT', () => {
    expect(aliasMatchesDepartment('heart', 'ENT, Head & Neck Surgery')).toBe(false);
  });

  it('matches multi-word phrases and word starts', () => {
    expect(aliasMatchesDepartmentId('mujhe back pain hai', 'spine-surgery')).toBe(true);
    expect(aliasMatchesDepartmentId('bukh', 'infectious-diseases')).toBe(true);
    expect(matchAliases('a')).toEqual([]);
  });

  it('only points at departments that exist', () => {
    const names = ALL_DEPARTMENTS.map((d) => d.nameEn);
    for (const a of SEARCH_ALIASES) {
      for (const h of a.hub) expect(names.some((n) => n.startsWith(h)), h).toBe(true);
      for (const id of a.ids) expect(EXTENDED_DEPARTMENT_IDS, id).toContain(id);
    }
  });
});
