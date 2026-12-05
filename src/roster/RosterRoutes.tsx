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

function NotConfigured() {
  return (
    <div className="ssl-root">
      <div className="ssl-wrap">
        <h1 style={{ fontFamily: 'Fraunces, Georgia, serif' }}>Live roster coming soon</h1>
        <p>
          The live Gujranwala roster is not switched on yet. In an emergency call <b>1122</b>.
        </p>
      </div>
    </div>
  );
}

export function RosterRoutes({ route, lang }: { route: string; lang: RosterLang }) {
  const path = route.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  // Remount on every address change so ?specialty= and ?view= are read again.
  const key = typeof window !== 'undefined' ? window.location.pathname + window.location.search : path;

  if (path === '/admin/roster') return <RosterAdminPanel />;
  if (path === '/admin/queues') return <QueuesAdminPanel />;
  if (!supabase) return <NotConfigured />;
  if (path === '/tv') return <TvChannelPage supabase={supabase} />;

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
