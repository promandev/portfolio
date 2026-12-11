import { describe, expect, it } from 'vitest';
import { hashAddress, isSameOrigin, visitorAddress } from './visitor';

const headers = (values: Record<string, string>) => new Headers(values);

describe('visitor', () => {
  it('takes the address the platform reports', () => {
    expect(visitorAddress(headers({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' }))).toBe(
      '1.1.1.1',
    );
    expect(visitorAddress(headers({ 'x-forwarded-for': '2.2.2.2, 3.3.3.3' }))).toBe('2.2.2.2');
    expect(visitorAddress(headers({}))).toBe('unknown');
  });

  it('never keeps the address in clear', () => {
    const hash = hashAddress('1.1.1.1', 'secret');

    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(hashAddress('1.1.1.1', 'other secret'));
  });

  it('accepts only the origin of the site', () => {
    const host = 'site.test';

    expect(isSameOrigin(headers({ host, origin: 'https://site.test' }))).toBe(true);
    expect(isSameOrigin(headers({ host, origin: 'https://evil.test' }))).toBe(false);
    expect(isSameOrigin(headers({ host, origin: 'null' }))).toBe(false);
    expect(isSameOrigin(headers({ host }))).toBe(false);
  });
});
