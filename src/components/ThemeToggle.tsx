import { useSyncExternalStore } from 'react';
import { currentTheme, onThemeChange, setTheme } from '../utils/theme.ts';
import { IconTheme } from './Icons.tsx';

export function ThemeToggle() {
  const dark = useSyncExternalStore(onThemeChange, currentTheme) === 'dark';

  return (
    <button
      type="button"
      className="sound-toggle theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light' : 'Switch to dark'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <IconTheme dark={dark} />
    </button>
  );
}
