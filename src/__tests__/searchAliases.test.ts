import { describe, it, expect } from 'vitest';
import { SEARCH_ALIASES, matchAliases, aliasMatchesDepartment, aliasMatchesDepartmentId, aliasMatchesDepartmentKey } from '../data/searchAliases';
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
    // The main directory now uses the one department list (everyday names), so each alias
    // must reach at least one of its departments through the clinician ids it names.
    for (const a of SEARCH_ALIASES) {
      for (const id of a.ids) expect(EXTENDED_DEPARTMENT_IDS, id).toContain(id);
      const reached = ALL_DEPARTMENTS.some((d) => a.ids.some((id) => aliasMatchesDepartmentKey(a.words[0], d.key) && id));
      expect(reached, a.words[0]).toBe(true);
    }
  });

  it('finds the renamed main-directory departments from everyday words', () => {
    const find = (q: string) => ALL_DEPARTMENTS.filter((d) => aliasMatchesDepartmentKey(q, d.key)).map((d) => d.key);
    expect(find('dil')).toContain('cardiology');
    expect(find('bacha')).toContain('pediatrics');
    expect(find('bukhar')).toContain('infectious_diseases');
  });
});
