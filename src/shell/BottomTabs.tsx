import React, { useState } from 'react';
import {
  ChevronRight,
  Hexagon,
  Home,
  LayoutGrid,
  MoreHorizontal,
  Stethoscope,
} from 'lucide-react';
import { Sheet } from '../components/Sheet';
import {
  MORE_SHEET_LINKS,
  getActiveBottomTab,
  normalizeRoute,
  shouldShowAppShell,
  type BottomTabId,
} from './shellRoutes';

export interface BottomTabsProps {
  route: string;
  lang: 'en' | 'ur';
  onNavigate: (path: string) => void;
}

interface TabDef {
  id: Exclude<BottomTabId, 'more'>;
  path: string;
  en: string;
  ur: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const PRIMARY_TABS: readonly TabDef[] = [
  { id: 'home', path: '/', en: 'Home', ur: 'ہوم', Icon: Home },
  { id: 'live', path: '/live-gujranwala', en: 'Live doctors', ur: 'لائیو ڈاکٹر', Icon: Stethoscope },
  {
    id: 'departments',
    path: '/live-gujranwala/departments',
    en: 'Departments',
    ur: 'شعبے',
    Icon: LayoutGrid,
  },
  { id: 'honeycomb', path: '/honeycomb', en: 'Honeycomb', ur: 'ہنی کومب', Icon: Hexagon },
] as const;

export const BottomTabs: React.FC<BottomTabsProps> = ({ route, lang, onNavigate }) => {
  const [moreOpen, setMoreOpen] = useState(false);

  if (!shouldShowAppShell(route)) return null;

  const activeTab = getActiveBottomTab(route);
  const currentPath = normalizeRoute(route);

  const handleMoreSelect = (path: string) => {
    setMoreOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <nav
        data-no-print
        data-testid="app-bottom-tabs"
        aria-label="Primary app navigation"
        className="ss-bottom-bar lg:hidden fixed inset-x-0 bottom-0 z-40 select-none border-t border-[var(--border-hairline)] shadow-[var(--shadow-sheet)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 max-w-lg mx-auto">
          {PRIMARY_TABS.map(({ id, path, en, ur, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setMoreOpen(false);
                  onNavigate(path);
                }}
                className={`relative h-[60px] w-full px-0.5 py-1.5 flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-2.5 h-0.5 rounded-full bg-[var(--accent-primary)]"
                  />
                )}
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden={true} />
                {lang === 'ur' ? (
                  <span
                    className="font-urdu text-[11px] leading-tight truncate max-w-full"
                    lang="ur"
                    dir="rtl"
                  >
                    {ur}
                  </span>
                ) : (
                  <span className="text-[11px] leading-tight tracking-tight truncate max-w-full">
                    {en}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            aria-current={activeTab === 'more' ? 'page' : undefined}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            onClick={() => setMoreOpen(true)}
            className={`relative h-[60px] w-full px-0.5 py-1.5 flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'more' || moreOpen
                ? 'text-[var(--accent-primary)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {activeTab === 'more' && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-2.5 h-0.5 rounded-full bg-[var(--accent-primary)]"
              />
            )}
            <MoreHorizontal className="w-[18px] h-[18px] shrink-0" aria-hidden={true} />
            {lang === 'ur' ? (
              <span
                className="font-urdu text-[11px] leading-tight truncate max-w-full"
                lang="ur"
                dir="rtl"
              >
                مزید
              </span>
            ) : (
              <span className="text-[11px] leading-tight tracking-tight truncate max-w-full">
                More
              </span>
            )}
          </button>
        </div>
      </nav>

      {moreOpen && (
        <Sheet
          size="md"
          label="More pages"
          title={
            <span className="inline-flex items-baseline gap-2">
              <span>More</span>
              <span
                className="font-urdu text-sm font-normal text-[var(--text-secondary)]"
                lang="ur"
                dir="rtl"
              >
                مزید
              </span>
            </span>
          }
          onClose={() => setMoreOpen(false)}
        >
          <nav aria-label="More pages navigation" className="divide-y divide-[var(--border-subtle)] -mx-1">
            {MORE_SHEET_LINKS.map((item) => {
              const isCurrent = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => handleMoreSelect(item.path)}
                  className={`w-full min-h-12 px-3 py-2.5 flex items-center justify-between gap-3 rounded-xl text-start transition-colors ${
                    isCurrent
                      ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]'
                  }`}
                >
                  <span className="flex flex-col items-start min-w-0">
                    <span className="text-sm font-semibold">{item.en}</span>
                    <span
                      className="font-urdu text-xs text-[var(--text-secondary)]"
                      lang="ur"
                      dir="rtl"
                    >
                      {item.ur}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </button>
              );
            })}
          </nav>
        </Sheet>
      )}
    </>
  );
};
