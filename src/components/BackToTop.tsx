import { useEffect, useState } from 'react';
import { IconArrowUp } from './Icons.tsx';

/** Shows once the page is scrolled more than a screen down. */
export function BackToTop() {
  const [far, setFar] = useState(false);

  useEffect(() => {
    const check = () => setFar(window.scrollY > window.innerHeight);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  if (!far) return null;

  function goUp() {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // This button goes away at the top, so the keyboard carries on from the first link.
    document.querySelector<HTMLElement>('.brand-mark')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  }

  return (
    <button type="button" className="back-to-top" aria-label="Back to top" onClick={goUp}>
      <IconArrowUp />
    </button>
  );
}
