import { expect, test } from '@playwright/test';

import { expectNoOverflow } from './helpers';

test('the language switch links to the same page in every locale', async ({ page }) => {
  await page.goto('/cs/work/pujdu');
  const links = page.locator('nav[aria-label] a[hreflang]');
  await expect(links).toHaveCount(3);
  const rows = await links.evaluateAll((as) =>
    as.map((a) => ({
      href: a.getAttribute('href'),
      hreflang: a.getAttribute('hreflang'),
      lang: a.getAttribute('lang'),
      current: a.getAttribute('aria-current'),
    }))
  );
  expect(rows).toEqual([
    { href: '/work/pujdu', hreflang: 'en', lang: 'en', current: null },
    { href: '/cs/work/pujdu', hreflang: 'cs', lang: 'cs', current: 'true' },
    { href: '/ru/work/pujdu', hreflang: 'ru', lang: 'ru', current: null },
  ]);
});

for (const path of ['/', '/cs']) {
  test(`no link points at /en on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('a[href^="/en"]')).toHaveCount(0);
  });
}

test.describe('reduced motion requested', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the banner shows and the button forces motion', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Show motion anyway' });
    await expect(button).toBeVisible();
    await button.click();
    await expect(button).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'force');
  });
});

test.describe('no motion preference', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the banner stays hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Show motion anyway' })).toBeHidden();
  });
});

test('the first Tab stop skips to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main');
  await expect(page.locator('main#main')).toHaveCount(1);
});

for (const path of ['/', '/cs', '/ru']) {
  test(`${path} does not overflow`, async ({ page }) => {
    await page.goto(path);
    await expectNoOverflow(page);
  });

  test(`${path} does not overflow at 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    await expectNoOverflow(page);
  });
}

test('header controls are at least 24 px square', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/ru');
  const boxes = await page
    .locator('header a, header button')
    .evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect()).map((r) => [r.width, r.height])
    );
  for (const [w, h] of boxes) {
    expect(w).toBeGreaterThanOrEqual(24);
    expect(h).toBeGreaterThanOrEqual(24);
  }
});

test('A-01 is current on a sheet route and nothing is current on home', async ({ page }) => {
  await page.goto('/cs/work/pujdu');
  const current = page.locator('header nav ol a[aria-current="true"]');
  await expect(current).toHaveCount(1);
  await expect(current).toContainText('A-01');
  await page.goto('/');
  await expect(page.locator('header nav ol a[aria-current]')).toHaveCount(0);
});

test('the mark link name starts with its visible text', async ({ page }) => {
  await page.goto('/');
  const mark = page.locator('header a[href="/"]').first();
  await expect(mark).not.toHaveAttribute('aria-label', /.+/);
  const name = (await mark.evaluate((a) => a.textContent ?? '')).trim();
  expect(name.startsWith('VV')).toBe(true);
  if ((page.viewportSize()?.width ?? 0) > 760)
    expect((await mark.innerText()).toLowerCase()).toContain('sheet set');
});
