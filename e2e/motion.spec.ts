import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { localePath } from '../src/i18n/locales';

const FIRST = SHEETS[0];
const readout = (page: Page) => page.locator('[data-xh-read]');
const row = (page: Page, n = 0) => page.locator('#work > li > a').nth(n);
const root = (page: Page) => page.locator('html');

/** Clicks through the register to the first sheet and waits for its H1. */
async function openFirstSheet(page: Page) {
  await page.goto('/');
  await row(page).click();
  await page.waitForURL(`**${localePath('en', `/work/${FIRST.slug}`)}`);
  await expect(page.locator('h1')).toBeVisible();
}

test.describe('crosshair', () => {
  test('a mouse move turns the crosshair on and the readout is in millimetres', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await page.mouse.move(400, 300);
    await expect(root(page)).toHaveClass(/(^|\s)xh-on(\s|$)/);
    await expect(readout(page)).toHaveText(/X \d{3}\.\d · Y \d{3}\.\d MM/);
    await expect(readout(page)).toHaveText(`X 105.8 · Y 079.4 MM`);
  });

  test('over a register row the readout ends with the sheet number', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await row(page).hover();
    await expect(readout(page)).toHaveText(new RegExp(`→ ${FIRST.no.replace('.', '\\.')}$`));
    await page.mouse.move(2, 2);
    await expect(readout(page)).not.toContainText('→');
  });

  test('is not rendered on the mobile project', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'the touch project');
    await page.goto('/');
    await expect(page.locator('[data-xh]')).toHaveCount(0);
    await expect(root(page)).not.toHaveClass(/xh-on/);
  });
});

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
