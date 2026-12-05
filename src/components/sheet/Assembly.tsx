import Image from 'next/image';

import { SectionHead } from '@/components/shell/SectionHead';
import type { Sheet } from '@/content/types';
import { UI } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

import styles from './Assembly.module.css';
import { Notes } from './Notes';

type AssemblyLayout = Extract<Sheet['layout'], { kind: 'assembly' }>;

/** Content width 1248 px, the 40 px column gap, the figure's 1.7 of 2.7 shares; one column up to 1000 px. */
const SIZES =
  '(min-width: 1312px) 761px, (min-width: 1001px) calc((100vw - 72px) * 1.7 / 2.7), calc(100vw - 35px)';

/**
 * The assembly drawing: the screen with numbered balloons on leaders, and the
 * parts list. Balloons and rows light each other in CSS (see the module), so
 * the server HTML is the whole interaction.
 */
export function Assembly({
  sheet,
  layout,
  locale,
}: {
  sheet: Sheet;
  layout: AssemblyLayout;
  locale: Locale;
}) {
  const { image, parts } = layout;
  const description = UI.layouts.assembly.description[locale].replace(
    '{title}',
    sheet.title[locale]
  );
  return (
    <section aria-labelledby="layout" className={styles.as}>
      <SectionHead
        id="layout"
        title={UI.layouts.assembly.heading[locale]}
        description={description}
      />
      <div className={styles.grid}>
        <figure className={styles.fig}>
          <div className={styles.box} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
            <Image
              src={image.src}
              alt={image.alt[locale]}
              fill
              sizes={SIZES}
              className="object-cover"
            />
            <svg
              className={styles.lead}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {parts.map((p, i) => (
                <line
                  key={p.name.en}
                  className={styles.ln}
                  data-n={i + 1}
                  x1={p.x}
                  y1={p.y}
                  x2={p.x + p.dx}
                  y2={p.y + p.dy}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {parts.map((p, i) => (
              <span key={p.name.en}>
                <i
                  className={styles.dt}
                  data-n={i + 1}
                  aria-hidden="true"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                />
                <button
                  type="button"
                  className={styles.bl}
                  data-n={i + 1}
                  aria-label={`${i + 1}. ${p.name[locale]}`}
                  aria-describedby={`part-${i + 1}`}
                  style={{ left: `${p.x + p.dx}%`, top: `${p.y + p.dy}%` }}
                >
                  {i + 1}
                </button>
              </span>
            ))}
          </div>
        </figure>
        <div className={styles.side}>
          <div className={styles.tw} data-lenis-prevent-horizontal>
            <table className={styles.bom}>
              <thead>
                <tr>
                  <th scope="col">{UI.parts.item[locale]}</th>
                  <th scope="col">{UI.parts.part[locale]}</th>
                  <th scope="col">{UI.parts.does[locale]}</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((p, i) => (
                  <tr key={p.name.en} id={`part-${i + 1}`} className={styles.row} data-n={i + 1}>
                    <td className={styles.n}>{i + 1}</td>
                    <th scope="row" className={styles.pt}>
                      {p.name[locale]}
                    </th>
                    <td>{p.does[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Notes sheet={sheet} locale={locale} />
        </div>
      </div>
    </section>
  );
}
