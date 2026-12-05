import Link from 'next/link';

import { Arrow } from '@/components/sheet/Arrow';
import { SectionHead } from '@/components/shell/SectionHead';
import { HOME } from '@/content/home';
import { monthsBetween, PATH } from '@/content/path';
import { CONTENT_UPDATED_AT } from '@/content/site';
import { UI } from '@/content/ui';
import { formatMonths, plural } from '@/i18n/format';
import { localePath, type Locale } from '@/i18n/locales';

import styles from './PathChain.module.css';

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
      className="wrap gut pt-[clamp(64px,9vw,120px)]"
    >
      <SectionHead
        id="path-heading"
        no="A-02"
        title={path.heading[locale]}
        description={path.line[locale]}
      />
      <ol
        role="list"
        className={styles.path}
        style={
          {
            '--cols': months.map((m) => `${m}fr`).join(' '),
            '--max': Math.max(...months),
          } as React.CSSProperties
        }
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
                <span aria-hidden="true">
                  {formatMonths(locale, months[i])}
                  {open ? (
                    <>
                      {' '}
                      <Arrow direction="right" />
                    </>
                  ) : null}
                </span>
                <span className="sr-only">
                  {months[i]} {plural(locale, months[i], UI.months[locale])}
                </span>
              </span>
              <h3 className={styles.co}>{entry.company}</h3>
              <span className={styles.pos}>{entry.position[locale]}</span>
              <p className={styles.line}>{entry.line[locale]}</p>
              <span className={styles.yrs}>
                <span aria-hidden="true">
                  {entry.from} <Arrow direction="right" /> {entry.to ?? path.now[locale]}
                </span>
                <span className="sr-only">
                  {open
                    ? `${UI.since[locale]} ${entry.from}`
                    : `${UI.from[locale]} ${entry.from} ${UI.to[locale]} ${entry.to}`.trim()}
                </span>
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
