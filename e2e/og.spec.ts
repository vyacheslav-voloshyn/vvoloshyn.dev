import { expect, test, type Page } from '@playwright/test';

import { CONTACT } from '../src/content/contact';
import { HOME } from '../src/content/home';
import { getSheet, type SheetSlug } from '../src/content/sheets';
import type { Locale } from '../src/i18n/locales';

const CASES: { path: string; locale: Locale; slug: SheetSlug | 'contact' | null }[] = [
  { path: '/', locale: 'en', slug: null },
  { path: '/ru', locale: 'ru', slug: null },
  { path: '/ru/contact', locale: 'ru', slug: 'contact' },
  { path: '/cs/work/pulmonology', locale: 'cs', slug: 'pulmonology' },
  { path: '/ru/work/elections', locale: 'ru', slug: 'elections' },
];

async function meta(page: Page, property: string): Promise<string> {
  const value = await page.locator(`meta[property="${property}"]`).getAttribute('content');
  expect(value, property).toBeTruthy();
  return value as string;
}

for (const { path, locale, slug } of CASES) {
  test(`og:image of ${path}`, async ({ page, request }) => {
    await page.goto(path);
    const image = await meta(page, 'og:image');
    const response = await request.get(new URL(image).pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
    const png = await response.body();
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    const alt =
      slug === 'contact'
        ? CONTACT.meta.title[locale]
        : slug
          ? getSheet(slug).meta.ogAlt[locale]
          : HOME.meta.title[locale];
    expect(await meta(page, 'og:image:alt')).toBe(alt);
  });
}

for (const path of [
  '/xx/opengraph-image/og',
  '/cs/work/nope/opengraph-image/og',
  '/cs/work/vvoloshyn-dev/opengraph-image/og',
  '/xx/contact/opengraph-image/og',
]) {
  test(`unknown og:image path ${path} answers 404`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}
