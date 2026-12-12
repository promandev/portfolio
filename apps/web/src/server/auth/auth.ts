import 'server-only';
import { createAuth, type Auth } from '@portfolio/auth';
import { getDatabase } from '../database';
import { authEnv } from '../env';

let auth: Auth | undefined;

export const getAuth = () => {
  if (!auth) {
    const env = authEnv();
    auth = createAuth({
      database: getDatabase(),
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL,
      adminEmail: env.ADMIN_EMAIL,
    });
  }
  return auth;
};
