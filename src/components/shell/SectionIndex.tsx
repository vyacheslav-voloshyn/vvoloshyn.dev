'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SHELL } from '@/content/ui';
import { localePath, switchLocalePath, type Locale } from '@/i18n/locales';

const INDEX = [
  { no: 'A-01', id: 'work', label: SHELL.work },
  { no: 'A-02', id: 'path', label: SHELL.path },
  { no: 'A-03', id: 'contact', label: SHELL.contact },
] as const;

/** Below the sticky header, down to 40 percent of the viewport. A section is current while it overlaps this band. */
const BAND_BOTTOM = '-60%';

/** On the home page: the last section, in page order, that overlaps the band under the header. Null above the first. */
function useSectionInView(enabled: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr'));
    const inBand = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inBand.add(target.id);
          else inBand.delete(target.id);
        }
        setCurrent(INDEX.findLast(({ id }) => inBand.has(id))?.id ?? null);
      },
      { rootMargin: `-${(hdr || 58) + 16}px 0px ${BAND_BOTTOM} 0px` }
    );
    for (const { id } of INDEX) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => {
      observer.disconnect();
      setCurrent(null);
    };
  }, [enabled]);
  return current;
}

export function SectionIndex({ locale }: { locale: Locale }) {
  const home = localePath(locale);
  const onSheet = switchLocalePath(usePathname(), 'en').startsWith('/work/');
  const inView = useSectionInView(!onSheet);
  return (
    <nav aria-label={SHELL.nav[locale]} className="mr-auto">
      <ol className="m-0 flex list-none flex-wrap gap-x-[22px] gap-y-1 p-0">
        {INDEX.map(({ no, id, label }) => (
          <li key={id}>
            <Link
              href={`${home === '/' ? '' : home}/#${id}`}
              aria-current={
                onSheet
                  ? id === 'work'
                    ? 'true'
                    : undefined
                  : inView === id
                    ? 'location'
                    : undefined
              }
              className="group mono relative inline-block py-2 text-xs/none tracking-[.05em] no-underline"
            >
              <span className="text-ink-2 group-aria-[current]:text-pencil-ink mr-1.5">{no}</span>
              {label[locale]}
              <span
                aria-hidden
                className="bg-pencil ease-pen absolute inset-x-0 bottom-0.5 h-[1.5px] origin-left scale-x-0 transition-transform duration-[450ms] group-hover:scale-x-100 group-aria-[current]:scale-x-100"
              />
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
