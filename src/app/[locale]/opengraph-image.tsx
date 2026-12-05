import { ImageResponse } from 'next/og';

import { HOME } from '@/content/home';
import { SITE } from '@/content/site';
import type { Locale } from '@/i18n/locales';
import { loadOgFonts } from '@/seo/og/fonts';
import { OG_SIZE, SheetCard } from '@/seo/og/SheetCard';

export const contentType = 'image/png';

type Params = { locale: string };

/** Next calls this with empty params while listing the image ids at build time. */
export async function generateImageMetadata({ params }: { params: Promise<Params> }) {
  const locale = (await params).locale as Locale | undefined;
  return [{ id: 'og', alt: locale ? HOME.meta.title[locale] : '', size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const locale = (await params).locale as Locale;
  return new ImageResponse(
    <SheetCard
      no="A-01"
      title={SITE.name[locale]}
      kind={HOME.tagline[locale]}
      line={HOME.titleBlock.title[locale]}
      name={SITE.name[locale]}
    />,
    { ...OG_SIZE, fonts: await loadOgFonts() }
  );
}
