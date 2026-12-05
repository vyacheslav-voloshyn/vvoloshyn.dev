'use client';

import dynamic from 'next/dynamic';

import { useMediaQuery } from '@/components/shell/useMediaQuery';

import type { Preview } from './RegisterPreview';

const HOVER_QUERY = '(pointer: fine) and (min-width: 900px)';

// motion/react stays out of the home chunk until the preview can show.
const RegisterPreview = dynamic(() => import('./RegisterPreview').then((m) => m.RegisterPreview), {
  ssr: false,
});

/** Mounts the pointer-following preview for a fine pointer on a wide screen only. */
export function RegisterPreviewLoader({ previews }: { previews: readonly Preview[] }) {
  return useMediaQuery(HOVER_QUERY) ? <RegisterPreview previews={previews} /> : null;
}
