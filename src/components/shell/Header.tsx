import Link from 'next/link';

import { SITE } from '@/content/site';
import { SHELL } from '@/content/ui';
import { localePath, type Locale } from '@/i18n/locales';

import { HeaderHeight } from './HeaderHeight';
import { LangSwitch } from './LangSwitch';
import { HEADER_ID } from './measure';
import { SectionIndex } from './SectionIndex';
import { ThemeToggle } from './ThemeToggle';

export function Header({ locale }: { locale: Locale }) {
  const home = localePath(locale);
  return (
    <header
      id={HEADER_ID}
      className="border-hair sticky top-[env(safe-area-inset-top,0px)] z-20 border-b bg-[color-mix(in_srgb,var(--ground)_88%,transparent)] backdrop-blur-[6px]"
    >
      <HeaderHeight targetId={HEADER_ID} />
      <div className="wrap gut flex min-h-[58px] flex-wrap items-center gap-x-7 gap-y-3 py-2 max-[760px]:gap-x-[18px] max-[760px]:gap-y-1">
        <Link
          href={home}
          className="mono flex min-h-6 min-w-6 items-center gap-2.5 text-xs/none font-semibold tracking-[.06em] no-underline"
        >
          <b className="text-pencil face-display text-[22px]/none font-[850] tracking-normal">VV</b>
          <span className="uppercase max-[760px]:hidden">
            {SHELL.sheetSet[locale]} · {SITE.city[locale]}
          </span>
          <span className="sr-only">{SITE.name[locale]}</span>
        </Link>
        <SectionIndex locale={locale} />
        <div className="flex items-center gap-[18px]">
          <LangSwitch locale={locale} />
          <ThemeToggle locale={locale} />
        </div>
      </div>
    </header>
  );
}
