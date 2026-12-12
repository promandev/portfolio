export type SessionCandidate = {
  session: { mfaVerified?: boolean | null };
  user: { email: string; twoFactorEnabled?: boolean | null };
} | null;

export const isAdminSession = (candidate: SessionCandidate, adminEmail: string) =>
  candidate !== null &&
  candidate.session.mfaVerified === true &&
  candidate.user.twoFactorEnabled === true &&
  candidate.user.email.toLowerCase() === adminEmail.toLowerCase();
