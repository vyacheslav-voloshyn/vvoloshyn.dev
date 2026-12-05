import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { UI } from '../src/content/ui';
import { localePath } from '../src/i18n/locales';

const FIRST = SHEETS[0];
const EXPLODED = SHEETS.find((sheet) => sheet.layout.kind === 'exploded')!;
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

/** Starts recording the longest duration, in ms, of each view-transition group animation. */
async function recordGroups(page: Page) {
  await page.evaluate(() => {
    const seen: Record<string, number> = {};
    (window as unknown as { groups: Record<string, number> }).groups = seen;
    const poll = () => {
      for (const a of document.getAnimations()) {
        const effect = a.effect as KeyframeEffect | null;
        const pseudo = effect?.pseudoElement;
        if (pseudo?.startsWith('::view-transition-group(')) {
          seen[pseudo] = Math.max(seen[pseudo] ?? 0, Number(effect?.getComputedTiming().duration));
        }
      }
      requestAnimationFrame(poll);
    };
    poll();
  });
}
const groups = (page: Page) =>
  page.evaluate(() => (window as unknown as { groups: Record<string, number> }).groups);

test.describe('crosshair', () => {
  test('a mouse move turns the crosshair on and the readout is in millimetres', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    // The crosshair renders only after hydration and listens from then on; a move before that is lost.
    await expect(page.locator('[data-xh]')).toBeAttached();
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

test.describe('the register intro', () => {
  const running = (page: Page) =>
    row(page).evaluate((el) => ({
      name: getComputedStyle(el).animationName,
      count: el.getAnimations().length,
    }));

  test('plays on a fresh load and not when Back returns to the register', async ({ page }) => {
    await page.goto('/');
    expect((await running(page)).name).not.toBe('none');
    await openFirstSheet(page);
    await page.goBack();
    await page.waitForURL('**/');
    await expect(row(page)).toBeVisible();
    expect(await running(page)).toEqual({ name: 'none', count: 0 });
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
    // The section top lands at scroll-padding-top, or the page ends first and the scroll stops at its maximum.
    await expect
      .poll(async () => {
        const m = await page.evaluate(() => {
          const top = document.getElementById('path')!.getBoundingClientRect().top;
          const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
          return {
            top,
            padding,
            y: window.scrollY,
            max: document.documentElement.scrollHeight - innerHeight,
            bottom: document.getElementById('site-header')!.getBoundingClientRect().bottom,
          };
        });
        const target = Math.min(m.max, m.y + m.top - m.padding);
        return m.top >= m.bottom && Math.abs(m.y - target) <= 2;
      })
      .toBe(true);
  });

  test('End and PageDown scroll the page', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a keyboard page');
    await page.goto('/');
    await page.keyboard.press('PageDown');
    // Chromium drops a key pressed while the previous key's scroll animation still runs, so End waits for the page to rest.
    await expect
      .poll(async () => {
        const before = await scrollY(page);
        await page.waitForTimeout(100);
        return before > 300 && before === (await scrollY(page));
      })
      .toBe(true);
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

  test('a click during a wheel coast still opens the new page at the top', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto('/');
    await expect(root(page)).toHaveClass(/(^|\s)lenis(\s|$)/);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 2400);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(100);
    // Still rising across two samples means the scroll is coasting when the click lands.
    const first = await scrollY(page);
    await page.waitForTimeout(40);
    expect(await scrollY(page)).toBeGreaterThan(first);
    await row(page, 3).evaluate((el) => (el as HTMLElement).click());
    await page.waitForURL(`**${localePath('en', `/work/${SHEETS[3].slug}`)}`);
    await page.waitForTimeout(1500);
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

test.describe('smooth scroll and the exploded view', () => {
  test('wheel-driven scrolling opens the layers by the end of the section', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto(localePath('en', `/work/${EXPLODED.slug}`));
    const section = page.getByRole('region', { name: UI.layouts.exploded.heading.en });
    await expect(section).toHaveAttribute('data-scroll', '');
    await expect(root(page)).toHaveClass(/(^|\s)lenis(\s|$)/);
    await page.mouse.move(700, 450);
    const readK = () =>
      section
        .locator('[data-xv="scene"]')
        .evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--k')));
    expect(await readK()).toBeLessThan(0.1);
    await expect
      .poll(
        async () => {
          await page.mouse.wheel(0, 600);
          return readK();
        },
        { timeout: 30_000, intervals: [150] }
      )
      .toBeGreaterThan(0.95);
  });
});

test.describe('title morph', () => {
  test('clicking a register row lands on the sheet with the H1 visible', async ({ page }) => {
    await openFirstSheet(page);
    await expect(page.locator('h1')).toHaveText(FIRST.title.en);
  });

  test('the sheet title morphs from the register row', async ({ page }) => {
    await page.goto('/');
    await recordGroups(page);
    await row(page).evaluate((el) => (el as HTMLElement).click());
    await page.waitForURL(`**${localePath('en', `/work/${FIRST.slug}`)}`);
    await expect
      .poll(async () => (await groups(page))[`::view-transition-group(sheet-title-${FIRST.slug})`])
      .toBeGreaterThan(0);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('lands on the sheet with the H1 visible and no smooth scroll', async ({ page }) => {
      await openFirstSheet(page);
      await expect(root(page)).not.toHaveClass(/lenis/);
    });

    test('no view-transition group runs for any time', async ({ page }) => {
      await page.goto('/');
      await recordGroups(page);
      await row(page).evaluate((el) => (el as HTMLElement).click());
      await page.waitForURL(`**${localePath('en', `/work/${FIRST.slug}`)}`);
      await page.waitForTimeout(1000);
      expect(Object.values(await groups(page)).filter((ms) => ms > 0)).toEqual([]);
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

  test('at the end of the page the last section with content is current', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const last = await page.evaluate(
      () =>
        ['work', 'path', 'contact'].findLast(
          (id) => (document.getElementById(id)?.offsetHeight ?? 0) > 0
        )!
    );
    const current = page.locator('header nav ol a[aria-current]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('href', new RegExp(`#${last}$`));
    await expect(current).toHaveAttribute('aria-current', 'location');
  });

  test('above the first section nothing is current', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.getElementById('path')!.scrollIntoView());
    await expect(page.locator('header nav ol a[aria-current]')).toHaveCount(1);
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('header nav ol a[aria-current]')).toHaveCount(0);
  });

  test('arriving from another page binds the spy again', async ({ page }) => {
    await page.goto(localePath('en', '/contact'));
    await page.locator('header nav ol a', { hasText: 'A-02' }).click();
    await page.waitForURL('**/#path');
    await page.evaluate(() => document.getElementById('path')!.scrollIntoView());
    await expect(page.locator('header nav ol a[aria-current="location"]')).toContainText('A-02');
  });
});
