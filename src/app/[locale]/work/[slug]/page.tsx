import Link from 'next/link';

import { getSheet, SHEET_SLUGS, type SheetSlug } from '@/content/sheets';
import { UI } from '@/content/ui';
import { localePath, type Locale } from '@/i18n/locales';
import { ArrowText } from '@/components/sheet/Arrow';
import { LayoutSection } from '@/components/sheet/LayoutSection';
import { Features, Notes, TechnicalNote } from '@/components/sheet/Notes';
import { Pager } from '@/components/sheet/Pager';
import { SheetFrame } from '@/components/sheet/SheetFrame';

export const dynamicParams = false;

export function generateStaticParams() {
  return SHEET_SLUGS.map((slug) => ({ slug }));
}

export default async function SheetPage({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const sheet = getSheet(slug as SheetSlug);
  return (
    <div className="wrap gut">
      <SheetFrame sheet={sheet} locale={locale} />
      <Features sheet={sheet} locale={locale} />
      <LayoutSection sheet={sheet} locale={locale} />
      <TechnicalNote sheet={sheet} locale={locale} />
      {sheet.layout.kind === 'assembly' ? <Notes sheet={sheet} locale={locale} /> : null}
      <p className="mono mt-[clamp(40px,6vw,72px)] mb-0 text-[12px]/none">
        <Link href={`${localePath(locale)}#path`} className="inline-block py-1.5">
          <ArrowText text={UI.toPath[locale]} />
        </Link>
      </p>
      <Pager sheet={sheet} locale={locale} />
    </div>
  );
}
