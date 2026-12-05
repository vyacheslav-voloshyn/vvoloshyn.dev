import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

import { LOCALES, type Locale } from '@/i18n/locales';
import { SITE } from '@/content/site';
import { SHELL } from '@/content/ui';
import { SITE_URL } from '@/i18n/locales';
import { Crosshair } from '@/components/shell/Crosshair';
import { Footer } from '@/components/shell/Footer';
import { Header } from '@/components/shell/Header';
import { MotionBanner } from '@/components/shell/MotionBanner';
import { MotionProvider } from '@/components/shell/MotionProvider';
import { SmoothScroll } from '@/components/shell/SmoothScroll';
import { ThemeScript } from '@/components/shell/ThemeScript';

import { FONT_VARIABLES } from '../fonts';
import '../globals.css';

export const dynamicParams = false;

/** The sticky header sits under the notch, so the page extends into it. */
export const viewport: Viewport = { viewportFit: 'cover' };

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return {
    metadataBase: new URL(SITE_URL),
    title: { template: `%s | ${SITE.name[locale]}`, default: SITE.name[locale] },
  };
}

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
        <a
          href="#main"
          className="bg-ink text-ground mono sr-only z-40 px-3.5 py-2.5 text-xs focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-3.5 focus:py-2.5"
        >
          {SHELL.skip[locale]}
        </a>
        <MotionProvider>
          <SmoothScroll />
          <MotionBanner locale={locale} />
          <Header locale={locale} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <Crosshair />
        </MotionProvider>
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
