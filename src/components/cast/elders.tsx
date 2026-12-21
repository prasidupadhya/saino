import {
  BONE,
  BUTTER,
  MAGENTA,
  MATCHA,
  RED,
  SHOULDERS,
  SILVER,
  TEAL,
  YELLOW,
  type Relative
} from './parts.tsx';

const MIST = '#d9e8e3';
const SHEET = '#f2f6f1';
const GHOST_TOPI = '#c7a3ae';

const SOCKETS = (
  <path
    d="M56 91a16 18 0 0 1 32 0 16 18 0 0 1-32 0zM92 91a16 18 0 0 1 32 0 16 18 0 0 1-32 0z"
    fill="#7f9c97"
    stroke="none"
  />
);

/** Great-grandparents: small, stooped and full of lines. */
const WRINKLES = 'M60 109q9 6 18 1M102 110q9 5 18-1';

export const ELDERS = {
  hajurbuba: {
    skin: '#cf9064',
    sleeve: BONE,
    rx: 37,
    body: (
      <>
        <path d={SHOULDERS} fill={BONE} />
        <path d="M54 204v-57l18-5 18 36 18-36 18 5v57z" fill={TEAL} />
        <path d="M90 178v26" fill="none" />
      </>
    ),
    hair: (
      <>
        <path d="M53 84q-9 4-8 18 5 5 10 3zM127 84q9 4 8 18-5 5-10 3z" fill={SILVER} />
        <path d="M51 80l7-44q32-16 70-2l1 46q-39-15-78 0z" fill={MAGENTA} />
        <path d="M54 63q36-13 75-1" fill="none" />
        <path
          d="M68 48l7-7 7 6-7 7zM90 44l7-7 7 7-7 7zM111 47l6-7 6 8-6 7z"
          fill={YELLOW}
          stroke="none"
        />
      </>
    ),
    over: (
      <path
        d="M90 112q-9-7-19-1-7 5-14 1 3 15 18 14 10-1 15-6 5 5 15 6 15 1 18-14-7 4-14-1-10-6-19 1z"
        fill={SILVER}
      />
    )
  },
  hajurama: {
    skin: '#d79c70',
    sleeve: MATCHA,
    rx: 38,
    behind: <circle cx="126" cy="46" r="19" fill={SILVER} />,
    body: (
      <>
        <path d={SHOULDERS} fill={MATCHA} />
        <path d="M40 204v-42q8-13 24-18l68 60z" fill={RED} />
        <path d="M58 150l63 54" fill="none" stroke={BUTTER} strokeWidth="6" />
      </>
    ),
    hair: (
      <path
        d="M52 92q-8-52 38-54 46 2 38 54-4-24-38-32-34 8-38 32z"
        fill={SILVER}
      />
    ),
    over: (
      <>
        <circle cx="72" cy="90" r="17" fill="none" />
        <circle cx="108" cy="90" r="17" fill="none" />
      </>
    )
  },
  jijububa: {
    skin: '#bd8359',
    sleeve: BONE,
    rx: 35,
    size: 0.92,
    body: (
      <>
        <path d={SHOULDERS} fill={BONE} />
        <path d="M34 204v-32c0-18 16-28 38-30l-14 62zM146 204v-32c0-18-16-28-38-30l14 62z" fill={MAGENTA} />
      </>
    ),
    hair: (
      <>
        <path d="M56 78q-15 2-14 20 2 10 12 10 3-14 2-30zM124 78q15 2 14 20-2 10-12 10-3-14-2-30z" fill={SILVER} />
        <path
          d="M55 104q-3 32 10 48 9 20 25 32 16-12 25-32 13-16 10-48-9 12-18 8-17-7-34 0-9 4-18-8z"
          fill={SILVER}
        />
        <path d="M80 152q3 12 8 18M101 152q-3 10-7 15" fill="none" strokeWidth="2.5" />
      </>
    ),
    over: (
      <>
        <path d="M74 60q16-5 32 0M70 69q20-6 40 0" fill="none" strokeWidth="2.5" />
        <path d={WRINKLES} fill="none" strokeWidth="2.5" />
        <path d="M54 82q12-17 32-4-14-1-32 4zM126 82q-12-17-32-4 14-1 32 4z" fill={SILVER} strokeWidth="3" />
      </>
    )
  },
  jijuama: {
    skin: '#c98f66',
    sleeve: TEAL,
    rx: 34,
    size: 0.92,
    behind: <path d="M38 156q-10-128 52-130 62 2 52 130z" fill={TEAL} />,
    body: (
      <>
        <path d={SHOULDERS} fill={TEAL} />
        <path d="M66 144q24 26 48 0l8 60H58z" fill={BUTTER} />
      </>
    ),
    hair: <path d="M54 92q-6-50 36-52 42 2 36 52-6-26-36-36-30 10-36 36z" fill={SILVER} />,
    over: (
      <>
        <path d="M78 66q12-3 24 0" fill="none" strokeWidth="2.5" />
        <path d={WRINKLES} fill="none" strokeWidth="2.5" />
        <path d="M70 122q-4 5-3 10M110 122q4 5 3 10" fill="none" strokeWidth="2.5" />
        <circle cx="98" cy="107" r="3.5" fill={YELLOW} strokeWidth="2.5" />
      </>
    )
  },
  /* Older than anyone alive: a friendly bhoot. */
  bhoot: {
    skin: MIST,
    sleeve: SHEET,
    rx: 36,
    body: (
      <>
        <path d={SHOULDERS} fill={SHEET} />
        <path d="M56 204v-12M78 204v-18M102 204v-18M124 204v-12" fill="none" strokeWidth="2.5" />
      </>
    ),
    hair: (
      <>
        <path d="M54 78l6-38q30-14 62-2l4 40q-36-14-72 0z" fill={GHOST_TOPI} />
        <path d="M56 62q34-12 68-1" fill="none" />
        {SOCKETS}
        <path d="M56 108q0 32 14 46l6-8 6 24 9-12 8 14 5-24 8 6q12-16 12-46-8 10-17 7-17-6-34 0-9 3-17-7z" fill={SHEET} />
      </>
    )
  },
  bhootni: {
    skin: MIST,
    sleeve: SHEET,
    rx: 35,
    behind: (
      <path d="M50 58q-26 40-18 112l12-10 6 16 12-12h56l12 12 6-16 12 10q8-72-18-112z" fill={SILVER} />
    ),
    body: (
      <>
        <path d={SHOULDERS} fill={SHEET} />
        <path d="M56 204v-12M78 204v-18M102 204v-18M124 204v-12" fill="none" strokeWidth="2.5" />
      </>
    ),
    hair: (
      <>
        {SOCKETS}
        <path d="M53 100q-10-62 37-64 47 2 37 64-3-28-35-46-32 12-39 46z" fill={SILVER} />
      </>
    )
  }
} satisfies Record<string, Relative>;
