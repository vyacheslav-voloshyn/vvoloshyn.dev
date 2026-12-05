import type { Redirect, Rewrite } from 'next/dist/lib/load-custom-routes';

import { DEFAULT_LOCALE, LOCALES } from './locales';

const OTHER_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).join('|');

/** English lives at the root and is served from the `/en` segment. */
export function siteRewrites(): {
  beforeFiles: Rewrite[];
  afterFiles: Rewrite[];
  fallback: Rewrite[];
} {
  return {
    beforeFiles: [
      { source: '/', destination: `/${DEFAULT_LOCALE}` },
      { source: '/contact', destination: `/${DEFAULT_LOCALE}/contact` },
      { source: '/work/:slug([^/.]+)', destination: `/${DEFAULT_LOCALE}/work/:slug` },
    ],
    afterFiles: [],
    fallback: [],
  };
}

/**
 * `/en/:path*` is not redirected as a whole: OG image URLs live under `/en`
 * and must keep answering there.
 */
export function siteRedirects(): Redirect[] {
  return [
    {
      source: '/:path*',
      has: [{ type: 'host', value: 'www.vvoloshyn.dev' }],
      destination: 'https://vvoloshyn.dev/:path*',
      permanent: true,
    },
    { source: `/${DEFAULT_LOCALE}`, destination: '/', permanent: true },
    { source: `/${DEFAULT_LOCALE}/contact`, destination: '/contact', permanent: true },
    { source: `/${DEFAULT_LOCALE}/work`, destination: '/', permanent: true },
    { source: `/${DEFAULT_LOCALE}/work/:slug`, destination: '/work/:slug', permanent: true },
    { source: '/projects', destination: '/#work', permanent: true },
    { source: '/experience', destination: '/#path', permanent: true },
    { source: '/work', destination: '/', permanent: true },
    { source: `/:locale(${OTHER_LOCALES})/work`, destination: '/:locale', permanent: true },
  ];
}
