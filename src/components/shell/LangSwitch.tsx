'use client';

import { usePathname } from 'next/navigation';

import { SHELL } from '@/content/ui';
import { LOCALES, switchLocalePath, type Locale } from '@/i18n/locales';

/** Plain anchors: a language change reloads the document so `<html lang>` and the fonts follow. */
export function LangSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return (
    <nav aria-label={SHELL.language[locale]} className="mono flex gap-1 text-xs/none">
      {LOCALES.map((target) => {
        const current = target === locale;
        return (
          <a
            key={target}
            href={switchLocalePath(pathname, target)}
            hrefLang={target}
            lang={target}
            aria-current={current ? 'true' : undefined}
            className={`inline-flex min-h-6 min-w-6 items-center justify-center px-1 no-underline ${
              current ? 'font-semibold' : 'text-ink-2 hover:text-ink opacity-70 hover:opacity-100'
            }`}
          >
            {target.toUpperCase()}
          </a>
        );
      })}
    </nav>
  );
}
