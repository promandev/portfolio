import { passwordAttempt } from '@/server/auth/attempts';
import { getAuth } from '@/server/auth/auth';
import { privateHeaders, respond } from '@/server/auth/respond';
import { checkPassword } from '@/server/auth/signIn';
import { isSameOrigin } from '@/server/contact/visitor';

// The first step of the sign-in. There is no other route into the authentication service.
export async function POST(request: Request) {
  return respond(request, (input, { limiter }) =>
    checkPassword(input, { limiter, attempt: passwordAttempt(request.headers) }),
  );
}

export async function DELETE(request: Request) {
  const headers = new Headers(privateHeaders);
  if (!isSameOrigin(request.headers)) return new Response(null, { status: 403, headers });

  const signedOut = await getAuth().api.signOut({ headers: request.headers, returnHeaders: true });
  for (const cookie of signedOut.headers.getSetCookie()) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 204, headers });
}
