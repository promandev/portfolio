import { createTestAdmin } from './createTestAdmin';

// The rate limits live in Redis and last an hour or a day: start every run from zero.
// It only touches a Redis on this machine, never a real Upstash database.
export default async function globalSetup() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('The Redis variables are missing for the e2e run');

  const { hostname } = new URL(url);
  if (!['127.0.0.1', 'localhost'].includes(hostname)) {
    throw new Error('Refusing to clear a Redis that is not local');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['FLUSHALL']),
  });
  if (!response.ok) throw new Error('The local Redis could not be cleared');

  await createTestAdmin();
}
