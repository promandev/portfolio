import { useId, type RefObject, type SyntheticEvent } from 'react';
import { Button } from '../../atoms/Button';
import { TextField } from '../../molecules/TextField';
import { useConsolePanel } from './hooks/useConsolePanel';
import { queryConsoleStyles } from './QueryConsole.styles';
import type { QueryConsoleProps } from './QueryConsole.types';

type ConsolePanelProps = QueryConsoleProps & { toggle: RefObject<HTMLButtonElement | null> };

export const ConsolePanel = ({
  toggle,
  onClose,
  onAsk,
  ready,
  entries,
  commands,
  intro,
  notice,
  title,
  closeLabel,
  logLabel,
  commandsLabel,
  inputLabel,
  sendLabel,
}: ConsolePanelProps) => {
  const titleId = useId();
  const { panel, log } = useConsolePanel(toggle, onClose, entries.length);
  const styles = queryConsoleStyles();

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const question = new FormData(form).get('question');
    if (!ready || typeof question !== 'string' || !question.trim()) return;
    onAsk(question.trim());
    form.reset();
  };

  return (
    <dialog ref={panel} aria-labelledby={titleId} className={styles.panel()}>
      <div className={styles.header()}>
        <h2 id={titleId} className={styles.title()}>
          {title}
        </h2>
        <Button className={styles.close()} onClick={onClose}>
          {closeLabel}
        </Button>
      </div>
      <div ref={log} role="log" aria-label={logLabel} tabIndex={0} className={styles.log()}>
        <p className={styles.intro()}>{intro}</p>
        {entries.map(({ id, question, answer }) => (
          <div key={id} data-entry="" className={styles.entry()}>
            <p className={styles.question()}>{question}</p>
            {answer}
          </div>
        ))}
        {notice}
      </div>
      <div role="group" aria-label={commandsLabel} className={styles.commands()}>
        {commands.map(({ key, label }) => (
          <Button
            key={key}
            disabled={!ready}
            className={styles.command()}
            onClick={() => {
              onAsk(label);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <form onSubmit={submit} className={styles.form()}>
        <TextField
          name="question"
          label={inputLabel}
          autoComplete="off"
          enterKeyHint="send"
          className={styles.field()}
        />
        <Button type="submit" disabled={!ready} className={styles.send()}>
          {sendLabel}
        </Button>
      </form>
    </dialog>
  );
};
