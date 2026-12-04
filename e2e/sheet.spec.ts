import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { containsTechTerm } from '../src/content/validate';
import { UI } from '../src/content/ui';
import { localePath, LOCALES } from '../src/i18n/locales';
import { expectNoOverflow } from './helpers';

const path = (slug: string, locale: 'en' | 'cs' | 'ru' = 'en') =>
  localePath(locale, `/work/${slug}`);

test.describe('content', () => {
  for (const sheet of SHEETS) {
    test(`${sheet.slug}: the H1 is the title and the features list is complete`, async ({
      page,
    }) => {
      await page.goto(path(sheet.slug));
      await expect(page.locator('h1')).toHaveText(sheet.title.en);
      const features = page.getByRole('region', { name: UI.features.en });
      await expect(features.getByRole('listitem')).toHaveCount(sheet.features.en.length);
    });
  }

  test('the hero is the only image preloaded', async ({ page }) => {
    await page.goto(path('be-fit-prg'));
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1);
  });

  test('heading levels never skip', async ({ page }) => {
    for (const sheet of SHEETS) {
      await page.goto(path(sheet.slug));
      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((els) => els.map((el) => Number(el.tagName.slice(1))));
      expect(levels[0], sheet.slug).toBe(1);
      levels.forEach((level, i) => {
        if (i > 0) expect(level, sheet.slug).toBeLessThanOrEqual(levels[i - 1] + 1);
      });
    }
  });
});

test.describe('pager', () => {
  test('wraps around the set and every link answers 200', async ({ page, request }) => {
    const first = SHEETS[0];
    const last = SHEETS[SHEETS.length - 1];
    await page.goto(path(first.slug));
    const links = page.getByRole('navigation', { name: UI.pager.label.en }).getByRole('link');
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute('href', path(last.slug));
    await expect(links.nth(1)).toHaveAttribute('href', path(SHEETS[1].slug));
    for (const link of await links.all()) {
      const response = await request.get((await link.getAttribute('href')) as string);
      expect(response.status()).toBe(200);
    }
  });
});

test.describe('technology names', () => {
  for (const slug of ['prusa-connect', 'connect-farm']) {
    test(`${slug}: the page text names no technology`, async ({ page }) => {
      await page.goto(path(slug));
      await page.addStyleTag({ content: 'main * { text-transform: none !important; }' });
      const text = await page.locator('main').innerText();
      expect(containsTechTerm(text)).toBe(false);
    });
  }
});

test('a superseded sheet carries the stamp and no live link', async ({ page }) => {
  await page.goto(path('pujdu'));
  const main = page.locator('main');
  await expect(main.getByText(`${UI.superseded.en} · 2026-12`)).toBeVisible();
  await expect(main.locator('a[href^="http"]')).toHaveCount(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of LOCALES) {
    test(`${locale}: the H1, lede, features and notes are visible`, async ({ page }) => {
      const sheet = SHEETS[0];
      await page.goto(path(sheet.slug, locale));
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('h1')).toHaveText(sheet.title[locale]);
      await expect(page.getByText(sheet.lede[locale])).toBeVisible();
      const features = page.getByRole('region', { name: UI.features[locale] });
      await expect(features.getByRole('listitem')).toHaveCount(sheet.features[locale].length);
      for (const item of await features.getByRole('listitem').all())
        await expect(item).toBeVisible();
      const notes = page.getByRole('region', { name: UI.notes[locale] });
      await expect(notes.getByRole('listitem')).toHaveCount(sheet.notes[locale].length);
      for (const item of await notes.getByRole('listitem').all()) await expect(item).toBeVisible();
    });
  }
});

const ONE_PER_LAYOUT = (['exploded', 'elevations', 'assembly'] as const).map(
  (kind) => SHEETS.find((s) => s.layout.kind === kind)!
);

test.describe('layout', () => {
  for (const sheet of ONE_PER_LAYOUT) {
    for (const locale of LOCALES) {
      test(`${sheet.slug} (${sheet.layout.kind}) ${locale}: no overflow at 360 px`, async ({
        page,
      }: {
        page: Page;
      }) => {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.goto(path(sheet.slug, locale));
        await expectNoOverflow(page);
      });
    }
  }
});
