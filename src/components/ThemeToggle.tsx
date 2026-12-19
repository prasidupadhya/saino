import { useState } from 'react';
import { currentTheme, setTheme } from '../utils/theme.ts';
import { IconTheme } from './Icons.tsx';

export function ThemeToggle() {
  const [theme, setState] = useState(currentTheme);
  const dark = theme === 'dark';

  function toggle() {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    setState(next);
  }

  return (
    <button
      type="button"
      className="sound-toggle theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light' : 'Switch to dark'}
      onClick={toggle}
    >
      <IconTheme dark={dark} />
    </button>
  );
}
