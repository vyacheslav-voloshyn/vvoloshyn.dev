import { ViewTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { SHEETS } from '@/content/sheets';
import { UI } from '@/content/ui';
import type { Sheet } from '@/content/types';
import { localePath, type Locale } from '@/i18n/locales';

import { ArrowText } from './Arrow';
import { RedrawButton, RevisionCanvas, RevisionLayers, RevisionTag } from './RevisionCanvas';
import { TitleBlock } from './TitleBlock';

/** Crumbs, the H1 and the drawing sheet: the screenshot as the finished revision, the lede and the title block. */
export function SheetFrame({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const superseded = sheet.status.kind === 'superseded' ? sheet.status : null;
  return (
    <>
      <nav
        aria-label={UI.crumbs[locale]}
        className="mono flex justify-between gap-3 pt-[22px] text-[12px]/none"
      >
        <Link
          href={`${localePath(locale)}#work`}
          className="hover:text-pencil-ink py-1.5 no-underline"
        >
          <ArrowText text={UI.backToRegister[locale]} />
        </Link>
        <span className="py-1.5">
          {sheet.no} / A-01.{SHEETS.length} · {UI.layouts[sheet.layout.kind].crumb[locale]}
        </span>
      </nav>
      <ViewTransition name={`sheet-title-${sheet.slug}`} share="sheet-title" default="none">
        <h1 className="disp w-fit max-w-full pt-[22px] pb-[26px] text-[clamp(3rem,10vw,6rem)]">
          {sheet.title[locale]}
        </h1>
      </ViewTransition>
      <RevisionCanvas superseded={superseded !== null} locale={locale}>
        <header className="border-ink mono flex justify-between gap-3 border-b px-3 py-[9px] text-[11px]/none font-semibold tracking-[.05em]">
          <span>
            {sheet.no} · {sheet.title[locale]}
          </span>
          <RevisionTag />
        </header>
        <div className="relative aspect-[16/10] max-w-full overflow-hidden">
          <RevisionLayers tpl={sheet.tpl} />
          <Image
            src={sheet.hero.src}
            alt={sheet.hero.alt[locale]}
            fill
            preload
            fetchPriority="high"
            data-layer="shot"
            sizes="(min-width: 1280px) 1246px, calc(100vw - 34px)"
            className="object-cover object-top"
          />
          {superseded ? (
            <div className="bg-sheet/80 absolute inset-0 grid place-content-center p-6 backdrop-blur-[2px]">
              <div className="border-pencil -rotate-[5deg] rounded-md border-[2.5px] p-1.5">
                <b className="face-display text-pencil border-pencil block rounded-[3px] border-[2.5px] px-5 py-3 text-center text-[clamp(1.6rem,6vw,4.4rem)]/[.9] font-[850] uppercase">
                  {UI.superseded[locale]} · {superseded.since}
                </b>
              </div>
            </div>
          ) : null}
        </div>
        <div className="border-ink grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] border-t max-[760px]:grid-cols-1">
          <div className="grid max-w-[60ch] content-start gap-3.5 px-5 py-[18px] text-[17px]">
            <p className="m-0">{sheet.lede[locale]}</p>
            <RedrawButton />
          </div>
          <TitleBlock sheet={sheet} locale={locale} />
        </div>
      </RevisionCanvas>
    </>
  );
}
