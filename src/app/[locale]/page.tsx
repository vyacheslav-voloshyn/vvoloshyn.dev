import type { Locale } from '@/i18n/locales';
import { Hero } from '@/components/home/Hero';
import { Register } from '@/components/home/Register';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <>
      <div className="wrap gut">
        <Hero locale={locale} />
        <Register locale={locale} />
      </div>
      <section id="path" />
      <section id="contact" />
    </>
  );
}
