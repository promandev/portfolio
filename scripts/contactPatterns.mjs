// The patterns that recognise the contact data of CONTACT_EMAIL and CONTACT_PHONE in
// any format, built from .env.local. Shared by the commit check and the build check.
// The values themselves are never printed: callers only report the variable name.

import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const ENV_FILE = '.env.local';

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function emailPattern(email) {
  const [local, domain] = email.split('@').map(escapeRegExp);
  const at = String.raw`(?:@|%40|&#64;|\s*[\[(]\s*at\s*[\])]\s*)`;
  return new RegExp(domain ? `${local}${at}${domain}` : local, 'i');
}

function phonePattern(phone) {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  const national = digits.length === 11 && digits.startsWith('34') ? digits.slice(2) : digits;
  return new RegExp([...national].join(String.raw`[\s.\-()]*`));
}

// The values come from the environment (CI) or, failing that, from .env.local.
export function contactPatterns(label) {
  const fromFile = existsSync(ENV_FILE) ? parseEnv(readFileSync(ENV_FILE, 'utf8')) : {};
  const email = (process.env.CONTACT_EMAIL ?? fromFile.CONTACT_EMAIL ?? '').trim();
  const phone = process.env.CONTACT_PHONE ?? fromFile.CONTACT_PHONE ?? '';

  const patterns = [
    email && ['CONTACT_EMAIL', emailPattern(email)],
    phone.replace(/\D/g, '') && ['CONTACT_PHONE', phonePattern(phone)],
  ].filter(Boolean);

  if (patterns.length === 0) {
    console.warn(
      `${label}: no contact values in the environment or ${ENV_FILE}, nothing to look for`,
    );
  }
  return patterns;
}
