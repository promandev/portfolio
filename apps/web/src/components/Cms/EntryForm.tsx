'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@portfolio/shared-ui';
import { useLocale, useTranslations } from 'next-intl';
import { FormProvider, useForm, type FieldValues } from 'react-hook-form';
import type { z } from 'zod';
import { forms, type Choice } from '@/cms/fields';
import { schemas, type SectionKey } from '@/cms/sections';
import { useHydrated } from '@/hooks/useHydrated';
import { getPathname } from '@/i18n/navigation';
import { saveEntry } from '@/server/cms/actions';
import { cmsStyles } from './Cms.styles';
import { FieldControl } from './FieldControl';
import { useCmsAction } from './hooks/useCmsAction';

type EntryFormProps = {
  section: SectionKey;
  // Null for a new entry.
  id: string | null;
  values: FieldValues;
  employers: Choice[];
};

export const EntryForm = ({ section, id, values, employers }: EntryFormProps) => {
  const t = useTranslations('Cms');
  const locale = useLocale();
  const { outcome, running, run } = useCmsAction();
  const styles = cmsStyles();
  const hydrated = useHydrated();
  // The server checks the same schema again, so it is sent what was typed.
  const schema = schemas[section] as unknown as z.ZodType<FieldValues, FieldValues>;
  const form = useForm({
    defaultValues: values,
    resolver: zodResolver(schema, undefined, { raw: true }),
  });

  const submit = form.handleSubmit((input) => {
    run(
      () => saveEntry(section, id, input),
      (result) => {
        // A full load, so that the list and the next new form start fresh.
        if (result.status === 'ok' && id === null) {
          window.location.assign(
            getPathname({
              locale,
              href: { pathname: '/bridge-control/[section]', params: { section } },
            }),
          );
        }
      },
    );
  });

  return (
    <FormProvider {...form}>
      <form
        method="post"
        noValidate
        onSubmit={(event) => void submit(event)}
        className={styles.body()}
      >
        <fieldset disabled={!hydrated} className="contents">
          {forms[section].fields.map((field) => (
            <FieldControl key={field.name} field={field} employers={employers} />
          ))}
          <Button type="submit" tone="primary" disabled={running}>
            {running ? t('saving') : t('save')}
          </Button>
          <p role="status" className={styles.error()}>
            {outcome && t(`outcomes.${outcome}`)}
            {form.formState.submitCount > 0 && !form.formState.isValid && t('outcomes.invalid')}
          </p>
        </fieldset>
      </form>
    </FormProvider>
  );
};
