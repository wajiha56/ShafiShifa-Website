/**
 * Android's back gesture (and the browser Back button) closes the open pop-up instead of leaving the
 * site. While any sheet is open there is one extra history entry; Back pops it and closes the top sheet.
 * Closing a sheet any other way (X, backdrop, Esc, drag) removes that entry again, unless another sheet
 * opens straight away (booking then sign-in) or the page has moved on to a new route.
 */
const stack: Array<() => void> = [];
let hasEntry = false;
let ignoreNextPop = false;
let backTimer: number | null = null;
let listening = false;

function pushEntry() {
  window.history.pushState({ ...(window.history.state ?? {}), ssSheet: true }, '');
  hasEntry = true;
}

function onPop() {
  if (ignoreNextPop) {
    ignoreNextPop = false;
    return;
  }
  if (!hasEntry) return;
  hasEntry = false;
  stack[stack.length - 1]?.();
}

export function registerSheet(close: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  if (!listening) {
    window.addEventListener('popstate', onPop);
    listening = true;
  }
  if (backTimer !== null) {
    window.clearTimeout(backTimer);
    backTimer = null;
  }
  stack.push(close);
  if (!hasEntry) pushEntry();

  return () => {
    const i = stack.lastIndexOf(close);
    if (i >= 0) stack.splice(i, 1);
    if (stack.length > 0) {
      if (!hasEntry) pushEntry();
      return;
    }
    if (!hasEntry) return;
    backTimer = window.setTimeout(() => {
      backTimer = null;
      if (stack.length > 0 || !hasEntry) return;
      hasEntry = false;
      // Only step back over our own entry, never over a page the visitor navigated to meanwhile.
      if (window.history.state?.ssSheet) {
        ignoreNextPop = true;
        window.history.back();
      }
    }, 0);
  };
}
