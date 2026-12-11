// Looks for the real contact data inside what is about to be deployed: the Next.js
// build output (prerendered HTML, RSC payloads, server and client chunks) and, when
// present, the Vercel output. It exits with an error if CONTACT_EMAIL or CONTACT_PHONE
// show up anywhere. Only the file and the variable name are printed, never the value.
//
// Usage: node scripts/check-contact-leak.mjs [directory...]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { contactPatterns } from './contactPatterns.mjs';

const DEFAULT_TARGETS = ['apps/web/.next', '.vercel/output'];
const SKIPPED_DIRECTORIES = new Set(['cache', 'dev', 'node_modules']);

const targets = process.argv.slice(2);
const roots = (targets.length > 0 ? targets : DEFAULT_TARGETS).filter((root) => existsSync(root));

if (roots.length === 0) {
  console.error('check-contact-leak: nothing to scan, build the site first');
  process.exit(1);
}

const patterns = contactPatterns('check-contact-leak');
if (patterns.length === 0) process.exit(1);

function* files(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry)) yield* files(path);
    } else {
      yield path;
    }
  }
}

let scanned = 0;
const leaks = [];

for (const root of roots) {
  for (const file of files(root)) {
    scanned += 1;
    const content = readFileSync(file, 'latin1');
    for (const [name, pattern] of patterns) {
      if (pattern.test(content))
        leaks.push(`${relative('.', file)}: contains the value of ${name}`);
    }
  }
}

if (leaks.length > 0) {
  console.error(
    `check-contact-leak: found contact data in the build\n${leaks.map((leak) => `  - ${leak}`).join('\n')}`,
  );
  process.exit(1);
}

console.log(`check-contact-leak: ${String(scanned)} files scanned, no contact data found`);
