/**
 * The home page has two views: "care" (find care and book) and "heritage" (heritage, Gazette and partners).
 * Sections of the other view stay mounted but hidden, so any link to them still works: revealSection()
 * switches to the right view first, then scrolls.
 */
export type PageView = 'care' | 'heritage';

const VIEW_KEY = 'ss_view';
export const VIEW_EVENT = 'ss:view';

export function readSavedView(): PageView {
  try {
    return localStorage.getItem(VIEW_KEY) === 'heritage' ? 'heritage' : 'care';
  } catch {
    return 'care';
  }
}

export function saveView(view: PageView) {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {
    /* storage unavailable: the view resets on reload */
  }
}

/** The view that holds this element, or null when it is shown in both. */
export function viewOf(el: Element | null): PageView | null {
  const holder = el?.closest('[data-view]');
  const v = holder?.getAttribute('data-view');
  return v === 'care' || v === 'heritage' ? v : null;
}

/** Motion is off when the phone asks for less motion, or the reader turned it off on the year strip. */
export const motionOff = () =>
  typeof window !== 'undefined' &&
  (document.documentElement.dataset.motion === 'off' ||
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
const smooth = () => !motionOff();

/** Show the section with this id (switching view if it is hidden), then scroll to it. */
export function revealSection(id: string, retry = true): boolean {
  // Sections that load on scroll (LazyViewportSection) mount first, so their content is there to scroll to.
  window.dispatchEvent(new CustomEvent<string>('ss:lazy-mount', { detail: id }));
  const el = document.getElementById(id);
  if (!el) {
    if (retry) {
      // The id lives inside a section that hasn't loaded yet: load them all, then try once more.
      window.dispatchEvent(new CustomEvent('ss:lazy-mount'));
      window.setTimeout(() => revealSection(id, false), 400);
    }
    return false;
  }
  const view = viewOf(el);
  const scroll = () =>
    document.getElementById(id)?.scrollIntoView({ behavior: smooth() ? 'smooth' : 'auto', block: 'start' });
  if (el.closest('[hidden]')) {
    // Hidden by the other page view, or inside a collapsed edition card (which opened on ss:lazy-mount above).
    if (view) window.dispatchEvent(new CustomEvent<PageView>(VIEW_EVENT, { detail: view }));
    // Wait for React to unhide it before measuring.
    requestAnimationFrame(() => requestAnimationFrame(scroll));
  } else {
    scroll();
  }
  return true;
}

export const DIRECTORY_SEARCH_EVENT = 'ss:directory-search';

/** Open the doctor directory with this search already typed in (e.g. from a seasonal notice). */
export function searchDirectory(query: string) {
  window.dispatchEvent(new CustomEvent<string>(DIRECTORY_SEARCH_EVENT, { detail: query }));
  revealSection('departments');
}
