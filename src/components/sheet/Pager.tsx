import Link from 'next/link';

import { Arrow } from './Arrow';
import { SHEETS } from '@/content/sheets';
import { UI } from '@/content/ui';
import type { Sheet } from '@/content/types';
import { localePath, type Locale } from '@/i18n/locales';

/** Previous and next sheet; the set wraps around. */
export function Pager({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const index = SHEETS.findIndex((s) => s.slug === sheet.slug);
  const previous = SHEETS[(index + SHEETS.length - 1) % SHEETS.length];
  const next = SHEETS[(index + 1) % SHEETS.length];
  const link = 'group grid min-w-0 gap-2 py-5 no-underline';
  const title =
    'face-display group-hover:text-pencil text-[clamp(1.8rem,4vw,3.2rem)]/[.9] font-[850] [overflow-wrap:anywhere] uppercase transition-colors duration-250 max-[760px]:text-[1.6rem]';
  return (
    <nav
      aria-label={UI.pager.label[locale]}
      className="border-ink mt-10 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 border-t-[1.5px]"
    >
      <Link href={localePath(locale, `/work/${previous.slug}`)} className={link}>
        <small className="mono text-ink-2 text-[11.5px]/none">
          <span className="sr-only">{UI.pager.previous[locale]}: </span>
          <Arrow direction="left" /> {previous.no}
        </small>
        <b className={title}>{previous.title[locale]}</b>
      </Link>
      <Link href={localePath(locale, `/work/${next.slug}`)} className={`${link} text-right`}>
        <small className="mono text-ink-2 text-[11.5px]/none">
          <span className="sr-only">{UI.pager.next[locale]}: </span>
          {next.no} <Arrow direction="right" />
        </small>
        <b className={title}>{next.title[locale]}</b>
      </Link>
    </nav>
  );
}
