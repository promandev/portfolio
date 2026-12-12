'use client';

import { Button } from '@portfolio/shared-ui';
import { useTranslations } from 'next-intl';
import { useHydrated } from '@/hooks/useHydrated';
import { useRouter } from '@/i18n/navigation';
import { markMessage, removeMessage } from '@/server/cms/actions';
import { cmsStyles } from './Cms.styles';
import { ConfirmButton } from './ConfirmButton';
import { useCmsAction } from './hooks/useCmsAction';

export type InboxMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  // The date already written in the language of the panel.
  received: string;
  read: boolean;
};

export const MessageList = ({ messages }: { messages: InboxMessage[] }) => {
  const t = useTranslations('Cms');
  const router = useRouter();
  const { outcome, running, run } = useCmsAction();
  const hydrated = useHydrated();
  const busy = running || !hydrated;
  const styles = cmsStyles();

  const change = (action: Parameters<typeof run>[0]) => {
    run(action, () => {
      router.refresh();
    });
  };

  return (
    <>
      <p role="status" className={styles.error()}>
        {outcome && outcome !== 'ok' && t(`outcomes.${outcome}`)}
      </p>
      {messages.length === 0 && <p className={styles.meta()}>{t('noMessages')}</p>}
      <ul className={styles.rows()}>
        {messages.map(({ id, name, email, message, received, read }) => (
          <li key={id} className={styles.row()}>
            <h2 className={styles.title()}>{name}</h2>
            <p className={styles.meta()}>
              <a href={`mailto:${email}`} className={styles.link()}>
                {email}
              </a>
            </p>
            <p className={styles.meta()}>{received}</p>
            {!read && <p className={styles.error()}>{t('unread')}</p>}
            <p className={styles.message()}>{message}</p>
            <div className={styles.tools()}>
              <Button
                aria-label={t('named', {
                  action: read ? t('markUnread') : t('markRead'),
                  name: name,
                })}
                disabled={busy}
                onClick={() => {
                  change(() => markMessage(id, !read));
                }}
              >
                {read ? t('markUnread') : t('markRead')}
              </Button>
              <ConfirmButton
                label={t('delete')}
                name={name}
                disabled={busy}
                onConfirm={() => {
                  change(() => removeMessage(id));
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
};
