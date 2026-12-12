import type { InputHTMLAttributes } from 'react';

// Only what an input and a text area understand alike, plus the input type.
export type TextFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'name' | 'type' | 'autoComplete' | 'required' | 'maxLength' | 'defaultValue'
> & {
  label: string;
  error?: string;
  multiline?: boolean;
  className?: string;
};
