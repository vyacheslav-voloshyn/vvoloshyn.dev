import { expect, test, type Page } from '@playwright/test';

import { CONTACT } from '../src/content/contact';
import { HOME } from '../src/content/home';
import { SHEETS, SHEET_SLUGS } from '../src/content/sheets';
import { SITE } from '../src/content/site';
import { SHELL, THEME, UI } from '../src/content/ui';
import { containsSelfOffer } from '../src/content/validate';
import { LOCALES, type Locale } from '../src/i18n/locales';

const PREFIXES = { en: '', cs: '/cs', ru: '/ru' } as const satisfies Record<Locale, string>;

const PAGES = LOCALES.flatMap((locale) => {
  const p = PREFIXES[locale];
  return [
    { locale, path: p || '/' },
    { locale, path: `${p}/contact` },
    ...SHEET_SLUGS.map((slug) => ({ locale, path: `${p}/work/${slug}` })),
  ];
});

const EM_DASH = '—';
const BANNED_PHRASES = [/remote,\s+worldwide/iu, /project\s+in\s+mind/iu];

/** Attributes that assistive technology reads aloud or a pointer shows as a tooltip. */
const TEXT_ATTRIBUTES = ['aria-label', 'title', 'placeholder'];

/**
 * Text a visitor reads or hears: text nodes (not scripts, styles, templates or noscript)
 * plus the text attributes above and every img alt. Returned before any CSS text-transform.
 */
function readableText(page: Page): Promise<string> {
  return page.evaluate((attributes) => {
    const parts: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement?.closest('script, style, template, noscript')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      parts.push(node.textContent ?? '');
    }
    for (const el of document.body.querySelectorAll('*')) {
      for (const name of attributes) {
        const value = el.getAttribute(name);
        if (value) parts.push(value);
      }
      if (el instanceof HTMLImageElement && el.alt) parts.push(el.alt);
    }
    return parts.join('\n');
  }, TEXT_ATTRIBUTES);
}

type Pair = { en: string; value: string; locale: 'cs' | 'ru'; key: string };

const isLocaleMap = (node: object): node is Record<Locale, unknown> =>
  LOCALES.every((locale) => locale in node);

/** Every interface value whose cs or ru text differs from the English one, with its key path. */
function collectPairs(node: unknown, key: string, out: Pair[] = []): Pair[] {
  if (!node || typeof node !== 'object') return out;
  if (isLocaleMap(node)) {
    const { en } = node;
    for (const locale of ['cs', 'ru'] as const) {
      const value = node[locale];
      if (typeof en === 'string' && typeof value === 'string') {
        if (en !== value) out.push({ en, value, locale, key });
      } else if (en && typeof en === 'object' && value && typeof value === 'object') {
        // Plural forms: compare category by category.
        for (const [category, text] of Object.entries(en)) {
          const other = (value as Record<string, unknown>)[category];
          if (typeof text === 'string' && typeof other === 'string' && text !== other) {
            out.push({ en: text, value: other, locale, key: `${key}.${category}` });
          }
        }
      }
    }
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => collectPairs(child, `${key}[${i}]`, out));
  } else {
    for (const [name, child] of Object.entries(node)) collectPairs(child, `${key}.${name}`, out);
  }
  return out;
}

const MIN_LENGTH = 5;
const MIN_LETTERS = 4;

/**
 * The English fragments of an interface value that must not appear on a /cs or /ru page.
 * Placeholders split a value into fragments. A fragment is skipped when it is shorter than
 * MIN_LENGTH characters or has fewer than MIN_LETTERS letters (numbers, "EN", "to", "now"),
 * or when the localized value contains it as a substring (loanwords such as "API").
 */
function fragmentsOf({ en, value }: Pair): string[] {
  return en
    .split(/\{\w+\}/)
    .map((part) => part.trim())
    .filter(
      (part) =>
        part.length >= MIN_LENGTH &&
        (part.match(/\p{L}/gu) ?? []).length >= MIN_LETTERS &&
        !value.includes(part)
    );
}

const PAIRS = collectPairs({ THEME, SHELL, UI, HOME, CONTACT, SITE }, 'content').flatMap((pair) =>
  fragmentsOf(pair).map((fragment) => ({ ...pair, fragment }))
);

const WORD_START = '(?<![\\p{L}\\p{N}])';
const WORD_END = '(?![\\p{L}\\p{N}])';
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-sensitive whole-word match, so "Path" does not match inside another word. */
const fragmentRegExp = (fragment: string) =>
  new RegExp(`${WORD_START}${escapeRegExp(fragment).replace(/ +/g, '\\s+')}${WORD_END}`, 'u');

/** Alt text of every localized sheet image, per locale, from the content modules. */
function imageAlts(locale: Locale): Set<string> {
  const alts = new Set<string>();
  for (const { hero, layout } of SHEETS) {
    alts.add(hero.alt[locale]);
    if (layout.kind === 'elevations') {
      alts.add(layout.desktop.alt[locale]);
      alts.add(layout.phone.alt[locale]);
    } else if (layout.kind === 'assembly') {
      alts.add(layout.image.alt[locale]);
    }
  }
  return alts;
}

/** Decoded source path of a Next image URL. */
const sourceOf = (src: string) => new URL(src, 'http://x').searchParams.get('url') ?? src;

test.skip(({ hasTouch }) => hasTouch, 'the copy does not depend on the viewport');

test.describe('rendered copy', () => {
  for (const { locale, path } of PAGES) {
    test(`${path}: no em dash, no self-offer, no English interface`, async ({ page }) => {
      await page.goto(path);
      const text = await readableText(page);

      if (locale !== 'ru') expect(text, 'U+2014 in visible text').not.toContain(EM_DASH);
      expect(containsSelfOffer(text), 'self-offer phrase').toBe(false);
      for (const re of BANNED_PHRASES) expect(text).not.toMatch(re);

      if (locale === 'en') return;
      const leaks = PAIRS.filter(
        (pair) => pair.locale === locale && fragmentRegExp(pair.fragment).test(text)
      ).map((pair) => `${pair.key}: "${pair.fragment}"`);
      expect(leaks, 'English interface strings').toEqual([]);
    });

    test(`${path}: every image has a localized alt`, async ({ page }) => {
      await page.goto(path);
      const images = await page
        .locator('img')
        .evaluateAll((els) =>
          els.map((el) => ({ src: el.getAttribute('src') ?? '', alt: el.getAttribute('alt') }))
        );
      const known = imageAlts(locale);
      for (const { src, alt } of images) {
        expect(alt, `alt attribute of ${src}`).not.toBeNull();
        // Decorative copies: the sheet previews, the exploded-view plate and the portrait
        // beside the name repeat what the text next to them already says.
        if (alt === '') {
          expect(sourceOf(src), `empty alt of ${src}`).toMatch(/^\/(work\/|profile\.jpg)/u);
          continue;
        }
        expect(known.has(alt!), `alt "${alt}" of ${src} is in the ${locale} content`).toBe(true);
      }
      if (path.includes('/work/')) expect(images.some(({ alt }) => alt)).toBe(true);
    });
  }

  test('the 404 page has no em dash in en and cs and no self-offer', async ({ page }) => {
    const response = await page.goto('/no-such-sheet');
    expect(response?.status()).toBe(404);
    const lines = await page
      .locator('main p[lang]')
      .evaluateAll((els) =>
        els.map((el) => ({ lang: el.getAttribute('lang'), text: el.textContent ?? '' }))
      );
    expect(lines.map(({ lang }) => lang)).toEqual(['en', 'cs', 'ru']);
    for (const { lang, text } of lines) {
      if (lang !== 'ru') expect(text).not.toContain(EM_DASH);
      expect(containsSelfOffer(text)).toBe(false);
      for (const re of BANNED_PHRASES) expect(text).not.toMatch(re);
    }
  });

  for (const locale of LOCALES) {
    test(`the contact form's no-script line is in ${locale}`, async ({ request }) => {
      const html = await (await request.get(`${PREFIXES[locale]}/contact`)).text();
      const line = CONTACT.noscript[locale].replace('{email}', SITE.email);
      const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/g)?.join('') ?? '';
      expect(noscript).toContain(line);
    });
  }
});
