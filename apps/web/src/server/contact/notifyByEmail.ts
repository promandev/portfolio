import 'server-only';
import type { NewContactMessage } from '@portfolio/db';
import { defaultLocale, messages } from '@portfolio/i18n';
import { Resend } from 'resend';
import { contactEnv, mailEnv } from '../env';

// Tells the owner about a new message. Without an API key the message is only stored.
export const notifyByEmail = async ({ name, email, message }: NewContactMessage) => {
  const { RESEND_API_KEY: key } = mailEnv();
  if (!key) return;

  const { error } = await new Resend(key).emails.send({
    // Resend's shared sender, which needs no domain and only delivers to the account owner.
    from: 'Portfolio <onboarding@resend.dev>',
    to: contactEnv().CONTACT_EMAIL,
    replyTo: email,
    subject: messages[defaultLocale].Notification.subject,
    text: `${name} <${email}>\n\n${message}`,
  });
  if (error) throw new Error(error.message);
};
