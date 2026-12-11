import { expect, test } from '@playwright/test';
import { skipBoot } from './support';

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
});

test('jumps to the content from the keyboard', async ({ page }) => {
  await page.goto('/es');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('keeps the page when the language changes', async ({ page }) => {
  await page.goto('/es/no-existe');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/no-existe$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
