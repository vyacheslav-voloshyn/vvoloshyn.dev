import type { MetadataRoute } from 'next';

import { SITE } from '@/content/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name.en,
    short_name: 'VV',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    theme_color: '#eef1f0',
    background_color: '#eef1f0',
    display: 'browser',
  };
}
