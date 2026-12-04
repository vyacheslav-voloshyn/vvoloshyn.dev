import Image from 'next/image';

import { LAYER_KEYS, type Img, type Layer, type Part, type Sheet } from '@/content/types';
import { UI } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

type Layout = Sheet['layout'];

const LIST = 'border-ink m-0 list-none border-t-[1.5px] p-0';
const ROW = 'border-hair border-b py-3';

/** Plain, finished forms of the three layouts. The exploded scene, the elevations and the assembly drawing replace each branch. */
export function LayoutSection({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const { layout } = sheet;
  return (
    <section aria-labelledby="layout" className="mt-[clamp(40px,6vw,72px)]">
      <h2 id="layout" className="disp mb-5 text-[clamp(2rem,4.5vw,3.2rem)]">
        {UI.layouts[layout.kind].heading[locale]}
      </h2>
      {layout.kind === 'exploded' ? <ExplodedList layout={layout} locale={locale} /> : null}
      {layout.kind === 'elevations' ? <ElevationsList layout={layout} locale={locale} /> : null}
      {layout.kind === 'assembly' ? <AssemblyTable layout={layout} locale={locale} /> : null}
    </section>
  );
}

function ExplodedList({
  layout,
  locale,
}: {
  layout: Extract<Layout, { kind: 'exploded' }>;
  locale: Locale;
}) {
  return (
    <ol className={LIST}>
      {LAYER_KEYS.map((key) => {
        const layer: Layer = layout.layers[key];
        const parts = typeof layer.parts === 'string' ? layer.parts : layer.parts[locale];
        return (
          <li
            key={key}
            className={`${ROW} grid grid-cols-[9rem_minmax(0,1fr)] gap-x-5 max-[760px]:grid-cols-1`}
          >
            <span className="mono text-[12.5px]">
              <b className="lab block">{UI.layers[key][locale]}</b>
              <span className="text-ink-2">{parts}</span>
            </span>
            <span className="max-w-[60ch]">{layer.does[locale]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Shot({ img, caption, locale }: { img: Img; caption?: string; locale: Locale }) {
  return (
    <figure className="m-0 grid min-w-0 gap-2">
      <Image
        src={img.src}
        alt={img.alt[locale]}
        width={img.width}
        height={img.height}
        sizes="(min-width: 1312px) 640px, 100vw"
        className="border-ink h-auto w-full border-[1.5px]"
      />
      {caption ? (
        <figcaption className="mono text-ink-2 text-[11.5px]/[1.4]">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

function ElevationsList({
  layout,
  locale,
}: {
  layout: Extract<Layout, { kind: 'elevations' }>;
  locale: Locale;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-6 max-[760px]:grid-cols-1">
      <Shot img={layout.desktop} caption={UI.views.a[locale]} locale={locale} />
      <Shot img={layout.phone} caption={UI.views.b[locale]} locale={locale} />
    </div>
  );
}

function AssemblyTable({
  layout,
  locale,
}: {
  layout: Extract<Layout, { kind: 'assembly' }>;
  locale: Locale;
}) {
  const head = 'lab text-ink-2 px-3 py-2 text-left font-semibold';
  const cell = 'border-hair border-t px-3 py-2.5 align-baseline';
  return (
    <div className="grid gap-6">
      <Shot img={layout.image} locale={locale} />
      <table className="border-ink w-full border-collapse border-t-[1.5px] text-left">
        <thead>
          <tr>
            <th scope="col" className={`${head} w-[5.5rem]`}>
              {UI.parts.item[locale]}
            </th>
            <th scope="col" className={head}>
              {UI.parts.part[locale]}
            </th>
            <th scope="col" className={head}>
              {UI.parts.does[locale]}
            </th>
          </tr>
        </thead>
        <tbody>
          {layout.parts.map((part: Part, i) => (
            <tr key={part.name.en}>
              <td className={`${cell} mono`}>{String(i + 1).padStart(2, '0')}</td>
              <th scope="row" className={`${cell} font-semibold`}>
                {part.name[locale]}
              </th>
              <td className={cell}>{part.does[locale]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
