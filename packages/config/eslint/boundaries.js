export const forbidImports = (group, message) => ({
  files: ['**/*.{js,jsx,mjs,ts,tsx}'],
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] },
});
