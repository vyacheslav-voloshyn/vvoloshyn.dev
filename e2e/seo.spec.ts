import { expect, test } from '@playwright/test';

import { SHEET_SLUGS } from '../src/content/sheets';

const ORIGIN = 'https://vvoloshyn.dev';
const PREFIXES = ['', '/cs', '/ru'] as const;

const CASES = [
  { path: '/', locale: 'en', base: '/' },
  { path: '/cs', locale: 'cs', base: '/' },
  { path: '/ru/contact', locale: 'ru', base: '/contact' },
  { path: '/cs/work/be-fit-prg', locale: 'cs', base: '/work/be-fit-prg' },
] as const;

/** Next prints the English home URL without its trailing slash. */
const url = (prefix: string, base: string) => `${ORIGIN}${prefix}${base === '/' ? '' : base}`;

for (const { path, locale, base } of CASES) {
  test(`${path} head: canonical, hreflang, lang, JSON-LD, Open Graph`, async ({ page }) => {
    await page.goto(path);
    const prefix = locale === 'en' ? '' : `/${locale}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url(prefix, base));

    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) =>
        els.map((el) => [el.getAttribute('hreflang'), el.getAttribute('href')])
      );
    expect(alternates).toHaveLength(4);
    expect(Object.fromEntries(alternates)).toEqual({
      en: url('', base),
      cs: url('/cs', base),
      ru: url('/ru', base),
      'x-default': url('', base),
    });

    await expect(page.locator('html')).toHaveAttribute('lang', locale);

    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts).toHaveCount(1);
    const graph = JSON.parse((await scripts.textContent()) ?? '');
    expect(Array.isArray(graph['@graph'])).toBe(true);

    for (const property of ['og:url', 'og:image', 'og:locale']) {
      await expect(page.locator(`meta[property="${property}"]`).first()).toHaveAttribute(
        'content',
        /.+/
      );
    }
  });
}

test('titles and descriptions are unique over all 33 pages', async ({ request }) => {
  const paths = PREFIXES.flatMap((p) => [
    p || '/',
    `${p}/contact`,
    ...SHEET_SLUGS.map((slug) => `${p}/work/${slug}`),
  ]);
  expect(paths).toHaveLength(33);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="(.*?)"/)?.[1];
    expect(title, path).toBeTruthy();
    expect(description, path).toBeTruthy();
    titles.add(title!);
    descriptions.add(description!);
  }
  expect(titles.size).toBe(33);
  expect(descriptions.size).toBe(33);
});

test('robots.txt allows search crawlers, blocks GPTBot and carries no Content-Signal', async ({
  request,
}) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toMatch(/User-Agent: GPTBot\n(?:User-Agent: .+\n)*Disallow: \//i);
  expect(text).toContain('OAI-SearchBot');
  expect(text).not.toMatch(/content-signal/i);
});

test('sitemap.xml lists 33 URLs that all answer 200', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  const locs = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
  expect(locs).toHaveLength(33);
  for (const loc of locs) {
    const path = new URL(loc).pathname;
    expect((await request.get(path, { maxRedirects: 0 })).status(), loc).toBe(200);
  }
});

test('manifest.webmanifest is served', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest');
  expect(response.status()).toBe(200);
  expect((await response.json()).short_name).toBe('VV');
});
