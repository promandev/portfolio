// Budgets for the public pages, measured on an emulated mid-range phone with a slow network.
// Runs against the production build: `pnpm build` comes first.
const origin = 'http://localhost:3100';

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'pnpm --filter @portfolio/web exec next start --port 3100',
      startServerReadyPattern: 'Ready in',
      url: ['/es', '/en', '/es/proyectos/colliers', '/es/privacidad'].map((path) => origin + path),
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 3500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }],
        'resource-summary:script:size': ['error', { maxNumericValue: 350000 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/report' },
  },
};
