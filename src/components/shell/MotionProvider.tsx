'use client';

import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(REDUCE_QUERY);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  media.addEventListener('change', onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener('change', onChange);
  };
}

function snapshot(): boolean {
  return matchMedia(REDUCE_QUERY).matches && document.documentElement.dataset.motion !== 'force';
}

/** Reduced motion is requested and not overridden. The server snapshot is true, so the resting state renders first. */
export function useStill(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => true);
}

/** Lets the animations run although the system asks for reduced motion. */
export function forceMotion(): void {
  document.documentElement.dataset.motion = 'force';
}

const SoftNav = createContext(false);

/** False for the first route after a page load, true after any client navigation. */
export function useArrivedBySoftNav(): boolean {
  return useContext(SoftNav);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [seen, setSeen] = useState(pathname);
  const [soft, setSoft] = useState(false);
  if (pathname !== seen) {
    setSeen(pathname);
    setSoft(true);
  }
  // `html[data-soft]` lets stylesheets skip the load intro on pages reached by client navigation.
  useLayoutEffect(() => {
    if (soft) document.documentElement.dataset.soft = '';
  }, [soft]);
  return <SoftNav.Provider value={soft}>{children}</SoftNav.Provider>;
}
