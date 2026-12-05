'use client';

import { useEffect } from 'react';

/** Publishes the sticky header's height as --hdr for scroll padding and sticky offsets. */
export function HeaderHeight({ targetId }: { targetId: string }) {
  useEffect(() => {
    const header = document.getElementById(targetId);
    if (!header) return;
    const set = () =>
      document.documentElement.style.setProperty('--hdr', `${header.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(header);
    return () => observer.disconnect();
  }, [targetId]);
  return null;
}
