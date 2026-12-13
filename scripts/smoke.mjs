// Asks a published site for the few things that tell it is up and closed where it should be.
// Usage: node scripts/smoke.mjs https://example.com
const [address] = process.argv.slice(2);
if (!address) {
  console.error('Usage: node scripts/smoke.mjs <site address>');
  process.exit(1);
}
const origin = new URL(address).origin;

const checks = [
  { path: '/es', status: 200 },
  { path: '/en', status: 200 },
  { path: '/es/privacidad', status: 200 },
  { path: '/en/privacy', status: 200 },
  { path: '/api/assistant/es', status: 200 },
  { path: '/sitemap.xml', status: 200 },
  // The panel sends a visitor without a session to the way in.
  { path: '/es/bridge-control', status: 307 },
  // The contact details are only handed out to the button of the site.
  { path: '/api/contact/reveal', method: 'POST', status: 403 },
  { path: '/api/cv/es', method: 'POST', status: 403 },
];
const headers = ['content-security-policy', 'strict-transport-security', 'x-content-type-options'];

const failures = [];
for (const { path, method = 'GET', status } of checks) {
  const response = await fetch(origin + path, { method, redirect: 'manual' });
  if (response.status !== status) {
    failures.push(`${method} ${path}: expected ${status}, got ${response.status}`);
  }
  if (path === '/es') {
    for (const name of headers) {
      if (!response.headers.get(name)) failures.push(`${path}: no ${name} header`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`${origin} answers as expected.`);
