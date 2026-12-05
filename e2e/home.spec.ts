import { expect, test, type Page } from '@playwright/test';

import { HOME } from '../src/content/home';
import { PATH } from '../src/content/path';
import { SHEETS } from '../src/content/sheets';
import { SITE } from '../src/content/site';
import { localePath, LOCALES, type Locale } from '../src/i18n/locales';
import { expectNoOverflow } from './helpers';

const rows = (page: Page) => page.locator('#work > li > a');

for (const locale of LOCALES) {
  const prefix = locale === 'en' ? '' : `/${locale}`;

  test(`${locale}: nine rows in sheet order with number, title and kind`, async ({ page }) => {
    await page.goto(localePath(locale));
    await expect(rows(page)).toHaveCount(9);
    for (const [i, sheet] of SHEETS.entries()) {
      const row = rows(page).nth(i);
      await expect(row).toHaveAttribute('href', `${prefix}/work/${sheet.slug}`);
      await expect(row).toHaveAttribute('data-sheet', sheet.no);
      const text = (await row.innerText()).toLowerCase();
      for (const part of [sheet.no, sheet.title[locale], sheet.kind[locale]]) {
        expect(text).toContain(part.toLowerCase());
      }
    }
  });

  test(`${locale}: the H1 carries the name`, async ({ page }) => {
    await page.goto(localePath(locale));
    await expect(page.locator('h1')).toContainText(SITE.name[locale]);
  });

  test(`${locale}: no overflow and no mid-word break at the project viewport`, async ({ page }) => {
    await page.goto(localePath(locale));
    await expectNoOverflow(page);
    expect(await brokenWords(page)).toEqual([]);
  });

  test(`${locale}: no overflow and no mid-word break at 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(localePath(locale));
    await expectNoOverflow(page);
    expect(await brokenWords(page)).toEqual([]);
  });
}

// A classic scrollbar takes 15 to 17 px of the page width but not of `vw`. Headless
// Chromium has none, so the page is narrowed by padding on the root instead.
test.describe('with a classic scrollbar', () => {
  for (const locale of LOCALES) {
    for (const width of [1000, 1100]) {
      test(`${locale}: titles stay inside their column at ${width} px`, async ({ page }, info) => {
        test.skip(info.project.name !== 'desktop', 'wide viewports are checked once');
        await page.setViewportSize({ width, height: 900 });
        await page.goto(localePath(locale));
        await page.addStyleTag({ content: 'html { padding-right: 17px; }' });
        await expectNoOverflow(page);
        expect(await brokenWords(page)).toEqual([]);
      });
    }
  }
});

/**
 * Words of the H1 and the row titles that wrap in the middle for lack of room
 * (overflow-wrap: anywhere). Hyphenation is switched off first: a hyphenated break is allowed.
 */
function brokenWords(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = 'h1, #work * { hyphens: manual !important; }';
    document.head.append(style);
    const broken: string[] = [];
    const targets = document.querySelectorAll('h1, #work a > span:nth-child(2)');
    for (const el of targets) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          if (tops.size > 1) broken.push(match[0]);
        }
      }
    }
    style.remove();
    return broken;
  });
}

test('the H1 is painted in its final state at domcontentloaded', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const style = await page.locator('h1').evaluate((el) => ({
    opacity: getComputedStyle(el).opacity,
    clip: getComputedStyle(el).clipPath,
  }));
  expect(style).toEqual({ opacity: '1', clip: 'none' });
});

test('the title block shows the sheet count and the revision', async ({ page }) => {
  await page.goto('/');
  const block = page.getByText(HOME.titleBlock.title.en);
  await expect(block).toBeVisible();
  await expect(block.locator('xpath=..')).toContainText(`09`);
  await expect(block.locator('xpath=..')).toContainText(SITE.revision);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of ['en', 'cs', 'ru'] as Locale[]) {
    test(`${locale}: the H1 and nine rows are visible`, async ({ page }) => {
      await page.goto(localePath(locale));
      await expect(page.locator('h1')).toBeVisible();
      await expect(rows(page)).toHaveCount(9);
      for (const row of await rows(page).all()) await expect(row).toBeVisible();
    });
  }
});

test('a tap on a row shows no preview sheet on a touch viewport', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'the preview is a desktop effect');
  await page.goto('/');
  const preview = page.locator('[data-preview]');
  await expect(preview).toHaveCount(0);
  await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault(), true));
  await rows(page).first().tap();
  await expect(page).toHaveURL(/\/$/);
  await expect(preview).toHaveCount(0);
});

test('a hovered row shows the preview sheet with its number and title', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'needs a fine pointer');
  await page.goto('/');
  const sheet = page.locator('[data-preview]');
  // The preview loads as its own chunk and listens from then on; a hover before that shows nothing.
  await expect(sheet).toBeAttached();
  const row = rows(page).nth(3);
  await row.hover();
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText(SHEETS[3].no);
  await expect(sheet).toContainText(SHEETS[3].title.en);
  await page.mouse.move(5, 5);
  await expect(sheet).toBeHidden();
});

const entries = (page: Page) => page.locator('#path ol > li');
const SHEET_LINKS = [
  'elections',
  'live-sports',
  'pujdu',
  'prusa-connect',
  'connect-farm',
  'connect-local',
];

test.describe('the Path', () => {
  for (const locale of LOCALES) {
    const prefix = locale === 'en' ? '' : `/${locale}`;

    test(`${locale}: four entries in order, six links to sheets`, async ({ page }) => {
      await page.goto(localePath(locale));
      await expect(entries(page)).toHaveCount(4);
      for (const [i, entry] of PATH.entries()) {
        await expect(entries(page).nth(i)).toContainText(entry.company);
      }
      const hrefs = await page
        .locator('#path a')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      expect(hrefs).toEqual(SHEET_LINKS.map((slug) => `${prefix}/work/${slug}`));
    });
  }

  test('the first and third tracks are in the ratio 13 : 39', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the chain is one column on phones');
    await page.goto('/');
    const [first, third] = await Promise.all(
      [0, 2].map((i) =>
        entries(page)
          .nth(i)
          .evaluate((el) => el.getBoundingClientRect().width)
      )
    );
    expect(Math.abs(first / third - 13 / 39) / (13 / 39)).toBeLessThan(0.02);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('all four entries are visible', async ({ page }) => {
      await page.goto('/');
      await expect(entries(page)).toHaveCount(4);
      for (const entry of await entries(page).all()) await expect(entry).toBeVisible();
    });
  });

  test.describe('no motion preference', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('a dimension line is not yet drawn while its section is below the fold', async ({
      page,
    }) => {
      await page.goto('/');
      const transform = await page
        .locator('#path [data-dim]')
        .first()
        .evaluate((el) => getComputedStyle(el, '::before').transform);
      expect(transform).not.toBe('none');
    });
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the dimension lines have no transform', async ({ page }) => {
      await page.goto('/');
      const transforms = await page
        .locator('#path [data-dim]')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el, '::before').transform));
      expect(transforms).toEqual(['none', 'none', 'none', 'none']);
    });
  });
});
