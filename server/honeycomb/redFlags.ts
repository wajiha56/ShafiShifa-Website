/**
 * Red-flag words → always show "Call Rescue 1122".
 *
 * This is the "middle way" for the Honeycomb AI helper (chosen 2026-12-05, PROMPT 0 rule 9):
 * the AI asks follow-up questions and suggests which kind of doctor to see, but it never labels
 * urgency or says home care is safe. Emergencies are caught here by a fixed word list instead,
 * so they do not depend on the AI answering, answering in time, or answering correctly.
 *
 * Matching is deliberately broad: a false alarm only shows the 1122 notice; a miss could cost a life.
 * Add words freely; never remove one without a clinician's say-so.
 */

const RED_FLAG_PHRASES: readonly string[] = [
  // English
  'chest pain', 'chest tightness', 'chest pressure', 'heart attack',
  "can't breathe", 'cannot breathe', 'difficulty breathing', 'shortness of breath', 'not breathing', 'choking',
  'unconscious', 'fainted', 'passed out', 'not responding', 'unresponsive',
  'seizure', 'convulsion', 'fitting',
  'stroke', 'face drooping', 'slurred speech', 'paralysis', 'paralysed', 'paralyzed', 'one side weak',
  'heavy bleeding', 'bleeding a lot', 'vomiting blood', 'coughing blood', 'blood in vomit',
  'bleeding in pregnancy', 'pregnant and bleeding',
  'poison', 'overdose', 'swallowed', 'snake bite', 'dog bite',
  'severe burn', 'burnt', 'electric shock', 'accident', 'head injury', 'fell from',
  'suicide', 'kill myself', 'self harm', 'self-harm', 'end my life',
  // Urdu (Nastaliq)
  'سینے میں درد', 'سینے میں دباؤ', 'دل کا دورہ',
  'سانس نہیں', 'سانس لینے میں', 'سانس رک', 'دم گھٹ',
  'بے ہوش', 'بیہوش', 'ہوش نہیں',
  'مرگی', 'جھٹکے',
  'فالج', 'لقوہ',
  'بہت خون', 'خون کی الٹی', 'خون بہہ',
  'زہر', 'سانپ نے کاٹ', 'کتے نے کاٹ',
  'جل گیا', 'جل گئی', 'کرنٹ لگ', 'حادثہ', 'سر پر چوٹ',
  'خودکشی', 'خود کو نقصان',
  // Roman Urdu, as patients often type it
  'seene mein dard', 'seenay mein dard', 'saans nahi', 'sans nahi', 'saans lene mein',
  'behosh', 'be hosh', 'mirgi', 'falij', 'laqwa', 'zehar', 'zeher', 'hadsa', 'khudkushi', 'khoon ki ulti',
];

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '') // drop Urdu diacritics (zer, zabar, pesh…) so spelling variants match
    .replace(/\s+/g, ' ');
}

const NORMALISED = RED_FLAG_PHRASES.map(normalise);

/** True when the text contains any red-flag phrase. */
export function hasRedFlag(text: unknown): boolean {
  if (typeof text !== 'string' || !text.trim()) return false;
  const t = normalise(text);
  return NORMALISED.some((p) => t.includes(p));
}

export const EMERGENCY_NOTICE = {
  en: 'Some of what you wrote can be a sign of an emergency. Call Rescue 1122 now, or go to the nearest emergency department. Do not wait for an online answer.',
  ur: 'آپ نے جو لکھا ہے وہ ایمرجنسی کی علامت ہو سکتی ہے۔ ابھی ریسکیو 1122 پر کال کریں یا قریبی ایمرجنسی میں جائیں۔ آن لائن جواب کا انتظار نہ کریں۔',
} as const;
