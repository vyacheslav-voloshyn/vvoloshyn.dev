'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';

import { useStill } from './MotionProvider';

const SMOOTH_QUERY = '(pointer: fine) and (hover: hover)';

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(SMOOTH_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * Smooth wheel scrolling for a mouse or trackpad, never for touch and never
 * while reduced motion is requested. Lenis keeps the native scroll position,
 * so `scrollY` listeners and sticky layouts keep working. Anchor links to the
 * current page scroll smoothly and honour `scroll-padding-top`.
 */
export function SmoothScroll() {
  const capable = useSyncExternalStore(
    subscribe,
    () => matchMedia(SMOOTH_QUERY).matches,
    () => false
  );
  const still = useStill();
  const active = capable && !still;
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const seen = useRef(pathname);

  useEffect(() => {
    if (!active) return;
    let instance: Lenis | null = null;
    let cancelled = false;
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      // `still` already decides whether motion runs, including the banner override.
      instance = new Lenis({ anchors: true, autoRaf: true, respectReducedMotion: false });
      lenis.current = instance;
    });
    return () => {
      cancelled = true;
      instance?.destroy();
      lenis.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (pathname === seen.current) return;
    seen.current = pathname;
    // Next has already reset or restored the native position; this drops any inertia still heading for the old one.
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
