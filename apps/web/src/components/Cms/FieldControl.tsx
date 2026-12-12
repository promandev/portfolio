'use client';

import { Button, TextField } from '@portfolio/shared-ui';
import { stackLayers } from '@portfolio/db/types';
import { locales } from '@portfolio/i18n';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { useFieldArray, useFormContext, useFormState, type FieldValues } from 'react-hook-form';
import type { Choice, Field } from '@/cms/fields';
import { variantKeys } from '@/cms/sections';
import { cmsStyles } from './Cms.styles';

type FieldControlProps = { field: Field; prefix?: string; employers: Choice[] };

// The message of a field, translated. Zod gives keys.
const useError = (name: string) => {
  const t = useTranslations('Cms.errors');
  const { control, getFieldState } = useFormContext<FieldValues>();
  const state = useFormState({ control, name });
  const message = getFieldState(name, state).error?.message;
  const known = ['required', 'tooLong', 'url', 'period', 'periodOrder', 'number'] as const;
  const key = known.find((candidate) => candidate === message);
  return message ? t(key ?? 'invalid') : undefined;
};

type TextInputProps = {
  name: string;
  label: string;
  multiline?: boolean;
  inputMode?: 'numeric' | 'url';
};

const TextInput = ({ name, label, ...props }: TextInputProps) => {
  const { register } = useFormContext<FieldValues>();
  const error = useError(name);
  return <TextField {...register(name)} {...props} label={label} error={error} />;
};

const Select = ({ name, label, choices }: { name: string; label: string; choices: Choice[] }) => {
  const id = useId();
  const { register } = useFormContext<FieldValues>();
  const error = useError(name);
  const styles = cmsStyles();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={styles.label()}>
        {label}
      </label>
      <select id={id} {...register(name)} className={styles.select()}>
        {choices.map(({ value, label: text }) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {error && <p className={styles.error()}>{error}</p>}
    </div>
  );
};

const ListFields = ({
  field,
  name,
  employers,
}: {
  field: Extract<Field, { kind: 'list' }>;
  name: string;
  employers: Choice[];
}) => {
  const t = useTranslations('Cms');
  const { control } = useFormContext<FieldValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name });
  const styles = cmsStyles();
  const legend = t(`fields.${field.name}`);

  return (
    <fieldset className={styles.group()}>
      <legend className={styles.legend()}>{legend}</legend>
      {fields.map((item, index) => {
        const position = t('item', { name: legend, number: index + 1 });
        return (
          <fieldset key={item.id} className={styles.group()}>
            <legend className={styles.legend()}>{position}</legend>
            {field.fields.map((inner) => (
              <FieldControl
                key={inner.name}
                field={inner}
                prefix={`${name}.${String(index)}.`}
                employers={employers}
              />
            ))}
            <div className={styles.tools()}>
              <Button
                aria-label={t('named', { action: t('up'), name: position })}
                disabled={index === 0}
                onClick={() => {
                  move(index, index - 1);
                }}
              >
                {t('up')}
              </Button>
              <Button
                aria-label={t('named', { action: t('down'), name: position })}
                disabled={index === fields.length - 1}
                onClick={() => {
                  move(index, index + 1);
                }}
              >
                {t('down')}
              </Button>
              <Button
                aria-label={t('named', { action: t('delete'), name: position })}
                onClick={() => {
                  remove(index);
                }}
              >
                {t('delete')}
              </Button>
            </div>
          </fieldset>
        );
      })}
      <Button
        aria-label={t('named', { action: t('add'), name: legend })}
        onClick={() => {
          append(structuredClone(field.empty));
        }}
      >
        {t('add')}
      </Button>
    </fieldset>
  );
};

export const FieldControl = ({ field, prefix = '', employers }: FieldControlProps) => {
  const t = useTranslations('Cms');
  const { register } = useFormContext<FieldValues>();
  const styles = cmsStyles();
  const name = `${prefix}${field.name}`;

  if (field.kind === 'hidden') return <input type="hidden" {...register(name)} />;
  if (field.kind === 'list') {
    return <ListFields field={field} name={name} employers={employers} />;
  }

  const label = t(`fields.${field.name}`);
  switch (field.kind) {
    case 'localized':
    case 'localizedArea':
      return (
        <div className={styles.pair()}>
          {locales.map((locale) => (
            <TextInput
              key={locale}
              name={`${name}.${locale}`}
              label={t('inLanguage', { label, language: locale.toUpperCase() })}
              multiline={field.kind === 'localizedArea'}
            />
          ))}
        </div>
      );
    case 'period':
      return (
        <div className={styles.pair()}>
          <TextInput name={`${name}.start`} label={t('fields.periodStart')} />
          <TextInput name={`${name}.end`} label={t('fields.periodEnd')} />
        </div>
      );
    case 'checkbox':
      return (
        <label className={styles.check()}>
          <input type="checkbox" {...register(name)} className={styles.box()} />
          {label}
        </label>
      );
    case 'select': {
      const choices = {
        employers: () => [{ value: '', label: t('personal') }, ...employers],
        variants: () => variantKeys.map((value) => ({ value, label: t(`variants.${value}`) })),
        layers: () => stackLayers.map((value) => ({ value, label: t(`layers.${value}`) })),
      };
      return <Select name={name} label={label} choices={choices[field.options]()} />;
    }
    default:
      return (
        <TextInput
          name={name}
          label={label}
          {...(field.kind === 'number' && { inputMode: 'numeric' as const })}
          {...(field.kind === 'url' && { inputMode: 'url' as const })}
        />
      );
  }
};
