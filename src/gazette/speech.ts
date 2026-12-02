/**
 * Read a short bulletin aloud with the browser's own voices (Web Speech API). Nothing is downloaded or sent.
 * Many Android phones have no Urdu (ur-PK) voice, so Urdu falls back to the English text, and the caller
 * tells the reader why.
 */
export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function voicesNow(): SpeechSynthesisVoice[] {
  try {
    return window.speechSynthesis.getVoices() ?? [];
  } catch {
    return [];
  }
}

export function hasUrduVoice(): boolean {
  return voicesNow().some((v) => v.lang?.toLowerCase().startsWith('ur'));
}

export type SpeakResult = 'spoken' | 'spoken-in-english' | 'unsupported';

export function speakBulletin(
  text: { en: string; ur: string },
  lang: 'en' | 'ur',
  onEnd: () => void,
): SpeakResult {
  if (!canSpeak()) return 'unsupported';
  const synth = window.speechSynthesis;
  synth.cancel();
  const useUrdu = lang === 'ur' && hasUrduVoice();
  const u = new SpeechSynthesisUtterance(useUrdu ? text.ur : text.en);
  const voice = voicesNow().find((v) => v.lang?.toLowerCase().startsWith(useUrdu ? 'ur' : 'en'));
  if (voice) u.voice = voice;
  u.lang = useUrdu ? 'ur-PK' : 'en-GB';
  u.rate = 0.95;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
  return lang === 'ur' && !useUrdu ? 'spoken-in-english' : 'spoken';
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
