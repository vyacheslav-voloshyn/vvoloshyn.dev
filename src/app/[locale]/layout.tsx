import { LOCALES, type Locale } from '@/i18n/locales';
import { ThemeScript } from '@/components/shell/ThemeScript';
import { ThemeToggle } from '@/components/shell/ThemeToggle';

import { FONT_VARIABLES } from '../fonts';
import '../globals.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  return (
    <html lang={locale} className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <div className="mx-auto flex max-w-[1280px] justify-end px-4 py-2">
          <ThemeToggle locale={locale} />
        </div>
        {children}
      </body>
    </html>
  );
}
