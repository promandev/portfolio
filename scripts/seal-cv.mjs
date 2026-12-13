// Seals the CVs the site hands out, so the repository only holds them encrypted. The key is
// CV_KEY (32 random bytes in base64), read from .env.local or the shell; the site needs the same
// one to open them. The format matches apps/web/src/server/cv/sealed.ts.
//
// Usage: node scripts/seal-cv.mjs es=<path to the Spanish PDF> en=<path to the English PDF>

import { createCipheriv, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const envFile = join(root, '.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const key = Buffer.from(process.env.CV_KEY ?? '', 'base64');
if (key.length !== 32) {
  console.error('seal-cv: CV_KEY must be 32 random bytes in base64');
  process.exit(1);
}

const files = process.argv.slice(2).map((argument) => argument.split('='));
if (files.length === 0 || files.some(([locale, path]) => !locale || !path)) {
  console.error('seal-cv: usage: node scripts/seal-cv.mjs es=<pdf> en=<pdf>');
  process.exit(1);
}

for (const [locale, path] of files) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  const body = Buffer.concat([cipher.update(readFileSync(path)), cipher.final()]);
  const target = join(root, 'apps/web/src/server/cv/sealed', `cv-${locale}.bin`);
  writeFileSync(target, Buffer.concat([nonce, cipher.getAuthTag(), body]));
  console.log(`seal-cv: ${locale} sealed`);
}
