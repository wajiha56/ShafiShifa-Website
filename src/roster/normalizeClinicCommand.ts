/**
 * Forgiving front door for clinic WhatsApp roster commands (AUDIT-37).
 *
 * Receptionists type fast, in English, Roman Urdu or Urdu script, often with an emoji. This turns those
 * everyday forms into the strict grammar that parseClinicWhatsAppCommand already understands:
 *
 *   "khula shift_x" / "کھلا ہے shift_x"        → CLEAR shift_x              (back to the usual timing)
 *   "band shift_x" / "shift_x بند"              → OFF shift_x Closed
 *   "late shift_x 30" / "تاخیر shift_x ۳۰ منٹ"  → DELAY shift_x +30m
 *   "namaz shift_x" / "نماز shift_x"            → DELAY shift_x +20m Prayer / tea break
 *
 * A shift id is still required, so a patient's "band hai?" or "late ho gaya" is never mistaken for a roster
 * command. Returns null when the text is not a recognisable command, so the strict parser handles it as before.
 */

type Group = 'open' | 'closed' | 'delay' | 'break';

/** Longest phrases first, so "khula hai" wins over "khula". */
const PHRASES: Array<[string, Group]> = (
  [
    // Open again / back to the usual timing
    ['khul gaya', 'open'], ['khul gaye', 'open'], ['khula hai', 'open'], ['aa gaye', 'open'], ['a gaye', 'open'],
    ['کھلا ہے', 'open'], ['کھل گیا', 'open'], ['آ گئے', 'open'],
    ['open', 'open'], ['khula', 'open'], ['start', 'open'], ['available', 'open'], ['کھلا', 'open'], ['شروع', 'open'],
    // Closed for this sitting
    ['band hai', 'closed'], ['بند ہے', 'closed'],
    ['closed', 'closed'], ['close', 'closed'], ['band', 'closed'], ['chutti', 'closed'], ['chhutti', 'closed'],
    ['leave', 'closed'], ['off', 'closed'], ['بند', 'closed'], ['چھٹی', 'closed'],
    // Running late
    ['delay', 'delay'], ['late', 'delay'], ['der', 'delay'], ['taakhir', 'delay'], ['takheer', 'delay'],
    ['تاخیر', 'delay'], ['دیر', 'delay'],
    // Short prayer or tea break
    ['break', 'break'], ['namaz', 'break'], ['namaaz', 'break'], ['prayer', 'break'], ['waqfa', 'break'],
    ['chai', 'break'], ['tea', 'break'], ['نماز', 'break'], ['وقفہ', 'break'],
  ] as Array<[string, Group]>
).sort((a, b) => b[0].length - a[0].length);

const DEFAULT_DELAY_MIN = 15;
const DEFAULT_BREAK_MIN = 20;
const BREAK_NOTE = 'Prayer / tea break';

/** Shift ids are 2–64 letters, digits, _ or - and must contain _ - or a digit (so plain words never match). */
export function looksLikeShiftId(token: string): boolean {
  return /^[A-Za-z0-9_-]{2,64}$/.test(token) && /[_\-\d]/.test(token);
}

const URDU_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function westernDigits(s: string): string {
  return s.replace(/[۰-۹٠-٩]/g, (d) => {
    const i = URDU_DIGITS.indexOf(d);
    return String(i >= 0 ? i : ARABIC_DIGITS.indexOf(d));
  });
}

function clean(raw: string): string {
  return westernDigits(raw)
    // emoji, dingbats (✅ ✔ ❌), variation selectors and zero-width joiners
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}‍]/gu, ' ')
    .replace(/[!?.,،۔]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchPhrase(text: string): { group: Group; rest: string } | null {
  const lower = text.toLowerCase();
  for (const [phrase, group] of PHRASES) {
    if (lower === phrase || lower.startsWith(`${phrase} `)) {
      return { group, rest: text.slice(phrase.length).trim() };
    }
  }
  return null;
}

const UNIT = /^(m|min|mins|minute|minutes|mint|minat|منٹ)$/i;

/** Reads "30", "30m", "+30", "30 min", "30 منٹ" or "19:30" from the front of the words. */
function readTiming(words: string[]): { timing: string | null; used: number } {
  const first = words[0] ?? '';
  if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(first)) return { timing: first, used: 1 };
  const m = first.match(/^\+?(\d{1,3})(m|min|mins)?$/i);
  if (m) {
    const used = UNIT.test(words[1] ?? '') ? 2 : 1;
    return { timing: `+${Number(m[1])}m`, used };
  }
  return { timing: null, used: 0 };
}

function build(group: Group, shiftId: string, restWords: string[]): string {
  if (group === 'open') return `CLEAR ${shiftId}`;
  if (group === 'closed') return `OFF ${shiftId} ${restWords.join(' ') || 'Closed'}`.trim();
  const { timing, used } = readTiming(restWords);
  const note = restWords.slice(used).join(' ');
  if (group === 'delay') return `DELAY ${shiftId} ${timing ?? `+${DEFAULT_DELAY_MIN}m`}${note ? ` ${note}` : ''}`;
  return `DELAY ${shiftId} ${timing ?? `+${DEFAULT_BREAK_MIN}m`} ${note || BREAK_NOTE}`;
}

export function normalizeClinicCommand(raw: string): string | null {
  const text = clean(raw);
  if (!text) return null;

  // Verb first: "khula hai shift_x", "late shift_x 30 min"
  const verbFirst = matchPhrase(text);
  if (verbFirst) {
    const words = verbFirst.rest ? verbFirst.rest.split(' ') : [];
    if (words[0] && looksLikeShiftId(words[0])) return build(verbFirst.group, words[0], words.slice(1));
    return null;
  }

  // Shift id first: "shift_x band", "shift_x late 30"
  const [first, ...others] = text.split(' ');
  if (looksLikeShiftId(first) && others.length) {
    const after = matchPhrase(others.join(' '));
    if (after) return build(after.group, first, after.rest ? after.rest.split(' ') : []);
  }
  return null;
}
