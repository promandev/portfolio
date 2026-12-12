'use client';

import { Button, HudFrame, Legend, Text, TextField } from '@portfolio/shared-ui';
import { useTranslations } from 'next-intl';
import { useHydrated } from '@/hooks/useHydrated';
import { bridgeStyles } from './BridgeAccess.styles';
import { useBridgeAccess } from './hooks/useBridgeAccess';

export const BridgeAccess = () => {
  const t = useTranslations('Bridge');
  const { step, error, minutes, sending, submit } = useBridgeAccess();
  const hydrated = useHydrated();
  const styles = bridgeStyles();

  return (
    <HudFrame aria-labelledby="bridge-title" className={styles.plate()}>
      <Legend as="h1" id="bridge-title">
        {step === 'locked' ? t('lockedTitle') : t('title')}
      </Legend>
      {step === 'locked' ? (
        <div role="alert" className={styles.body()}>
          <Text>{t('lockedText', { minutes })}</Text>
        </div>
      ) : (
        <form
          key={step}
          method="post"
          onSubmit={(event) => void submit(event)}
          className={styles.body()}
        >
          <fieldset disabled={!hydrated} className="contents">
            {step === 'password' ? (
              <>
                <TextField
                  name="email"
                  type="email"
                  label={t('email')}
                  autoComplete="username"
                  required
                />
                <TextField
                  name="password"
                  type="password"
                  label={t('password')}
                  autoComplete="current-password"
                  required
                />
              </>
            ) : (
              <>
                <Text>{t('codeHelp')}</Text>
                <TextField name="code" label={t('code')} autoComplete="one-time-code" required />
              </>
            )}
            <Button type="submit" tone="primary" disabled={sending}>
              {sending ? t('checking') : t(step === 'password' ? 'continue' : 'enter')}
            </Button>
            <p role="alert" className={styles.alert()}>
              {error && t(`errors.${error}`)}
            </p>
          </fieldset>
        </form>
      )}
    </HudFrame>
  );
};
