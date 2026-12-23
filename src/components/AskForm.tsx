import { useId, useState, type FormEvent } from 'react';
import { IconArrowUp } from './Icons.tsx';

/** One line to type a relative into, in any words. */
export function AskForm({
  onAsk,
  hint = 'my mother’s brother’s wife'
}: {
  onAsk: (question: string) => void;
  hint?: string;
}) {
  const [text, setText] = useState('');
  const id = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = text.trim();
    if (question === '') {
      event.currentTarget.querySelector('input')?.focus();
      return;
    }
    setText('');
    onAsk(question);
  }

  return (
    <form className="ask-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor={id}>
        Who are they to you?
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={200}
        enterKeyHint="send"
        placeholder={hint}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" className="ask-send" aria-label="Ask">
        <IconArrowUp />
      </button>
    </form>
  );
}
