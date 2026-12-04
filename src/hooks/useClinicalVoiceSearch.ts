import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveClinicalAliases, type ClinicalAliasResult } from '../data/searchAliases';

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionCtor = new () => Recognition;

/** The browser's speech recogniser, or null (Firefox, older phones, tests). */
export function getSpeechRecognition(win: unknown = typeof window !== 'undefined' ? window : undefined): RecognitionCtor | null {
  const w = win as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor } | undefined;
  return w?.SpeechRecognition ?? w?.webkitSpeechRecognition ?? null;
}

/**
 * Speak a problem in Urdu (ur-PK) or English (en-PK); the words go into the same everyday-word search as typing.
 * Nothing is sent anywhere by us: the browser's own speech service turns speech into text.
 */
export function useClinicalVoiceSearch(opts: { lang: 'en' | 'ur'; onTranscript: (text: string, result: ClinicalAliasResult) => void }) {
  const Ctor = getSpeechRecognition();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const cb = useRef(opts.onTranscript);
  cb.current = opts.onTranscript;

  const stop = useCallback(() => {
    rec.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = opts.lang === 'ur' ? 'ur-PK' : 'en-PK';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript?.trim() ?? '';
      if (text) cb.current(text, resolveClinicalAliases(text));
    };
    r.onerror = (e) => setError(e.error ?? 'speech-error');
    r.onend = () => setListening(false);
    rec.current = r;
    setError(null);
    setListening(true);
    r.start();
  }, [Ctor, opts.lang]);

  useEffect(() => () => rec.current?.stop(), []);

  return { supported: Boolean(Ctor), listening, error, start, stop };
}
