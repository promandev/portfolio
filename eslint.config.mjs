import { base } from '@portfolio/config/eslint/base';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(globalIgnores(['apps/**', 'packages/**']), base(import.meta.dirname));
