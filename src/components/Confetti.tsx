import type { CSSProperties } from 'react';

const COLORS = ['var(--yellow)', 'var(--pink)', 'var(--matcha)', 'var(--bone)'];

/** Flat paper scraps thrown once from the bottom of the nearest positioned box. */
export function Confetti({ pieces = 14 }: { pieces?: number }) {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => {
        const side = i / (pieces - 1) - 0.5;
        const style = {
          '--x': `${Math.round(side * 260)}px`,
          '--y': `${-90 - ((i * 37) % 70)}px`,
          '--turn': `${(i % 2 ? 1 : -1) * (160 + ((i * 53) % 200))}deg`,
          '--wait': `${(i * 29) % 90}ms`,
          background: COLORS[i % COLORS.length]
        } as CSSProperties;
        return <i key={i} style={style} />;
      })}
    </span>
  );
}
