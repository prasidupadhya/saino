import type { ReactNode } from 'react';

export const INK = '#1d1b16';
export const BONE = '#fbf5e6';
export const YELLOW = '#f6c94a';
export const BUTTER = '#f7d78f';
export const PINK = '#f3b7a5';
export const MATCHA = '#c9d68f';
export const MAGENTA = '#b84a62';
export const RED = '#c4432b';
export const TEAL = '#4f8a83';
export const SILVER = '#e2ddd0';
export const GREY = '#8d877b';

export interface Relative {
  skin: string;
  sleeve: string;
  /** Head half-width, so ears and cheeks follow the face. */
  rx: number;
  /** Children are smaller than grown-ups. 1 when left out. */
  size?: number;
  behind?: ReactNode;
  body: ReactNode;
  /** Under the eyes and mouth, so beards and blushes go here too. */
  hair: ReactNode;
  over?: ReactNode;
}

export const SHOULDERS = 'M34 204V172c0-18 16-28 38-30h36c22 2 38 12 38 30v32z';
const SMALL_SHOULDERS = 'M44 204v-30c0-16 14-24 30-26h32c16 2 30 10 30 26v30z';

/** A sari: blouse, the drape over one shoulder, and its border. */
export function Sari({ blouse, drape, trim }: { blouse: string; drape: string; trim: string }) {
  return (
    <>
      <path d={SHOULDERS} fill={blouse} />
      <path d="M40 204v-42q8-13 24-18l68 60z" fill={drape} />
      <path d="M58 150l63 54" fill="none" stroke={trim} strokeWidth="6" />
    </>
  );
}

/** An open jacket over a shirt. */
export function Jacket({ coat, shirt }: { coat: string; shirt: string }) {
  return (
    <>
      <path d={SHOULDERS} fill={coat} />
      <path d="M70 142q20 22 40 0l4 4-8 58H74l-8-58z" fill={shirt} />
    </>
  );
}

export function SmallShirt({ fill, children }: { fill: string; children?: ReactNode }) {
  return (
    <>
      <path d={SMALL_SHOULDERS} fill={fill} />
      {children}
    </>
  );
}

export function Blush() {
  return (
    <>
      <circle cx="61" cy="113" r="7" fill={PINK} stroke="none" />
      <circle cx="119" cy="113" r="7" fill={PINK} stroke="none" />
    </>
  );
}

export function Glasses() {
  return (
    <>
      <circle cx="72" cy="90" r="17" fill="none" />
      <circle cx="108" cy="90" r="17" fill="none" />
    </>
  );
}

export function Earrings({ fill = YELLOW }: { fill?: string }) {
  return (
    <>
      <circle cx="53" cy="113" r="5" fill={fill} />
      <circle cx="127" cy="113" r="5" fill={fill} />
    </>
  );
}

export function Tika() {
  return <circle cx="90" cy="70" r="3.5" fill={RED} stroke="none" />;
}
