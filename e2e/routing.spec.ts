import { expect, test } from '@playwright/test';

import { SHEET_SLUGS } from '../src/content/sheets';

const LOCALE_PREFIXES = ['', '/cs', '/ru'];

const OK_PATHS = [
  ...LOCALE_PREFIXES.flatMap((p) => [p || '/', `${p}/contact`]),
  ...LOCALE_PREFIXES.flatMap((p) => SHEET_SLUGS.map((slug) => `${p}/work/${slug}`)),
  '/favicon.ico',
  '/profile.jpg',
];

const REDIRECTS: Array<[string, string]> = [
  ['/en', '/'],
  ['/en/contact', '/contact'],
  ['/en/work', '/'],
  ['/en/work/be-fit-prg', '/work/be-fit-prg'],
  ['/projects', '/#work'],
  ['/experience', '/#path'],
  ['/work', '/'],
  ['/cs/work', '/cs'],
  ['/ru/work', '/ru'],
  ['/cs/', '/cs'],
  ['/work/be-fit-prg/', '/work/be-fit-prg'],
];

const NOT_FOUND = [
  '/foo',
  '/uk',
  '/xx/work/be-fit-prg',
  '/work/nope',
  '/cs/work/nope',
  '/cs/nope',
  '/work/vvoloshyn-dev',
  '/ru/work/vvoloshyn-dev',
];

for (const path of OK_PATHS) {
  test(`${path} answers 200`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
  });
}

for (const [from, to] of REDIRECTS) {
  test(`${from} redirects to ${to}`, async ({ request }) => {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toBe(to);
  });
}

test('www host redirects to the apex', async ({ request }) => {
  const response = await request.get('/', {
    maxRedirects: 0,
    headers: { Host: 'www.vvoloshyn.dev' },
  });
  expect(response.status()).toBe(308);
  // Next drops the slash of an empty `:path*`; both spellings are the same URL.
  expect(new URL(response.headers()['location']).href).toBe('https://vvoloshyn.dev/');
});

test('www host redirect carries the path', async ({ request }) => {
  const response = await request.get('/work/be-fit-prg', {
    maxRedirects: 0,
    headers: { Host: 'www.vvoloshyn.dev' },
  });
  expect(response.status()).toBe(308);
  expect(response.headers()['location']).toBe('https://vvoloshyn.dev/work/be-fit-prg');
});

for (const path of NOT_FOUND) {
  test(`${path} answers 404 with the register page`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('data-page="not-found"');
  });
}

for (const [path, lang] of [
  ['/', 'en'],
  ['/cs', 'cs'],
  ['/ru', 'ru'],
] as const) {
  test(`${path} sets <html lang="${lang}">`, async ({ request }) => {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(new RegExp(`<html[^>]*lang="${lang}"`));
  });
}

test('the home page carries the security headers', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['content-security-policy']).toBe("frame-ancestors 'none'");
});
