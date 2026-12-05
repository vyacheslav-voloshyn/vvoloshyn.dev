import { ImageResponse } from 'next/og';

import { SITE } from '@/content/site';
import { getSheet, SHEET_SLUGS, type SheetSlug } from '@/content/sheets';
import { isLocale } from '@/i18n/locales';
import { loadOgFonts } from '@/seo/og/fonts';
import { OG_SIZE, SheetCard } from '@/seo/og/SheetCard';

export const contentType = 'image/png';

type Params = { locale: string; slug: string };

function isSlug(value: string): value is SheetSlug {
  return (SHEET_SLUGS as readonly string[]).includes(value);
}

/**
 * Next calls this with empty params while listing the image ids at build time; that call gets
 * the entry. An unknown locale or slug gets none, which the route answers with 404.
 */
export async function generateImageMetadata({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (locale === undefined && slug === undefined) {
    return [{ id: 'og', alt: '', size: OG_SIZE, contentType }];
  }
  if (!isLocale(locale) || !isSlug(slug)) return [];
  return [{ id: 'og', alt: getSheet(slug).meta.ogAlt[locale], size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isSlug(slug)) return new Response('Not Found', { status: 404 });
  const sheet = getSheet(slug);
  const stack =
    typeof sheet.registerStack === 'string' ? sheet.registerStack : sheet.registerStack[locale];
  return new ImageResponse(
    <SheetCard
      no={sheet.no}
      title={sheet.title[locale]}
      kind={sheet.kind[locale]}
      line={stack}
      name={SITE.name[locale]}
    />,
    { ...OG_SIZE, fonts: await loadOgFonts() }
  );
}
