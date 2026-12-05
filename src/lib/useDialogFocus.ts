import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/**
 * Keyboard and screen-reader basics for pop-ups (GAP-16): focus moves into the dialog when it opens,
 * Tab and Shift+Tab stay inside it, and focus goes back to the button that opened it when it closes.
 */
export function useDialogFocus(container: RefObject<HTMLElement | null>, active: boolean = true): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = container.current;
    root?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (items.length === 0) {
        e.preventDefault();
        root.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && (current === first || current === root)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // Only hand focus back if it is still inside the closed dialog or lost to <body>.
      if (opener && opener.isConnected && (document.activeElement === document.body || root?.contains(document.activeElement))) {
        opener.focus();
      }
    };
  }, [container, active]);
}
