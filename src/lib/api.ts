import { getAuthUser } from './firebase';

export class NotSignedInError extends Error {
  constructor() {
    super('Please sign in first.');
  }
}

/**
 * Calls a ShafiShifa server endpoint as the signed-in user.
 * Throws NotSignedInError when nobody is signed in.
 */
export async function authedJson<T = any>(
  path: string,
  init: { method?: 'GET' | 'POST'; body?: unknown } = {}
): Promise<T> {
  const user = await getAuthUser();
  if (!user) throw new NotSignedInError();
  const token = await user.getIdToken();
  const res = await fetch(path, {
    method: init.method || (init.body === undefined ? 'GET' : 'POST'),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return res.json();
}
