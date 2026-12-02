import { describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const loaded = vi.fn();
vi.mock('../lib/firebaseCore', () => {
  loaded();
  return {
    auth: { currentUser: { uid: 'u1' }, authStateReady: () => Promise.resolve() },
    watchAuth: (cb: (u: unknown) => void) => {
      cb({ uid: 'u1' });
      return () => {};
    },
    addRecord: vi.fn(() => Promise.resolve({ id: 'doc1' })),
    signInWithGoogle: vi.fn(),
    signOutUser: vi.fn(),
  };
});

import { auth, getAuthUser, addRecord } from '../lib/firebase';

describe('Firebase loads lazily', () => {
  it('is not loaded on import, and loads when a handler needs the user', async () => {
    expect(loaded).not.toHaveBeenCalled();
    expect(auth.currentUser).toBeNull();
    const u = await getAuthUser();
    expect(u).toEqual({ uid: 'u1' });
    expect(loaded).toHaveBeenCalledTimes(1);
    expect(auth.currentUser).toEqual({ uid: 'u1' });
    expect(await addRecord('x', { a: 1 })).toEqual({ id: 'doc1' });
  });

  it('is never imported directly by app code, so it stays out of the first download', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) {
          if (f !== '__tests__') walk(p);
        } else if (/\.(ts|tsx)$/.test(f) && !p.endsWith(join('lib', 'firebase.ts'))) {
          const src = readFileSync(p, 'utf8');
          if (/from ['"](firebase\/(app|auth|firestore))['"]/.test(src.replace(/import type[^;]+;/g, '')) && !p.endsWith('firebaseCore.ts'))
            offenders.push(p);
          if (/['"]\.\.?\/(lib\/)?firebaseCore['"]/.test(src)) offenders.push(p);
        }
      }
    };
    walk(join(__dirname, '..'));
    expect(offenders).toEqual([]);
  });
});
