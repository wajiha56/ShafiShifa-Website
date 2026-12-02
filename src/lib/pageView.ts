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

const smooth = () =>
  typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Show the section with this id (switching view if it is hidden), then scroll to it. */
export function revealSection(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const view = viewOf(el);
  const scroll = () =>
    document.getElementById(id)?.scrollIntoView({ behavior: smooth() ? 'smooth' : 'auto', block: 'start' });
  if (view && el.closest('[hidden]')) {
    window.dispatchEvent(new CustomEvent<PageView>(VIEW_EVENT, { detail: view }));
    // Wait for React to unhide the view before measuring.
    requestAnimationFrame(() => requestAnimationFrame(scroll));
  } else {
    scroll();
  }
  return true;
}
