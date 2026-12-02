import React, { useEffect, useState } from 'react';
import { Wind, Bug, Moon, Sun, Volume2, Square, ArrowRight } from 'lucide-react';
import { SEASONS, seasonFor, type SeasonId } from './seasons';
import { canSpeak, speakBulletin, stopSpeaking } from './speech';
import { searchDirectory } from '../lib/pageView';

const ICON: Record<SeasonId, React.FC<{ className?: string }>> = { smog: Wind, dengue: Bug, ramadan: Moon, heat: Sun };

/**
 * Public health notice: smog, dengue, Ramadan or heat. Opens on the season for today's date,
 * can be read aloud, and its one button opens the doctor directory on the right specialty.
 */
export const SeasonalNotice: React.FC<{ lang: 'en' | 'ur'; today?: Date }> = ({ lang, today }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const [active, setActive] = useState<SeasonId>(() => seasonFor(today ?? new Date()));
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const season = SEASONS.find((s) => s.id === active)!;
  const Icon = ICON[active];

  useEffect(() => () => stopSpeaking(), []);

  const toggleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const text = {
      en: `${season.title.en}. ${season.advice.en} This is general advice, not a diagnosis. In an emergency call Rescue 1122.`,
      ur: `${season.title.ur}۔ ${season.advice.ur} یہ عام مشورہ ہے، تشخیص نہیں۔ ہنگامی صورت میں ریسکیو 1122 پر کال کریں۔`,
    };
    const r = speakBulletin(text, lang, () => setSpeaking(false));
    if (r === 'unsupported') {
      setNote(ur ? 'اس براؤزر میں آواز کی سہولت نہیں۔' : 'This browser cannot read aloud.');
      return;
    }
    setNote(r === 'spoken-in-english' ? 'اس فون میں اردو آواز نہیں، اس لیے انگریزی میں پڑھا جا رہا ہے۔' : null);
    setSpeaking(true);
  };

  return (
    <section
      id="seasonal-notice"
      className="max-w-[1280px] mx-auto px-4 sm:px-8"
      dir={ur ? 'rtl' : 'ltr'}
      aria-labelledby="seasonal-title"
    >
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <p className={`text-xs font-semibold uppercase tracking-widest text-red-800${uf}`}>
            {ur ? 'صحت عامہ کا اعلان · موسمی احتیاط' : 'Public health notice · This season'}
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={ur ? 'موسم' : 'Season'}>
            {SEASONS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={active === s.id}
                onClick={() => {
                  stopSpeaking();
                  setSpeaking(false);
                  setActive(s.id);
                }}
                className={`min-h-10 px-3 rounded-full border text-xs font-semibold transition-colors ${
                  active === s.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                }${uf}`}
              >
                {ur ? s.label.ur : s.label.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
          <div className="space-y-1.5 flex-1 min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className={uf}>{ur ? season.badge.ur : season.badge.en}</span>
            </p>
            <h2 id="seasonal-title" className={`font-gazette text-xl sm:text-2xl font-bold text-stone-900${uf}`}>
              {ur ? season.title.ur : season.title.en}
            </h2>
            <p className={`text-sm text-stone-700 leading-relaxed max-w-3xl${uf}`}>{ur ? season.advice.ur : season.advice.en}</p>
            <p className={`text-xs text-stone-500${uf}`}>
              {ur
                ? 'یہ عام مشورہ ہے، تشخیص نہیں۔ ہنگامی صورت میں ریسکیو 1122۔'
                : 'General advice, not a diagnosis. In an emergency call Rescue 1122.'}
            </p>
            {note && <p className="text-xs text-amber-900 font-urdu">{note}</p>}
          </div>
          <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => searchDirectory(season.directoryQuery)}
              className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <span className={uf}>{ur ? season.cta.ur : season.cta.en}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            {canSpeak() && (
              <button
                type="button"
                onClick={toggleListen}
                aria-pressed={speaking}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-100"
              >
                {speaking ? <Square className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                <span className={uf}>{speaking ? (ur ? 'روکیں' : 'Stop') : ur ? 'سنیں' : 'Listen'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
