import { z } from 'zod';
import { consumeAll, limits, type RateLimit, type RateLimiter } from '../rateLimit/RateLimiter';

export type BridgeError = 'invalid' | 'expired' | 'failed';

export type BridgeResult =
  | { status: 200; cookies: string[] }
  | { status: 400 | 401 | 403; error: BridgeError }
  | { status: 429; error: 'locked'; retryAfterSeconds: number };

export type StepRequest = { sameOrigin: boolean; visitor: string; body: unknown };

// What the authentication service answers: the cookies to set, or why it refused.
export type Attempt = { cookies: string[] } | { refused: 'invalid' | 'expired' | 'locked' };

type Dependencies<Input> = { limiter: RateLimiter; attempt: (input: Input) => Promise<Attempt> };

const refusals = {
  invalid: { status: 401 as const, error: 'invalid' as const },
  expired: { status: 401 as const, error: 'expired' as const },
  // The account itself is locked for a while after too many wrong codes.
  locked: { status: 429 as const, error: 'locked' as const, retryAfterSeconds: 15 * 60 },
};

const step =
  <Input>(limit: RateLimit, schema: z.ZodType<Input>) =>
  async (
    { sameOrigin, visitor, body }: StepRequest,
    { limiter, attempt }: Dependencies<Input>,
  ): Promise<BridgeResult> => {
    if (!sameOrigin) return { status: 403, error: 'failed' };

    const { allowed, retryAfterSeconds } = await consumeAll(limiter, [[limit, visitor]]);
    if (!allowed) return { status: 429, error: 'locked', retryAfterSeconds };

    const input = schema.safeParse(body);
    if (!input.success) return { status: 400, error: 'invalid' };

    const result = await attempt(input.data);
    return 'refused' in result
      ? refusals[result.refused]
      : { status: 200, cookies: result.cookies };
  };

export const checkPassword = step(
  limits.signInPerVisitor,
  z.object({ email: z.email().max(254), password: z.string().min(1).max(128) }),
);

export const checkCode = step(limits.codePerVisitor, z.object({ code: z.string().min(1).max(32) }));
