import Link from 'next/link';

import { HOME } from '@/content/home';
import { monthsBetween, PATH } from '@/content/path';
import { CONTENT_UPDATED_AT } from '@/content/site';
import { formatMonths } from '@/i18n/format';
import { localePath, type Locale } from '@/i18n/locales';

import styles from './PathChain.module.css';

const SECTION_NO = 'A-02';
/** The open entry runs to the month of the last content update, so the server output is stable. */
const BUILD_MONTH = CONTENT_UPDATED_AT.slice(0, 7);

export function PathChain({ locale }: { locale: Locale }) {
  const { path } = HOME;
  const months = PATH.map((entry) => monthsBetween(entry.from, entry.to ?? BUILD_MONTH));
  const total = monthsBetween(PATH[0].from, BUILD_MONTH);
  const [startYear, startMonth] = PATH[0].from.split('-').map(Number);
  const lastYear = Number(BUILD_MONTH.slice(0, 4));
  const ticks = Array.from({ length: lastYear - startYear }, (_, i) => {
    const year = startYear + 1 + i;
    return { year, left: (((year - startYear) * 12 - (startMonth - 1)) / total) * 100 };
  });

  return (
    <section
      id="path"
      aria-labelledby="path-heading"
      className="wrap gut scroll-mt-[calc(var(--hdr)+16px)] pt-[clamp(64px,9vw,120px)]"
    >
      <div className="mb-9 flex flex-wrap items-baseline gap-[18px]">
        <span className="text-pencil-ink mono text-[13px]/none font-semibold tracking-[.06em]">
          {SECTION_NO}
        </span>
        <h2 id="path-heading" className="disp text-[clamp(2.4rem,6vw,4.6rem)]">
          {path.heading[locale]}
        </h2>
        <p className="text-ink-2 m-0 max-w-[58ch] flex-[1_1_100%] text-base">{path.line[locale]}</p>
      </div>
      <ol
        className={styles.path}
        style={{ '--cols': months.map((m) => `${m}fr`).join(' ') } as React.CSSProperties}
      >
        {PATH.map((entry, i) => {
          const open = entry.to === null;
          return (
            <li
              key={entry.id}
              className={open ? styles.now : undefined}
              style={{ '--m': months[i] } as React.CSSProperties}
            >
              <span className={styles.dim} data-dim>
                {formatMonths(locale, months[i])}
                {open ? ' →' : ''}
              </span>
              <span className={styles.co}>{entry.company}</span>
              <span className={styles.pos}>{entry.position[locale]}</span>
              <p className={styles.line}>{entry.line[locale]}</p>
              <span className={styles.yrs}>
                {entry.from} → {entry.to ?? path.now[locale]}
              </span>
              {entry.publications ? (
                <p className={styles.pubs}>{entry.publications.join(' · ')}</p>
              ) : null}
              {entry.work ? (
                <ul className={styles.work}>
                  {entry.work.map((item) => (
                    <li key={item.label.en}>
                      {item.slug ? (
                        <Link href={localePath(locale, `/work/${item.slug}`)}>
                          {item.label[locale]}
                        </Link>
                      ) : (
                        item.label[locale]
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div className={styles.years} aria-hidden="true">
        {ticks.map(({ year, left }) => (
          <span key={year} style={{ left: `${left.toFixed(2)}%` }}>
            {year}
          </span>
        ))}
      </div>
    </section>
  );
}
