import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { AppTopBar } from '../shell/AppTopBar';
import { BottomTabs } from '../shell/BottomTabs';
import { MORE_SHEET_LINKS } from '../shell/shellRoutes';
import { RosterAdminPanel } from '../roster/RosterAdminPanel';
import { QueuesAdminPanel } from '../admin/QueuesAdminPanel';

afterEach(cleanup);

describe('AppTopBar', () => {
  it('hides the back button on the main home screen (/) and renders brand, language, and theme switches', () => {
    const onToggleLang = vi.fn();
    const onToggleTheme = vi.fn();
    const onNavigate = vi.fn();

    render(
      <AppTopBar
        route="/"
        lang="en"
        onToggleLang={onToggleLang}
        theme="gazette"
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onBack={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('app-back-button')).toBeNull();

    expect(screen.getByText('Shafi Shifa')).toBeTruthy();
    const urduBrand = screen.getByText('شافی شفا');
    expect(urduBrand.getAttribute('lang')).toBe('ur');
    expect(urduBrand.getAttribute('dir')).toBe('rtl');
    expect(urduBrand.className).toContain('font-urdu');

    fireEvent.click(screen.getByRole('button', { name: /Shafi Shifa Home/i }));
    expect(onNavigate).toHaveBeenCalledWith('/');

    fireEvent.click(screen.getByRole('button', { name: /Switch language to Urdu/i }));
    expect(onToggleLang).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Switch to Neon theme/i }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('shows the back button on sub-pages and triggers onBack', () => {
    const onBack = vi.fn();
    render(
      <AppTopBar
        route="/live-gujranwala"
        lang="en"
        onToggleLang={vi.fn()}
        theme="gazette"
        onToggleTheme={vi.fn()}
        onNavigate={vi.fn()}
        onBack={onBack}
      />,
    );

    const backBtn = screen.getByTestId('app-back-button');
    expect(backBtn.getAttribute('aria-label')).toBe('Back page');
    expect(backBtn.className).toContain('min-h-11');
    fireEvent.click(backBtn);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('renders Urdu back label when lang is ur and falls back cleanly when onBack is omitted', () => {
    const onNavigate = vi.fn();
    const historyLen = Object.getOwnPropertyDescriptor(window.history, 'length');
    Object.defineProperty(window.history, 'length', { value: 1, configurable: true });

    render(
      <AppTopBar
        route="/for-doctors"
        lang="ur"
        onToggleLang={vi.fn()}
        theme="gazette"
        onToggleTheme={vi.fn()}
        onNavigate={onNavigate}
      />,
    );

    const backBtn = screen.getByTestId('app-back-button');
    expect(backBtn.getAttribute('aria-label')).toBe('پچھلا صفحہ');
    expect(within(backBtn).getByText('واپس').className).toContain('font-urdu');
    fireEvent.click(backBtn);
    expect(onNavigate).toHaveBeenCalledWith('/');

    if (historyLen) Object.defineProperty(window.history, 'length', historyLen);
  });

  it('provides a Back page button on admin panels too', () => {
    const onBackRoster = vi.fn();
    render(<RosterAdminPanel onBack={onBackRoster} />);
    fireEvent.click(screen.getByRole('button', { name: /Back page/i }));
    expect(onBackRoster).toHaveBeenCalledTimes(1);
    cleanup();

    const onBackQueues = vi.fn();
    render(<QueuesAdminPanel onBack={onBackQueues} />);
    fireEvent.click(screen.getByRole('button', { name: /Back page/i }));
    expect(onBackQueues).toHaveBeenCalledTimes(1);
  });

  it('is hidden on /tv and /admin/* routes', () => {
    for (const hiddenRoute of ['/tv', '/tv/', '/admin/roster', '/admin/queues', '/admin/anything']) {
      const { container } = render(
        <AppTopBar
          route={hiddenRoute}
          lang="en"
          onToggleLang={vi.fn()}
          theme="gazette"
          onToggleTheme={vi.fn()}
          onNavigate={vi.fn()}
        />,
      );
      expect(container.firstChild, hiddenRoute).toBeNull();
      cleanup();
    }
  });
});

describe('BottomTabs', () => {
  it('renders all 5 tabs in the active language only, with a mobile-only lg:hidden nav and English aria-label', () => {
    const expectedPairs: [string, string][] = [
      ['Home', 'ہوم'],
      ['Live doctors', 'لائیو ڈاکٹر'],
      ['Departments', 'شعبے'],
      ['Honeycomb', 'ہنی کومب'],
      ['More', 'مزید'],
    ];

    const { unmount } = render(<BottomTabs route="/" lang="en" onNavigate={vi.fn()} />);
    let nav = screen.getByRole('navigation', { name: 'Primary app navigation' });
    expect(nav.className).toContain('lg:hidden');
    for (const [en, ur] of expectedPairs) {
      expect(within(nav).getByText(en)).toBeTruthy();
      expect(within(nav).queryByText(ur)).toBeNull();
    }
    unmount();

    render(<BottomTabs route="/" lang="ur" onNavigate={vi.fn()} />);
    nav = screen.getByRole('navigation', { name: 'Primary app navigation' });
    for (const [en, ur] of expectedPairs) {
      expect(within(nav).queryByText(en)).toBeNull();
      const urEl = within(nav).getByText(ur);
      expect(urEl.getAttribute('lang')).toBe('ur');
      expect(urEl.getAttribute('dir')).toBe('rtl');
      expect(urEl.className).toContain('font-urdu');
    }
  });

  it.each([
    ['/', /Home/i],
    ['/live-gujranwala', /Live doctors/i],
    ['/live-gujranwala/departments', /Departments/i],
    ['/honeycomb', /Honeycomb/i],
    ['/privacy-policy', /More/i],
    ['/delete-account', /More/i],
  ])('marks the matching tab active with aria-current="page" on %s', (route, labelPattern) => {
    render(<BottomTabs route={route} lang="en" onNavigate={vi.fn()} />);

    const nav = screen.getByRole('navigation', { name: 'Primary app navigation' });
    const buttons = within(nav).getAllByRole('button');
    const active = buttons.filter((btn) => btn.getAttribute('aria-current') === 'page');
    expect(active).toHaveLength(1);
    expect(active[0].textContent).toMatch(labelPattern);
  });

  it('calls navigate with the right path when each primary tab is clicked', () => {
    const onNavigate = vi.fn();
    render(<BottomTabs route="/" lang="en" onNavigate={onNavigate} />);

    const nav = screen.getByRole('navigation', { name: 'Primary app navigation' });
    fireEvent.click(within(nav).getByRole('button', { name: /Live doctors/i }));
    fireEvent.click(within(nav).getByRole('button', { name: /Departments/i }));
    fireEvent.click(within(nav).getByRole('button', { name: /Honeycomb/i }));
    fireEvent.click(within(nav).getByRole('button', { name: /Home/i }));

    expect(onNavigate.mock.calls.map((c) => c[0])).toEqual([
      '/live-gujranwala',
      '/live-gujranwala/departments',
      '/honeycomb',
      '/',
    ]);
  });

  it('is hidden on /tv and /admin/* routes', () => {
    for (const hiddenRoute of ['/tv', '/admin/roster', '/admin/queues', '/admin/settings']) {
      const { container } = render(<BottomTabs route={hiddenRoute} lang="en" onNavigate={vi.fn()} />);
      expect(container.firstChild, hiddenRoute).toBeNull();
      cleanup();
    }
  });

  it('opens the More sheet with all 6 links, navigates on click, and closes the sheet', () => {
    const onNavigate = vi.fn();
    render(<BottomTabs route="/" lang="en" onNavigate={onNavigate} />);

    const nav = screen.getByRole('navigation', { name: 'Primary app navigation' });
    fireEvent.click(within(nav).getByRole('button', { name: /More/i }));

    const dialog = screen.getByRole('dialog', { name: 'More pages' });
    expect(MORE_SHEET_LINKS).toHaveLength(6);

    for (const link of MORE_SHEET_LINKS) {
      expect(within(dialog).getByText(link.en)).toBeTruthy();
      const urEl = within(dialog).getByText(link.ur);
      expect(urEl.getAttribute('lang')).toBe('ur');
      expect(urEl.getAttribute('dir')).toBe('rtl');
      expect(urEl.className).toContain('font-urdu');
    }

    fireEvent.click(within(dialog).getByRole('button', { name: /Delete account/i }));
    expect(onNavigate).toHaveBeenCalledWith('/delete-account');
    expect(screen.queryByRole('dialog', { name: 'More pages' })).toBeNull();

    // Verify all 6 routes navigate cleanly
    for (const link of MORE_SHEET_LINKS) {
      onNavigate.mockClear();
      fireEvent.click(within(nav).getByRole('button', { name: /More/i }));
      const sheet = screen.getByRole('dialog', { name: 'More pages' });
      fireEvent.click(within(sheet).getByRole('button', { name: new RegExp(link.en, 'i') }));
      expect(onNavigate).toHaveBeenCalledWith(link.path);
      expect(screen.queryByRole('dialog', { name: 'More pages' })).toBeNull();
    }
  });
});
