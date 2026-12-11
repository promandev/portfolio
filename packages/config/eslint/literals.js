const attributes =
  'alt|aria-description|aria-label|aria-placeholder|aria-roledescription|aria-valuetext|label|placeholder|title';
const message = 'User-facing text must come from the i18n catalogs.';
const attribute = `JSXAttribute[name.name=/^(${attributes})$/]`;

export const noLiteralText = {
  files: ['**/*.tsx'],
  ignores: ['**/*.test.tsx', '**/*.stories.tsx'],
  rules: {
    'react/jsx-no-literals': [
      'error',
      { noStrings: true, ignoreProps: true, allowedStrings: ['·', '/', '|', ':'] },
    ],
    'no-restricted-syntax': [
      'error',
      { selector: `${attribute} > Literal[value!='']`, message },
      { selector: `${attribute} > JSXExpressionContainer > Literal[value!='']`, message },
      { selector: `${attribute} > JSXExpressionContainer > TemplateLiteral`, message },
    ],
  },
};
