import type { Metadata } from 'next';

import { HOME } from '@/content/home';
import type { Locale } from '@/i18n/locales';
import { pageMetadata } from '@/seo/metadata';
import { homeJsonLd } from '@/seo/jsonld';
import { JsonLd } from '@/components/shell/JsonLd';
import { ContactSection } from '@/components/contact/ContactSection';
import { Hero } from '@/components/home/Hero';
import { PathChain } from '@/components/home/PathChain';
import { Register } from '@/components/home/Register';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({
    locale,
    path: '/',
    title: HOME.meta.title[locale],
    description: HOME.meta.description[locale],
    type: 'website',
    absoluteTitle: true,
  });
}

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <>
      <JsonLd graph={homeJsonLd(locale)} />
      <div className="wrap gut">
        <Hero locale={locale} />
        <Register locale={locale} />
      </div>
      <PathChain locale={locale} />
      <ContactSection locale={locale} headingLevel={2} />
    </>
  );
}
