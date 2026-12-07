import { useId, useState, type FormEvent } from 'react';
import { Action } from '../QuestElements';

type AnswerProps = {
  label: string;
  button: string;
  error: string;
  validate: (input: string) => boolean;
  onSuccess: () => void;
  numeric?: boolean;
};

export function AnswerForm({ label, button, error, validate, onSuccess, numeric }: AnswerProps) {
  const id = useId();
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (validate(value)) onSuccess();
    else setWrong(true);
  }

  return (
    <form className="answer-form" onSubmit={submit}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input id={id} className={numeric ? 'code-input m-input' : 'm-input'} value={value}
        autoFocus inputMode={numeric ? 'numeric' : 'text'} autoComplete="off" spellCheck={false}
        autoCapitalize={numeric ? 'off' : 'words'} aria-invalid={wrong || undefined}
        aria-describedby={wrong ? `${id}-error` : undefined} onChange={event => {
          const input = event.target.value;
          setValue(numeric ? input.replace(/\D/g, '').slice(0, 4) : input);
          setWrong(false);
        }} />
      <Action type="submit">{button}</Action>
      {wrong && <p className="error-text" id={`${id}-error`} role="alert">{error}</p>}
    </form>
  );
}

export function CodeClue({ word, code, onSuccess }: { word: string; code: string; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="clue">
      <h1 id="screen-title" tabIndex={-1}>{word}</h1>
      {open ? (
        <AnswerForm label="Четырёхзначный код" button="Проверить код" error="Неверный код"
          numeric validate={input => input === code} onSuccess={onSuccess} />
      ) : <Action onClick={() => setOpen(true)}>Ввести код</Action>}
    </div>
  );
}
