'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SHELL } from '@/content/ui';
import { localePath, switchLocalePath, type Locale } from '@/i18n/locales';

import { HEADER_ID } from './measure';

const INDEX = [
  { no: 'A-01', id: 'work', label: SHELL.work },
  { no: 'A-02', id: 'path', label: SHELL.path },
  { no: 'A-03', id: 'contact', label: SHELL.contact },
] as const;

/** The band between the sticky header and 40 percent of the viewport: a section is current while it overlaps it. */
const BAND_BOTTOM = '-60%';

/**
 * On the home page: the last section, in page order, that overlaps the band
 * under the header, and the last section that has content once the footer is fully
 * in view (a short last section never reaches the band). Null above the first.
 * The band is rebuilt when the header changes size.
 */
function useSectionInView(enabled: boolean, pathname: string): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const header = document.getElementById(HEADER_ID);
    const footer = document.getElementById('site-footer');
    const sections = INDEX.flatMap(({ id }) => {
      const el = document.getElementById(id);
      return el ? [{ id, el }] : [];
    });
    if (!header || sections.length === 0) return;

    const inBand = new Set<string>();
    let atEnd = false;
    const update = () => {
      const last = sections.findLast(({ el }) => el.offsetHeight > 0);
      setCurrent(
        atEnd && last ? last.id : (sections.findLast(({ id }) => inBand.has(id))?.id ?? null)
      );
    };

    const end = new IntersectionObserver(
      ([entry]) => {
        atEnd = entry.isIntersecting;
        update();
      },
      { threshold: 0.99 }
    );
    if (footer) end.observe(footer);

    let band: IntersectionObserver | null = null;
    const build = () => {
      band?.disconnect();
      inBand.clear();
      band = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) inBand.add(target.id);
            else inBand.delete(target.id);
          }
          update();
        },
        { rootMargin: `-${header.offsetHeight + 16}px 0px ${BAND_BOTTOM} 0px` }
      );
      for (const { el } of sections) band.observe(el);
    };
    const resize = new ResizeObserver(build);
    resize.observe(header);
    return () => {
      resize.disconnect();
      band?.disconnect();
      end.disconnect();
      setCurrent(null);
    };
  }, [enabled, pathname]);
  return current;
}

export function SectionIndex({ locale }: { locale: Locale }) {
  const home = localePath(locale);
  const pathname = usePathname();
  const plain = switchLocalePath(pathname, 'en');
  const onSheet = plain.startsWith('/work/');
  const inView = useSectionInView(plain === '/', pathname);
  return (
    <nav aria-label={SHELL.nav[locale]} className="mr-auto">
      <ol className="m-0 flex list-none flex-wrap gap-x-[22px] gap-y-1 p-0">
        {INDEX.map(({ no, id, label }) => (
          <li key={id}>
            <Link
              href={`${home}#${id}`}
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
