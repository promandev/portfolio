// Blocks commits that would publish private data. It checks three things: files
// that must stay local (content bank, planning documents, env files), the real
// contact values from .env.local in any format, and whatever gitleaks flags.
// Contact values are never printed; only the name of the variable that matched.
//
// With no argument it checks the staged files (pre-commit). The --all argument
// checks every tracked file and the whole history.

import { execFileSync, spawnSync } from 'node:child_process';
import { contactPatterns } from './contactPatterns.mjs';

const FORBIDDEN_PATHS = [
  { pattern: /(^|\/)content-bank\.json$/i, reason: 'private content bank' },
  { pattern: /(^|\/)(PRODUCT|PROMPT)\.md$/i, reason: 'local planning document' },
  { pattern: /(^|\/)\.env(\.(?!example$)[^/]*)?$/i, reason: 'environment file' },
];

const checkAll = process.argv.includes('--all');

const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

process.chdir(git(['rev-parse', '--show-toplevel']).trim());

function findProblems() {
  const listArgs = checkAll
    ? ['ls-files', '-z']
    : ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR'];
  const files = git(listArgs).split('\0').filter(Boolean);
  const patterns = contactPatterns('check-staged');
  const problems = [];

  for (const file of files) {
    for (const { pattern, reason } of FORBIDDEN_PATHS) {
      if (pattern.test(file)) problems.push(`${file}: ${reason} must not be committed`);
    }

    // The staged (index) version, which is what would be committed.
    const content = git(['show', `:${file}`]);
    for (const [name, pattern] of patterns) {
      if (pattern.test(content)) problems.push(`${file}: contains the value of ${name}`);
    }
  }

  return problems;
}

function runGitleaks() {
  const args = checkAll ? ['git', '.'] : ['git', '--pre-commit', '--staged'];
  const result = spawnSync('gitleaks', [...args, '--redact', '--no-banner'], { stdio: 'inherit' });

  if (result.error?.code === 'ENOENT') {
    return [
      'gitleaks is not installed: winget install Gitleaks.Gitleaks, then reopen the terminal',
    ];
  }

  return result.status === 0 ? [] : ['gitleaks found possible secrets (see above)'];
}

const problems = [...findProblems(), ...runGitleaks()];

if (problems.length > 0) {
  console.error(`\ncheck-staged: blocked\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
