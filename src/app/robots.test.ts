import { describe, expect, it } from 'vitest';

import robots from './robots';

describe('robots', () => {
  it('allows search crawlers, disallows training crawlers and names the sitemap', () => {
    expect(robots()).toEqual({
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
      sitemap: 'https://vvoloshyn.dev/sitemap.xml',
    });
  });
});
