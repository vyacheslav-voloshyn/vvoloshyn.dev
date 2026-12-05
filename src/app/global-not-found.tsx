import type { Metadata } from 'next';

import { ThemeScript } from '@/components/shell/ThemeScript';

import { FONT_VARIABLES } from './fonts';
import './globals.css';

export const metadata: Metadata = { title: 'Sheet not found' };

const LINES = [
  {
    lang: 'en',
    href: '/',
    text: 'This sheet is not in the register.',
    link: 'Open the drawing register',
  },
  {
    lang: 'cs',
    href: '/cs',
    text: 'Tento list v seznamu výkresů není.',
    link: 'Otevřít seznam výkresů',
  },
  {
    lang: 'ru',
    href: '/ru',
    text: 'Такого листа в реестре чертежей нет.',
    link: 'Открыть реестр чертежей',
  },
] as const;

export default function GlobalNotFound() {
  return (
    <html lang="en" className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body data-page="not-found">
        <main>
          {LINES.map(({ lang, href, text, link }) => (
            <p key={lang} lang={lang}>
              {text} <a href={href}>{link}</a>
            </p>
          ))}
        </main>
      </body>
    </html>
  );
}
