import Image from 'next/image';
import type { CSSProperties } from 'react';

import { LAYER_KEYS, type Layer, type Sheet } from '@/content/types';
import { UI } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

import styles from './Exploded.module.css';
import { ExplodedScene } from './ExplodedScene';
import { Notes } from './Notes';
import { WireBoxes } from './WireBoxes';

type ExplodedLayout = Extract<Sheet['layout'], { kind: 'exploded' }>;

/** Plate classes, bottom (Data) to top (Production). */
const PLATE = [styles.data, styles.api, styles.iface, styles.prod] as const;

/** The production plate is 34 % of the content box on wide viewports and 62 % up to 760 px; the content box is the viewport less 32 px of gutters, at most 1248 px. */
const SHOT_SIZES =
  '(min-width: 1312px) 424px, (min-width: 761px) calc((100vw - 32px) * .34), calc((100vw - 32px) * .62)';

/**
 * The exploded view. The server HTML is its resting state: the four plates fully
 * apart, the labels in a column, natural height. ExplodedScene adds the scroll
 * progress, the leader lines and the sticky mode on the client.
 */
export function ExplodedView({
  sheet,
  layout,
  locale,
}: {
  sheet: Sheet;
  layout: ExplodedLayout;
  locale: Locale;
}) {
  const description = UI.layouts.exploded.description[locale].replace(
    '{title}',
    sheet.title[locale]
  );
  return (
    <ExplodedScene gapLabel={UI.gap[locale]}>
      <div className={styles.head} data-xv="head">
        <h2 id="layout" className="disp">
          {UI.layouts.exploded.heading[locale]}
        </h2>
        <p>{description}</p>
        <span className={styles.gap} data-xv="readout" />
        <Notes sheet={sheet} locale={locale} nested />
      </div>
      <div className={styles.scene} data-xv="scene">
        <div className={styles.iso}>
          {PLATE.map((cls, i) => (
            <div
              key={cls}
              className={`${styles.pl} ${cls}`}
              style={{ '--i': i } as CSSProperties}
              data-xv="plate"
            >
              {i === 2 ? (
                <svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
                  <WireBoxes tpl={sheet.tpl} />
                </svg>
              ) : null}
              {i === 3 ? (
                <Image
                  src={sheet.hero.src}
                  alt=""
                  fill
                  sizes={SHOT_SIZES}
                  className="object-cover object-top"
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <svg className={styles.lead} data-xv="lead" aria-hidden="true" />
      <div className={styles.roledim} data-xv="roledim">
        {sheet.role[locale]}
      </div>
      <ul className={styles.labs}>
        <li className={styles.rolem}>{sheet.role[locale]}</li>
        {[...LAYER_KEYS].reverse().map((key) => {
          const layer: Layer = layout.layers[key];
          const parts = typeof layer.parts === 'string' ? layer.parts : layer.parts[locale];
          const name = UI.layers[key][locale];
          const i = LAYER_KEYS.indexOf(key);
          return (
            <li key={key} data-l={i} data-p={key === 'production' ? '' : undefined}>
              <b>{name}</b>
              {/* Function words can repeat the layer name; then the line adds nothing. */}
              {parts.toLowerCase() === name.toLowerCase() ? null : (
                <span className={styles.part}>{parts}</span>
              )}
              <span className={styles.does}>{layer.does[locale]}</span>
            </li>
          );
        })}
      </ul>
    </ExplodedScene>
  );
}
