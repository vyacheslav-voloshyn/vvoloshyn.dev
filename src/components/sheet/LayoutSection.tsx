import Image from 'next/image';

import type { Img, Part, Sheet } from '@/content/types';
import { UI } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

import { Elevations } from './Elevations';
import { ExplodedView } from './ExplodedView';

type Layout = Sheet['layout'];

/** The plain, finished form of the assembly layout, which the interactive drawing replaces. The exploded view and the elevations are their own components. */
export function LayoutSection({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const { layout } = sheet;
  if (layout.kind === 'exploded')
    return <ExplodedView sheet={sheet} layout={layout} locale={locale} />;
  if (layout.kind === 'elevations')
    return <Elevations sheet={sheet} layout={layout} locale={locale} />;
  return (
    <section aria-labelledby="layout" className="mt-[clamp(40px,6vw,72px)]">
      <h2 id="layout" className="disp mb-5 text-[clamp(2rem,4.5vw,3.2rem)]">
        {UI.layouts[layout.kind].heading[locale]}
      </h2>
      <AssemblyTable layout={layout} locale={locale} />
    </section>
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
