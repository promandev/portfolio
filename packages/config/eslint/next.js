import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { defineConfig } from 'eslint/config';
import { base } from './base.js';
import { noLiteralText } from './literals.js';

export const nextApp = (tsconfigRootDir) =>
  defineConfig(
    nextCoreWebVitals,
    base(tsconfigRootDir),
    { files: ['**/*.{jsx,tsx}'], rules: jsxA11y.flatConfigs.strict.rules },
    noLiteralText,
  );
