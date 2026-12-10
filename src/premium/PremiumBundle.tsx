/**
 * Premium 3D layer (6 Dec 2026): the home page opens with a big "Shafi Shifa / شافی شفا" hero, sliding words and
 * floating 3D cards, then "What do you need today?" with five doors that point at every existing section.
 * Nothing is removed: each door only links to sections and pages that were already on the site.
 *
 * Loads as its own chunk (with premium.css) right after the first screen, so the entry stylesheet stays in budget.
 * Only custom ss-* class names are used here, so Tailwind generates nothing new for the entry CSS.
 */
import React, { useEffect, useRef, useState } from 'react';
import './premium.css';
// Phone text-size floor; rides in this chunk so the entry stylesheet stays under its 14 KB budget.
import '../styles/mobile-readability.css';

type Lang = 'en' | 'ur';

/* ------------------------------------------------------------------ icons (inline, no extra download) */
const paths: Record<string, React.ReactNode> = {
  steth: (
    <>
      <path d="M6 3v5a4 4 0 0 0 8 0V3" />
      <path d="M10 12v3a5 5 0 0 0 10 0v-2" />
      <circle cx="20" cy="11" r="2" />
    </>
  ),
  pulse: <path d="M2 12h4l2-5 4 10 2-5h8" />,
  hex: (
    <>
      <path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" />
      <path d="M12 8l3.5 2v4L12 16l-3.5-2v-4z" />
    </>
  ),
  pass: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="9" cy="11" r="2.2" />
      <path d="M5.8 16c.8-1.6 1.9-2.3 3.2-2.3s2.4.7 3.2 2.3M14.5 10h4M14.5 13h3" />
    </>
  ),
  pill: (
    <>
      <rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-35 12 12)" />
      <path d="M9.3 8.1l5.4 7.8" />
    </>
  ),
  pin: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  calc: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8 6.5h8M8.5 11h1M12 11h0M15.5 11h0M8.5 14.5h1M12 14.5h0M15.5 14.5h0M8.5 18h1M12 18h0M15.5 18h0" />
    </>
  ),
  landmark: (
    <>
      <path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2.5 10L12 3l9.5 7z" />
    </>
  ),
  phone: (
    <path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z" />
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  doc: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
};

export const PIcon: React.FC<{ name: keyof typeof paths | string; className?: string }> = ({ name, className }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    {paths[name]}
  </svg>
);

/* ------------------------------------------------------------------ helpers */
/** CSS custom properties (--i, --z…) for a style prop. */
const cssVars = (vars: Record<string, string | number>) => vars as unknown as React.CSSProperties;

function prefersReducedMotion(): boolean {
  try {
    return typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
}

/** Pointer-follow tilt for a 3D stage or card. Off on touch screens and with reduced motion. */
function useTilt<T extends HTMLElement>(strength = 10) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    try {
      if (window.matchMedia('(pointer: coarse)').matches) return;
    } catch {
      return;
    }
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${(x * strength).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * strength).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);
  return ref;
}

/* ------------------------------------------------------------------ 1. intro splash */
const SPLASH_KEY = 'ss_intro_seen';

function shouldPlaySplash(): boolean {
  if (typeof window === 'undefined' || prefersReducedMotion()) return false;
  try {
    return sessionStorage.getItem(SPLASH_KEY) !== '1';
  } catch {
    return false;
  }
}

/** First visit in a session: the honeycomb opens and "شافی شفا / Shafi Shifa" slides in. Tap or Esc skips it. */
export const IntroSplash: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [phase, setPhase] = useState<'on' | 'leaving' | 'off'>(() => (shouldPlaySplash() ? 'on' : 'off'));
  useEffect(() => {
    if (phase === 'off') return;
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      /* ignore */
    }
    const t1 = window.setTimeout(() => setPhase('leaving'), 2300);
    const t2 = window.setTimeout(() => setPhase('off'), 2900);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPhase('off');
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (phase === 'off') return null;
  const ur = lang === 'ur';
  return (
    <div className={`ss-splash${phase === 'leaving' ? ' is-leaving' : ''}`} aria-hidden="true" onClick={() => setPhase('off')}>
      <div className="ss-splash-comb">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="ss-splash-cell" style={cssVars({ '--i': i })} />
        ))}
      </div>
      <div className="ss-splash-words">
        <span className="ss-splash-ur" lang="ur" dir="rtl">
          شافی شفا
        </span>
        <span className="ss-splash-en">Shafi Shifa</span>
        <span className="ss-splash-tag">
          {ur ? <span className="font-urdu">گوجرانوالہ · 1854 سے</span> : 'Gujranwala · Care since 1854'}
        </span>
      </div>
      <span className="ss-splash-skip">{ur ? 'چھوڑنے کے لیے ٹیپ کریں' : 'Tap to skip'}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ 2. hero */
const WORDS: Record<Lang, string[]> = {
  en: ['PMDC check before listing', '40 departments, one search', 'care at your doorstep', 'in Urdu and English'],
  ur: ['لسٹنگ سے پہلے پی ایم ڈی سی جانچ', '40 شعبے، ایک تلاش', 'گھر کی دہلیز پر علاج', 'اردو اور انگریزی میں'],
};

const WordRotator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [i, setI] = useState(0);
  const words = WORDS[lang];
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => window.clearInterval(t);
  }, [words.length]);
  return (
    <span className="ss-rotator" aria-live="off">
      <span key={`${lang}-${i}`} className={`ss-rotator-word${lang === 'ur' ? ' font-urdu' : ''}`}>
        {words[i]}
      </span>
    </span>
  );
};

interface StageCard {
  key: string;
  href: string;
  route?: boolean;
  icon: string;
  en: [string, string];
  ur: [string, string];
  depth: number;
  tone: 'emerald' | 'gold' | 'navy' | 'rose' | 'teal';
}

const STAGE: StageCard[] = [
  { key: 'find', href: '#triage-search', icon: 'steth', en: ['Find a doctor', '40 departments'], ur: ['ڈاکٹر تلاش کریں', '40 شعبے'], depth: 90, tone: 'emerald' },
  { key: 'now', href: '/live-gujranwala', route: true, icon: 'pulse', en: ['Who is sitting now', 'Duty roster by area'], ur: ['ابھی کون بیٹھا ہے', 'علاقہ وار ڈیوٹی'], depth: 40, tone: 'rose' },
  { key: 'hub', href: '/honeycomb', route: true, icon: 'hex', en: ['Honeycomb Hub', 'AI triage · 36 nodes'], ur: ['ہنی کومب حب', 'اے آئی ٹرائیج · 36 نوڈ'], depth: 130, tone: 'emerald' },
  { key: 'pass', href: '#passes', icon: 'pass', en: ['Patient Pass', 'Your health card'], ur: ['پیشنٹ پاس', 'آپ کا صحت کارڈ'], depth: 60, tone: 'emerald' },
  { key: 'pharm', href: '#gateways', icon: 'pill', en: ['ShafiPharm', 'Medicines & services'], ur: ['شافی فارم', 'ادویات اور سروسز'], depth: 20, tone: 'emerald' },
];

export const PremiumHero: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ur = lang === 'ur';
  const stageRef = useTilt<HTMLDivElement>(12);
  const [heroQuery, setHeroQuery] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('ss:hero-search', { detail: heroQuery }));
    document.getElementById('triage-search')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="ss-hero" className="ss-hero" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="ss-hero-title" data-no-print>
      <div className="ss-hero-bg" aria-hidden="true">
        <span className="ss-orb ss-orb-a" />
        <span className="ss-orb ss-orb-b" />
        <span className="ss-comb-pattern" />
      </div>
      <div className="ss-hero-inner">
        <div className="ss-hero-copy">
          <p className="ss-eyebrow ss-in-1">
            <span className="ss-dot" aria-hidden="true" />
            {ur ? <span className="font-urdu">گوجرانوالہ ڈویژن · ڈاکٹر، فارمیسی اور علاج</span> : 'Gujranwala Division · Doctors, pharmacy and care'}
          </p>
          {/* The page's single h1 (GatewayTicket's title is an h2). */}
          <h1 id="ss-hero-title" className="ss-hero-title">
            <span className="ss-title-en ss-in-2">Shafi Shifa</span>
            <span className="ss-title-ur ss-in-3" lang="ur" dir="rtl">
              شافی شفا
            </span>
          </h1>
          <p className="ss-hero-line ss-in-4">
            <span className={ur ? 'font-urdu' : undefined}>{ur ? 'گوجرانوالہ کا علاج، ایک جگہ:' : 'Gujranwala’s care in one place:'}</span>{' '}
            <WordRotator lang={lang} />
          </p>
          <form className="ss-hero-search ss-in-4" onSubmit={handleHeroSearch} role="search">
            <label htmlFor="ss-hero-search-input" className="sr-only">
              {ur ? 'ڈاکٹر یا شعبہ تلاش کریں' : 'Search doctors or departments'}
            </label>
            <input
              id="ss-hero-search-input"
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder={ur ? 'ڈاکٹر، شعبہ یا خصوصیت…' : 'Doctor, department or specialty…'}
              className={`ss-hero-search-input${ur ? ' font-urdu' : ''}`}
            />
            <button type="submit" className="ss-btn ss-btn-gold ss-hero-search-btn">
              <span className={ur ? 'font-urdu' : undefined}>{ur ? 'تلاش' : 'Search'}</span>
            </button>
          </form>
          <ul className="ss-chips ss-in-5" aria-label={ur ? 'خلاصہ' : 'At a glance'}>
            <li className="ss-chip-pilot">
              <a href="#cities">
                <span className="ss-live-hex" aria-hidden="true" />
                {ur ? <span className="font-urdu">گوجرانوالہ میں کھلا ہے · باقی شہر جلد، ان شاء اللہ</span> : 'Open in Gujranwala · more cities coming soon, inshallah'}
              </a>
            </li>
            <li>{ur ? <span className="font-urdu">40 شعبے</span> : '40 departments'}</li>
            <li>{ur ? <span className="font-urdu">36 شہری نوڈ</span> : '36 city nodes'}</li>
            <li>{ur ? <span className="font-urdu">لسٹنگ سے پہلے پی ایم ڈی سی جانچ</span> : 'PMDC check before listing'}</li>
            <li>{ur ? <span className="font-urdu">اردو · English</span> : 'English · اردو'}</li>
          </ul>
          <div className="ss-hero-ctas ss-in-6">
            {/* Search is the gold button now, so "Find a doctor" steps back to glass. */}
            <a href="#triage-search" className="ss-btn ss-btn-glass">
              <PIcon name="steth" className="ss-btn-ic" />
              <span className={ur ? 'font-urdu' : undefined}>{ur ? 'ڈاکٹر تلاش کریں' : 'Find a doctor'}</span>
            </a>
            <a href="tel:1122" className="ss-btn ss-btn-red">
              <PIcon name="phone" className="ss-btn-ic" />
              <span className={ur ? 'font-urdu' : undefined}>{ur ? 'ریسکیو 1122' : 'Rescue 1122'}</span>
            </a>
          </div>
        </div>

        <div className="ss-stage" ref={stageRef}>
          <div className="ss-stage-3d">
            <div className="ss-stage-ring" aria-hidden="true" />
            {STAGE.map((c, idx) => (
              <a
                key={c.key}
                href={c.href}
                {...(c.route ? { 'data-route': '' } : {})}
                className={`ss-float ss-float-${c.key} ss-tone-${c.tone}`}
                style={cssVars({ '--z': `${c.depth}px`, '--d': `${idx * 0.12}s` })}
              >
                <span className="ss-float-ic">
                  <PIcon name={c.icon} />
                </span>
                <span className="ss-float-txt">
                  <strong className={ur ? 'font-urdu' : undefined}>{ur ? c.ur[0] : c.en[0]}</strong>
                  <small className={ur ? 'font-urdu' : undefined}>{ur ? c.ur[1] : c.en[1]}</small>
                </span>
                {c.key === 'hub' && (
                  <span className="ss-mini-comb" aria-hidden="true">
                    {Array.from({ length: 7 }).map((_, k) => (
                      <i key={k} />
                    ))}
                  </span>
                )}
                {c.key === 'now' && <span className="ss-live-dot" aria-hidden="true" />}
              </a>
            ))}
          </div>
        </div>
      </div>
      <a href="#ss-doors" className="ss-scroll-cue" aria-label={ur ? 'نیچے جائیں' : 'Scroll down'}>
        <span />
      </a>
    </section>
  );
};

/* ------------------------------------------------------------------ 3. the five doors */
interface DoorLink {
  href: string | { en: string; ur: string };
  route?: boolean;
  en: string;
  ur: string;
}
interface Door {
  id: string;
  icon: string;
  tone: StageCard['tone'];
  en: { title: string; sub: string };
  ur: { title: string; sub: string };
  links: DoorLink[];
}

/** Every link below points at a section or page that already existed before the redesign. */
export const DOORS: Door[] = [
  {
    id: 'care',
    icon: 'steth',
    tone: 'emerald',
    en: { title: 'Care', sub: 'Find a doctor, see who is on duty, check symptoms' },
    ur: { title: 'علاج', sub: 'ڈاکٹر تلاش کریں، ڈیوٹی دیکھیں، علامات جانچیں' },
    links: [
      { href: '#triage-search', en: 'Find a doctor', ur: 'ڈاکٹر تلاش' },
      { href: '#departments', en: '40 departments', ur: '40 شعبے' },
      { href: '#doctors-live-24x7', en: 'Doctors 24/7', ur: 'ڈاکٹر 24/7' },
      { href: '/live-gujranwala', route: true, en: 'Live doctors now', ur: 'لائیو ڈاکٹر' },
      { href: '/honeycomb', route: true, en: 'AI Triage', ur: 'اے آئی ٹرائیج' },
    ],
  },
  {
    id: 'medicine',
    icon: 'pill',
    tone: 'teal',
    en: { title: 'Medicine & Services', sub: 'ShafiPharm, hospital flow, Shafi Farm kits' },
    ur: { title: 'دوا اور سروسز', sub: 'شافی فارم، ہسپتال کا طریقہ، شافی فارم کٹس' },
    links: [
      { href: '#gateways', en: 'ShafiPharm', ur: 'شافی فارم' },
      { href: '#gateways', en: 'Medical services', ur: 'طبی سروسز' },
      { href: '#shafi-farm', en: 'Shafi Farm', ur: 'شافی فارم شوکیس' },
      { href: '#passes', en: 'Patient & Doctor Pass', ur: 'پیشنٹ اور ڈاکٹر پاس' },
    ],
  },
  {
    id: 'city',
    icon: 'pin',
    tone: 'navy',
    en: { title: 'City Network', sub: '36 Union Council nodes on one map' },
    ur: { title: 'شہر کا نیٹ ورک', sub: 'ایک نقشے پر 36 یونین کونسل نوڈ' },
    links: [
      { href: '#nodes', en: 'Map of areas', ur: 'علاقوں کا نقشہ' },
      { href: '/honeycomb', route: true, en: '36-Node Honeycomb Hub', ur: '36 نوڈ ہنی کومب حب' },
      { href: '/live-gujranwala/departments', route: true, en: 'Departments board', ur: 'شعبوں کا بورڈ' },
    ],
  },
  {
    id: 'tools',
    icon: 'calc',
    tone: 'gold',
    en: { title: 'Health Tools', sub: 'Calculators, dashboard, self-check, season alerts' },
    ur: { title: 'صحت کے ٹولز', sub: 'حساب، ڈیش بورڈ، خود جائزہ، موسمی انتباہ' },
    links: [
      { href: '#calculators', en: 'Health calculators', ur: 'صحت کے حساب' },
      { href: '/dashboard/', en: 'Health Dashboard', ur: 'ہیلتھ ڈیش بورڈ' },
      { href: { en: '/dashboard/mizan-en.html', ur: '/dashboard/mizan.html' }, en: 'Mizan Self-Check', ur: 'میزان صحت جائزہ' },
      { href: '#seasonal-notice', en: 'This season’s notice', ur: 'موسمی اطلاع' },
    ],
  },
  {
    id: 'heritage',
    icon: 'landmark',
    tone: 'rose',
    en: { title: 'Heritage', sub: 'The Gazette from 1854, Gama the Great, our city' },
    ur: { title: 'تاریخ اور ورثہ', sub: '1854 سے گزٹ، گاما پہلوان، ہمارا شہر' },
    links: [
      { href: '#heritage', en: 'Medical heritage', ur: 'طبی ورثہ' },
      { href: '#gama-comic', en: 'The Great Gama', ur: 'گاما پہلوان' },
      { href: '#info-gazette', en: 'Info & endorsements', ur: 'معلومات' },
    ],
  },
];

const DoorCard: React.FC<{ door: Door; lang: Lang; index: number }> = ({ door, lang, index }) => {
  const ur = lang === 'ur';
  const ref = useTilt<HTMLElement>(7);
  const t = ur ? door.ur : door.en;
  return (
    <article ref={ref} className={`ss-door ss-tone-${door.tone}`} style={cssVars({ '--k': index })}>
      <span className="ss-door-shine" aria-hidden="true" />
      <div className="ss-door-head">
        <span className="ss-hexbadge">
          <PIcon name={door.icon} />
        </span>
        <span className="ss-door-num" aria-hidden="true">
          0{index + 1}
        </span>
      </div>
      <h3 className={`ss-door-title${ur ? ' font-urdu' : ''}`}>{t.title}</h3>
      <p className={`ss-door-sub${ur ? ' font-urdu' : ''}`}>{t.sub}</p>
      <ul className="ss-door-links">
        {door.links.map((l) => {
          const href = typeof l.href === 'string' ? l.href : l.href[lang];
          return (
            <li key={l.en}>
              <a href={href} {...(l.route ? { 'data-route': '' } : {})}>
                <span className={ur ? 'font-urdu' : undefined}>{ur ? l.ur : l.en}</span>
                <PIcon name="arrow" className="ss-link-arrow" />
              </a>
            </li>
          );
        })}
      </ul>
    </article>
  );
};

export const CareDoors: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ur = lang === 'ur';
  return (
    <section id="ss-doors" className="ss-doors" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="ss-doors-title" data-no-print>
      <header className="ss-doors-head">
        <p className="ss-kicker">{ur ? <span className="font-urdu">پانچ دروازے · سب کچھ ایک جگہ</span> : 'Five doors · everything in its place'}</p>
        <h2 id="ss-doors-title" className={`ss-doors-title${ur ? ' font-urdu' : ''}`}>
          {ur ? 'آج آپ کو کیا چاہیے؟' : 'What do you need today?'}
        </h2>
      </header>
      <div className="ss-doors-grid">
        {DOORS.map((d, i) => (
          <DoorCard key={d.id} door={d} lang={lang} index={i} />
        ))}
      </div>
      <a href="/for-doctors" data-route="" className="ss-join-strip">
        <span className="ss-hexbadge ss-hexbadge-sm">
          <PIcon name="doc" />
        </span>
        <span className="ss-join-txt">
          <strong className={ur ? 'font-urdu' : undefined}>{ur ? 'ڈاکٹرز، کلینکس اور فارمیسیز کے لیے' : 'For doctors, clinics & pharmacies'}</strong>
          <small className={ur ? 'font-urdu' : undefined}>
            {ur ? 'پی ایم ڈی سی جانچ کے ساتھ شافی شفا ٹیم میں شامل ہوں' : 'Join the Shafi Shifa team with a PMDC check'}
          </small>
        </span>
        <PIcon name="arrow" className="ss-link-arrow" />
      </a>
    </section>
  );
};

/** Hero + doors, the top of the home page. */
export const PremiumHome: React.FC<{ lang: Lang }> = ({ lang }) => (
  <>
    <PremiumHero lang={lang} />
    <CareDoors lang={lang} />
  </>
);

/* ------------------------------------------------------------------ 4. scroll reveal */
const DIRS = ['up', 'down', 'left', 'up', 'right', 'down'] as const;

/**
 * Sections slide in as they scroll near: some from below, some from above, some from the side.
 * Sections already on screen are left alone, and with reduced motion nothing moves at all.
 * When a section has arrived its transform is cleared, so fixed pop-ups inside it still sit on the screen.
 */
export const ScrollReveal: React.FC<{ routeKey: string }> = ({ routeKey }) => {
  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const root = document.getElementById('main-content');
    if (!root) return;
    let n = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add('ss-rv-in');
          io.unobserve(el);
          window.setTimeout(() => el.classList.add('ss-rv-done'), 900);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    const scan = () => {
      const candidates = root.querySelectorAll<HTMLElement>(
        'section, [data-edition], .ss-door, .comic-panel, .period-photo, [data-ss-reveal]'
      );
      candidates.forEach((el) => {
        if (el.dataset.ssRv) return;
        el.dataset.ssRv = '1';
        // Only the outermost moving block moves; and anything already on screen stays still.
        if (el.parentElement?.closest('[data-ss-rv="1"].ss-rv:not(.ss-rv-done)')) return;
        if (el.closest('[data-clinical-zone="true"]') && !el.matches('section')) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92 || r.height === 0) return;
        el.classList.add('ss-rv', `ss-rv-${DIRS[n++ % DIRS.length]}`);
        io.observe(el);
      });
    };
    scan();
    let frame = 0;
    const mo = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), scan()));
    });
    mo.observe(root, { childList: true, subtree: true });
    // Safety: never leave anything hidden for good.
    const safety = window.setTimeout(() => {
      root.querySelectorAll('.ss-rv:not(.ss-rv-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('ss-rv-in', 'ss-rv-done');
      });
    }, 4000);
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(safety);
      root.querySelectorAll('.ss-rv').forEach((el) => el.classList.add('ss-rv-in', 'ss-rv-done'));
    };
  }, [routeKey]);
  return null;
};

/** Marks <html> so premium.css can style shared pieces (sidebar, cards, bottom bar) once this chunk is in. */
export const PremiumMarker: React.FC = () => {
  useEffect(() => {
    document.documentElement.setAttribute('data-premium', 'on');
  }, []);
  return null;
};
