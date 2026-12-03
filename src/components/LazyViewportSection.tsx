import React, { Suspense, useEffect, useRef, useState } from 'react';

export const LAZY_ROOT_MARGIN = '250px 0px';
/** Fired by revealSection() so a section still waiting off-screen mounts before the page scrolls to it. */
export const LAZY_MOUNT_EVENT = 'ss:lazy-mount';

/**
 * Mounts its children only when they come within 250px of the screen. Until then it holds a skeleton of
 * `minHeight`, so nothing below jumps when the content arrives (no layout shift). `anchorId` stays on the
 * skeleton so links like #departments still find the place. Without IntersectionObserver (old browsers,
 * tests) it mounts at once.
 */
export function LazyViewportSection({
  children,
  minHeight = 480,
  anchorId,
  className,
  rootMargin = LAZY_ROOT_MARGIN,
}: {
  children: React.ReactNode;
  minHeight?: number;
  anchorId?: string;
  className?: string;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof window === 'undefined' || !('IntersectionObserver' in window));

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    const force = (e: Event) => {
      const id = (e as CustomEvent<string | undefined>).detail;
      if (!id || id === anchorId) setVisible(true);
    };
    window.addEventListener(LAZY_MOUNT_EVENT, force);
    return () => {
      io.disconnect();
      window.removeEventListener(LAZY_MOUNT_EVENT, force);
    };
  }, [visible, rootMargin, anchorId]);

  const skeleton = (
    <div
      id={anchorId}
      aria-hidden="true"
      data-testid="lazy-skeleton"
      style={{ minHeight, borderRadius: 16, background: 'var(--bg-surface-alt)', opacity: 0.6 }}
    />
  );

  return (
    <div ref={ref} className={className} data-lazy-section={visible ? 'mounted' : 'waiting'}>
      {visible ? <Suspense fallback={skeleton}>{children}</Suspense> : skeleton}
    </div>
  );
}
