import Link from 'next/link';

import { SITE } from '@/content/site';
import { SHELL } from '@/content/ui';
import { localePath, type Locale } from '@/i18n/locales';

import { HeaderHeight } from './HeaderHeight';
import { LangSwitch } from './LangSwitch';
import { ThemeToggle } from './ThemeToggle';

const ID = 'site-header';

const INDEX = [
  { no: 'A-01', id: 'work', label: SHELL.work },
  { no: 'A-02', id: 'path', label: SHELL.path },
  { no: 'A-03', id: 'contact', label: SHELL.contact },
] as const;

export function Header({ locale }: { locale: Locale }) {
  const home = localePath(locale);
  return (
    <header
      id={ID}
      className="border-hair sticky top-[env(safe-area-inset-top,0px)] z-20 border-b bg-[color-mix(in_srgb,var(--ground)_88%,transparent)] backdrop-blur-[6px]"
    >
      <HeaderHeight targetId={ID} />
      <div className="wrap gut flex min-h-[58px] flex-wrap items-center gap-x-7 gap-y-1 py-2 max-[760px]:gap-x-[18px]">
        <Link
          href={home}
          aria-label={`${SITE.name[locale]}, ${SHELL.home[locale]}`}
          className="mono flex min-h-6 min-w-6 items-center gap-2.5 text-xs/none font-semibold tracking-[.06em] no-underline"
        >
          <b className="text-pencil face-display text-[22px]/none font-[850] tracking-normal">VV</b>
          <span className="uppercase max-[760px]:hidden">
            {SHELL.sheetSet[locale]} · {SITE.city[locale]}
          </span>
        </Link>
        <nav aria-label={SHELL.nav[locale]} className="mr-auto">
          <ol className="m-0 flex list-none flex-wrap gap-x-[22px] gap-y-1 p-0">
            {INDEX.map(({ no, id, label }) => (
              <li key={id}>
                <Link
                  href={`${home === '/' ? '' : home}/#${id}`}
                  className="group mono relative inline-block py-2 text-xs/none tracking-[.05em] no-underline"
                >
                  <span className="text-ink-2 mr-1.5">{no}</span>
                  {label[locale]}
                  <span
                    aria-hidden
                    className="bg-pencil ease-pen absolute inset-x-0 bottom-0.5 h-[1.5px] origin-left scale-x-0 transition-transform duration-[450ms] group-hover:scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex items-center gap-[18px]">
          <LangSwitch locale={locale} />
          <ThemeToggle locale={locale} />
        </div>
      </div>
    </header>
  );
}
