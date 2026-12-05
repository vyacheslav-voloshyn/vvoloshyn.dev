import { ImageResponse } from 'next/og';

import { HOME } from '@/content/home';
import { SITE } from '@/content/site';
import { isLocale } from '@/i18n/locales';
import { loadOgFonts } from '@/seo/og/fonts';
import { OG_SIZE, SheetCard } from '@/seo/og/SheetCard';

export const contentType = 'image/png';

type Params = { locale: string };

/**
 * Next calls this with empty params while listing the image ids at build time; that call gets
 * the entry. An unknown locale gets none, which the route answers with 404.
 */
export async function generateImageMetadata({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (locale === undefined) return [{ id: 'og', alt: '', size: OG_SIZE, contentType }];
  if (!isLocale(locale)) return [];
  return [{ id: 'og', alt: HOME.meta.title[locale], size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response('Not Found', { status: 404 });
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
