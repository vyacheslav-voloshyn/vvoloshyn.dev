import Image from 'next/image';

import type { Img, Sheet } from '@/content/types';
import { UI } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

import styles from './Elevations.module.css';
import { ElevationsScene } from './ElevationsScene';
import { Notes } from './Notes';

type ElevationsLayout = Extract<Sheet['layout'], { kind: 'elevations' }>;

/** Width of the page content on wide viewports, in px. */
const CONTENT_MAX = 1248;
/** Dimension column, view B's gutter and the grid gap, as in Elevations.module.css. */
const CHROME = 120;
const PHONE_SHARE = 390 / 1440;
/** View A's width at the widest layout; the captions start from it and ElevationsScene keeps them current. */
const REST_A = (CONTENT_MAX - CHROME) / (1 + PHONE_SHARE);
const REST_SCALE = (1440 / REST_A).toFixed(1);

/** The grid is the viewport less 32 px of gutters, at most 1248 px; view A is the grid less CHROME, divided by 1 + 390/1440. Up to 760 px the grid is one column and view B has a 150 px floor. */
const SIZES_A = `(min-width: 1312px) ${Math.round(REST_A)}px, (min-width: 761px) calc((100vw - 152px) / ${1 + PHONE_SHARE}), calc(100vw - 70px)`;
const SIZES_B = `(min-width: 1312px) ${Math.round(REST_A * PHONE_SHARE)}px, (min-width: 761px) calc((100vw - 152px) / ${1 + PHONE_SHARE} * ${PHONE_SHARE}), max(150px, calc((100vw - 70px) * ${PHONE_SHARE}))`;

function View({
  img,
  caption,
  sizes,
  locale,
  a,
}: {
  img: Img;
  caption: string;
  sizes: string;
  locale: Locale;
  /** View A is the focusable one and carries marker C. */
  a?: boolean;
}) {
  return (
    <figure className={styles.elv}>
      <div className={`${styles.dim} ${styles.h}`}>
        <span>{img.width}</span>
      </div>
      <div className={styles.vrow}>
        <div
          className={`${styles.vbox} ${a ? styles.va : styles.phone}`}
          style={{ aspectRatio: `${img.width} / ${img.height}` }}
          data-ev="box"
          data-w={img.width}
          {...(a
            ? {
                'data-view': 'a',
                role: 'group',
                'aria-label': UI.views.focus[locale],
                tabIndex: 0,
              }
            : {})}
        >
          <Image
            src={img.src}
            alt={img.alt[locale]}
            fill
            sizes={sizes}
            className="object-cover object-top"
          />
          {a ? (
            <i className={styles.mk} data-ev="marker">
              <b>C</b>
            </i>
          ) : null}
        </div>
        <div className={`${styles.dim} ${styles.v}`}>
          <span>{img.height}</span>
        </div>
      </div>
      <figcaption>
        {caption} · <span data-ev="scale">1 : {REST_SCALE}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Elevations: the page at desktop and phone width to one scale, with detail C,
 * a 2 : 1 loupe on view A. The server HTML is the finished drawing; the scene
 * component adds the movable detail.
 */
export function Elevations({
  sheet,
  layout,
  locale,
}: {
  sheet: Sheet;
  layout: ElevationsLayout;
  locale: Locale;
}) {
  const description = UI.layouts.elevations.description[locale].replace(
    '{title}',
    sheet.title[locale]
  );
  return (
    <ElevationsScene detail={layout.detail}>
      <div className={styles.head}>
        <h2 id="layout" className="disp">
          {UI.layouts.elevations.heading[locale]}
        </h2>
        <p>{description}</p>
      </div>
      <div className={styles.grid}>
        <View a img={layout.desktop} caption={UI.views.a[locale]} sizes={SIZES_A} locale={locale} />
        <View img={layout.phone} caption={UI.views.b[locale]} sizes={SIZES_B} locale={locale} />
      </div>
      <div className={styles.foot}>
        <figure className={styles.det}>
          <div
            className={styles.loupe}
            data-ev="loupe"
            style={{ backgroundImage: `url(${layout.desktop.src})` }}
          />
          <figcaption>{UI.views.detail[locale]}</figcaption>
        </figure>
        <Notes sheet={sheet} locale={locale} nested />
      </div>
    </ElevationsScene>
  );
}
