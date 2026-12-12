'use client';

import { Button, QueryConsole } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { useHydrated } from '@/hooks/useHydrated';
import { usePathname } from '@/i18n/navigation';
import { replyStyles } from './Assistant.styles';
import { useAssistant } from './hooks/useAssistant';
import { ReplyView } from './ReplyView';

const quickCommands = ['stack', 'experience', 'projects', 'contact'] as const;

const Terminal = () => {
  const t = useTranslations('Assistant');
  const assistant = useAssistant(useLocale());
  const styles = replyStyles();

  return (
    <QueryConsole
      open={assistant.open}
      onOpen={assistant.show}
      onClose={assistant.hide}
      onAsk={assistant.ask}
      ready={assistant.ready}
      entries={assistant.exchanges.map(({ id, question, reply }) => ({
        id,
        question,
        answer: <ReplyView reply={reply} />,
      }))}
      commands={quickCommands.map((key) => ({ key, label: t(`command.${key}`) }))}
      intro={t('intro')}
      notice={
        !assistant.ready &&
        (assistant.failed ? (
          <div className={styles.reply()}>
            <p>{t('failed')}</p>
            <Button className={styles.retry()} onClick={assistant.retry}>
              {t('retry')}
            </Button>
          </div>
        ) : (
          <p className={styles.reply()}>{t('loading')}</p>
        ))
      }
      toggleLabel={t('toggle')}
      title={t('title')}
      closeLabel={t('close')}
      logLabel={t('log')}
      commandsLabel={t('commands')}
      inputLabel={t('input')}
      sendLabel={t('send')}
    />
  );
};

// On the public pages only, and only once a script can make it work.
export const Assistant = () => {
  const hydrated = useHydrated();
  const pathname = usePathname();

  return hydrated && !pathname.startsWith('/bridge-') ? <Terminal /> : null;
};
