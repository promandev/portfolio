import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

process.env.STORYBOOK_DISABLE_TELEMETRY ??= '1';

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./vitest.setup.ts'],
        },
      },
      {
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            // Headless Chromium needs this to run WebGL, which the 3D stories draw with.
            provider: playwright({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
