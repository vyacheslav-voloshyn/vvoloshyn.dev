import type { MetadataRoute } from 'next';

import { CONTENT_UPDATED_AT } from '@/content/site';
import { SHEETS } from '@/content/sheets';
import { LOCALES, SITE_URL, localePath } from '@/i18n/locales';

/** Same form Next prints for canonicals: the English home has no trailing slash. */
const loc = (locale: (typeof LOCALES)[number], path: string) =>
  `${SITE_URL}${localePath(locale, path)}`.replace(/\/$/, '');

/** Dates come from content, never from the build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.flatMap((locale) => [
    { url: loc(locale, '/'), lastModified: CONTENT_UPDATED_AT },
    { url: loc(locale, '/contact'), lastModified: CONTENT_UPDATED_AT },
    ...SHEETS.map((sheet) => ({
      url: loc(locale, `/work/${sheet.slug}`),
      lastModified: sheet.updatedAt,
      images: [`${SITE_URL}${sheet.hero.src}`],
    })),
  ]);
}
