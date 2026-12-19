/**
 * Light or dark. index.html runs the same check before the first paint, so the page never flashes
 * the other colours. Until someone picks, the phone or computer setting decides.
 */
export type Theme = 'light' | 'dark';

const KEY = 'saino_theme';
const STAGE: Record<Theme, string> = { light: '#a9c4bb', dark: '#172226' };
const dark = () => window.matchMedia('(prefers-color-scheme: dark)');

function saved(): Theme | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', STAGE[theme]);
}

export function setTheme(theme: Theme) {
  apply(theme);
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    // Storage is off: the choice lasts until the page closes.
  }
}

/** Follows the device setting while it changes, unless someone has picked. */
export function followDevice() {
  apply(saved() ?? (dark().matches ? 'dark' : 'light'));
  dark().addEventListener('change', (event) => {
    if (!saved()) apply(event.matches ? 'dark' : 'light');
  });
}
