import type { Metadata } from 'next';

import { SITE } from '@/content/site';
import { alternatesFor } from '@/i18n/alternates';
import { LOCALES, type Locale } from '@/i18n/locales';

const OG_LOCALE = { en: 'en_US', cs: 'cs_CZ', ru: 'ru_RU' } as const satisfies Record<
  Locale,
  string
>;

/**
 * Metadata of one page. `path` is the unprefixed path (`/`, `/contact`, `/work/<slug>`).
 * `openGraph.images` is left out: the file-based `opengraph-image` route supplies it.
 */
export function pageMetadata(i: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  absoluteTitle?: boolean;
}): Metadata {
  const alternates = alternatesFor(i.locale, i.path);
  const title = i.absoluteTitle ? { absolute: i.title } : i.title;
  return {
    title,
    description: i.description,
    alternates,
    openGraph: {
      type: i.type,
      title,
      description: i.description,
      url: alternates.canonical as string,
      siteName: SITE.name[i.locale],
      locale: OG_LOCALE[i.locale],
      alternateLocale: LOCALES.filter((l) => l !== i.locale).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: 'summary_large_image', title, description: i.description },
  };
}
