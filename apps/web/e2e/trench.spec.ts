import { expect, test, type Page } from '@playwright/test';
import {
  asNewVisitor,
  auditor,
  collectScripts,
  countDrawCalls,
  countGpuObjects,
  drawCallsDuring,
  gpuObjects,
  skipBoot,
  startScene,
} from './support';

const scrollToEnd = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });

const scrollToFraction = (page: Page, fraction: number) =>
  page.evaluate((value) => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: range * value, behavior: 'instant' });
  }, fraction);

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
});

test.describe('the way back to the top', () => {
  test('comes in past the first view and lands the focus on the content at the top', async ({
    page,
  }) => {
    await page.goto('/es');
    const back = page.getByRole('button', { name: 'Volver arriba' });
    await expect(back).toBeHidden();

    await scrollToFraction(page, 0.5);
    await expect(back).toBeVisible();
    await back.click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('#content')).toBeFocused();
  });
});

test.describe('without the scene', () => {
  test.skip(({ isMobile }) => !isMobile, 'Only phones never load the scene.');

  test('keeps the static trench and never downloads three.js while scrolling the whole page', async ({
    page,
  }) => {
    const scripts = collectScripts(page);
    await page.goto('/es', { waitUntil: 'networkidle' });
    await scrollToEnd(page);
    await page.waitForTimeout(1500);

    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('svg[focusable="false"]').first()).toBeAttached();
    for (const script of await scripts()) expect(script).not.toContain('WebGLRenderer');
  });

  test('leaves out the open flights between sections, which have nothing to show here', async ({
    page,
  }) => {
    await page.goto('/es');
    const flights = page.locator('[data-trench-interlude]');
    await expect(flights).toHaveCount(3);
    for (const flight of await flights.all()) await expect(flight).toBeHidden();
  });
});

test.describe('with the scene', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones never load the scene.');

  test.beforeEach(async ({ page }) => {
    await countDrawCalls(page);
    await countGpuObjects(page);
    await page.goto('/es');
    await startScene(page);
    await expect.poll(() => drawCallsDuring(page, 800)).toBe(0);
  });

  test('draws while the page scrolls and nothing once it comes to rest', async ({ page }) => {
    await scrollToFraction(page, 0.5);
    await expect.poll(() => drawCallsDuring(page, 400)).toBeGreaterThan(0);
    await expect.poll(() => drawCallsDuring(page, 1000), { timeout: 10_000 }).toBe(0);
  });

  test('draws nothing while the tab is hidden, however much the page scrolls', async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await scrollToFraction(page, 0.7);
    await expect.poll(() => drawCallsDuring(page, 1000)).toBe(0);
  });

  test('redraws with what it already had when the tab comes back', async ({ page }) => {
    const show = (state: 'hidden' | 'visible') =>
      page.evaluate((value) => {
        Object.defineProperty(document, 'visibilityState', {
          configurable: true,
          get: () => value,
        });
        document.dispatchEvent(new Event('visibilitychange'));
      }, state);
    const before = await gpuObjects(page);

    await show('hidden');
    await page.waitForTimeout(300);
    const redraw = drawCallsDuring(page, 800);
    await show('visible');

    expect(await redraw).toBeGreaterThan(0);
    expect(await gpuObjects(page)).toBe(before);
  });

  test('keeps the page scrolling natively: Page Down and the section links', async ({ page }) => {
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('PageDown');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.locator('a[href="#service-record"]').click();
    await expect(page.locator('#service-record')).toBeInViewport();
  });

  test('sits behind the content: it takes no clicks, no focus and is hidden from screen readers', async ({
    page,
  }) => {
    const sight = page.locator('[aria-hidden="true"]', { hasText: 'Objetivo fijado' });
    await expect(sight).toHaveCount(1);
    await expect(sight).toHaveCSS('pointer-events', 'none');
    expect(await sight.evaluate((node) => Number(getComputedStyle(node).zIndex))).toBeLessThan(0);
    expect(await sight.locator('a, button, input, [tabindex]').count()).toBe(0);
  });

  test('opens a flight before each section, hidden from screen readers and empty of controls', async ({
    page,
  }) => {
    const flights = page.locator('[data-trench-interlude]');
    await expect(flights).toHaveCount(3);
    for (const flight of await flights.all()) {
      await expect(flight).toHaveAttribute('aria-hidden', 'true');
      expect(await flight.locator('a, button, input, [tabindex]').count()).toBe(0);
    }
    await expect(flights.first()).toContainText('Trayectoria');
  });

  test('never covers the control with the focus', async ({ page }) => {
    await scrollToEnd(page);
    const reveal = page.getByRole('button', { name: 'Mostrar email y teléfono' });
    await reveal.focus();
    const covered = await reveal.evaluate((button) => {
      const box = button.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return !(top && button.contains(top));
    });
    expect(covered).toBe(false);
  });

  test('locks the target at the end of the page', async ({ page }) => {
    const label = page.locator('p[data-locked]');
    await expect(label).toHaveAttribute('data-locked', 'false');
    await scrollToEnd(page);
    await expect(label).toHaveAttribute('data-locked', 'true');
    await scrollToFraction(page, 0.2);
    await expect(label).toHaveAttribute('data-locked', 'false');
  });

  test('fires on the same click that asks for the contact details, without holding it back', async ({
    page,
  }) => {
    await asNewVisitor(page);
    await scrollToEnd(page);
    await expect.poll(() => drawCallsDuring(page, 1000), { timeout: 10_000 }).toBe(0);

    const reply = page.waitForResponse('**/api/contact/reveal');
    const shot = drawCallsDuring(page, 450);
    await page.getByRole('button', { name: 'Mostrar email y teléfono' }).click();

    expect((await reply).status()).toBe(200);
    await expect(page.getByRole('link', { name: /@/ })).toBeVisible();
    expect(await shot).toBeGreaterThan(0);
  });

  test('has no accessibility violations at the start, the middle and the end', async ({ page }) => {
    for (const fraction of [0, 0.5, 1]) {
      await scrollToFraction(page, fraction);
      await page.waitForTimeout(1200);
      const results = await auditor(page).analyze();
      expect(results.violations).toEqual([]);
    }
  });
});
