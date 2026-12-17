import { useEffect, type RefObject } from 'react';

/** How far a pupil can travel, in drawing units. */
const REACH = 5;

/** Makes a relative glance at the mouse, or at wherever you tap. */
export function useGaze(ref: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function look(event: PointerEvent) {
      const svg = ref.current;
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      // The eyes sit a little above the middle of the drawing.
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height * 0.43);
      const distance = Math.max(Math.hypot(dx, dy), 60);
      svg.style.setProperty('--look-x', `${(dx / distance) * REACH}px`);
      svg.style.setProperty('--look-y', `${(dy / distance) * REACH}px`);
    }

    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('pointerdown', look, { passive: true });
    return () => {
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
    };
  }, [ref]);
}
