import { expect, test } from '@playwright/test';

test('shows no boot sequence, 3D or scramble, and never downloads three.js', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) scripts.push(response.text());
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es', { waitUntil: 'networkidle' });

  await expect(page.getByRole('button', { name: 'Saltar', exact: true })).toBeHidden();

  const role = page.locator('#hero-name + p > span');
  await role.hover();
  await expect(role.locator('*')).toHaveCount(0);
  await expect(role).toHaveText('Senior Full Stack Engineer');

  // Neither an interaction nor the idle wait that would otherwise start the scene.
  await page.keyboard.press('Shift');
  await page.waitForTimeout(2500);
  await expect(page.locator('canvas')).toHaveCount(0);
  for (const script of await Promise.all(scripts)) expect(script).not.toContain('WebGLRenderer');
});
