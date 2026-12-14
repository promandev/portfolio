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

const development = process.env.NODE_ENV === 'development';

// Pages are prerendered, so their inline scripts cannot carry a nonce and are allowed as they are.
// Everything else only comes from this site.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // Browser extensions add fonts of their own to the page as data: addresses. Such a font carries
  // its bytes with it, so allowing it opens no connection to anywhere.
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(), payment=()' },
];

const hidden = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];

const nextConfig: NextConfig = {
  agentRules: false,
  cacheComponents: true,
  experimental: { agentUpgrade: false },
  ...(standalone && { output: 'standalone', outputFileTracingRoot: root }),
  headers: () =>
    Promise.resolve([
      { source: '/:path*', headers: securityHeaders },
      { source: '/:locale/bridge-access', headers: hidden },
      { source: '/:locale/bridge-control/:path*', headers: hidden },
    ]),
  // The CVs are read from disk when asked for, so their files go along with the route.
  outputFileTracingIncludes: { '/api/cv/*': ['./src/server/cv/sealed/*'] },
  poweredByHeader: false,
  transpilePackages: [
    '@portfolio/auth',
    '@portfolio/db',
    '@portfolio/i18n',
    '@portfolio/shared-ui',
  ],
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
