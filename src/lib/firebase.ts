import type { User } from 'firebase/auth';
import { retryImport } from './retryImport';

/**
 * A light front door to Firebase. The SDK (src/lib/firebaseCore.ts, about 160 KB gzipped) is no longer
 * part of the first download: it loads when the browser is idle after the page has shown, or straight
 * away when someone signs in, books, or saves something. Everything here is safe to import anywhere.
 */
type Core = typeof import('./firebaseCore');
let core: Core | null = null;
let loading: Promise<Core> | null = null;

export function loadFirebase(): Promise<Core> {
  if (!loading) {
    loading = retryImport(() => import('./firebaseCore'))
      .then((m) => {
        core = m;
        return m;
      })
      .catch((err) => {
        loading = null;
        throw err;
      });
  }
  return loading;
}

/** Same shape as Firebase's auth object for reading the signed-in user. Null until Firebase has loaded. */
export const auth = {
  get currentUser(): User | null {
    return core?.auth.currentUser ?? null;
  },
};

/** The signed-in user, loading Firebase first if needed. Use this in submit handlers. */
export async function getAuthUser(): Promise<User | null> {
  const m = await loadFirebase();
  await m.auth.authStateReady?.();
  return m.auth.currentUser;
}

/** Watch sign-in. Firebase is loaded when the browser is idle, so it never delays the first paint. */
export function onAuthChange(cb: (user: User | null) => void): () => void {
  let unsub: (() => void) | null = null;
  let stopped = false;
  const start = () =>
    loadFirebase()
      .then((m) => {
        if (!stopped) unsub = m.watchAuth(cb);
      })
      .catch(() => {});
  const w = window as Window & { requestIdleCallback?: (fn: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(() => void start(), { timeout: 2500 });
  else window.setTimeout(() => void start(), 1200);
  return () => {
    stopped = true;
    unsub?.();
  };
}

/**
 * Opens the Google pop-up. When Firebase has already loaded (the usual case, since it loads at idle),
 * the pop-up opens in the same click with nothing awaited first, so browsers don't block it.
 */
export function signInWithGoogle() {
  if (core) return core.signInWithGoogle();
  return loadFirebase().then((m) => m.signInWithGoogle());
}

export async function signOutUser() {
  return (await loadFirebase()).signOutUser();
}

/** Add a document to a Firestore collection. */
export async function addRecord(path: string, data: Record<string, unknown>) {
  return (await loadFirebase()).addRecord(path, data);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo: u?.providerData?.map((p) => ({ providerId: p.providerId, email: p.email })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
