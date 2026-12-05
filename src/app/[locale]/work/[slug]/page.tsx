import type { Metadata } from 'next';
import Link from 'next/link';

import { getSheet, SHEET_SLUGS, type SheetSlug } from '@/content/sheets';
import { UI } from '@/content/ui';
import { localePath, type Locale } from '@/i18n/locales';
import { JsonLd } from '@/components/shell/JsonLd';
import { sheetJsonLd } from '@/seo/jsonld';
import { pageMetadata } from '@/seo/metadata';
import { ArrowText } from '@/components/sheet/Arrow';
import { LayoutSection } from '@/components/sheet/LayoutSection';
import { Features, TechnicalNote } from '@/components/sheet/Notes';
import { Pager } from '@/components/sheet/Pager';
import { SheetFrame } from '@/components/sheet/SheetFrame';

export const dynamicParams = false;

export function generateStaticParams() {
  return SHEET_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/work/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const sheet = getSheet(slug as SheetSlug);
  return pageMetadata({
    locale: locale as Locale,
    path: `/work/${sheet.slug}`,
    title: sheet.meta.title[locale as Locale],
    description: sheet.meta.description[locale as Locale],
    type: 'article',
  });
}

export default async function SheetPage({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const sheet = getSheet(slug as SheetSlug);
  return (
    <div className="wrap gut">
      <JsonLd graph={sheetJsonLd(locale, sheet)} />
      <SheetFrame sheet={sheet} locale={locale} />
      <Features sheet={sheet} locale={locale} />
      <LayoutSection sheet={sheet} locale={locale} />
      <TechnicalNote sheet={sheet} locale={locale} />
      <p className="mono mt-[clamp(40px,6vw,72px)] mb-0 text-[12px]/none">
        <Link href={`${localePath(locale)}#path`} className="inline-block py-1.5">
          <ArrowText text={UI.toPath[locale]} />
        </Link>
      </p>
      <Pager sheet={sheet} locale={locale} />
    </div>
  );
}
