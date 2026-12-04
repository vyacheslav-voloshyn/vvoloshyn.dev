import type { Locale } from './locales';

export type Forms = { one?: string; few?: string; many?: string; other: string };

/** Picks the form for `n` by the locale's CLDR plural category; a missing category falls back to `other`. */
export function plural(locale: Locale, n: number, forms: Forms): string {
  const category = new Intl.PluralRules(locale).select(n);
  return (category in forms ? forms[category as keyof Forms] : undefined) ?? forms.other;
}

const MONTH_UNIT = { en: 'mo', cs: 'měs.', ru: 'мес.' } as const satisfies Record<Locale, string>;

/** Abbreviated month counts are invariant across plural categories in all three locales. */
export function formatMonths(locale: Locale, n: number): string {
  return `${n} ${MONTH_UNIT[locale]}`;
}
