import {
  Blush,
  BONE,
  BUTTER,
  INK,
  MAGENTA,
  MATCHA,
  PINK,
  RED,
  SmallShirt,
  TEAL,
  YELLOW,
  type Relative
} from './parts.tsx';

export const KIDS = {
  bhanja: {
    size: 0.86,
    skin: '#d79c70',
    sleeve: RED,
    rx: 41,
    body: (
      <>
        <path d="M44 204v-30c0-16 14-24 30-26h32c16 2 30 10 30 26v30z" fill={RED} />
        <path d="M45 182h90M44 198h92" stroke={BONE} strokeWidth="7" strokeLinecap="butt" />
        <path d="M44 204v-30c0-16 14-24 30-26h32c16 2 30 10 30 26v30" fill="none" />
      </>
    ),
    hair: (
      <path
        d="M49 88q-5-22 6-33l-8-12 17 2 2-17 14 12 11-17 8 17 16-9-1 16 17 1-9 13q10 11 8 27-9-18-22-23l-6 8-10-10-9 10-9-10q-19 8-25 25z"
        fill={INK}
      />
    )
  },
  bhanji: {
    size: 0.86,
    skin: '#c98758',
    sleeve: YELLOW,
    rx: 40,
    behind: (
      <>
        <path d="M46 84q-32 6-22 42 4 14 16 12 12-4 8-18-2-12 8-16zM134 84q32 6 22 42-4 14-16 12-12-4-8-18 2-12-8-16z" fill={INK} />
      </>
    ),
    body: (
      <>
        <path d="M44 204v-30c0-16 14-24 30-26h32c16 2 30 10 30 26v30z" fill={YELLOW} />
        <path d="M70 148q20 22 40 0l-4 22-16-8-16 8z" fill={BONE} />
      </>
    ),
    hair: (
      <path d="M50 94q-9-56 40-57 49 1 40 57-6-26-26-32H76q-20 6-26 32z" fill={INK} />
    ),
    over: (
      <path d="M40 92l-17-11v21zM40 92l11-13 4 17zM140 92l17-11v21zM140 92l-11-13-4 17z" fill={RED} />
    )
  },
  chhora: {
    skin: '#c98758',
    sleeve: BONE,
    rx: 41,
    size: 0.8,
    body: (
      <SmallShirt fill={BONE}>
        <path d="M58 204v-26h64v26z" fill={TEAL} />
        <path d="M64 178l4-30M116 178l-4-30" fill="none" strokeWidth="12" />
        <path d="M64 178l4-30M116 178l-4-30" fill="none" stroke={TEAL} strokeWidth="6" />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M48 94q-10-58 42-60 52 2 42 60l-6-20q-36 8-72 0z" fill={INK} />
      </>
    )
  },
  chhori: {
    skin: '#d79c70',
    sleeve: MATCHA,
    rx: 40,
    size: 0.8,
    behind: <path d="M46 68q-12 26-6 60 8 8 18 4h64q10 4 18-4 6-34-6-60z" fill={INK} />,
    body: (
      <SmallShirt fill={MATCHA}>
        <path d="M70 148q-2 12 10 12 4 4 10 0 6 4 10 0 12 0 10-12z" fill={BONE} />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M49 96q-9-58 41-60 50 2 41 60l-7-22q-34 6-68 0z" fill={INK} />
        <path d="M112 44l-16-10v20zM112 44l16-10v20z" fill={MAGENTA} />
        <circle cx="112" cy="44" r="4" fill={MAGENTA} />
      </>
    )
  },
  nati: {
    skin: '#d79c70',
    sleeve: BUTTER,
    rx: 43,
    size: 0.7,
    body: (
      <SmallShirt fill={BUTTER}>
        <path d="M68 148q-2 38 22 38t22-38q-22 12-44 0z" fill={BONE} />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M90 46q-18-4-12-18 10-12 20-2 6 12-7 12" fill="none" strokeWidth="6" />
      </>
    )
  },
  natini: {
    skin: '#c98758',
    sleeve: PINK,
    rx: 43,
    size: 0.7,
    behind: <path d="M88 46q-26-8-20-32 14 0 21 12 4-16 18-20 10 22-12 40z" fill={INK} />,
    body: (
      <SmallShirt fill={PINK}>
        <path d="M68 148q-2 38 22 38t22-38q-22 12-44 0z" fill={YELLOW} />
      </SmallShirt>
    ),
    hair: (
      <>
        <Blush />
        <path d="M52 72q8-32 38-32t38 32q-18-16-38-18-20 2-38 18z" fill={INK} />
        <path d="M80 42h20" fill="none" stroke={RED} strokeWidth="8" />
      </>
    )
  }
} satisfies Record<string, Relative>;
