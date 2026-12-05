import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange, addRecord, signInWithGoogle, signOutUser } from './lib/firebase';
import { TopPrayerBanner } from './components/TopPrayerBanner';
import { ReadingLine, PageSwitch, PhoneBottomBar } from './components/PageChrome';
import { ForDoctorsPage } from './components/ForDoctorsPage';
import { Sheet } from './components/Sheet';
import { readSavedView, saveView, revealSection, VIEW_EVENT, type PageView } from './lib/pageView';
import { Header } from './components/Header';
import { GatewayTicket } from './components/GatewayTicket';
import type { CartItem } from './components/EcosystemModals';
import { LazyViewportSection } from './components/LazyViewportSection';
import { ClinicianSearchPanel } from './components/ClinicianSearchPanel';
import { LiveGujranwalaPage } from './roster/LiveGujranwalaPage';
import { supabase } from './lib/supabase';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';
import { useTheme } from './theme/useTheme';
import { Edition } from './eras/Edition';
import { EditionDial, useEditionScroll } from './eras/EditionDial';
import { shouldShowPressPlate } from './eras/pressPlateSeen';
import { BeeSign } from './components/BeeSign';
import { YearStrip } from './gazette/YearStrip';
import { isRosterRoute } from './roster/rosterPaths';
import { DoctorsLive24x7Section } from './roster/DoctorsLive24x7Section';

/** React.lazy for a named export. */
function lazyNamed<M, K extends keyof M>(load: () => Promise<M>, name: K) {
  return lazy(async () => ({ default: (await load())[name] as unknown as React.ComponentType<any> }));
}

// Below the first screen: each loads in its own chunk when it scrolls near (LazyViewportSection).
const TopVerifiedSpecialistsRadialHub = lazyNamed(() => import('./components/TopVerifiedSpecialistsRadialHub'), 'TopVerifiedSpecialistsRadialHub');
const SparkPremiumGatewayConsole = lazyNamed(() => import('./components/SparkPremiumGatewayConsole'), 'SparkPremiumGatewayConsole');
const RegionalPresenceNodesSection = lazyNamed(() => import('./components/RegionalPresenceNodesSection'), 'RegionalPresenceNodesSection');
const RegistrationPassesSection = lazyNamed(() => import('./components/RegistrationPassesSection'), 'RegistrationPassesSection');
const ShafiFarmShowcase = lazyNamed(() => import('./components/ShafiFarmShowcase'), 'ShafiFarmShowcase');
const TenDimensions = lazyNamed(() => import('./components/TenDimensions'), 'TenDimensions');
const HealthCalculators = lazyNamed(() => import('./gazette/HealthCalculators'), 'HealthCalculators');
const TomorrowEdition = lazyNamed(() => import('./gazette/TomorrowEdition'), 'TomorrowEdition');
// The Gazette look: heritage fonts and eras.css come with this chunk (src/eras/HeritageBundle.tsx).
const HeritageSections = lazyNamed(() => import('./eras/HeritageBundle'), 'HeritageSections');
const SeasonalNotice = lazyNamed(() => import('./eras/HeritageBundle'), 'SeasonalNotice');
const GamaComic = lazyNamed(() => import('./eras/HeritageBundle'), 'GamaComic');
const RootsSpread = lazyNamed(() => import('./eras/HeritageBundle'), 'RootsSpread');
const PressPlate = lazyNamed(() => import('./eras/HeritageBundle'), 'PressPlate');
// Pop-ups load only when opened.
const DoctorBookingModal = lazyNamed(() => import('./components/EcosystemModals'), 'DoctorBookingModal');
const PharmacyDispatchModal = lazyNamed(() => import('./components/EcosystemModals'), 'PharmacyDispatchModal');
const CivilianRegistrationModal = lazyNamed(() => import('./components/EcosystemModals'), 'CivilianRegistrationModal');
const DoctorRegistrationModal = lazyNamed(() => import('./components/EcosystemModals'), 'DoctorRegistrationModal');
const MyHealthDashboardModal = lazyNamed(() => import('./components/EcosystemModals'), 'MyHealthDashboardModal');
const RosterRoutes = lazyNamed(() => import('./roster/RosterRoutes'), 'RosterRoutes');
const HoneycombHub = lazyNamed(() => import('./honeycomb/HoneycombHub'), 'HoneycombHub');
import { loadHeritageStylesAfterPaint } from './eras/heritageStyles';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>(() => {
    try {
      return localStorage.getItem('ss_lang') === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  // Remember the language and tell the browser / screen readers which language the page is in.
  // Urdu turns the whole layout right-to-left; English sentences that are not translated yet keep their own
  // direction (unicode-bidi: plaintext in index.css), so they still read correctly.
  useEffect(() => {
    document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('ss_lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState('home');
  const [activeGateway, setActiveGateway] = useState('shafipharm');
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [cart, setCart] = useState<CartItem[]>([]);
  // Home page view: "Find care and book" or "Heritage, Gazette and partners" (remembered per browser).
  const [view, setViewState] = useState<PageView>(readSavedView);
  const setView = (v: PageView) => {
    setViewState(v);
    saveView(v);
  };
  useEffect(() => {
    const onView = (e: Event) => setView((e as CustomEvent<PageView>).detail);
    window.addEventListener(VIEW_EVENT, onView);
    return () => window.removeEventListener(VIEW_EVENT, onView);
  }, []);

  const [bookingTarget, setBookingTarget] = useState<{
    doctor: DoctorProfile;
    dept: ClinicalDepartment;
  } | null>(null);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showCivilianModal, setShowCivilianModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showMyHealthModal, setShowMyHealthModal] = useState(false);
  const [prelaunchDoctor, setPrelaunchDoctor] = useState<DoctorProfile | null>(null);

  // Honeybee Lock: booking and profile landing are controlled by signed Honeybee documents.
  const honeybee = useHoneybee();
  const { theme, toggle: toggleTheme } = useTheme();
  const requestBooking = (doctor: DoctorProfile, dept: ClinicalDepartment) => {
    if (honeybee.canBook(doctor)) setBookingTarget({ doctor, dept });
    else setPrelaunchDoctor(doctor);
  };

  const [delName, setDelName] = useState('');
  const [delIdentifier, setDelIdentifier] = useState('');
  const [delReason, setDelReason] = useState('');
  const [delStatus, setDelStatus] = useState<string | null>(null);

  // The Gazette look and heritage fonts arrive after the first screen is drawn (src/eras/heritageStyles.ts).
  useEffect(() => {
    loadHeritageStylesAfterPaint();
  }, []);

  useEffect(() => {
    const unsub = onAuthChange((u) => setUser(u));
    fetch('/api/analytics/session-ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isReturning: Boolean(localStorage.getItem('ss_visited')) }),
    }).catch(() => {});
    localStorage.setItem('ss_visited', '1');
    return () => unsub();
  }, []);

  const navigate = (path: string) => {
    setRoute(path);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Every in-page link (#departments, #gateways…) opens the view that holds its section first.
  // Links marked data-route (e.g. /for-doctors) change page without a reload.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      const href = a?.getAttribute('href');
      if (!a || !href) return;
      if (a.hasAttribute('data-route') && href.startsWith('/')) {
        e.preventDefault();
        navigate(href);
      } else if (href.length > 1 && href.startsWith('#')) {
        const id = decodeURIComponent(href.slice(1));
        if (document.getElementById(id)) {
          e.preventDefault();
          revealSection(id);
          window.history.replaceState(null, '', href);
        }
      }
    };
    document.addEventListener('click', onClick);
    const onPop = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    // A shared or home-screen link with a #section opens the right view on arrival.
    const hash = window.location.hash.slice(1);
    if (hash) requestAnimationFrame(() => revealSection(decodeURIComponent(hash)));
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  const revealWhenReady = (id: string, attemptsLeft = 10) => {
    if (document.getElementById(id) || attemptsLeft <= 0) {
      revealSection(id);
      return;
    }
    requestAnimationFrame(() => setTimeout(() => revealWhenReady(id, attemptsLeft - 1), 60));
  };

  const goTo = (id: string) => {
    if (route !== '/') {
      navigate('/');
      revealWhenReady(id);
    } else revealSection(id);
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign in failed:', err);
    }
  };

  const handleAddToCart = (product: PharmacyProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleAccountDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addRecord('account_deletion_requests', {
        fullName: delName.trim(),
        identifier: delIdentifier.trim(),
        reason: delReason.trim(),
        status: 'pending',
        requestSource: 'web_form_unauthenticated',
        createdAt: new Date().toISOString(),
      });
      setDelStatus('Account deletion request recorded. Our privacy desk will process it within 48 hours.');
      setDelName('');
      setDelIdentifier('');
      setDelReason('');
    } catch {
      setDelStatus('Unable to submit request right now. Please email privacy@shafishifa.com.');
    }
  };

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const isForDoctors = route === '/for-doctors';
  const isHoneycombRoute = route === '/honeycomb' || route === '/honeycomb/';
  const isLegalPage =
    isForDoctors || ['/medical-disclaimer', '/privacy-policy', '/terms', '/contact', '/delete-account'].includes(route);
  const isKnownHomeRoute =
    route === '/' ||
    route === '' ||
    route.startsWith('/d/') ||
    route.startsWith('/doctor-') ||
    route.startsWith('/uc/');
  const isNotFound = !isLegalPage && !isKnownHomeRoute && !isRosterRoute(route) && !isHoneycombRoute;
  const care = view === 'care';

  // The Time-Press editions run on the Gazette home page; the Neon theme keeps its own look.
  const erasOn = theme === 'gazette' && !isLegalPage && !isNotFound && !isHoneycombRoute;
  const currentEdition = useEditionScroll(erasOn);
  const [showPressPlate] = useState(shouldShowPressPlate);

  // Live Gujranwala roster (/live-gujranwala, /live-gujranwala/departments, /tv, /admin/roster):
  // standalone pages with their own header, outside the Gazette layout.
  if (isRosterRoute(route))
    return (
      <Suspense fallback={null}>
        <RosterRoutes route={route} lang={lang} />
      </Suspense>
    );

  return (
    <div className="min-h-dvh bg-[#F6F1E7] text-stone-900">
      {/* Skip link (GAP-16): the first Tab jumps past the banner and menu to the page itself. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-stone-900 focus:shadow-lg"
      >
        {lang === 'ur' ? <span className="font-urdu">مرکزی حصے پر جائیں</span> : 'Skip to main content'}
      </a>
      {/* 1. Red Rescue 1122 Emergency Banner at Very Top */}
      <ReadingLine />
      <TopPrayerBanner
        lang={lang}
        launchNote={
          honeybee.status.mode === 'live'
            ? null
            : {
                label: lang === 'ur' ? 'پری لانچ' : 'Pre-launch',
                onOpen: () => goTo('departments'),
              }
        }
      />

      {/* 2. Fixed Left Vertical Sidebar (Home, Doctors, Services, Map, Pharmacy, Info) */}
      <Header
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ur' : 'en'))}
        cartCount={totalCartCount}
        onOpenCart={() => setShowCartModal(true)}
        onOpenMyHealth={() => setShowMyHealthModal(true)}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={() => signOutUser()}
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec === 'pharmacy') {
            setActiveGateway('shafipharm');
          }
        }}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Offset for Fixed Left Sidebar */}
      <div className="lg:ps-56 xl:ps-64">
        {isForDoctors ? (
          <ForDoctorsPage lang={lang} onOpenDoctorPass={() => setShowDoctorModal(true)} onNavigate={navigate} />
        ) : isHoneycombRoute ? (
          <Suspense
            fallback={
              <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 sm:px-8 py-14 text-sm text-stone-600">
                {lang === 'ur' ? '36 نوڈ ہنی کومب حب لوڈ ہو رہا ہے…' : 'Loading 36-Node Honeycomb Hub…'}
              </main>
            }
          >
            <HoneycombHub lang={lang} onBackHome={() => navigate('/')} />
          </Suspense>
        ) : isLegalPage ? (
          <main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-4 sm:px-8 py-14 space-y-6">
            <button
              onClick={() => navigate('/')}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              ← Back to Shafi Shifa Medical Gazette
            </button>

            {route === '/medical-disclaimer' && (
              <div className="rounded-2xl border border-stone-300 bg-white p-8 space-y-4">
                <h1 className="font-gazette text-3xl font-bold text-stone-900">Medical Disclaimer</h1>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Shafi Shifa is a healthcare directory, clinical triage navigation platform, and pharmacy
                  coordination portal for Gujranwala Division. Automated triage tools do not replace
                  in-person examination by a PMDC-registered physician. For medical emergencies,
                  dial Rescue 1122 or visit DHQ Teaching Hospital Civil Lines immediately.
                </p>
              </div>
            )}

            {route === '/privacy-policy' && (
              <div className="rounded-2xl border border-stone-300 bg-white p-8 space-y-4">
                <h1 className="font-gazette text-3xl font-bold text-stone-900">Privacy Policy</h1>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Patient and clinician records are protected under strict access-control isolation in
                  Cloud Firestore. Private CNIC, PMDC verification documents, and personal health
                  records are restricted to the authenticated owner and authorized reviewers.
                </p>
              </div>
            )}

            {route === '/terms' && (
              <div className="rounded-2xl border border-stone-300 bg-white p-8 space-y-4">
                <h1 className="font-gazette text-3xl font-bold text-stone-900">Terms of Service</h1>
                <p className="text-sm text-stone-700 leading-relaxed">
                  All clinicians onboarding onto Shafi Shifa must hold valid Pakistan Medical &amp; Dental
                  Council (PMDC) registration. ShafiPharm orders are subject to pharmacist verification
                  where prescription medications are requested.
                </p>
              </div>
            )}

            {route === '/contact' && (
              <div className="rounded-2xl border border-stone-300 bg-white p-8 space-y-4">
                <h1 className="font-gazette text-3xl font-bold text-stone-900">Contact Honeybee Code Studio</h1>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Gujranwala Regional Operations · Civil Lines &amp; Satellite Town Corridor.
                  Emergency Trauma Dispatch: Rescue 1122.
                </p>
              </div>
            )}

            {route === '/delete-account' && (
              <form onSubmit={handleAccountDeletion} className="space-y-4 rounded-2xl border border-stone-300 bg-white p-6">
                <h1 className="font-gazette text-2xl font-bold text-stone-900">Request Account Deletion</h1>
                <div className="space-y-1">
                  <label htmlFor="del-full-name" className="text-xs font-semibold text-stone-700 block">
                    Full Name
                  </label>
                  <input
                    id="del-full-name"
                    required
                    type="text"
                    value={delName}
                    onChange={(e) => setDelName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="del-identifier" className="text-xs font-semibold text-stone-700 block">
                    Registered Email or Phone
                  </label>
                  <input
                    id="del-identifier"
                    required
                    type="text"
                    value={delIdentifier}
                    onChange={(e) => setDelIdentifier(e.target.value)}
                    placeholder="Registered Email or Phone"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="del-reason" className="text-xs font-semibold text-stone-700 block">
                    Reason (Optional)
                  </label>
                  <textarea
                    id="del-reason"
                    value={delReason}
                    onChange={(e) => setDelReason(e.target.value)}
                    placeholder="Reason (optional)"
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                  />
                </div>
                {delStatus && <div role="status" className="text-xs text-emerald-800 font-medium">{delStatus}</div>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white font-bold text-xs hover:bg-red-800"
                >
                  Submit Deletion Request
                </button>
              </form>
            )}
          </main>
        ) : isNotFound ? (
          <main id="main-content" tabIndex={-1} className="max-w-2xl mx-auto px-4 sm:px-8 py-20 text-center space-y-5">
            <div className="rounded-2xl border border-stone-300 bg-white p-8 sm:p-10 space-y-4 shadow-sm">
              <div className="text-xs font-courier font-bold uppercase tracking-widest text-amber-800">404 · Page Not Found</div>
              <h1 className="font-gazette text-3xl font-bold text-stone-900">
                {lang === 'ur' ? 'یہ صفحہ دستیاب نہیں ہے' : 'This page could not be found'}
              </h1>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'ur'
                  ? 'آپ کا مطلوبہ لنک موجود نہیں ہے۔ ایمرجنسی کی صورت میں ریسکیو 1122 پر کال کریں یا ہوم صفحے پر واپس جائیں۔'
                  : 'The link you followed does not exist on Shafi Shifa. For medical emergencies in Gujranwala, dial Rescue 1122.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800"
                >
                  {lang === 'ur' ? 'ہوم صفحے پر جائیں' : 'Return to Home'}
                </button>
                <a
                  href="tel:1122"
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white font-semibold text-sm hover:bg-red-800"
                >
                  {lang === 'ur' ? 'ریسکیو 1122' : 'Call Rescue 1122'}
                </a>
              </div>
            </div>
          </main>
        ) : (
          <main id="main-content" tabIndex={-1} className={erasOn ? undefined : 'space-y-12 sm:space-y-16'}>
            {/* First screen: find a doctor, and who is sitting where right now. Plain clinical styling,
                outside the editions, in both views. Everything below loads as it scrolls near. */}
            <div className="space-y-6 pt-5 pb-8" data-testid="triage-first">
              <ClinicianSearchPanel lang={lang} sectionId="triage-search" />
              {supabase && (
                <section className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-label={lang === 'ur' ? 'ابھی کون بیٹھا ہے' : 'Who is sitting now'}>
                  <LiveGujranwalaPage supabase={supabase} compactInitialCount={6} initialLang={lang} />
                </section>
              )}
            </div>
            {/* The Time-Press: the home page is printed as six editions, 1854 to today (src/eras/). */}
            {/* I. 1854 Colonial Broadsheet: hero, 10 dimensions of health, Gate of Gujranwala */}
            <Edition id="1854" lang={lang} enabled={erasOn} first>
              <GatewayTicket
                lang={lang}
                onSelectGateway={(gwId) => setActiveGateway(gwId)}
                onOpenCivilianPass={() => setShowCivilianModal(true)}
                onOpenDoctorPass={() => navigate('/for-doctors')}
              />
            </Edition>

            {/* The switch under the first screen. The other view stays in the page, hidden, so links still find it. */}
            <div className={erasOn ? 'py-7' : undefined}>
              <PageSwitch lang={lang} view={view} onChange={setView} />
            </div>
            {erasOn && <YearStrip lang={lang} current={currentEdition} />}

            {/* 36-Node Honeycomb Hub launch strip: AI Triage, Home Shifa, Top 6 Matchmaker & HBCS Onboarding */}
            <div data-view="care" hidden={!care} className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-2 pb-4">
              <div
                dir={lang === 'ur' ? 'rtl' : 'ltr'}
                className="rounded-2xl border border-emerald-900/20 bg-gradient-to-r from-[#0F2A4A] via-[#0E3A47] to-[#0B5D4B] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 shadow-sm"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                    {lang === 'ur' ? 'ہنی بی کوڈ اسٹوڈیو · 36 نوڈ نیٹ ورک' : 'Honeybee Code Studio · 36-Node Network'}
                  </div>
                  <h2 className={`font-gazette text-lg sm:text-xl font-bold leading-snug${lang === 'ur' ? ' font-urdu' : ''}`}>
                    {lang === 'ur'
                      ? 'شافی شفا 36-نوڈ ہنی کومب حب: اے آئی ٹرائیج، ہوم شفا اور ٹاپ 6 اسپیشلسٹس'
                      : 'Shafi Shifa 36-Node Honeycomb Hub: AI Triage, Home Shifa & Top 6 Matchmaker'}
                  </h2>
                  <p className={`text-xs sm:text-sm text-emerald-100/90${lang === 'ur' ? ' font-urdu' : ''}`}>
                    {lang === 'ur'
                      ? 'علامات کی رہنمائی، گھر پر نرسنگ/لیب وزٹ، ٹاپ 6 ڈاکٹر و ہسپتال مقابلہ، اور کلینک/فارمیسی آن بورڈنگ۔'
                      : 'Symptom triage, at-home nursing & lab visits, strict Top 6 specialists & hospitals, plus clinic, allied health & pharmacy onboarding.'}
                  </p>
                </div>
                <a
                  href="/honeycomb"
                  data-route=""
                  className="shrink-0 min-h-11 px-5 py-2.5 rounded-xl bg-amber-400 text-stone-950 font-bold text-sm hover:bg-amber-300 transition-colors inline-flex items-center justify-center whitespace-nowrap"
                >
                  {lang === 'ur' ? 'ہنی کومب حب کھولیں ←' : 'Open Honeycomb Hub →'}
                </a>
              </div>
            </div>

            {/* This season's notice (smog, dengue, Ramadan or heat), above the directory */}
            <div data-view="care" hidden={!care} className="pt-4 pb-6">
              <LazyViewportSection minHeight={160} anchorId="seasonal-notice">
                <SeasonalNotice lang={lang} />
              </LazyViewportSection>
            </div>

            {/* Doctors live 24/7: who covers each round-the-clock department now, and who is next */}
            <div data-view="care" hidden={!care} className="pb-8">
              <DoctorsLive24x7Section lang={lang} supabase={supabase} />
            </div>

            {/* II. 1893 The Register: the one doctor directory (40 departments, then area) */}
            <div data-view="care" hidden={!care}>
              <Edition id="1893" lang={lang} enabled={erasOn}>
                <LazyViewportSection minHeight={900} anchorId="departments">
                <TopVerifiedSpecialistsRadialHub
                  lang={lang}
                  onBookDoctor={requestBooking}
                  certifiedProfiles={honeybee.profiles}
                  showSamples={honeybee.status.features.sampleProfiles}
                  showExtendedSamples={honeybee.status.features.sampleProfiles}
                  banner={<HoneybeeLaunchBanner status={honeybee.status} lang={lang} />}
                />
                </LazyViewportSection>
              </Edition>
            </div>

            {/* III. 1934 The Pictorial: sourced medical heritage, plus the colour Gama comic */}
            <div data-view="heritage" hidden={care}>
              <Edition
                id="1934"
                lang={lang}
                enabled={erasOn}
                supplement={
                  <LazyViewportSection minHeight={600} anchorId="gama-comic">
                    <GamaComic lang={lang} />
                  </LazyViewportSection>
                }
              >
                <LazyViewportSection minHeight={1200} anchorId="heritage">
                  <HeritageSections lang={lang} />
                </LazyViewportSection>
              </Edition>
            </div>

            {/* IV. 1947 The Independence Daily: services, ShafiPharm, Shafi Farm */}
            <div data-view="care" hidden={!care}>
            <Edition id="1947" lang={lang} enabled={erasOn}>
              <div className="space-y-12 sm:space-y-16">
                <LazyViewportSection minHeight={900} anchorId="gateways">
                  <SparkPremiumGatewayConsole
                    lang={lang}
                    activeGateway={activeGateway}
                    onSelectGateway={setActiveGateway}
                    onAddToCart={handleAddToCart}
                    onOpenPrescriptionModal={() => setShowCartModal(true)}
                    onBookDoctor={requestBooking}
                  />
                </LazyViewportSection>
                <LazyViewportSection minHeight={900} anchorId="shafi-farm">
                  <ShafiFarmShowcase lang={lang} />
                </LazyViewportSection>
              </div>
            </Edition>

            {/* V. 1975 The Tabloid: Gujranwala's pilot areas, grouped by tehsil */}
            <Edition id="1975" lang={lang} enabled={erasOn}>
              <LazyViewportSection minHeight={700} anchorId="nodes">
                <RegionalPresenceNodesSection lang={lang} />
              </LazyViewportSection>
            </Edition>
            </div>

            {/* Rooted here: 172 years of care in four sourced numbers, then the turn to Today */}
            <div data-view="heritage" hidden={care}>
              <LazyViewportSection minHeight={700}>
                <RootsSpread
                  lang={lang}
                  onFindDoctor={() => goTo('departments')}
                  onJoinAsDoctor={() => navigate('/for-doctors')}
                />
              </LazyViewportSection>
            </div>

            {/* VI. Today: registration passes, endorsements, footer, in full colour */}
            <Edition id="today" lang={lang} enabled={erasOn}>
              <div data-view="heritage" hidden={care} className="space-y-12 sm:space-y-16">
              {erasOn && (
                <section id="ten-dimensions" className="max-w-[1280px] mx-auto px-4 sm:px-8">
                  <div className="grid gap-8 lg:gap-10 lg:grid-cols-12 items-center rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-xs">
                    <div className="lg:col-span-6 space-y-4" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
                      <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                        {lang === 'ur' ? 'روشنی، آج پورے رنگ میں' : 'The light, in full colour'}
                      </p>
                      <h2 className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900 leading-tight text-balance${lang === 'ur' ? ' font-urdu' : ''}`}>
                        {lang === 'ur' ? 'ایک روشنی، دس جہتیں' : 'One light. Ten dimensions of health.'}
                      </h2>
                      <p className={`text-base text-stone-700 leading-relaxed${lang === 'ur' ? ' font-urdu' : ''}`}>
                        {lang === 'ur'
                          ? 'پہلے ایڈیشن میں یہ تصویر سیاہی سے چھپی تھی۔ آج یہ رنگوں میں ہے: سفید روشنی منشور سے گزر کر سات رنگوں میں بٹتی ہے، اور وہ سات رنگ چھتے کے سات خانوں کو بھرتے ہیں۔'
                          : 'In the first edition this picture was printed in ink. Today it is in colour: white light passes through the prism, splits into seven colours, and those seven fill the seven cells of the hive.'}
                      </p>
                      <p className={`text-sm text-stone-600 leading-relaxed${lang === 'ur' ? ' font-urdu' : ''}`}>
                        {lang === 'ur'
                          ? 'روشنی روحانی صحت ہے، منشور جسمانی، چھتے کا فریم ماحولیاتی، اور سات خانے باقی سات جہتیں۔ کسی بھی حصے کو ٹچ کریں۔ (سات رنگ نیوٹن کی تقسیم ہے؛ اصل طیف مسلسل ہے۔)'
                          : 'The light is Spiritual health, the prism is Physical, the hive frame is Environmental, and the seven cells are the other seven. Tap any part. (Seven is Newton’s way of naming the colours; the real spectrum is continuous.)'}
                      </p>
                    </div>
                    <div className="lg:col-span-6 flex justify-center min-w-0">
                      <LazyViewportSection minHeight={420}>
                      <TenDimensions
                        lang={lang}
                        onExplore={(target) => {
                          setActiveGateway(target);
                          goTo('gateways');
                        }}
                      />
                      </LazyViewportSection>
                    </div>
                  </div>
                </section>
              )}
              {erasOn && <BeeSign lang={lang} />}
              <LazyViewportSection minHeight={500} anchorId="info-gazette">
                <RegistrationPassesSection
                  lang={lang}
                  parts={['info']}
                  onOpenCivilianPass={() => setShowCivilianModal(true)}
                  onOpenDoctorPass={() => setShowDoctorModal(true)}
                  onNavigate={navigate}
                />
              </LazyViewportSection>
              </div>
              <div data-view="care" hidden={!care} className="space-y-12 sm:space-y-16">
                <LazyViewportSection minHeight={600} anchorId="calculators">
                  <HealthCalculators lang={lang} />
                </LazyViewportSection>
                <LazyViewportSection minHeight={600} anchorId="passes">
                  <RegistrationPassesSection
                    lang={lang}
                    parts={['passes']}
                    doctorCard="link"
                    onOpenCivilianPass={() => setShowCivilianModal(true)}
                    onOpenDoctorPass={() => setShowDoctorModal(true)}
                    onNavigate={navigate}
                  />
                </LazyViewportSection>
              </div>
              <div className="py-12 sm:py-16">
                <LazyViewportSection minHeight={400} anchorId="tomorrow">
                  <TomorrowEdition lang={lang} onFindDoctor={() => goTo('departments')} onJoin={() => navigate('/for-doctors')} />
                </LazyViewportSection>
              </div>
              <Suspense fallback={null}>
                <RegistrationPassesSection
                  lang={lang}
                  parts={['footer']}
                  onOpenCivilianPass={() => setShowCivilianModal(true)}
                  onOpenDoctorPass={() => setShowDoctorModal(true)}
                  onNavigate={navigate}
                />
              </Suspense>
            </Edition>
            {erasOn && <EditionDial current={currentEdition} lang={lang} />}
            {/* The press-plate intro plays the first time the Gazette view opens, never over the doctor search. */}
            {erasOn && !care && (
              <Suspense fallback={null}>
                <PressPlate lang={lang} show={showPressPlate} />
              </Suspense>
            )}
          </main>
        )}
      </div>

      {(
        <PhoneBottomBar
          lang={lang}
          view={view}
          onGo={(t) => {
            if (t === 'home') goTo('hero-corridor');
            else if (t === 'doctors') goTo('departments');
            else if (t === 'pharmacy') {
              setActiveGateway('shafipharm');
              goTo('gateways');
            } else {
              setView('heritage');
              if (route !== '/') navigate('/');
              setTimeout(() => revealSection('page-switch'), 80);
            }
          }}
        />
      )}

      {prelaunchDoctor && (
        <Sheet
          size="md"
          title={lang === 'ur' ? 'بکنگ ابھی دستیاب نہیں' : 'Booking opens at the official launch'}
          onClose={() => setPrelaunchDoctor(null)}
        >
          <div className="text-[11px] font-courier uppercase tracking-wider font-bold text-amber-900">
            Honeybee Lock · {honeybee.status.mode.replace('-', ' ')}
          </div>
          <p className="text-sm text-stone-700 leading-relaxed">
            {prelaunchDoctor.isSample
              ? `${prelaunchDoctor.name} is a sample profile. Real doctors become bookable after credentialing on Honeybee Code Studio.`
              : `${prelaunchDoctor.name} is credentialed. Booking switches on when Honeybee Code Studio signs the launch.`}
          </p>
          <p className="text-xs text-stone-500">For emergencies call Rescue 1122.</p>
          <button
            type="button"
            onClick={() => setPrelaunchDoctor(null)}
            className="w-full py-2.5 rounded-lg bg-stone-900 text-white text-sm font-semibold"
          >
            {lang === 'ur' ? 'ٹھیک ہے' : 'OK'}
          </button>
        </Sheet>
      )}

      <Suspense fallback={null}>
      {bookingTarget && (
        <DoctorBookingModal
          doctor={bookingTarget.doctor}
          department={bookingTarget.dept}
          onClose={() => setBookingTarget(null)}
          onSignInPrompt={handleSignIn}
        />
      )}

      {showCartModal && (
        <PharmacyDispatchModal
          cart={cart}
          onRemoveItem={(id) => setCart((prev) => prev.filter((c) => c.product.id !== id))}
          onClearCart={() => setCart([])}
          onClose={() => setShowCartModal(false)}
          onSignInPrompt={handleSignIn}
        />
      )}

      {showCivilianModal && (
        <CivilianRegistrationModal
          onClose={() => setShowCivilianModal(false)}
          onSignInPrompt={handleSignIn}
        />
      )}

      {showDoctorModal && (
        <DoctorRegistrationModal
          onClose={() => setShowDoctorModal(false)}
          onSignInPrompt={handleSignIn}
        />
      )}

      {showMyHealthModal && (
        <MyHealthDashboardModal
          onClose={() => setShowMyHealthModal(false)}
          onSignInPrompt={handleSignIn}
        />
      )}
      </Suspense>
    </div>
  );
}

export default App;
