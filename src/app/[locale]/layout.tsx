import { LOCALES, type Locale } from '@/i18n/locales';

import '../globals.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
