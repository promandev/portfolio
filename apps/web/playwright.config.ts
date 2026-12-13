import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from '@playwright/test';
import { testAdmin, testAuth } from './e2e/adminValues';
import { testContact } from './e2e/contactValues';

// The local services (Postgres, Redis) have fixed throwaway credentials in this file.
const localEnvironment = '../../docker/local.env';
if (existsSync(localEnvironment)) process.loadEnvFile(localEnvironment);

// The key that opens the sealed CVs, and nothing else from the private env file. Without it the
// download tests are skipped.
const privateEnvironment = '../../.env.local';
if (!process.env.CV_KEY && existsSync(privateEnvironment)) {
  const { CV_KEY } = parseEnv(readFileSync(privateEnvironment, 'utf8'));
  if (CV_KEY) process.env.CV_KEY = CV_KEY;
}

const port = 3100;
const baseURL = `http://localhost:${String(port)}`;
const ci = Boolean(process.env.CI);

const screens = [
  {
    name: 'mobile',
    use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  },
  { name: 'tablet', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
  { name: 'laptop', use: { viewport: { width: 1024, height: 768 } } },
  { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
];

// Runs against the production build: `pnpm build` has to come first (turbo does it).
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/globalSetup.ts',
  fullyParallel: true,
  // Without a GPU the scene is drawn on the CPU: more pages at once starve each other.
  workers: 2,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['github'], ['list']] : 'list',
  use: {
    baseURL,
    locale: 'es-ES',
    trace: 'retain-on-failure',
    // Headless Chromium needs this to run WebGL.
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    ...screens.map(({ name, use }) => ({ name, use, testIgnore: /cms\.spec/ })),
    // The panel tests change the content the others read: they wait for them to finish.
    {
      name: 'cms',
      testMatch: /cms\.spec/,
      dependencies: screens.map(({ name }) => name),
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `pnpm exec next start --port ${String(port)}`,
    url: `${baseURL}/es`,
    reuseExistingServer: !ci,
    env: {
      CONTACT_EMAIL: testContact.email,
      CONTACT_PHONE: testContact.phone,
      ADMIN_EMAIL: testAdmin.email,
      BETTER_AUTH_SECRET: testAuth.secret,
      BETTER_AUTH_URL: testAuth.baseURL,
    },
  },
});
