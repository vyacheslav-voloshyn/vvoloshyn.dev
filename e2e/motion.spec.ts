import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { localePath } from '../src/i18n/locales';

const FIRST = SHEETS[0];
const row = (page: Page, n = 0) => page.locator('#work > li > a').nth(n);
const root = (page: Page) => page.locator('html');
const readout = (page: Page) => page.locator('[data-xh-read]');
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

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

test.describe('smooth scroll', () => {
  test('runs on a fine pointer and not on the mobile project', async ({ page }, info) => {
    await page.goto('/');
    if (info.project.name === 'desktop') {
      await expect(root(page)).toHaveClass(/(^|\s)lenis(\s|$)/);
    } else {
      await page.waitForTimeout(500);
      await expect(root(page)).not.toHaveClass(/lenis/);
    }
  });

  test('the header link to #path stops with the section top just under the header', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await page.locator('header nav ol a', { hasText: 'A-02' }).click();
    await expect
      .poll(async () => {
        const { top, bottom } = await page.evaluate(() => ({
          top: document.getElementById('path')!.getBoundingClientRect().top,
          bottom: document.getElementById('site-header')!.getBoundingClientRect().bottom,
        }));
        return top - bottom;
      })
      .toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(1500);
    const { top, bottom } = await page.evaluate(() => ({
      top: document.getElementById('path')!.getBoundingClientRect().top,
      bottom: document.getElementById('site-header')!.getBoundingClientRect().bottom,
    }));
    expect(top - bottom).toBeGreaterThanOrEqual(0);
    expect(top - bottom).toBeLessThanOrEqual(80);
  });

  test('End and PageDown scroll the page', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a keyboard page');
    await page.goto('/');
    await page.keyboard.press('PageDown');
    await expect.poll(() => scrollY(page)).toBeGreaterThan(300);
    await page.keyboard.press('End');
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollHeight - innerHeight - window.scrollY)
      )
      .toBeLessThan(5);
  });

  test('a new page opens at the top and stays there', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await page.evaluate(() => document.getElementById('work')!.scrollIntoView());
    expect(await scrollY(page)).toBeGreaterThan(300);
    await row(page, 3).evaluate((el) => (el as HTMLElement).click());
    await page.waitForURL(`**${localePath('en', `/work/${SHEETS[3].slug}`)}`);
    await page.waitForTimeout(1200);
    expect(await scrollY(page)).toBe(0);
  });

  test('Back restores the scroll position', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await page.evaluate(() => document.getElementById('work')!.scrollIntoView());
    await page.waitForTimeout(300);
    const before = await scrollY(page);
    expect(before).toBeGreaterThan(300);
    await row(page, 3).evaluate((el) => (el as HTMLElement).click());
    await page.waitForURL(`**${localePath('en', `/work/${SHEETS[3].slug}`)}`);
    await expect(page.locator('h1')).toBeVisible();
    await page.goBack();
    await page.waitForURL('**/');
    await page.waitForTimeout(1000);
    expect(Math.abs((await scrollY(page)) - before)).toBeLessThanOrEqual(50);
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

    test('lands on the sheet with the H1 visible and no smooth scroll', async ({ page }) => {
      await openFirstSheet(page);
      await expect(root(page)).not.toHaveClass(/lenis/);
    });
  });
});

test.describe('scroll spy', () => {
  test('scrolled to #path the A-02 link is current', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.getElementById('path')!.scrollIntoView());
    const current = page.locator('header nav ol a[aria-current="location"]');
    await expect(current).toHaveCount(1);
    await expect(current).toContainText('A-02');
  });
});
