import 'server-only';
import { z } from 'zod';

// Read on demand, so that a build only needs what it actually renders.
const read = <Shape extends z.ZodRawShape>(shape: Shape) => z.object(shape).parse(process.env);

const text = z.string().min(1);

export const databaseEnv = () => read({ DATABASE_URL: text });

export const rateLimitEnv = () =>
  read({ UPSTASH_REDIS_REST_URL: z.url(), UPSTASH_REDIS_REST_TOKEN: text });

export const hashingEnv = () => read({ IP_HASH_SECRET: z.string().min(16) });

export const contactEnv = () => read({ CONTACT_EMAIL: z.email(), CONTACT_PHONE: text });

export const cvEnv = () =>
  read({
    CV_KEY: z.base64().refine((key) => Buffer.from(key, 'base64').length === 32, {
      error: 'CV_KEY must be 32 bytes in base64',
    }),
  });

export const authEnv = () =>
  read({
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    ADMIN_EMAIL: z.email(),
  });

export const mailEnv = () => read({ RESEND_API_KEY: z.string().optional() });
