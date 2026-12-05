import React, { useEffect, useState } from 'react';
import {
  Home,
  Stethoscope,
  BriefcaseMedical,
  MapPin,
  Pill,
  Info,
  ShoppingBag,
  Globe,
  HeartPulse,
  UserCheck,
  LogOut,
  Menu,
  X, LayoutDashboard, Radio, Calculator, Landmark } from 'lucide-react';
import type { User } from 'firebase/auth';
import { ShafiShifaCrest } from './ShafiShifaCrest';
import { ThemeToggle } from './ThemeToggle';
import type { ThemeName } from '../theme/useTheme';
import { SHAFIPHARM_LIVE } from '../config';
import { TextSizeToggle } from '../gazette/TextSize';
import { revealSection } from '../lib/pageView';

interface SidebarProps {
  lang: 'en' | 'ur';
  onToggleLang: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenMyHealth: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  activeSection: string;
  onSelectSection: (section: string) => void;
  onNavigate: (route: string) => void;
  theme: ThemeName;
  onToggleTheme: () => void;
}

export const Header: React.FC<SidebarProps> = ({
  lang,
  onToggleLang,
  cartCount,
  onOpenCart,
  onOpenMyHealth,
  user,
  onSignIn,
  onSignOut,
  activeSection,
  onSelectSection,
  onNavigate,
  theme,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  // The cart stays hidden until ShafiPharm is live, unless something is already in it.
  const showCart = SHAFIPHARM_LIVE || cartCount > 0;

  // Mobile drawer: Esc closes it, and the page behind it does not scroll.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  // In page order, so the menu reads like the page. Every target is a real section id (checked in pageChrome.test).
  const navItems = [
    { id: 'home', label: lang === 'ur' ? 'ہوم' : 'Home', icon: Home, targetId: 'triage-search' },
    { id: 'doctors', label: lang === 'ur' ? 'ڈاکٹرز' : 'Doctors', icon: Stethoscope, targetId: 'departments' },
    { id: 'map', label: lang === 'ur' ? 'نقشہ' : 'Map', icon: MapPin, targetId: 'nodes' },
    { id: 'pharmacy', label: lang === 'ur' ? 'فارمیسی' : 'Pharmacy', icon: Pill, targetId: 'gateways' },
    { id: 'services', label: lang === 'ur' ? 'سروسز' : 'Services', icon: BriefcaseMedical, targetId: 'gateways' },
    { id: 'shafi-farm', label: lang === 'ur' ? 'شافی فارم شوکیس' : 'Shafi Farm', icon: ShoppingBag, targetId: 'shafi-farm' },
    { id: 'calculators', label: lang === 'ur' ? 'صحت کے حساب' : 'Calculators', icon: Calculator, targetId: 'calculators' },
    { id: 'heritage', label: lang === 'ur' ? 'ورثہ' : 'Heritage', icon: Landmark, targetId: 'heritage' },
    { id: 'info', label: lang === 'ur' ? 'معلومات' : 'Info', icon: Info, targetId: 'info-gazette' },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    onNavigate('/');
    onSelectSection(item.id);
    setMobileOpen(false);
    // revealSection opens the page view that holds the section (care or heritage) before scrolling.
    setTimeout(() => revealSection(item.targetId), 60);
  };

  const sidebarContent = (
    <div className="ss-sidebar flex flex-col justify-between gap-6 h-full overflow-y-auto overscroll-contain py-5 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#FAF7F0] border-e border-stone-300/80 text-stone-900">
      <div className="space-y-5">
        {/* Theme toggle sits above the crest: Gazette ⇄ Neon */}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} />

        {/* Brand Block */}
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="w-full flex items-center gap-3 text-left pb-4 border-b border-stone-200"
        >
          <ShafiShifaCrest size={44} title="Shafi Shifa Medical Gazette crest" />
          <div className="min-w-0">
            <div className="font-gazette font-bold text-lg text-stone-900 leading-tight truncate">
              Shafi Shifa
            </div>
            <div className="font-urdu text-xs text-emerald-900" dir="rtl">
              شافی شفا میڈیکل گزٹ
            </div>
          </div>
        </button>

        {/* Primary Vertical Navigation */}
        <nav aria-label="Primary Sidebar Navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-900 text-white shadow-sm'
                    : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-950'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-stone-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
          <a
            href="/for-doctors"
            data-route
            onClick={() => setMobileOpen(false)}
            className="w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-amber-900 hover:bg-amber-50 transition-colors whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4 shrink-0 text-amber-800" />
            <span>{lang === 'ur' ? 'ڈاکٹرز اور کلینکس کے لیے' : 'For doctors & clinics'}</span>
          </a>
        </nav>
        <a
          href="/live-gujranwala"
          data-route=""
          className="mt-2 w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-red-800 hover:bg-red-50 transition-colors whitespace-nowrap"
        >
          <Radio className="w-4 h-4 shrink-0 text-red-700" />
          <span>{lang === 'en' ? 'Live doctors now' : 'لائیو ڈاکٹر'}</span>
        </a>
        <a
          href="/dashboard/"
          className="w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-200/70 hover:text-stone-950 transition-colors whitespace-nowrap"
        >
          <LayoutDashboard className="w-4 h-4 shrink-0 text-stone-500" />
          <span>{lang === 'en' ? 'Health Dashboard' : 'ہیلتھ ڈیش بورڈ'}</span>
        </a>
        <a
          href={lang === 'en' ? '/dashboard/mizan-en.html' : '/dashboard/mizan.html'}
          className="w-full min-h-11 flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-200/70 hover:text-stone-950 transition-colors whitespace-nowrap"
        >
          <HeartPulse className="w-4 h-4 shrink-0 text-stone-500" />
          <span>{lang === 'en' ? 'Mizan Self-Check' : 'میزان صحت جائزہ'}</span>
        </a>
      </div>

      {/* Sidebar Utilities */}
      <div className="space-y-2.5 pt-4 border-t border-stone-200">
        <div className={`grid gap-2 ${showCart ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <button
            onClick={onToggleLang}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-800 hover:bg-stone-100 transition-colors"
            title="Switch English / Urdu"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-800" />
            <span>{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>

          {showCart && (
          <button
            onClick={onOpenCart}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-amber-700/30 bg-amber-50 text-xs font-semibold text-amber-950 hover:bg-amber-100 transition-colors tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-800" />
            <span>Cart ({cartCount})</span>
          </button>
          )}
        </div>
        <TextSizeToggle lang={lang} />

        <button
          onClick={onOpenMyHealth}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-emerald-800/30 bg-emerald-50 text-xs font-semibold text-emerald-950 hover:bg-emerald-100 transition-colors"
        >
          <HeartPulse className="w-4 h-4 text-emerald-800" />
          <span>{lang === 'ur' ? 'میری صحت ڈیش بورڈ' : 'My Health Wallet'}</span>
        </button>

        {user ? (
          <button
            onClick={onSignOut}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">{user.displayName?.split(' ')[0] || 'Account'}</span>
            </span>
            <LogOut className="w-3.5 h-3.5 text-stone-500 shrink-0" />
          </button>
        ) : (
          <button
            onClick={onSignIn}
            className="w-full py-2.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors"
          >
            {lang === 'ur' ? 'گوگل سائن ان' : 'Sign In'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed Left Vertical Sidebar (Desktop lg+) */}
      <aside className="hidden lg:block fixed start-0 top-[var(--banner-h,2.5rem)] bottom-0 lg:w-56 xl:w-64 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Header Bar (<lg) */}
      <div data-no-print className="lg:hidden sticky top-[var(--banner-h,2.5rem)] z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-stone-300 px-3 sm:px-4 h-11 flex items-center justify-between gap-2">
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="flex items-center gap-2 font-gazette font-bold text-base text-stone-900"
        >
          <ShafiShifaCrest size={28} title="Shafi Shifa" />
          <span className="ss-brand-name max-[340px]:sr-only">Shafi Shifa</span>
        </button>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} compact />
          <button
            onClick={onToggleLang}
            className="min-h-9 px-2.5 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-800 inline-flex items-center gap-1"
            title="Switch English / Urdu"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
            <span className={lang === 'en' ? 'font-urdu' : ''}>{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>
          {showCart && (
            <button
              onClick={onOpenCart}
              className="min-h-9 px-2.5 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-800 tabular-nums"
            >
              Cart ({cartCount})
            </button>
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="p-1.5 rounded border border-stone-300 bg-white text-stone-800"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="w-[min(18rem,85vw)] h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-stone-950/35"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </>
  );
};
