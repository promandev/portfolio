import { codeAttempt } from '@/server/auth/attempts';
import { respond } from '@/server/auth/respond';
import { checkCode } from '@/server/auth/signIn';

export async function POST(request: Request) {
  return respond(request, (input, { limiter }) =>
    checkCode(input, { limiter, attempt: codeAttempt(request.headers) }),
  );
}
