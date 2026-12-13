'use client';

import type { Listed } from '@portfolio/db';
import { Button } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { SectionKey } from '@/cms/sections';
import { useHydrated } from '@/hooks/useHydrated';
import { Link, useRouter } from '@/i18n/navigation';
import { moveEntry, removeEntry, showEntry } from '@/server/cms/actions';
import { cmsStyles } from './Cms.styles';
import { ConfirmButton } from './ConfirmButton';
import { useCmsAction } from './hooks/useCmsAction';

type EntryListProps = { section: SectionKey; entries: Listed[]; arrange: boolean };

export const EntryList = ({ section, entries, arrange }: EntryListProps) => {
  const t = useTranslations('Cms');
  const locale = useLocale();
  const router = useRouter();
  const { outcome, running, run } = useCmsAction();
  const hydrated = useHydrated();
  const busy = running || !hydrated;
  const styles = cmsStyles();
  const list = useRef<HTMLUListElement>(null);
  const toFocus = useRef<string>(null);

  // Reordering moves the row in the document and takes the focus away: give it back.
  useEffect(() => {
    if (running || !toFocus.current) return;
    const [id, control] = toFocus.current.split(' ');
    const row = list.current?.querySelector(`[data-entry="${id ?? ''}"]`);
    const button = row?.querySelector<HTMLButtonElement>(`[data-control="${control ?? ''}"]`);
    (button?.disabled ? row?.querySelector<HTMLElement>('a') : button)?.focus();
    toFocus.current = null;
  }, [entries, running]);

  const change = (focus: string, action: Parameters<typeof run>[0]) => {
    toFocus.current = focus;
    run(action, () => {
      router.refresh();
    });
  };

  return (
    <>
      <p role="status" className={styles.error()}>
        {outcome && outcome !== 'ok' && t(`outcomes.${outcome}`)}
      </p>
      <ul ref={list} className={styles.rows()}>
        {entries.map(({ id, title, titleEs, visible }, index) => {
          const name = locale === 'es' ? titleEs : title;
          return (
            <li key={id} data-entry={id} className={styles.row()}>
              <p className={styles.title()}>{name}</p>
              {!visible && <p className={styles.meta()}>{t('hidden')}</p>}
              <div className={styles.tools()}>
                <Link
                  href={{ pathname: '/bridge-control/[section]/[id]', params: { section, id } }}
                  aria-label={t('named', { action: t('edit'), name: name })}
                  className={styles.link()}
                >
                  {t('edit')}
                </Link>
                {arrange && (
                  <>
                    <Button
                      data-control="up"
                      aria-label={t('named', { action: t('up'), name: name })}
                      disabled={busy || index === 0}
                      onClick={() => {
                        change(`${id} up`, () => moveEntry(section, id, 'up'));
                      }}
                    >
                      {t('up')}
                    </Button>
                    <Button
                      data-control="down"
                      aria-label={t('named', { action: t('down'), name: name })}
                      disabled={busy || index === entries.length - 1}
                      onClick={() => {
                        change(`${id} down`, () => moveEntry(section, id, 'down'));
                      }}
                    >
                      {t('down')}
                    </Button>
                    <Button
                      data-control="show"
                      aria-label={t('named', {
                        action: visible ? t('hide') : t('show'),
                        name: name,
                      })}
                      disabled={busy}
                      onClick={() => {
                        change(`${id} show`, () => showEntry(section, id, !visible));
                      }}
                    >
                      {visible ? t('hide') : t('show')}
                    </Button>
                    <ConfirmButton
                      label={t('delete')}
                      name={name}
                      disabled={busy}
                      onConfirm={() => {
                        change('', () => removeEntry(section, id));
                      }}
                    />
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
};
