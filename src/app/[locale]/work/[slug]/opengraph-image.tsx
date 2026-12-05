import { ImageResponse } from 'next/og';

import { SITE } from '@/content/site';
import { getSheet, type SheetSlug } from '@/content/sheets';
import type { Locale } from '@/i18n/locales';
import { loadOgFonts } from '@/seo/og/fonts';
import { OG_SIZE, SheetCard } from '@/seo/og/SheetCard';

export const contentType = 'image/png';

type Params = { locale: string; slug: string };

/** Next calls this with empty params while listing the image ids at build time. */
export async function generateImageMetadata({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  const alt = slug ? getSheet(slug as SheetSlug).meta.ogAlt[locale as Locale] : '';
  return [{ id: 'og', alt, size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const sheet = getSheet(slug as SheetSlug);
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
