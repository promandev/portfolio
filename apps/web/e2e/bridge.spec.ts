import { expect, test, type Page } from '@playwright/test';
import { generate } from 'otplib';
import { testAdmin } from './adminValues';
import { asNewVisitor, skipBoot } from './support';

const continueButton = (page: Page) => page.getByRole('button', { name: 'Continuar' });
const panel = (page: Page) => page.getByRole('heading', { name: 'Puente de mando' });
// Next announces route changes in an alert of its own, outside the page content.
const alert = (page: Page) => page.getByRole('main').getByRole('alert');

const enterPassword = async (page: Page, password = testAdmin.password) => {
  await page.getByLabel('Email').fill(testAdmin.email);
  await page.getByLabel('Contraseña').fill(password);
  await continueButton(page).click();
};

const enterCode = async (page: Page, code: string) => {
  await page.getByLabel('Código').fill(code);
  await page.getByRole('button', { name: 'Entrar' }).click();
};

const totp = () => generate({ secret: process.env.E2E_TOTP_SECRET ?? '' });

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await asNewVisitor(page);
});

test.describe('the way into the panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/es/bridge-access', { waitUntil: 'networkidle' });
  });

  test('asks for the password and then for the code of the authenticator', async ({ page }) => {
    await enterPassword(page);
    await expect(page.getByLabel('Código')).toBeVisible();
    await expect(panel(page)).toHaveCount(0);

    await enterCode(page, await totp());

    await expect(page).toHaveURL(/\/es\/bridge-control$/);
    await expect(panel(page)).toBeVisible();
    await expect(page.getByText(`Sesión de ${testAdmin.email}`)).toBeVisible();

    const cookies = await page.context().cookies();
    const session = cookies.find(({ name }) => name.endsWith('session_token'));
    expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Strict' });

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/es\/bridge-access$/);
    await page.goto('/es/bridge-control');
    await expect(page).toHaveURL(/\/es\/bridge-access$/);
  });

  test('accepts a backup code in place of the authenticator', async ({ page }, testInfo) => {
    // Each code works once: every screen size takes its own.
    const sizes = ['mobile', 'tablet', 'laptop', 'desktop'];
    const codes = (process.env.E2E_BACKUP_CODES ?? '').split(' ');
    const code = codes[sizes.indexOf(testInfo.project.name) + testInfo.retry * sizes.length];

    await enterPassword(page);
    await enterCode(page, code ?? '');

    await expect(panel(page)).toBeVisible();
  });

  test('stays shut with a wrong code', async ({ page }) => {
    await enterPassword(page);
    const right = await totp();
    await enterCode(page, right === '000000' ? '111111' : '000000');

    await expect(alert(page)).toContainText('Los datos no son correctos.');
    await page.goto('/es/bridge-control');
    await expect(page).toHaveURL(/\/es\/bridge-access$/);
  });

  test('locks a visitor out after five wrong passwords', async ({ page }) => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await enterPassword(page, 'not-the-password-at-all');
      await expect(alert(page)).toContainText('Los datos no son correctos.');
    }

    const answered = page.waitForResponse('**/api/bridge/session');
    await enterPassword(page);

    expect((await answered).status()).toBe(429);
    await expect(
      page.getByRole('heading', { name: 'Bloqueo de seguridad activado' }),
    ).toBeVisible();
    // The window ends on the quarter hour, so what is left of it varies.
    await expect(alert(page)).toContainText(/Vuelve a probar en \d+ minutos?\./);
  });
});

test.describe('the panel', () => {
  test('sends a visitor without a session away before rendering', async ({ request }) => {
    const response = await request.get('/es/bridge-control', { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain('/es/bridge-access');
  });

  test('does not trust a cookie that names no session', async ({ page, context }) => {
    await context.addCookies([
      {
        name: '__Secure-better-auth.session_token',
        value: 'made-up.value',
        domain: 'localhost',
        path: '/',
        secure: true,
      },
    ]);
    await page.goto('/es/bridge-control');

    await expect(page).toHaveURL(/\/es\/bridge-access$/);
    await expect(panel(page)).toHaveCount(0);
  });

  test('has no door to create an account', async ({ request }) => {
    const response = await request.post('/api/auth/sign-up/email', {
      data: { email: 'intruder@portfolio.test', password: 'a-long-enough-password', name: 'x' },
    });

    expect(response.status()).toBe(404);
  });

  test('asks search engines to stay out', async ({ request }) => {
    const response = await request.get('/es/bridge-access');

    expect(response.headers()['x-robots-tag']).toContain('noindex');
  });
});

test.describe('the hidden entrance', () => {
  test.beforeEach(async ({ page }) => {
    // Without the 3D scene: drawn on the CPU it would keep the page too busy to type into.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es', { waitUntil: 'networkidle' });
  });

  test('opens with Ctrl+Shift+K', async ({ page }) => {
    await page.keyboard.press('Control+Shift+K');

    await expect(page).toHaveURL(/\/es\/bridge-access$/);
  });

  test('opens when the word is typed', async ({ page }) => {
    await page.keyboard.type('holocron');

    await expect(page).toHaveURL(/\/es\/bridge-access$/);
  });

  test('stays shut while the word is written into a field', async ({ page }) => {
    const message = page.getByLabel('Mensaje', { exact: true });
    await message.pressSequentially('holocron');

    await expect(message).toHaveValue('holocron');
    await expect(page).toHaveURL(/\/es$/);
  });
});

test.describe('security headers', () => {
  test('are on every page', async ({ request }) => {
    const headers = (await request.get('/es')).headers();

    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
  });

  test('block nothing the site needs', async ({ page }) => {
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy')) blocked.push(message.text());
    });
    await page.goto('/es', { waitUntil: 'networkidle' });
    await page.keyboard.press('Shift');
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(1500);

    expect(blocked).toEqual([]);
  });
});
