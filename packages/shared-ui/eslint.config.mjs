import { forbidImports } from '@portfolio/config/eslint/boundaries';
import { reactLibrary } from '@portfolio/config/eslint/react';
import storybook from 'eslint-plugin-storybook';
import { defineConfig } from 'eslint/config';
import path from 'node:path';

const packageJsonLocation = path.join(import.meta.dirname, 'package.json');

export default defineConfig(
  reactLibrary(import.meta.dirname),
  storybook.configs['flat/recommended'],
  {
    files: ['.storybook/main.ts'],
    rules: { 'storybook/no-uninstalled-addons': ['error', { packageJsonLocation }] },
  },
  {
    // React Three Fiber elements take three.js properties, which TypeScript already checks.
    files: ['src/three/**/*.tsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
  forbidImports(
    [
      'next',
      'next/*',
      'next-intl',
      'next-intl/*',
      '@portfolio/web*',
      '@portfolio/db*',
      '**/apps/**',
    ],
    'shared-ui stays independent from the app, the database and Next.js.',
  ),
);
