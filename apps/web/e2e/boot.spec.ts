import { expect, test } from '@playwright/test';
import { freezeAnimations } from './support';

const skipButton = { name: 'Saltar', exact: true } as const;

test('takes the first Tab, can be skipped and is not repeated in the session', async ({ page }) => {
  await freezeAnimations(page);
  await page.goto('/es');
  const skip = page.getByRole('button', skipButton);
  await expect(skip).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(skip).toBeHidden();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', skipButton)).toBeHidden();
});

test('closes with Escape', async ({ page }) => {
  await freezeAnimations(page);
  await page.goto('/es');
  await expect(page.getByRole('button', skipButton)).toBeVisible();

  // The overlay comes with the page; the key only works once the page has hydrated.
  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', skipButton)).toBeHidden({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
});

test('does not trap the focus', async ({ page }) => {
  await freezeAnimations(page);
  await page.goto('/es');
  await expect(page.getByRole('button', skipButton)).toBeVisible();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await expect(page.getByRole('button', skipButton)).toBeHidden();
});

test('leaves by itself', async ({ page }) => {
  await page.goto('/es');
  await expect(page.getByRole('button', skipButton)).toBeHidden({ timeout: 5000 });
});

test('is not shown again after switching language', async ({ page }) => {
  await page.goto('/es');
  await expect(page.getByRole('button', skipButton)).toBeHidden({ timeout: 5000 });

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('button', { name: 'Skip', exact: true })).toBeHidden();
});
