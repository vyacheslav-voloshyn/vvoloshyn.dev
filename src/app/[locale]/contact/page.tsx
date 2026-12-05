import type { Metadata } from 'next';

import { CONTACT } from '@/content/contact';
import type { Locale } from '@/i18n/locales';
import { contactJsonLd } from '@/seo/jsonld';
import { pageMetadata } from '@/seo/metadata';
import { JsonLd } from '@/components/shell/JsonLd';
import { ContactSection } from '@/components/contact/ContactSection';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({
    locale,
    path: '/contact',
    title: CONTACT.meta.title[locale],
    description: CONTACT.meta.description[locale],
    type: 'website',
  });
}

export default async function Contact({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <>
      <JsonLd graph={contactJsonLd(locale)} />
      <ContactSection locale={locale} headingLevel={1} />
    </>
  );
}
