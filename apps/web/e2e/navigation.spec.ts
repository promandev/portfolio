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

test.describe('addresses in the language of the page', () => {
  test('use the words of each language', async ({ page }) => {
    await page.goto('/es/privacidad');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/privacy$/);

    await page.goto('/es/proyectos/colliers');
    await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute(
      'href',
      '/en/projects/colliers',
    );
  });

  test('send the words of the other language to the right ones', async ({ page }) => {
    await page.goto('/en/privacidad');
    await expect(page).toHaveURL(/\/en\/privacy$/);

    await page.goto('/es/projects/colliers');
    await expect(page).toHaveURL(/\/es\/proyectos\/colliers$/);
  });

  test('are the ones the footer and the sitemap give', async ({ page, request }) => {
    await page.goto('/en');
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: /privacy/i }),
    ).toHaveAttribute('href', '/en/privacy');

    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/en/projects/colliers');
    expect(sitemap).toContain('/es/proyectos/colliers');
    expect(sitemap).not.toContain('/en/proyectos/');
  });
});
