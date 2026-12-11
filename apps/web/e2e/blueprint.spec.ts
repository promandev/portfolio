import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { skipBoot } from './support';

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
});

test('opens over the page, keeps the focus inside and gives it back on Escape', async ({
  page,
}) => {
  await page.goto('/es');
  const opener = page.getByRole('link', { name: /Abrir plano/ });
  await opener.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/es\/proyectos\/colliers$/);
  await expect(dialog.getByRole('heading', { level: 2 }).first()).toContainText('Colliers');

  // The page behind is inert: the focus either stays in the dialog or leaves for the browser.
  for (let press = 0; press < 12; press += 1) {
    await page.keyboard.press('Tab');
    const contained = await dialog.evaluate(
      (node) => document.activeElement === document.body || node.contains(document.activeElement),
    );
    expect(contained).toBe(true);
  }

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/es$/);
  await expect(opener).toBeFocused();
});

test('can be opened from the list of sectors and switched to another', async ({ page }) => {
  await page.goto('/es');
  const bank = page.getByRole('region', { name: 'Sectores de proyecto' });
  await bank.getByRole('link', { name: /Almirall/ }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { level: 2 }).first()).toContainText('Almirall');

  await dialog.getByRole('link', { name: /Colliers/ }).click();
  await expect(dialog.getByRole('heading', { level: 2 }).first()).toContainText('Colliers');
});

test('is a page of its own when its address is opened directly', async ({ page }) => {
  await page.goto('/es/proyectos/colliers');

  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Colliers');

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('is in English at its own address', async ({ page }) => {
  await page.goto('/en/proyectos/colliers');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Back to the sectors' })).toBeVisible();
});
