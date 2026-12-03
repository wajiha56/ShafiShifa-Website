import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange, addRecord, signInWithGoogle, signOutUser } from './lib/firebase';
import { TopPrayerBanner } from './components/TopPrayerBanner';
import { ReadingLine, PageSwitch, PhoneBottomBar } from './components/PageChrome';
import { ForDoctorsPage } from './components/ForDoctorsPage';
import { Sheet } from './components/Sheet';
import { readSavedView, saveView, revealSection, VIEW_EVENT, type PageView } from './lib/pageView';
import { Header } from './components/Header';
import { GatewayTicket } from './components/GatewayTicket';
import { TopVerifiedSpecialistsRadialHub } from './components/TopVerifiedSpecialistsRadialHub';
import { SparkPremiumGatewayConsole } from './components/SparkPremiumGatewayConsole';
import { RegionalPresenceNodesSection } from './components/RegionalPresenceNodesSection';
import { RegistrationPassesSection } from './components/RegistrationPassesSection';
import { MedicalHeritageSection } from './components/MedicalHeritageSection';
import {
  DoctorBookingModal,
  PharmacyDispatchModal,
  CivilianRegistrationModal,
  DoctorRegistrationModal,
  MyHealthDashboardModal,
  type CartItem,
} from './components/EcosystemModals';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';
import { useTheme } from './theme/useTheme';
import { ShafiFarmShowcase } from './components/ShafiFarmShowcase';
import { Edition } from './eras/Edition';
import { EditionDial, useEditionScroll } from './eras/EditionDial';
import { GamaComic } from './eras/GamaComic';
import { PressPlate, shouldShowPressPlate } from './eras/PressPlate';
import { RootsSpread } from './eras/RootsSpread';
import { BeeSign } from './components/BeeSign';
import { TenDimensions } from './components/TenDimensions';
import { SeasonalNotice } from './gazette/SeasonalNotice';
import { YearStrip } from './gazette/YearStrip';
import { RemediesColumn } from './gazette/RemediesColumn';
import { FamilyKeepsake } from './gazette/FamilyKeepsake';
import { HealthCalculators } from './gazette/HealthCalculators';
import { TomorrowEdition } from './gazette/TomorrowEdition';
import { RosterRoutes, isRosterRoute } from './roster/RosterRoutes';
import { DoctorsLive24x7Section } from './roster/DoctorsLive24x7Section';
import { supabase } from './lib/supabase';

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

  const goTo = (id: string) => {
    if (route !== '/') {
      navigate('/');
      setTimeout(() => revealSection(id), 80);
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
  const isLegalPage =
    isForDoctors || ['/medical-disclaimer', '/privacy-policy', '/terms', '/contact', '/delete-account'].includes(route);
  const care = view === 'care';

  // The Time-Press editions run on the Gazette home page; the Neon theme keeps its own look.
  const erasOn = theme === 'gazette' && !isLegalPage;
  const currentEdition = useEditionScroll(erasOn);
  const [showPressPlate] = useState(shouldShowPressPlate);

  // Live Gujranwala roster (/live-gujranwala, /live-gujranwala/departments, /tv, /admin/roster):
  // standalone pages with their own header, outside the Gazette layout.
  if (isRosterRoute(route)) return <RosterRoutes route={route} lang={lang} />;

  return (
    <div className="min-h-dvh bg-[#F6F1E7] text-stone-900">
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
        ) : isLegalPage ? (
          <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 space-y-6">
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
                <input
                  required
                  type="text"
                  value={delName}
                  onChange={(e) => setDelName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                />
                <input
                  required
                  type="text"
                  value={delIdentifier}
                  onChange={(e) => setDelIdentifier(e.target.value)}
                  placeholder="Registered Email or Phone"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                />
                <textarea
                  value={delReason}
                  onChange={(e) => setDelReason(e.target.value)}
                  placeholder="Reason (optional)"
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
                />
                {delStatus && <div className="text-xs text-emerald-800 font-medium">{delStatus}</div>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-red-700 text-white font-bold text-xs hover:bg-red-800"
                >
                  Submit Deletion Request
                </button>
              </form>
            )}
          </main>
        ) : (
          <main className={erasOn ? undefined : 'space-y-16 sm:space-y-20'}>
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
            <div className={erasOn ? 'py-6' : undefined}>
              <PageSwitch lang={lang} view={view} onChange={setView} />
            </div>
            {erasOn && <YearStrip lang={lang} current={currentEdition} />}

            {/* This season's notice (smog, dengue, Ramadan or heat), above the directory */}
            <div data-view="care" hidden={!care} className="py-6">
              <SeasonalNotice lang={lang} />
            </div>

            {/* Doctors live 24/7: who covers each round-the-clock department now, and who is next */}
            <div data-view="care" hidden={!care} className="pb-6">
              <DoctorsLive24x7Section lang={lang} supabase={supabase} />
            </div>

            {/* II. 1893 The Register: the one doctor directory (40 departments, then area) */}
            <div data-view="care" hidden={!care}>
              <Edition id="1893" lang={lang} enabled={erasOn}>
                <TopVerifiedSpecialistsRadialHub
                  lang={lang}
                  onBookDoctor={requestBooking}
                  certifiedProfiles={honeybee.profiles}
                  showSamples={honeybee.status.features.sampleProfiles}
                  showExtendedSamples={honeybee.status.features.sampleProfiles}
                  banner={<HoneybeeLaunchBanner status={honeybee.status} lang={lang} />}
                />
              </Edition>
            </div>

            {/* III. 1934 The Pictorial: sourced medical heritage, plus the colour Gama comic */}
            <div data-view="heritage" hidden={care}>
              <Edition id="1934" lang={lang} enabled={erasOn} supplement={<GamaComic lang={lang} />}>
                <MedicalHeritageSection lang={lang} />
                <div className="space-y-16 sm:space-y-20 pt-16 sm:pt-20">
                  <RemediesColumn lang={lang} />
                  <FamilyKeepsake lang={lang} />
                </div>
              </Edition>
            </div>

            {/* IV. 1947 The Independence Daily: services, ShafiPharm, Shafi Farm */}
            <div data-view="care" hidden={!care}>
            <Edition id="1947" lang={lang} enabled={erasOn}>
              <SparkPremiumGatewayConsole
                lang={lang}
                activeGateway={activeGateway}
                onSelectGateway={setActiveGateway}
                onAddToCart={handleAddToCart}
                onOpenPrescriptionModal={() => setShowCartModal(true)}
                onBookDoctor={requestBooking}
              />
              <ShafiFarmShowcase lang={lang} />
            </Edition>

            {/* V. 1975 The Tabloid: Gujranwala's 36 areas, grouped by tehsil */}
            <Edition id="1975" lang={lang} enabled={erasOn}>
              <RegionalPresenceNodesSection lang={lang} />
            </Edition>
            </div>

            {/* Rooted here: 172 years of care in four sourced numbers, then the turn to Today */}
            <div data-view="heritage" hidden={care}>
              <RootsSpread
                lang={lang}
                onFindDoctor={() => goTo('departments')}
                onJoinAsDoctor={() => navigate('/for-doctors')}
              />
            </div>

            {/* VI. Today: registration passes, endorsements, footer, in full colour */}
            <Edition id="today" lang={lang} enabled={erasOn}>
              <div data-view="heritage" hidden={care} className="space-y-16 sm:space-y-20">
              {erasOn && (
                <section id="ten-dimensions" className="max-w-[1280px] mx-auto px-4 sm:px-8">
                  <div className="grid gap-10 lg:grid-cols-12 items-center rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
                    <div className="lg:col-span-6 space-y-4" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
                      <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                        {lang === 'ur' ? 'روشنی، آج پورے رنگ میں' : 'The light, in full colour'}
                      </p>
                      <h2 className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900 leading-tight${lang === 'ur' ? ' font-urdu' : ''}`}>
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
                      <TenDimensions
                        lang={lang}
                        onExplore={(target) => {
                          setActiveGateway(target);
                          goTo('gateways');
                        }}
                      />
                    </div>
                  </div>
                </section>
              )}
              {erasOn && <BeeSign lang={lang} />}
              <RegistrationPassesSection
                lang={lang}
                parts={['info']}
                onOpenCivilianPass={() => setShowCivilianModal(true)}
                onOpenDoctorPass={() => setShowDoctorModal(true)}
                onNavigate={navigate}
              />
              </div>
              <div data-view="care" hidden={!care} className="space-y-16 sm:space-y-20">
                <HealthCalculators lang={lang} />
                <RegistrationPassesSection
                  lang={lang}
                  parts={['passes']}
                  doctorCard="link"
                  onOpenCivilianPass={() => setShowCivilianModal(true)}
                  onOpenDoctorPass={() => setShowDoctorModal(true)}
                  onNavigate={navigate}
                />
              </div>
              <div className="py-16 sm:py-20">
                <TomorrowEdition lang={lang} onFindDoctor={() => goTo('departments')} onJoin={() => navigate('/for-doctors')} />
              </div>
              <RegistrationPassesSection
                lang={lang}
                parts={['footer']}
                onOpenCivilianPass={() => setShowCivilianModal(true)}
                onOpenDoctorPass={() => setShowDoctorModal(true)}
                onNavigate={navigate}
              />
            </Edition>
            {erasOn && <EditionDial current={currentEdition} lang={lang} />}
            {erasOn && <PressPlate lang={lang} show={showPressPlate} />}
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
    </div>
  );
}

export default App;
