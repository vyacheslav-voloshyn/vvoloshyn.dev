import { HOME } from '@/content/home';
import { SITE } from '@/content/site';
import { SHEETS } from '@/content/sheets';
import type { Locale } from '@/i18n/locales';

import styles from './intro.module.css';

const delay = (seconds: number) => ({ '--d': `${seconds}s` }) as React.CSSProperties;

/** The H1 is the largest paint and takes no part in the intro. */
export function Hero({ locale }: { locale: Locale }) {
  const { chain, lede, titleBlock } = HOME;
  const cells = [
    [titleBlock.sheets, String(SHEETS.length).padStart(2, '0')],
    [titleBlock.rev, SITE.revision],
    [titleBlock.scale, '1 : 1'],
    [titleBlock.drawn, titleBlock.drawnBy],
  ] as const;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-12 gap-y-7 pt-[clamp(36px,6vw,72px)] pb-7 max-[760px]:grid-cols-1">
      <h1 className="disp col-span-full text-[clamp(2.9rem,8.4vw,6rem)] hyphens-none">
        {SITE.name[locale]} <em className="text-pencil not-italic">/</em> {HOME.tagline[locale]}
      </h1>
      <div>
        <ol
          aria-label={chain.label[locale]}
          className={`${styles.chain} before:bg-ink relative m-0 grid max-w-[620px] list-none grid-cols-4 p-0 pt-3.5 before:absolute before:inset-x-0 before:top-0 before:h-[1.5px] before:origin-left before:content-['']`}
        >
          {chain.steps.map((step, i) => (
            <li
              key={step.en}
              className={`${styles.fade} mono before:bg-ink last:text-pencil-ink last:after:bg-ink relative pl-2 text-[11px]/none font-semibold tracking-[.08em] before:absolute before:top-[-19px] before:left-0 before:h-[11px] before:w-[1.5px] before:content-[''] last:after:absolute last:after:top-[-19px] last:after:right-0 last:after:h-[11px] last:after:w-[1.5px] last:after:content-['']`}
              style={delay(0.5 + i * 0.1)}
            >
              {step[locale]}
            </li>
          ))}
        </ol>
        <p
          className={`${styles.fade} mt-[22px] max-w-[46ch] text-[clamp(1.05rem,1.6vw,1.25rem)]`}
          style={delay(0.9)}
        >
          {lede[locale]}
        </p>
      </div>
      <div
        className={`${styles.fade} border-ink bg-sheet mono grid min-w-0 grid-cols-[auto_auto] self-end border-[1.5px] text-[11px]/[1.3] max-[760px]:justify-self-start`}
        style={delay(1)}
      >
        <div className="border-ink face-display col-span-2 border-[.5px] px-2.5 py-[7px] text-xl/none font-[850] uppercase">
          {titleBlock.title[locale]}
        </div>
        {cells.map(([label, value]) => (
          <div key={label.en} className="border-ink border-[.5px] px-2.5 py-[7px]">
            <span className="text-ink-2 block text-[11px] tracking-[.06em]">{label[locale]}</span>
            {value instanceof Object ? value[locale] : value}
          </div>
        ))}
      </div>
    </div>
  );
}
