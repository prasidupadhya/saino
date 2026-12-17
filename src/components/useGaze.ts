import { useEffect, type RefObject } from 'react';

/** How far a pupil can travel, in drawing units. */
const REACH = 5;

/* One listener for the whole page, at most one update per frame, however many relatives there are. */
const watchers = new Set<SVGSVGElement>();
let point = { x: 0, y: 0 };
let frame = 0;

function look() {
  frame = 0;
  // Read every position first, then write, so the browser lays out once.
  const moves = [...watchers].flatMap((svg) => {
    const box = svg.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return [];
    // The eyes sit a little above the middle of the drawing.
    const dx = point.x - (box.left + box.width / 2);
    const dy = point.y - (box.top + box.height * 0.43);
    const scale = REACH / Math.max(Math.hypot(dx, dy), 60);
    return [{ svg, x: dx * scale, y: dy * scale }];
  });
  for (const { svg, x, y } of moves) {
    svg.style.setProperty('--look-x', `${x.toFixed(1)}px`);
    svg.style.setProperty('--look-y', `${y.toFixed(1)}px`);
  }
}

function onPointer(event: PointerEvent) {
  point = { x: event.clientX, y: event.clientY };
  frame ||= requestAnimationFrame(look);
}

/** Makes a relative glance at the mouse, or at wherever you tap. */
export function useGaze(ref: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (watchers.size === 0) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerdown', onPointer, { passive: true });
    }
    watchers.add(svg);
    return () => {
      watchers.delete(svg);
      if (watchers.size > 0) return;
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [ref]);
}
