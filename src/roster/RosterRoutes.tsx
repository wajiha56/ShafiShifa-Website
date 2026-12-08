import React from 'react';
import './roster-site.css';
import './live-gujranwala-full.css';
import { supabase } from '../lib/supabase';
import { LiveGujranwalaPage } from './LiveGujranwalaPage';
import { DepartmentsPage } from './DepartmentsPage';
import { TvChannelPage } from './TvChannelPage';
import { RosterAdminPanel } from './RosterAdminPanel';
import { QueuesAdminPanel } from '../admin/QueuesAdminPanel';
import type { RosterLang } from './specialtyLabels';

export { ROSTER_PATHS, isRosterRoute } from './rosterPaths';

// Loaded only on its own page: its print rules (A4, no margins) must not change how other pages print.
const QrCardsAdminPage = React.lazy(() => import('../admin/QrCardsAdminPage').then((m) => ({ default: m.QrCardsAdminPage })));

const NAV = [
  { href: '/live-gujranwala', en: 'Roster now', ur: 'ابھی' },
  { href: '/live-gujranwala/departments', en: '40 departments', ur: 'شعبے' },
  { href: '/tv', en: 'TV channel', ur: 'ٹی وی' },
];

function RosterNav({ path }: { path: string }) {
  return (
    <nav className="site-nav" aria-label="Live roster">
      <a href="/" data-route="">← Shafi Shifa</a>
      {NAV.map((l) => (
        <a key={l.href} href={l.href} data-route="" aria-current={path === l.href ? 'page' : undefined}>
          {l.en} <span lang="ur">{l.ur}</span>
        </a>
      ))}
    </nav>
  );
}

function NotConfigured({ onBack }: { onBack?: () => void }) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== 'undefined' && window.history.length > 1) window.history.back();
    else if (typeof window !== 'undefined') window.location.assign('/');
  };
  return (
    <div className="ssl-root">
      <div className="ssl-wrap">
        <button type="button" className="ssl-lang" onClick={handleBack} aria-label="Back page">
          ← Back / واپس
        </button>
        <h1 style={{ fontFamily: 'Fraunces, Georgia, serif' }}>Live roster coming soon</h1>
        <p>
          The live Gujranwala roster is not switched on yet. In an emergency call <b>1122</b>.
        </p>
      </div>
    </div>
  );
}

export function RosterRoutes({ route, lang, onBack }: { route: string; lang: RosterLang; onBack?: () => void }) {
  const path = route.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  // Remount on every address change so ?specialty= and ?view= are read again.
  const key = typeof window !== 'undefined' ? window.location.pathname + window.location.search : path;

  if (path === '/admin/roster') return <RosterAdminPanel onBack={onBack} />;
  if (path === '/admin/queues') return <QueuesAdminPanel onBack={onBack} />;
  if (path === '/admin/qr-cards') {
    return (
      <React.Suspense fallback={null}>
        <QrCardsAdminPage onBack={onBack} />
      </React.Suspense>
    );
  }
  if (!supabase) return <NotConfigured onBack={onBack} />;
  if (path === '/tv') return <TvChannelPage supabase={supabase} onBack={onBack} />;

  return (
    <>
      <RosterNav path={path} />
      {path === '/live-gujranwala/departments' ? (
        <DepartmentsPage key={key} supabase={supabase} initialLang={lang} />
      ) : (
        <LiveGujranwalaPage key={key} supabase={supabase} initialLang={lang} />
      )}
    </>
  );
}
