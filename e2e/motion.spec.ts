import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { localePath } from '../src/i18n/locales';

const FIRST = SHEETS[0];
const row = (page: Page, n = 0) => page.locator('#work > li > a').nth(n);

/** Clicks through the register to the first sheet and waits for its H1. */
async function openFirstSheet(page: Page) {
  await page.goto('/');
  await row(page).click();
  await page.waitForURL(`**${localePath('en', `/work/${FIRST.slug}`)}`);
  await expect(page.locator('h1')).toBeVisible();
}

test.describe('title morph', () => {
  test('clicking a register row lands on the sheet with the H1 visible', async ({ page }) => {
    await openFirstSheet(page);
    await expect(page.locator('h1')).toHaveText(FIRST.title.en);
  });

  test('the sheet title morphs from the register row', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const seen = new Set<string>();
      (window as unknown as { seen: Set<string> }).seen = seen;
      const poll = () => {
        for (const a of document.getAnimations()) {
          const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement;
          if (pseudo?.startsWith('::view-transition-group(')) seen.add(pseudo);
        }
        requestAnimationFrame(poll);
      };
      poll();
    });
    await row(page).evaluate((el) => (el as HTMLElement).click());
    await page.waitForURL(`**${localePath('en', `/work/${FIRST.slug}`)}`);
    await expect
      .poll(() => page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]))
      .toContain(`::view-transition-group(sheet-title-${FIRST.slug})`);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('lands on the sheet with the H1 visible', async ({ page }) => {
      await openFirstSheet(page);
    });
  });
});
