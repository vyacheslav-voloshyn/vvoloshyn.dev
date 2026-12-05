import type { Locale } from '@/i18n/locales';
import { ContactSection } from '@/components/contact/ContactSection';
import { Hero } from '@/components/home/Hero';
import { PathChain } from '@/components/home/PathChain';
import { Register } from '@/components/home/Register';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <>
      <div className="wrap gut">
        <Hero locale={locale} />
        <Register locale={locale} />
      </div>
      <PathChain locale={locale} />
      <ContactSection locale={locale} headingLevel={2} />
    </>
  );
}
