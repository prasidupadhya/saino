import {
  Blush,
  BONE,
  BUTTER,
  Earrings,
  INK,
  Jacket,
  MAGENTA,
  MATCHA,
  PINK,
  RED,
  SHOULDERS,
  SmallShirt,
  TEAL,
  Tika,
  YELLOW,
  type Relative
} from './parts.tsx';

const NAVY = '#3d5468';

export const PEERS = {
  man: {
    skin: '#c98758',
    sleeve: MAGENTA,
    rx: 38,
    body: (
      <>
        <path d={SHOULDERS} fill={MAGENTA} />
        <path d="M72 142q18 20 36 0l6 3-6 59H72l-6-59z" fill={BONE} />
        <path d="M66 144l8 60M114 144l-8 60" fill="none" />
      </>
    ),
    hair: (
      <path
        d="M52 88q-8-30 4-42 4-16 26-18 34-8 44 12 10 16 2 48l-6-20q-10-2-16-12-18 12-38 10-12 8-16 22z"
        fill={INK}
      />
    )
  },
  woman: {
    skin: '#d79c70',
    sleeve: MATCHA,
    rx: 36,
    behind: <path d="M50 66q-18 34-9 70 14 10 26-2h46q12 12 26 2 9-36-9-70z" fill={INK} />,
    body: (
      <>
        <path d={SHOULDERS} fill={MATCHA} />
        <path d="M74 142q16 22 32 0l10 3q-26 46-52 0z" fill={BUTTER} />
        <path d="M66 158l-8 46h22l4-32z" fill={BUTTER} />
      </>
    ),
    hair: <path d="M52 98q-12-60 38-62 50 2 38 62-2-30-22-40-12 14-34 16-16 4-20 24z" fill={INK} />,
    over: (
      <>
        <circle cx="54" cy="114" r="5" fill={YELLOW} />
        <circle cx="126" cy="114" r="5" fill={YELLOW} />
        <circle cx="90" cy="70" r="3.5" fill={RED} stroke="none" />
      </>
    )
  },
  dai: {
    skin: '#c07c50',
    sleeve: TEAL,
    rx: 37,
    body: (
      <>
        <Jacket coat={TEAL} shirt={BUTTER} />
        <path d="M66 146l-10 14 14 6M114 146l10 14-14 6" fill={TEAL} />
      </>
    ),
    hair: (
      <path d="M53 88q-8-20 0-36 0-20 22-20 30-16 52 6-4 4-8 5 12 12 8 45l-8-24q-28 6-52-8-8 12-14 32z" fill={INK} />
    )
  },
  /* Still at school: smaller, rounder, cap on. */
  bhai: {
    skin: '#d79c70',
    sleeve: YELLOW,
    rx: 41,
    size: 0.84,
    body: (
      <SmallShirt fill={YELLOW}>
        <path d="M74 148q16 14 32 0" fill="none" stroke={RED} strokeWidth="7" />
        <path d="M90 170l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1z" fill={BONE} strokeWidth="3" />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M50 92q-4-12 0-26l80 0q4 14 0 26l-8-16-10 6-8-8-12 8-10-8-12 8-8-6z" fill={INK} />
        <path d="M48 68q-2-38 42-38t42 38z" fill={RED} />
        <path d="M84 66q32-10 66 2 2 9-8 9-28-7-58-3z" fill={MAGENTA} />
        <circle cx="90" cy="30" r="4" fill={BONE} />
      </>
    )
  },
  didi: {
    skin: '#c98758',
    sleeve: MAGENTA,
    rx: 36,
    behind: <path d="M52 60q-20 36-12 86 14 8 24-2h52q10 10 24 2 8-50-12-86z" fill={INK} />,
    body: (
      <>
        <path d={SHOULDERS} fill={MAGENTA} />
        <path d="M72 142q18 24 36 0l8 3q-26 42-52 0z" fill={YELLOW} />
      </>
    ),
    hair: (
      <>
        <path d="M53 96q-10-58 37-60 47 2 37 60-4-22-14-32-24 6-46 0-10 10-14 32z" fill={INK} />
        <path d="M57 58q33-26 66 0l-3 8q-30-22-60 0z" fill={TEAL} />
      </>
    ),
    over: <Earrings />
  },
  bahini: {
    skin: '#d79c70',
    sleeve: PINK,
    rx: 40,
    size: 0.84,
    behind: (
      <>
        <circle cx="55" cy="38" r="17" fill={INK} />
        <circle cx="125" cy="38" r="17" fill={INK} />
      </>
    ),
    body: (
      <SmallShirt fill={PINK}>
        <path d="M90 194q-18-11-13-20 6-8 13 1 7-9 13-1 5 9-13 20z" fill={RED} strokeWidth="3" />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M50 94q-9-56 40-58 49 2 40 58-2-14-8-24H58q-6 10-8 24z" fill={INK} />
        <path d="M58 52l12 8M122 52l-12 8" fill="none" stroke={YELLOW} strokeWidth="7" />
      </>
    )
  },
  /* Married in: dressed for the wedding. */
  jwain: {
    skin: '#c98758',
    sleeve: NAVY,
    rx: 37,
    body: (
      <>
        <Jacket coat={NAVY} shirt={BONE} />
        <path d="M62 146q2 46 28 48 26-2 28-48" fill="none" strokeWidth="15" />
        <path d="M62 146q2 46 28 48 26-2 28-48" fill="none" stroke={YELLOW} strokeWidth="8" strokeDasharray="1 9" />
      </>
    ),
    hair: (
      <>
        <path d="M52 92q-4-14 2-24h72q6 10 2 24l-6-14H58z" fill={INK} />
        <path d="M52 74l6-36q32-14 68-1l2 37q-38-12-76 0z" fill={BUTTER} />
        <path d="M54 62q36-12 73 0" fill="none" />
        <path d="M66 49l6-6 6 6-6 6zM86 45l6-6 6 6-6 6zM106 47l6-6 6 6-6 6z" fill={RED} stroke="none" />
      </>
    )
  },
  buhari: {
    skin: '#d79c70',
    sleeve: RED,
    rx: 35,
    behind: <path d="M42 152q-12-122 48-124 60 2 48 124z" fill={RED} />,
    body: (
      <>
        <path d={SHOULDERS} fill={RED} />
        <path d="M68 144q22 38 44 0" fill="none" strokeWidth="11" />
        <path d="M68 144q22 38 44 0" fill="none" stroke={MATCHA} strokeWidth="5" />
        <path d="M50 152l-6 52M130 152l6 52" fill="none" stroke={YELLOW} strokeWidth="5" />
      </>
    ),
    hair: (
      <>
        <path d="M54 94q-8-52 36-54 44 2 36 54-6-26-36-38-30 12-36 38z" fill={INK} />
        <path d="M90 42v13" fill="none" stroke={RED} strokeWidth="5" />
        <path d="M43 98q-4-66 47-68 51 2 47 68" fill="none" stroke={YELLOW} strokeWidth="5" />
      </>
    ),
    over: (
      <>
        <Earrings />
        <Tika />
        <circle cx="99" cy="107" r="3.5" fill={YELLOW} strokeWidth="2.5" />
      </>
    )
  }
} satisfies Record<string, Relative>;
