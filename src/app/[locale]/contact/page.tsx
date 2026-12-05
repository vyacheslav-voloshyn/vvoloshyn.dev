import type { Locale } from '@/i18n/locales';
import { ContactSection } from '@/components/contact/ContactSection';

export default async function Contact({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = (await params) as { locale: Locale };
  return <ContactSection locale={locale} headingLevel={1} />;
}
