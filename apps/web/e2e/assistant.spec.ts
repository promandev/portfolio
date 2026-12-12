import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { testContact } from './contactValues';
import { skipBoot } from './support';

test.beforeEach(async ({ page }) => {
  // The 3D scene is not under test here and would slow every visit to the home page.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await skipBoot(page);
});

const toggleOf = (page: Page) =>
  page.getByRole('button', { name: 'Abrir la terminal de consulta' });
const terminalOf = (page: Page) => page.getByRole('dialog', { name: 'Terminal de consulta' });
const question = (page: Page) => terminalOf(page).getByRole('textbox', { name: 'Pregunta' });
const answers = (page: Page) => terminalOf(page).getByRole('log');

// Pressed with a key: on a phone the toggle is out of sight until the first view is left behind.
const open = async (page: Page) => {
  await toggleOf(page).press('Enter');
  await expect(terminalOf(page).getByRole('button', { name: 'Stack' })).toBeEnabled();
};

const ask = async (page: Page, text: string) => {
  await question(page).fill(text);
  await question(page).press('Enter');
};

test('answers with the keyboard alone and gives the focus back on Escape', async ({ page }) => {
  await page.goto('/es');
  await toggleOf(page).focus();
  await page.keyboard.press('Enter');
  await expect(question(page)).toBeFocused();
  await expect(terminalOf(page).getByRole('button', { name: 'Stack' })).toBeEnabled();

  await page.keyboard.type('react');
  await page.keyboard.press('Enter');
  await expect(answers(page)).toContainText('Aparece en:');
  await expect(question(page)).toHaveValue('');

  await page.keyboard.press('Escape');
  await expect(terminalOf(page)).toBeHidden();
  await expect(toggleOf(page)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(answers(page)).toContainText('Aparece en:');
});

test('takes the whole screen on a phone and only a corner of a larger one', async ({
  page,
  viewport,
}) => {
  await page.goto('/es');
  await open(page);

  const box = await terminalOf(page).boundingBox();
  if (!box || !viewport) throw new Error('The panel has no size');
  if (viewport.width < 768) {
    expect(box).toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height });
    return;
  }
  expect(box.width).toBeLessThanOrEqual(viewport.width / 2);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y).toBeGreaterThanOrEqual(0);
  const toggle = await toggleOf(page).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(toggle?.y ?? 0);

  await toggleOf(page).click();
  await expect(terminalOf(page)).toBeHidden();
});

test('asks the server for nothing once it has its data', async ({ page }) => {
  await page.goto('/es', { waitUntil: 'networkidle' });
  await open(page);
  await page.waitForLoadState('networkidle');

  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  for (const text of ['stack', 'experiencia', 'proyectos', 'colliers', 'microfrontends', 'zzz']) {
    await ask(page, text);
  }
  await expect(answers(page)).toContainText('No tengo nada sobre «zzz»');
  await page.waitForTimeout(500);

  expect(requests).toEqual([]);
});

test('leads from an answer to the blueprint of the project', async ({ page }) => {
  await page.goto('/es');
  await open(page);
  await ask(page, 'colliers');
  await answers(page).getByRole('link', { name: 'Abrir plano · Colliers' }).click();

  const blueprint = page.getByRole('dialog').filter({ hasText: 'Misión' });
  await expect(blueprint).toBeVisible();
  await expect(page).toHaveURL(/\/es\/proyectos\/colliers$/);
  await expect(terminalOf(page)).toBeHidden();

  await page.keyboard.press('Escape');
  await expect(blueprint).toBeHidden();
  await open(page);
  await expect(answers(page)).toContainText('Abrir plano · Colliers');
});

test('takes the visitor to where the contact details are asked for', async ({ page }) => {
  await page.goto('/es/privacidad');
  await open(page);
  await terminalOf(page).getByRole('button', { name: 'Contacto' }).click();
  await answers(page).getByRole('link', { name: 'Ir a contacto' }).click();

  await expect(page).toHaveURL(/\/es#contact$/);
  await expect(page.getByRole('button', { name: 'Mostrar email y teléfono' })).toBeInViewport();
});

test('has no contact details in its data, in either language', async ({ request }) => {
  for (const locale of ['es', 'en']) {
    const response = await request.get(`/api/assistant/${locale}`);
    const data = await response.text();

    expect(response.status()).toBe(200);
    expect(data).toContain('Colliers');
    expect(data).not.toContain(testContact.email);
    expect(data).not.toContain(testContact.phone.replaceAll(' ', ''));
    expect(data).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/);
    expect(data).not.toMatch(/(\+?\d[\s.-]?){9,}/);
  }
  expect((await request.get('/api/assistant/fr')).status()).toBe(404);
});

test('speaks the language of the page', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: 'Open the query terminal' }).press('Enter');
  const terminal = page.getByRole('dialog', { name: 'Query terminal' });
  await terminal.getByRole('button', { name: 'Experience' }).click();

  await expect(terminal.getByRole('log')).toContainText('years of experience');
  await expect(terminal.getByRole('log')).toContainText('present');
});

test('has no accessibility violations, with every kind of answer', async ({ page }) => {
  await page.goto('/es');
  await open(page);
  for (const text of [
    'ayuda',
    'stack',
    'experiencia',
    'proyectos',
    'formación',
    'idiomas',
    'disponibilidad',
    'contacto',
    'colliers',
    'react',
    'zzz',
  ]) {
    await ask(page, text);
  }

  const results = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(results.violations).toEqual([]);
  const overflow = await terminalOf(page)
    .getByRole('log')
    .evaluate((log) => log.scrollWidth > log.clientWidth);
  expect(overflow).toBe(false);
});

test('stays out of the way of the button back to the top', async ({ page }) => {
  await page.goto('/es');
  const toggle = toggleOf(page);
  await expect(toggle).toBeVisible();
  await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
  const back = page.getByRole('button', { name: 'Volver arriba' });
  await expect(back).toBeVisible();

  // The instrument slides in: wait for it to settle before measuring.
  await expect
    .poll(async () => {
      const [one, other] = [await toggle.boundingBox(), await back.boundingBox()];
      return one && other && Math.abs(one.y + one.height - (other.y + other.height));
    })
    .toBeLessThan(1);
  const [one, other] = [await toggle.boundingBox(), await back.boundingBox()];
  expect((other?.x ?? 0) + (other?.width ?? 0)).toBeLessThan(one?.x ?? 0);
});

test('leaves the first view of a phone clear', async ({ page }) => {
  await page.goto('/es');
  const toggle = toggleOf(page);
  const phone = (page.viewportSize()?.width ?? 0) < 768;

  await expect(toggle).toHaveCSS('opacity', phone ? '0' : '1');
  await page.evaluate(() => {
    window.scrollTo({ top: window.innerHeight, behavior: 'instant' });
  });
  await expect(toggle).toHaveCSS('opacity', '1');
  await toggle.click();
  await expect(terminalOf(page)).toBeVisible();
});

test('is not offered on the way into the panel', async ({ page }) => {
  await page.goto('/es/bridge-access', { waitUntil: 'networkidle' });

  await expect(page.getByRole('button', { name: 'Continuar' })).toBeEnabled();
  await expect(toggleOf(page)).toHaveCount(0);
});
