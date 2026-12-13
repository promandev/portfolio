'use client';

import { Button } from '@portfolio/shared-ui';
import { useTranslations } from 'next-intl';
import { journey } from '@/components/Trench/journey';
import { contactStyles } from './Contact.styles';
import { useContactReveal } from './hooks/useContactReveal';

// The details only exist here after the visitor asks and the server agrees.
export const RevealContact = () => {
  const t = useTranslations('Contact');
  const { state, reveal } = useContactReveal();
  const styles = contactStyles();

  return (
    <div className={styles.reveal()}>
      {state.status !== 'shown' && (
        <span className={styles.beacon({ class: state.status === 'loading' && 'before:hidden' })}>
          <Button
            tone="primary"
            disabled={state.status === 'loading'}
            className={styles.beaconButton({
              class: state.status === 'loading' && 'after:hidden',
            })}
            onClick={() => {
              journey.fire();
              void reveal();
            }}
          >
            {state.status === 'loading' ? t('revealing') : t('reveal')}
          </Button>
        </span>
      )}
      <div aria-live="polite">
        {state.status === 'shown' && (
          <ul className={styles.details()}>
            <li>
              {t('email')}:{' '}
              <a
                href={`mailto:${state.email}`}
                className={styles.link()}
                ref={(link) => {
                  link?.focus();
                }}
              >
                {state.email}
              </a>
            </li>
            <li>
              {t('phone')}:{' '}
              <a href={`tel:${state.phone.replaceAll(' ', '')}`} className={styles.link()}>
                {state.phone}
              </a>
            </li>
          </ul>
        )}
        {state.status === 'limited' && <p className={styles.status()}>{t('revealLimited')}</p>}
        {state.status === 'failed' && <p className={styles.status()}>{t('revealFailed')}</p>}
      </div>
    </div>
  );
};
