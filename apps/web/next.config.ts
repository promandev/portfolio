import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { existsSync } from 'node:fs';
import path from 'node:path';

// The env files live at the root of the repository. The first one to set a variable wins, and
// neither replaces what the shell already set. The local services never apply on Vercel.
const root = path.join(process.cwd(), '../..');
const envFiles = ['.env.local', ...(process.env.VERCEL ? [] : ['docker/local.env'])];
for (const file of envFiles) {
  const location = path.join(root, file);
  if (existsSync(location)) process.loadEnvFile(location);
}

// Only the Docker image needs the self-contained server.
const standalone = process.env.NEXT_OUTPUT === 'standalone';

const nextConfig: NextConfig = {
  agentRules: false,
  cacheComponents: true,
  experimental: { agentUpgrade: false },
  ...(standalone && { output: 'standalone', outputFileTracingRoot: root }),
  poweredByHeader: false,
  transpilePackages: ['@portfolio/db', '@portfolio/i18n', '@portfolio/shared-ui'],
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
