export const LOCALES = ['en', 'cs', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];
/** A value present in every locale; a missing locale fails tsc. */
export type L<T = string> = Readonly<Record<Locale, T>>;
export const DEFAULT_LOCALE: Locale = 'en';
export const SITE_URL = 'https://vvoloshyn.dev';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Public URL path of `path` in `locale`: English is unprefixed. */
export function localePath(locale: Locale, path = '/'): string {
  const rest = path === '/' ? '' : path;
  if (locale === DEFAULT_LOCALE) return rest === '' ? '/' : rest;
  return `/${locale}${rest}`;
}

/** The same page in `target`; any leading locale segment, `en` included, is dropped first. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const [, first, ...tail] = pathname.split('/');
  const rest = isLocale(first ?? '') ? `/${tail.join('/')}` : pathname;
  return localePath(target, rest.replace(/\/+$/, '') || '/');
}
