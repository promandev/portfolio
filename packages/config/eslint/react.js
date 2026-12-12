import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import { base } from './base.js';
import { noLiteralText } from './literals.js';

export const reactLibrary = (tsconfigRootDir) =>
  defineConfig(
    base(tsconfigRootDir),
    {
      files: ['**/*.{jsx,tsx}'],
      extends: [
        react.configs.flat.recommended,
        react.configs.flat['jsx-runtime'],
        reactHooks.configs.flat.recommended,
        jsxA11y.flatConfigs.strict,
      ],
      settings: { react: { version: '19.3' } },
      rules: {
        // A log that scrolls has to take the focus, or the keyboard cannot read what is above.
        'jsx-a11y/no-noninteractive-tabindex': [
          'error',
          { tags: [], roles: ['log', 'tabpanel'], allowExpressionValues: true },
        ],
      },
    },
    noLiteralText,
  );
