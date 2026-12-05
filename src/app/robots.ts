import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/i18n/locales';

/** Search and answer crawlers may read the site; training-only crawlers may not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'SeznamBot',
          'OAI-SearchBot',
          'PerplexityBot',
          'Claude-SearchBot',
        ],
        allow: '/',
      },
      { userAgent: ['GPTBot', 'CCBot', 'Google-Extended', 'ClaudeBot'], disallow: '/' },
      { userAgent: '*', allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
