import type { NewContactMessage } from '@portfolio/db';
import { z } from 'zod';
import { consumeAll, limits, type RateLimiter } from '../rateLimit/RateLimiter';

export const fieldNames = ['name', 'email', 'message'] as const;
export type FieldName = (typeof fieldNames)[number];
export type FieldError = 'required' | 'email' | 'tooLong';
export type FormError = 'tooFast' | 'limited' | 'failed';

export type SubmitResult =
  | { status: 'sent' }
  | { status: 'invalid'; errors: Partial<Record<FieldName, FieldError>> }
  | { status: 'error'; error: FormError };

// The error messages are keys of the message catalogs, translated by the form.
const required = (maximum: number) => z.string().trim().min(1, 'required').max(maximum, 'tooLong');

const messageSchema = z.object({
  name: required(100),
  email: required(200).pipe(z.email('email')),
  message: required(4000),
});

export type Submission = Record<FieldName, string> & {
  // Left empty by people; filled in by scripts that complete every field.
  website: string;
  token: string;
  locale: string;
  visitor: string;
};

export type SubmitDependencies = {
  limiter: RateLimiter;
  isTokenValid: (token: string) => boolean;
  save: (message: NewContactMessage) => Promise<void>;
  notify: (message: NewContactMessage) => Promise<void>;
  report: (error: unknown) => void;
};

export const submitMessage = async (
  { website, token, locale, visitor, ...fields }: Submission,
  { limiter, isTokenValid, save, notify, report }: SubmitDependencies,
): Promise<SubmitResult> => {
  // Answers as if it had worked, so the script learns nothing.
  if (website) return { status: 'sent' };

  const parsed = messageSchema.safeParse(fields);
  if (!parsed.success) {
    const errors: Partial<Record<FieldName, FieldError>> = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as FieldName] ??= issue.message as FieldError;
    }
    return { status: 'invalid', errors };
  }
  if (!isTokenValid(token)) return { status: 'error', error: 'tooFast' };

  const { allowed } = await consumeAll(limiter, [
    [limits.messagePerVisitor, visitor],
    [limits.messagePerDay, 'all'],
  ]);
  if (!allowed) return { status: 'error', error: 'limited' };

  const message = { ...parsed.data, locale, ipHash: visitor };
  await save(message);

  // The message is safe by now: a failed or skipped notification is not the visitor's problem.
  try {
    const { allowed: mayNotify } = await limiter.consume(limits.notificationPerDay, 'all');
    if (mayNotify) await notify(message);
  } catch (error) {
    report(error);
  }
  return { status: 'sent' };
};
