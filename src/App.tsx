import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, addDoc } from 'firebase/firestore';
import { auth, db, signInWithGoogle, signOutUser } from './lib/firebase';
import { TopPrayerBanner } from './components/TopPrayerBanner';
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

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>(() => {
    try {
      return localStorage.getItem('ss_lang') === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  // Remember the language and tell the browser / screen readers which language the page is in.
  // Layout stays left-to-right until every string is translated; Urdu blocks set dir="rtl" themselves.
  useEffect(() => {
    document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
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
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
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
      await addDoc(collection(db, 'account_deletion_requests'), {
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

  const isLegalPage = ['/medical-disclaimer', '/privacy-policy', '/terms', '/contact', '/delete-account'].includes(route);

  return (
    <div className="min-h-screen bg-[#F6F1E7] text-stone-900">
      {/* 1. Red Rescue 1122 Emergency Banner at Very Top */}
      <TopPrayerBanner lang={lang} />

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
      <div className="lg:pl-56 xl:pl-64">
        {isLegalPage ? (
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
          <main className="space-y-16 sm:space-y-20">
            {/* Hero: Gujranwala Divisional Healthcare Corridor & Medical Heritage + 9 Dimensions of Health Honeycomb + Gate of Gujranwala VIP Gateway Bar */}
            <GatewayTicket
              lang={lang}
              onSelectGateway={(gwId) => setActiveGateway(gwId)}
              onOpenCivilianPass={() => setShowCivilianModal(true)}
              onOpenDoctorPass={() => setShowDoctorModal(true)}
            />

            {/* Shafi Shifa Recommended Trusted and Verified Doctors + 40 Departments */}
            <TopVerifiedSpecialistsRadialHub
              lang={lang}
              onBookDoctor={requestBooking}
              certifiedProfiles={honeybee.profiles}
              showSamples={honeybee.status.features.sampleProfiles}
              banner={<HoneybeeLaunchBanner status={honeybee.status} lang={lang} />}
            />

            {/* Medical Services, ShafiPharm Express, Allied Health, 6-Stage Flow, AI Matchmaker */}
            <SparkPremiumGatewayConsole
              lang={lang}
              activeGateway={activeGateway}
              onSelectGateway={setActiveGateway}
              onAddToCart={handleAddToCart}
              onOpenPrescriptionModal={() => setShowCartModal(true)}
              onBookDoctor={requestBooking}
            />

            {/* Shafi Farm: home-care kits & gadgets showcase (orders on ShafiPharm) */}
            <ShafiFarmShowcase lang={lang} />

            {/* Gujranwala 36 City Nodes Interactive Map */}
            <RegionalPresenceNodesSection lang={lang} />

            {/* Gujranwala medical and wrestling heritage, sourced from the 1935 District Gazetteer */}
            <MedicalHeritageSection lang={lang} />

            {/* Registration Passes, Endorsements, Gazette Precautions & Footer */}
            <RegistrationPassesSection
              lang={lang}
              onOpenCivilianPass={() => setShowCivilianModal(true)}
              onOpenDoctorPass={() => setShowDoctorModal(true)}
              onNavigate={navigate}
            />
          </main>
        )}
      </div>

      {prelaunchDoctor && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Booking not open yet"
          onClick={() => setPrelaunchDoctor(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-700/35 bg-[#FAF7F0] p-6 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[11px] font-courier uppercase tracking-wider font-bold text-amber-900">
              Honeybee Lock · {honeybee.status.mode.replace('-', ' ')}
            </div>
            <h3 className="font-gazette text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'بکنگ ابھی دستیاب نہیں' : 'Booking opens at the official launch'}
            </h3>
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
          </div>
        </div>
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
