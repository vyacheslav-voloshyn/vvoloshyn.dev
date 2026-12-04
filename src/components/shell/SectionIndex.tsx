'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SHELL } from '@/content/ui';
import { localePath, switchLocalePath, type Locale } from '@/i18n/locales';

const INDEX = [
  { no: 'A-01', id: 'work', label: SHELL.work },
  { no: 'A-02', id: 'path', label: SHELL.path },
  { no: 'A-03', id: 'contact', label: SHELL.contact },
] as const;

export function SectionIndex({ locale }: { locale: Locale }) {
  const home = localePath(locale);
  const onSheet = switchLocalePath(usePathname(), 'en').startsWith('/work/');
  return (
    <nav aria-label={SHELL.nav[locale]} className="mr-auto">
      <ol className="m-0 flex list-none flex-wrap gap-x-[22px] gap-y-1 p-0">
        {INDEX.map(({ no, id, label }) => (
          <li key={id}>
            <Link
              href={`${home === '/' ? '' : home}/#${id}`}
              aria-current={onSheet && id === 'work' ? 'true' : undefined}
              className="group mono relative inline-block py-2 text-xs/none tracking-[.05em] no-underline"
            >
              <span className="text-ink-2 group-aria-[current=true]:text-pencil-ink mr-1.5">
                {no}
              </span>
              {label[locale]}
              <span
                aria-hidden
                className="bg-pencil ease-pen absolute inset-x-0 bottom-0.5 h-[1.5px] origin-left scale-x-0 transition-transform duration-[450ms] group-hover:scale-x-100 group-aria-[current=true]:scale-x-100"
              />
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
