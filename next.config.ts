import type { NextConfig } from 'next';

import { siteRedirects, siteRewrites } from './src/i18n/routing';

// No script-src policy: a nonce would force dynamic rendering and the pages stay static.
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
];

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  outputFileTracingIncludes: {
    '/[locale]/opengraph-image/[__metadata_id__]': ['./src/seo/og/fonts/*.woff'],
    '/[locale]/contact/opengraph-image/[__metadata_id__]': ['./src/seo/og/fonts/*.woff'],
    '/[locale]/work/[slug]/opengraph-image/[__metadata_id__]': ['./src/seo/og/fonts/*.woff'],
  },
  rewrites: async () => siteRewrites(),
  redirects: async () => siteRedirects(),
  headers: async () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
};

export default nextConfig;
