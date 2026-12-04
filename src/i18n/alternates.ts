import type { Metadata } from 'next';

import { DEFAULT_LOCALE, LOCALES, SITE_URL, localePath, type Locale } from './locales';

/** Canonical URL and the hreflang set for `path` as seen in `locale`. */
export function alternatesFor(locale: Locale, path = '/'): NonNullable<Metadata['alternates']> {
  const url = (target: Locale) => `${SITE_URL}${localePath(target, path)}`;
  return {
    canonical: url(locale),
    languages: {
      ...Object.fromEntries(LOCALES.map((target) => [target, url(target)])),
      'x-default': url(DEFAULT_LOCALE),
    },
  };
}
