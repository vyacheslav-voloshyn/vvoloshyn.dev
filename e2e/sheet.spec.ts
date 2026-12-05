import { expect, test, type Page } from '@playwright/test';

import { SHEETS } from '../src/content/sheets';
import { containsTechTerm } from '../src/content/validate';
import { UI } from '../src/content/ui';
import { localePath, LOCALES, type Locale } from '../src/i18n/locales';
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

test.describe('revisions', () => {
  const figure = (page: Page) => page.locator('figure[data-rev]');
  const redraw = (page: Page) => page.getByRole('button', { name: UI.redraw.en });

  test('a direct load is Rev C and the screenshot is never hidden', async ({ page }) => {
    await page.goto(path('be-fit-prg'));
    const shot = figure(page).locator('img');
    await expect(figure(page)).toHaveAttribute('data-rev', 'c');
    for (let i = 0; i < 15; i++) {
      expect(await shot.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
      await page.waitForTimeout(200);
    }
    await expect(figure(page)).toHaveAttribute('data-rev', 'c');
  });

  test('Redraw runs A, then B, then C', async ({ page }) => {
    await page.goto(path('be-fit-prg'));
    await expect(async () => {
      await redraw(page).click();
      await expect(figure(page)).toHaveAttribute('data-rev', 'a', { timeout: 1000 });
    }).toPass();
    await expect
      .poll(() =>
        figure(page)
          .locator('[data-layer="sketch"] path')
          .evaluateAll((paths) =>
            paths.some((p) => {
              const offset = parseFloat(getComputedStyle(p).strokeDashoffset);
              return offset > 0 && offset < 1;
            })
          )
      )
      .toBe(true);
    await expect(figure(page)).toHaveAttribute('data-rev', 'b', { timeout: 3000 });
    await expect(figure(page)).toHaveAttribute('data-rev', 'c', { timeout: 3000 });
    await expect(figure(page).getByText(UI.revTags.c.en)).toBeVisible();
    await expect(figure(page).locator('[aria-current="step"]')).toHaveText(UI.revisions.c.en);
  });

  test('a superseded sheet keeps its tag while it is redrawn', async ({ page }) => {
    await page.goto(path('pujdu'));
    await expect(async () => {
      await redraw(page).click();
      await expect(figure(page)).toHaveAttribute('data-rev', 'a', { timeout: 1000 });
    }).toPass();
    await expect(figure(page)).toHaveAttribute('data-rev', 'b', { timeout: 3000 });
    const header = figure(page).locator('header');
    await expect(header).toContainText(UI.superseded.en);
    await expect(header).not.toContainText(UI.revTags.b.en);
  });

  test('arriving from the register starts at Rev A', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('link', { name: new RegExp(SHEETS[0].title.en) })
      .first()
      .click();
    await page.waitForURL(`**${path(SHEETS[0].slug)}`);
    await expect(figure(page)).toHaveAttribute('data-rev', 'a', { timeout: 500 });
    await expect(figure(page)).toHaveAttribute('data-rev', 'c', { timeout: 4000 });
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the Redraw button is hidden and a sheet reached by a link stays at Rev C', async ({
      page,
    }) => {
      await page.goto('/');
      await page
        .getByRole('link', { name: new RegExp(SHEETS[0].title.en) })
        .first()
        .click();
      await page.waitForURL(`**${path(SHEETS[0].slug)}`);
      await expect(figure(page)).toHaveAttribute('data-rev', 'c', { timeout: 100 });
      await expect(redraw(page)).toBeHidden();
      await page.waitForTimeout(2000);
      await expect(figure(page)).toHaveAttribute('data-rev', 'c');
    });
  });
});

const EXPLODED = SHEETS.find((s) => s.layout.kind === 'exploded')!;

test.describe('exploded view', () => {
  const section = (page: Page, locale: Locale = 'en') =>
    page.getByRole('region', { name: UI.layouts.exploded.heading[locale] });
  const scene = (page: Page) => section(page).locator('[data-xv="scene"]');
  const readK = (page: Page) =>
    scene(page).evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--k')));
  /** Scrolls to where the scene progress is 0 (the section top just under the header) or 1 (its bottom at the viewport bottom). */
  const scrollSection = (page: Page, edge: 'start' | 'end', locale: Locale = 'en') =>
    section(page, locale).evaluate((el, at) => {
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr'));
      const rect = el.getBoundingClientRect();
      const y = rect.top + scrollY;
      scrollTo(0, at === 'start' ? y - hdr : y + rect.height - innerHeight);
    }, edge);

  test('the layers close at the start of the section and open by its end', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'the scroll scene is checked once');
    await page.goto(path(EXPLODED.slug));
    await expect(section(page)).toHaveAttribute('data-scroll', '');
    await scrollSection(page, 'start');
    await expect.poll(() => readK(page)).toBeLessThan(0.1);
    await scrollSection(page, 'end');
    await expect.poll(() => readK(page)).toBeGreaterThan(0.95);
    await expect(section(page).locator('[data-xv="readout"]')).toHaveText(/LAYER GAP \d+[.,]\d MM/);
  });

  test('a phone keeps the sticky inner inside the section and the layers open', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'sets its own viewport');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(path(EXPLODED.slug));
    await expect(section(page)).toHaveAttribute('data-scroll', '');
    await scrollSection(page, 'end');
    await expect.poll(() => readK(page)).toBeGreaterThan(0.95);
    const { inner, box } = await section(page).evaluate((el) => ({
      inner: el.firstElementChild!.getBoundingClientRect().bottom,
      box: el.getBoundingClientRect().bottom,
    }));
    expect(inner).toBeLessThanOrEqual(box + 1);
  });

  test('nothing in the section is clipped on a mid-size screen with long text', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'sets its own viewport');
    await page.setViewportSize({ width: 800, height: 640 });
    await page.goto(path(EXPLODED.slug, 'ru'));
    const region = section(page, 'ru');
    await expect(region).toHaveAttribute('data-diagram', '');
    await scrollSection(page, 'start', 'ru');
    // A scroll scene that cannot hold its text must give way to the resting diagram.
    await expect
      .poll(async () =>
        region.evaluate((el) => {
          if (!el.hasAttribute('data-scroll')) return true;
          const box = el.firstElementChild!.getBoundingClientRect();
          return [...el.querySelectorAll('[data-l], #notes ~ ol > li')].every((item) => {
            const r = item.getBoundingClientRect();
            return r.top >= box.top && r.bottom <= box.bottom;
          });
        })
      )
      .toBe(true);
  });

  test('a short wide screen keeps the resting diagram', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'sets its own viewport');
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(path(EXPLODED.slug));
    await expect(section(page)).toHaveAttribute('data-diagram', '');
    await expect(section(page)).not.toHaveAttribute('data-scroll', '');
    expect(await readK(page)).toBe(1);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the layers are apart without scrolling and the section keeps its natural height', async ({
      page,
    }) => {
      await page.goto(path(EXPLODED.slug));
      await expect(section(page).locator('[data-xv="readout"]')).toHaveText(
        /LAYER GAP \d+[.,]\d MM/
      );
      expect(await readK(page)).toBe(1);
      await expect(section(page)).not.toHaveAttribute('data-scroll', '');
      const { height, viewport } = await section(page).evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        viewport: innerHeight,
      }));
      expect(height).toBeLessThan(viewport * 1.5);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    for (const locale of LOCALES) {
      test(`${locale}: the four labels name the layer, its parts and what it does`, async ({
        page,
      }) => {
        await page.goto(path(EXPLODED.slug, locale));
        if (EXPLODED.layout.kind !== 'exploded') throw new Error('not an exploded sheet');
        const labels = section(page, locale)
          .getByRole('listitem')
          .filter({ has: page.locator('b') });
        await expect(labels).toHaveCount(4);
        const layers = EXPLODED.layout.layers;
        for (const [i, key] of (['production', 'interface', 'api', 'data'] as const).entries()) {
          const label = labels.nth(i);
          const { parts, does } = layers[key];
          await expect(label).toBeVisible();
          await expect(label).toContainText(UI.layers[key][locale]);
          await expect(label).toContainText(typeof parts === 'string' ? parts : parts[locale]);
          await expect(label).toContainText(does[locale]);
        }
      });
    }
  });
});

test.describe('elevations', () => {
  const SLUG = 'pulmonology';
  const viewA = (page: Page) => page.getByRole('group', { name: UI.views.focus.en });
  const marker = (page: Page) => page.locator('[data-ev="marker"]');
  const loupe = (page: Page) => page.locator('[data-ev="loupe"]');
  const markerLeft = async (page: Page) => (await marker(page).boundingBox())!.x;

  test('each width dimension sits the same distance above its frame at 1440 px', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'sets its own viewport');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path(SLUG));
    const gaps = await page.locator('figure:has([data-ev="box"])').evaluateAll((figures) =>
      figures.map((figure) => {
        const dim = figure.firstElementChild!.getBoundingClientRect();
        const box = figure.querySelector('[data-ev="box"]')!.getBoundingClientRect();
        return box.top - dim.bottom;
      })
    );
    expect(gaps).toHaveLength(2);
    expect(Math.abs(gaps[0] - gaps[1])).toBeLessThan(1);
    expect(gaps[1]).toBeLessThan(20);
  });

  for (const width of [1440, 800]) {
    test(`both captions carry the measured scale at ${width} px`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'sets its own viewport');
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path(SLUG, width === 800 ? 'cs' : 'en'));
      const boxes = page.locator('[data-ev="box"]');
      const scales = page.locator('[data-ev="scale"]');
      await expect(scales).toHaveCount(2);
      await expect
        .poll(async () => {
          const [a, b] = await Promise.all(
            [0, 1].map(async (i) => {
              const w = (await boxes.nth(i).boundingBox())!.width;
              const text = await scales.nth(i).textContent();
              return { measured: Number(await boxes.nth(i).getAttribute('data-w')) / w, text };
            })
          );
          const shown = (m: { text: string | null }) =>
            parseFloat(m.text!.split('1 : ')[1].replace(',', '.'));
          return (
            Math.abs(a.measured - b.measured) <= 0.1 &&
            Math.abs(shown(a) - a.measured) <= 0.05 &&
            Math.abs(shown(b) - b.measured) <= 0.05
          );
        })
        .toBe(true);
    });
  }

  test('the pointer over view A moves the loupe', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto(path(SLUG));
    await viewA(page).scrollIntoViewIfNeeded();
    const position = () => loupe(page).evaluate((el) => getComputedStyle(el).backgroundPosition);
    const before = await position();
    await viewA(page).hover({ position: { x: 60, y: 60 } });
    const left = await position();
    await viewA(page).hover({ position: { x: 400, y: 300 } });
    const right = await position();
    expect(left).not.toBe(before);
    expect(right).not.toBe(left);
  });

  test('the arrow keys move the marker by 2 percent of view A', async ({ page }) => {
    await page.goto(path(SLUG));
    await viewA(page).focus();
    const width = (await viewA(page).boundingBox())!.width;
    const marker0 = await marker(page).boundingBox();
    await page.keyboard.press('ArrowRight');
    await expect
      .poll(async () => ((await marker(page).boundingBox())!.x - marker0!.x) / width)
      .toBeCloseTo(0.02, 2);
    await page.keyboard.press('ArrowDown');
    await expect
      .poll(async () => (await marker(page).boundingBox())!.y - marker0!.y)
      .toBeGreaterThan(1);
  });

  test('a tap moves the marker and the page still scrolls over it', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'touch only');
    await page.goto(path(SLUG));
    await viewA(page).scrollIntoViewIfNeeded();
    const box = (await viewA(page).boundingBox())!;
    const before = await markerLeft(page);
    await page.touchscreen.tap(box.x + box.width * 0.15, box.y + box.height * 0.5);
    await expect.poll(() => markerLeft(page)).toBeLessThan(before - 10);
    expect(await viewA(page).evaluate((el) => getComputedStyle(el).touchAction)).toBe('auto');
    const cdp = await page.context().newCDPSession(page);
    const scrollBefore = await page.evaluate(() => scrollY);
    // A touch drag sent as raw events: Input.synthesizeScrollGesture does not scroll in Linux headless Chromium.
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 10; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y - step * 15 }],
      });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(scrollBefore + 50);
  });
});

const ASSEMBLY = SHEETS.find((s) => s.slug === 'connect-local')!;
const PARTS = ASSEMBLY.layout.kind === 'assembly' ? ASSEMBLY.layout.parts : [];

test.describe('assembly', () => {
  const section = (page: Page, locale: Locale = 'en') =>
    page.getByRole('region', { name: UI.layouts.assembly.heading[locale] });
  const balloon = (page: Page, n: number) => section(page).locator(`button[data-n="${n}"]`);
  const leader = (page: Page, n: number) => section(page).locator(`line[data-n="${n}"]`);
  const row = (page: Page, n: number) => section(page).locator(`tr[data-n="${n}"]`);
  const lit = (el: ReturnType<Page['locator']>) =>
    el.evaluate((node) => getComputedStyle(node).getPropertyValue('--lit').trim());
  /** The balloon, its leader and its row, as lit flags. */
  const state = (page: Page, n: number) =>
    Promise.all([lit(balloon(page, n)), lit(leader(page, n)), lit(row(page, n))]);

  test('the parts table has a row per part and each balloon is named and described', async ({
    page,
  }) => {
    await page.goto(path(ASSEMBLY.slug));
    await expect(section(page).locator('tbody tr')).toHaveCount(PARTS.length);
    await expect(section(page).locator('button[data-n]')).toHaveCount(PARTS.length);
    for (const [i, part] of PARTS.entries()) {
      const b = balloon(page, i + 1);
      await expect(b).toHaveAccessibleName(new RegExp(`^${i + 1}\\b.*${part.name.en}`));
      const id = await b.getAttribute('aria-describedby');
      expect(await row(page, i + 1).getAttribute('id')).toBe(id);
    }
  });

  test('hovering balloon 2 lights it, its leader and row 2; leaving clears them', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto(path(ASSEMBLY.slug));
    await expect.poll(() => state(page, 2)).toEqual(['0', '0', '0']);
    await balloon(page, 2).hover();
    await expect.poll(() => state(page, 2)).toEqual(['1', '1', '1']);
    expect(await state(page, 1)).toEqual(['0', '0', '0']);
    await expect
      .poll(() => leader(page, 2).evaluate((el) => getComputedStyle(el).strokeWidth))
      .toBe('3px');
    await page.mouse.move(0, 0);
    await expect.poll(() => state(page, 2)).toEqual(['0', '0', '0']);
  });

  test('hovering row 3 lights balloon 3 and its leader', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a mouse is needed');
    await page.goto(path(ASSEMBLY.slug));
    await row(page, 3).hover();
    await expect.poll(() => state(page, 3)).toEqual(['1', '1', '1']);
    expect(await state(page, 2)).toEqual(['0', '0', '0']);
  });

  test('Tab reaches each balloon in turn and focus lights the same three', async ({ page }) => {
    await page.goto(path(ASSEMBLY.slug));
    await balloon(page, 1).focus();
    await page.keyboard.press('Shift+Tab');
    for (let n = 1; n <= PARTS.length; n++) {
      await page.keyboard.press('Tab');
      await expect(balloon(page, n)).toBeFocused();
      await expect.poll(() => state(page, n)).toEqual(['1', '1', '1']);
      if (n > 1) expect(await state(page, n - 1)).toEqual(['0', '0', '0']);
    }
  });

  test('a tap on a balloon lights it', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'touch only');
    await page.goto(path(ASSEMBLY.slug));
    await balloon(page, 2).scrollIntoViewIfNeeded();
    await balloon(page, 2).tap();
    await expect.poll(() => state(page, 2)).toEqual(['1', '1', '1']);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the figure, balloons and the parts table are visible', async ({ page }) => {
      await page.goto(path(ASSEMBLY.slug));
      await expect(section(page).locator('img').first()).toBeVisible();
      for (const [i, part] of PARTS.entries()) {
        await expect(balloon(page, i + 1)).toBeVisible();
        await expect(row(page, i + 1)).toBeVisible();
        await expect(row(page, i + 1)).toContainText(part.name.en);
      }
    });
  });
});
