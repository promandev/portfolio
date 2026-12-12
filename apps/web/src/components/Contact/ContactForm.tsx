'use client';

import { Button, TextField } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { contactStyles } from './Contact.styles';
import { useContactForm } from './hooks/useContactForm';

export const ContactForm = () => {
  const t = useTranslations('Contact');
  const locale = useLocale();
  const { state, action, sending, token, form } = useContactForm();
  const styles = contactStyles();
  const sent = state?.status === 'sent';

  const field = (name: 'name' | 'email' | 'message') => {
    const error = state?.status === 'invalid' ? state.errors[name] : undefined;
    return {
      name,
      error: error && t(`errors.${error}`),
      // React empties the form after an action: what was written comes back unless it was sent.
      defaultValue: sent ? '' : state?.values[name],
    };
  };

  return (
    <form
      ref={form}
      action={action}
      noValidate
      aria-labelledby="contact-form-title"
      className={styles.form()}
    >
      <h3 id="contact-form-title" className={styles.formTitle()}>
        {t('formTitle')}
      </h3>
      <TextField {...field('name')} label={t('name')} autoComplete="name" required />
      <TextField
        {...field('email')}
        label={t('yourEmail')}
        type="email"
        autoComplete="email"
        required
      />
      <TextField {...field('message')} label={t('message')} multiline required />
      <div aria-hidden="true" className={styles.trap()}>
        <label>
          {t('website')}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="token" value={token} readOnly />
      <input type="hidden" name="locale" value={locale} readOnly />
      <Button type="submit" tone="secondary" disabled={sending} className={styles.submit()}>
        {sending ? t('sending') : t('send')}
      </Button>
      <p role="status" className={styles.outcome()}>
        {!sending && sent && t('sent')}
        {!sending && state?.status === 'error' && t(`errors.${state.error}`)}
      </p>
    </form>
  );
};
