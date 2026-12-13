import { expect, test } from '@playwright/test';
import {
  auditor,
  collectScripts,
  countDrawCalls,
  drawCallsDuring,
  skipBoot,
  startScene,
} from './support';

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
});

test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'Only phones keep the static sky.');

  test('never shows nor downloads the 3D', async ({ page }) => {
    const scripts = collectScripts(page);
    await page.goto('/es', { waitUntil: 'networkidle' });

    // A tap starts the scene on a tablet.
    await page.getByRole('heading', { level: 1 }).tap();
    await page.waitForTimeout(2500);
    await expect(page.locator('canvas')).toHaveCount(0);
    for (const script of await scripts()) expect(script).not.toContain('WebGLRenderer');

    const results = await auditor(page).analyze();
    expect(results.violations).toEqual([]);
  });
});

// The home page has the trench; the other pages, like a project, keep the globe these tests draw.
test.describe('with the globe', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones never load the scene.');

  test.beforeEach(async ({ page }) => {
    await countDrawCalls(page);
    await page.goto('/es/proyectos/colliers');
    await startScene(page);
    await expect.poll(() => drawCallsDuring(page, 1000)).toBeGreaterThan(0);
  });

  test('waits for the visitor on tablets before loading', async ({ page, hasTouch }) => {
    test.skip(!hasTouch, 'Computers load it on their own.');

    await page.reload();
    // Longer than the idle wait that starts the scene on a capable computer.
    await page.waitForTimeout(2500);
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('stops drawing once the first view is scrolled away, and resumes', async ({ page }) => {
    // The page is still too short to leave the first view behind on a large screen.
    await page.evaluate(() => {
      document.body.style.paddingBottom = '300vh';
      window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' });
    });
    await expect.poll(() => drawCallsDuring(page, 1000)).toBe(0);

    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await expect.poll(() => drawCallsDuring(page, 1000)).toBeGreaterThan(0);
  });

  test('stops drawing while the tab is hidden', async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(() => drawCallsDuring(page, 1000)).toBe(0);
  });

  test('has no accessibility violations with the scene behind the plates', async ({ page }) => {
    const results = await auditor(page).analyze();
    expect(results.violations).toEqual([]);
  });
});

test('brings the globe into a project opened over the home page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones never load the scene.');
  await page.goto('/es');
  await page.getByRole('link', { name: /Abrir plano/ }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Tablets wait for an interaction after the dialog opens.
  await expect(async () => {
    await page.keyboard.press('Shift');
    await expect(dialog.locator('canvas')).toBeAttached({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
});
