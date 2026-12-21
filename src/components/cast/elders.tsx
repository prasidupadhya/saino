import {
  BONE,
  BUTTER,
  Glasses,
  MAGENTA,
  MATCHA,
  RED,
  Sari,
  SHOULDERS,
  SILVER,
  TEAL,
  YELLOW,
  type Relative
} from './parts.tsx';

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
  /* The eldest: dressed as for a blessing. */
  baraju: {
    skin: '#c98f66',
    sleeve: BONE,
    rx: 36,
    size: 0.94,
    body: (
      <>
        <path d={SHOULDERS} fill={BONE} />
        <path d="M34 204v-32c0-18 16-28 38-30l30 62z" fill={BUTTER} />
        <path d="M66 145l30 59" fill="none" stroke={RED} strokeWidth="5" />
      </>
    ),
    hair: (
      <>
        <path d="M54 80q-9 6-7 22 5 6 11 3zM126 80q9 6 7 22-5 6-11 3z" fill={SILVER} />
        <path d="M54 80l6-42q30-15 64-2l3 44q-37-14-73 0z" fill={TEAL} />
        <path d="M56 63q35-12 70-1" fill="none" />
        <path d="M70 48l6-6 6 6-6 6zM90 45l6-6 6 6-6 6zM109 48l6-6 5 6-5 6z" fill={YELLOW} stroke="none" />
        <path
          d="M55 106q-2 32 12 48 8 24 23 38 15-14 23-38 14-16 12-48-9 12-18 8-17-7-34 0-9 4-18-8z"
          fill={SILVER}
        />
        <path d="M80 154q3 14 7 21M100 154q-3 12-6 18" fill="none" strokeWidth="2.5" />
      </>
    ),
    over: (
      <>
        <path d={WRINKLES} fill="none" strokeWidth="2.5" />
        <circle cx="90" cy="79" r="4" fill={RED} stroke="none" />
      </>
    )
  },
  barajyai: {
    skin: '#d79c70',
    sleeve: MAGENTA,
    rx: 35,
    size: 0.94,
    behind: <path d="M38 156q-10-128 52-130 62 2 52 130z" fill={MAGENTA} />,
    body: <Sari blouse={MAGENTA} drape={BONE} trim={YELLOW} />,
    hair: (
      <>
        <path d="M54 92q-6-50 36-52 42 2 36 52-6-26-36-36-30 10-36 36z" fill={SILVER} />
        <path d="M43 98q-4-66 47-68 51 2 47 68" fill="none" stroke={YELLOW} strokeWidth="5" />
      </>
    ),
    over: (
      <>
        <Glasses />
        <path d="M66 115q5 4 10 1M104 116q5 3 10-1" fill="none" strokeWidth="2.5" />
        <circle cx="90" cy="68" r="4" fill={RED} stroke="none" />
      </>
    )
  }
} satisfies Record<string, Relative>;
