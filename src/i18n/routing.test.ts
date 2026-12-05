import { describe, expect, it } from 'vitest';

import { siteRedirects, siteRewrites } from './routing';

describe('siteRedirects', () => {
  const redirects = siteRedirects();

  it('are all permanent', () => {
    expect(redirects.every((x) => x.permanent === true)).toBe(true);
  });

  it('leave /en/:path* alone because OG image URLs live under /en', () => {
    expect(redirects.some((x) => x.source.startsWith('/en/:path'))).toBe(false);
  });

  it('do not redirect /contact', () => {
    expect(redirects.some((x) => x.source === '/contact')).toBe(false);
  });

  it('send /cs/work and /ru/work to the locale home', () => {
    expect(redirects.map((x) => x.source)).toContain('/:locale(cs|ru)/work');
  });
});

describe('siteRewrites', () => {
  it('map the unprefixed English routes before files', () => {
    expect(siteRewrites().beforeFiles.map((x) => x.source)).toEqual([
      '/',
      '/contact',
      '/work/:slug([^/.]+)',
    ]);
  });

  it('does not match dotted paths, so files in public/ stay reachable', () => {
    const source = siteRewrites().beforeFiles[2].source;
    const pattern = new RegExp(`^${source.replace(':slug', '')}$`);
    expect(pattern.test('/work/pujdu')).toBe(true);
    expect(pattern.test('/work/x.webp')).toBe(false);
  });
});
