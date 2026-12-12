import type { InputHTMLAttributes, Ref, TextareaHTMLAttributes } from 'react';

type Control = HTMLInputElement & HTMLTextAreaElement;

// Only what an input and a text area understand alike, plus the input type.
export type TextFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  | 'name'
  | 'type'
  | 'autoComplete'
  | 'required'
  | 'maxLength'
  | 'defaultValue'
  | 'inputMode'
  | 'enterKeyHint'
> &
  Pick<TextareaHTMLAttributes<Control>, 'onChange' | 'onBlur'> & {
    ref?: Ref<Control>;
    label: string;
    error?: string;
    multiline?: boolean;
    className?: string;
  };
