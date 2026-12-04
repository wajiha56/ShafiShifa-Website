/**
 * "Doorstep truth": after a patient taps Call or Directions for a doctor, we ask once, 25 minutes later,
 * "Was Dr. X available?". Two or more "closed" answers within an hour move that sitting back to
 * "Usual hours, call to confirm" for everyone (server/roster/doorstepTruthRoute.ts).
 *
 * Stored on the phone only: what was tapped and when. No name, phone number or health detail of the patient.
 * Answers wait in an outbox and are sent when there is signal.
 */
export const INTENTS_KEY = 'shafishifa_doorstep_intents_v1';
export const OUTBOX_KEY = 'shafishifa_doorstep_outbox_v1';
export const REPORTER_KEY = 'shafishifa_reporter_v1';
export const ASK_AFTER_MS = 25 * 60_000;
export const FORGET_AFTER_MS = 12 * 60 * 60_000;

export type DoorstepOutcome = 'open_confirmed' | 'closed_mismatch';

export interface DoorstepIntent {
  intentId: string;
  shiftId: string;
  doctorId: string;
  doctorName: string;
  facilityId: string;
  action: 'call' | 'directions';
  at: number;
  answered?: DoorstepOutcome | 'dismissed';
}

export interface DoorstepReport {
  intentId: string;
  shiftId: string;
  doctorId: string;
  facilityId: string;
  outcome: DoorstepOutcome;
  reporterId: string;
  tappedAt: string;
  answeredAt: string;
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

const memory = new Map<string, string>();
const memoryStore: Store = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v) };

function defaultStore(): Store {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* blocked */
  }
  return memoryStore;
}

function read<T>(store: Store, key: string): T[] {
  try {
    const v = JSON.parse(store.getItem(key) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(store: Store, key: string, v: unknown) {
  try {
    store.setItem(key, JSON.stringify(v));
  } catch {
    /* full or blocked: the prompt simply won't appear */
  }
}

const randomId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** A random id for this phone, so one phone counts once. Not linked to any person. */
export function reporterId(store: Store = defaultStore()): string {
  let id = store.getItem(REPORTER_KEY);
  if (!id) {
    id = randomId();
    try {
      store.setItem(REPORTER_KEY, id);
    } catch {
      /* ignore */
    }
  }
  return id;
}

export function recordDoorstepIntent(
  intent: Omit<DoorstepIntent, 'intentId' | 'at' | 'answered'>,
  opts: { now?: number; store?: Store } = {}
): DoorstepIntent {
  const store = opts.store ?? defaultStore();
  const now = opts.now ?? Date.now();
  const list = read<DoorstepIntent>(store, INTENTS_KEY).filter((i) => now - i.at < FORGET_AFTER_MS);
  const entry: DoorstepIntent = { ...intent, intentId: randomId(), at: now };
  // One question per sitting: a second tap replaces the first.
  write(store, INTENTS_KEY, [...list.filter((i) => i.shiftId !== intent.shiftId), entry]);
  return entry;
}

/** The newest unanswered tap that is at least 25 minutes old (and under 12 hours), or null. */
export function pendingDoorstepPrompt(opts: { now?: number; store?: Store } = {}): DoorstepIntent | null {
  const store = opts.store ?? defaultStore();
  const now = opts.now ?? Date.now();
  return (
    read<DoorstepIntent>(store, INTENTS_KEY)
      .filter((i) => !i.answered && now - i.at >= ASK_AFTER_MS && now - i.at < FORGET_AFTER_MS)
      .sort((a, b) => b.at - a.at)[0] ?? null
  );
}

/** Saves the answer and queues it for sending. Dismissing queues nothing. */
export function answerDoorstepIntent(
  intentId: string,
  outcome: DoorstepOutcome | 'dismissed',
  opts: { now?: number; store?: Store } = {}
): DoorstepReport | null {
  const store = opts.store ?? defaultStore();
  const now = opts.now ?? Date.now();
  const list = read<DoorstepIntent>(store, INTENTS_KEY);
  const hit = list.find((i) => i.intentId === intentId);
  if (!hit || hit.answered) return null;
  write(store, INTENTS_KEY, list.map((i) => (i.intentId === intentId ? { ...i, answered: outcome } : i)));
  if (outcome === 'dismissed') return null;
  const report: DoorstepReport = {
    intentId,
    shiftId: hit.shiftId,
    doctorId: hit.doctorId,
    facilityId: hit.facilityId,
    outcome,
    reporterId: reporterId(store),
    tappedAt: new Date(hit.at).toISOString(),
    answeredAt: new Date(now).toISOString(),
  };
  write(store, OUTBOX_KEY, [...read<DoorstepReport>(store, OUTBOX_KEY), report]);
  return report;
}

export function outboxSize(store: Store = defaultStore()): number {
  return read(store, OUTBOX_KEY).length;
}

/**
 * Sends queued answers. A report leaves the outbox when the server took it (2xx) or already had it (409);
 * on no signal or a server error it stays for next time.
 */
export async function flushDoorstepOutbox(
  opts: { fetchImpl?: typeof fetch; store?: Store; endpoint?: string } = {}
): Promise<number> {
  const store = opts.store ?? defaultStore();
  const fetchImpl = opts.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : undefined);
  if (!fetchImpl) return 0;
  const pending = read<DoorstepReport>(store, OUTBOX_KEY);
  const keep: DoorstepReport[] = [];
  let sent = 0;
  for (const r of pending) {
    try {
      const res = await fetchImpl(opts.endpoint ?? '/api/roster/doorstep-truth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(r),
      });
      if (res.ok || res.status === 409) sent++;
      else if (res.status >= 400 && res.status < 500) sent++; // rejected for good: don't retry forever
      else keep.push(r);
    } catch {
      keep.push(r);
    }
  }
  write(store, OUTBOX_KEY, keep);
  return sent;
}
