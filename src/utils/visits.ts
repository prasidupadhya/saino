const HOME = 'nepalisaino.vercel.app';

/** The page alone. What was typed, and which relative was looked up, never goes along. */
export function pageOnly(url: string): string {
  const { origin, pathname } = new URL(url);
  return origin + pathname;
}

/** Counts page visits with Vercel Web Analytics, on the real site only. It sets no cookies. */
export function countVisits() {
  if (location.hostname !== HOME || navigator.webdriver) return;
  const waiting: unknown[] = [];
  // Vercel's script reads this list before it sends anything, so the address is always cut first.
  Object.assign(window, {
    vaq: waiting,
    va: (...args: unknown[]) => waiting.push(args)
  });
  waiting.push(['beforeSend', (event: { url: string }) => ({ ...event, url: pageOnly(event.url) })]);
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.defer = true;
  document.head.append(script);
}
