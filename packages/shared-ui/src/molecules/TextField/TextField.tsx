import { useId } from 'react';
import { textFieldStyles } from './TextField.styles';
import type { TextFieldProps } from './TextField.types';

export const TextField = ({
  label,
  error,
  multiline,
  className,
  type,
  ...props
}: TextFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;
  const styles = textFieldStyles();
  const control = {
    id,
    className: styles.control(),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  };

  return (
    <div className={styles.field({ className })}>
      <label htmlFor={id} className={styles.label()}>
        {label}
      </label>
      {multiline ? (
        <textarea rows={5} {...props} {...control} />
      ) : (
        <input type={type} {...props} {...control} />
      )}
      {error && (
        <p id={errorId} className={styles.error()}>
          {error}
        </p>
      )}
    </div>
  );
};
