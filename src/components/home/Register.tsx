import { ViewTransition } from 'react';
import Link from 'next/link';

import { HOME } from '@/content/home';
import { SHEETS } from '@/content/sheets';
import { localePath, type Locale } from '@/i18n/locales';

import styles from './intro.module.css';
import type { Preview } from './RegisterPreview';
import { RegisterPreviewLoader } from './RegisterPreviewLoader';

const COLUMNS =
  'grid grid-cols-[6.5rem_minmax(0,1fr)_10rem_13rem_6rem] items-baseline gap-x-5 max-[1000px]:grid-cols-[5.5rem_minmax(0,1fr)_9rem_5rem]';
const STACK = 'max-[1000px]:hidden';

export function Register({ locale }: { locale: Locale }) {
  const { register } = HOME;
  const previews: Preview[] = SHEETS.map((sheet) => ({
    no: sheet.no,
    title: sheet.title[locale],
    rev:
      sheet.status.kind === 'superseded' ? register.superseded[locale] : register.current[locale],
    src: sheet.hero.src,
  }));
  return (
    <>
      <div
        aria-hidden="true"
        className={`${COLUMNS} border-hair text-ink-2 mono border-b py-3 text-[11px]/none font-semibold tracking-[.08em] uppercase max-[760px]:hidden`}
      >
        <span>{register.sheet[locale]}</span>
        <span>{register.title[locale]}</span>
        <span>{register.kind[locale]}</span>
        <span className={STACK}>{register.stack[locale]}</span>
        <span className="text-right">{register.rev[locale]}</span>
      </div>
      <ol
        id="work"
        role="list"
        aria-label={HOME.titleBlock.title[locale]}
        className="border-ink [container-type:inline-size] m-0 list-none border-t-[1.5px] p-0"
      >
        {SHEETS.map((sheet, i) => {
          const superseded = sheet.status.kind === 'superseded';
          const stack =
            typeof sheet.registerStack === 'string'
              ? sheet.registerStack
              : sheet.registerStack[locale];
          return (
            <li key={sheet.slug}>
              <Link
                href={localePath(locale, `/work/${sheet.slug}`)}
                data-sheet={sheet.no}
                style={{ '--d': `${(0.25 + i * 0.07).toFixed(2)}s` } as React.CSSProperties}
                className={`${styles.wipe} ${COLUMNS} group border-hair mono relative border-b pt-2.5 pb-2 text-[12.5px]/[1.2] [font-variant-numeric:tabular-nums] no-underline focus-visible:-outline-offset-2 max-[760px]:grid-cols-[minmax(0,1fr)_auto] max-[760px]:gap-x-3 max-[760px]:gap-y-1.5 max-[760px]:py-3.5 max-[760px]:[grid-template-areas:'no_rev'_'t_t'_'k_k']`}
              >
                <span className="text-ink-2 group-hover:text-pencil-ink transition-colors duration-250 max-[760px]:[grid-area:no]">
                  {sheet.no}
                </span>
                <ViewTransition
                  name={`sheet-title-${sheet.slug}`}
                  share="sheet-title"
                  default="none"
                >
                  <span className="face-display group-hover:text-pencil group-focus-visible:text-pencil still:group-hover:translate-x-0 still:group-focus-visible:translate-x-0 w-fit text-[clamp(2.3rem,min(6.2vw,calc((100cqi-648px)/7.3)),5rem)]/[.9] font-[850] [overflow-wrap:anywhere] hyphens-auto uppercase [transition:color_.25s,translate_.45s_var(--ease-out)] group-hover:translate-x-3.5 group-focus-visible:translate-x-3.5 max-[1000px]:text-[clamp(2.3rem,min(6.2vw,calc((100cqi-372px)/7.3)),5rem)] max-[760px]:text-[clamp(2.3rem,6.2vw,5rem)] max-[760px]:[grid-area:t]">
                    {sheet.title[locale]}
                  </span>
                </ViewTransition>
                <span className="max-[760px]:text-ink-2 max-[760px]:[grid-area:k]">
                  {sheet.kind[locale]}
                </span>
                <span className={STACK}>{stack}</span>
                {superseded ? (
                  <span className="text-ink-2 flex items-center justify-end gap-1.5 max-[760px]:[grid-area:rev]">
                    {register.superseded[locale]}
                  </span>
                ) : (
                  <span className="flex items-center justify-end gap-1.5 max-[760px]:[grid-area:rev]">
                    <svg viewBox="0 0 16 12" aria-hidden="true" className="h-3 w-4">
                      <path
                        d="M1.5 6.5 L6 10.5 L14.5 1.5"
                        className="stroke-pencil fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
                      />
                    </svg>
                    {register.current[locale]}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
      <RegisterPreviewLoader previews={previews} />
    </>
  );
}
