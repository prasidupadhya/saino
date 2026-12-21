import {
  BONE,
  BUTTER,
  Earrings,
  Glasses,
  GREY,
  INK,
  Jacket,
  MAGENTA,
  MATCHA,
  PINK,
  RED,
  Sari,
  SHOULDERS,
  SILVER,
  TEAL,
  Tika,
  YELLOW,
  type Relative
} from './parts.tsx';

export const PARENTS = {
  ama: {
    skin: '#c98758',
    sleeve: BUTTER,
    rx: 37,
    behind: (
      <>
        <circle cx="54" cy="42" r="20" fill={INK} />
        <circle cx="42" cy="32" r="7" fill={RED} />
      </>
    ),
    body: (
      <>
        <path d={SHOULDERS} fill={BUTTER} />
        <path d="M140 204v-42q-8-13-24-18l-68 60z" fill={MAGENTA} />
        <path d="M122 150l-63 54" fill="none" stroke={YELLOW} strokeWidth="6" />
      </>
    ),
    hair: (
      <path d="M52 94q-8-56 38-58 46 2 38 58-2-27-32-36-34 6-44 36z" fill={INK} />
    ),
    over: (
      <>
        <circle cx="52" cy="112" r="5" fill={YELLOW} />
        <circle cx="128" cy="112" r="5" fill={YELLOW} />
      </>
    )
  },
  maiju: {
    skin: '#d79c70',
    sleeve: RED,
    rx: 35,
    behind: (
      <path
        d="M50 70q-18 34-12 78 18 12 30-2h44q14 14 30 2 6-44-12-78z"
        fill={INK}
      />
    ),
    body: (
      <>
        <path d={SHOULDERS} fill={RED} />
        <path d="M70 142q20 26 40 0l10 4q-28 46-60 0z" fill={PINK} />
        <path d="M110 160l12 44h-22l-4-38z" fill={PINK} />
      </>
    ),
    hair: (
      <>
        <path d="M53 98q-12-60 37-62 49 2 37 62-1-32-18-42-38 2-56 42z" fill={INK} />
        <path d="M54 54q0-9 9-10l20-3q8 0 7 8-2 15-16 16-15 1-20-11zM96 45q0-8 8-7l18 4q8 3 6 11-5 12-18 9-13-3-14-17z" fill={TEAL} />
      </>
    ),
    over: (
      <>
        <circle cx="55" cy="119" r="8" fill="none" stroke={INK} strokeWidth="9" />
        <circle cx="55" cy="119" r="8" fill="none" stroke={YELLOW} />
        <circle cx="125" cy="119" r="8" fill="none" stroke={INK} strokeWidth="9" />
        <circle cx="125" cy="119" r="8" fill="none" stroke={YELLOW} />
      </>
    )
  },
  mama: {
    skin: '#c07c50',
    sleeve: MATCHA,
    rx: 38,
    body: (
      <>
        <path d={SHOULDERS} fill={MATCHA} />
        <path d="M74 140l16 20 16-20 10 4-12 26-14-10-14 10-12-26z" fill={BONE} />
        <path d="M90 162v42" fill="none" />
        <circle cx="99" cy="186" r="2.5" fill={INK} stroke="none" />
      </>
    ),
    hair: (
      <path
        d="M52 88q-9-34 8-46 24-20 56-5 22 12 12 51l-7-20q-28 4-50-9-8 14-19 29z"
        fill={INK}
      />
    ),
    over: (
      <path d="M90 110q-14-5-24 8 14 5 24-1 10 6 24 1-10-13-24-8z" fill={INK} />
    )
  },
  buba: {
    skin: '#c98758',
    sleeve: TEAL,
    rx: 38,
    body: (
      <>
        <Jacket coat={TEAL} shirt={BONE} />
        <path d="M84 156h12l-3 8 6 40H81l6-40z" fill={MAGENTA} />
      </>
    ),
    hair: (
      <>
        <path d="M51 92q-6-44 12-52 30-16 56 2 16 12 10 50l-7-22q-34 2-52-16-6 20-19 38z" fill={INK} />
        <path d="M51 92q-3-14 0-24l9 4q-4 10-9 20zM129 92q3-14 0-24l-9 4q4 10 9 20z" fill={SILVER} stroke="none" />
      </>
    ),
    over: <path d="M68 117q8-9 22-6 14-3 22 6-12 1-22-1-10 2-22 1z" fill={INK} />
  },
  thulobuba: {
    skin: '#c07c50',
    sleeve: BUTTER,
    rx: 39,
    body: (
      <>
        <path d={SHOULDERS} fill={BUTTER} />
        <path d="M58 204v-60l14-2 18 32 18-32 14 2v60z" fill={RED} />
        <path d="M90 174v30" fill="none" />
      </>
    ),
    hair: (
      <path d="M52 70q-9 4-8 26 4 6 9 4 4-14 5-28zM128 70q9 4 8 26-4 6-9 4-4-14-5-28z" fill={GREY} />
    ),
    over: (
      <>
        <path d="M76 56q8-4 14-3M74 65q14-5 30-1" fill="none" strokeWidth="2.5" />
        <Glasses />
        <path d="M66 118q8-11 24-7 16-4 24 7-12 3-24-1-12 4-24 1z" fill={GREY} />
      </>
    )
  },
  kaka: {
    skin: '#d79c70',
    sleeve: YELLOW,
    rx: 37,
    body: (
      <>
        <path d={SHOULDERS} fill={YELLOW} />
        <path d="M72 142l18 22 18-22 8 6-12 24-14-8-14 8-12-24z" fill={BONE} />
        <path d="M90 164v20" fill="none" />
      </>
    ),
    hair: (
      <>
        <path d="M52 86q-12-28 6-42-2-14 18-12 14-12 30-2 18-2 18 14 14 12 4 42l-8-18q-10 2-16-8-10 10-22 2-8 10-20 4-6 8-10 20z" fill={INK} />
        <path d="M80 140q10-5 20 0-2 13-10 13t-10-13z" fill={INK} />
      </>
    )
  },
  thuliama: {
    skin: '#c98758',
    sleeve: PINK,
    rx: 38,
    behind: <circle cx="90" cy="30" r="17" fill={GREY} />,
    body: <Sari blouse={PINK} drape={TEAL} trim={YELLOW} />,
    hair: (
      <>
        <path d="M51 94q-8-56 39-58 47 2 39 58-4-26-39-36-35 10-39 36z" fill={GREY} />
        <path d="M84 40q-20 6-26 28M96 40q20 6 26 28" fill="none" stroke={SILVER} />
      </>
    ),
    over: (
      <>
        <Glasses />
        <Earrings />
        <circle cx="90" cy="68" r="4" fill={RED} stroke="none" />
      </>
    )
  },
  saniama: {
    skin: '#d79c70',
    sleeve: TEAL,
    rx: 36,
    behind: (
      <>
        <path d="M118 42q42-4 38 44-2 34-16 44-10-8-6-30 2-30-20-40z" fill={INK} />
        <path d="M124 44l14 12" fill="none" stroke={RED} strokeWidth="9" />
      </>
    ),
    body: (
      <>
        <path d={SHOULDERS} fill={TEAL} />
        <path d="M74 142q16 30 32 0l5 3q-21 48-42 0z" fill={PINK} />
        <path d="M90 180v24" fill="none" stroke={PINK} strokeWidth="6" />
      </>
    ),
    hair: <path d="M53 94q-10-56 37-58 48 2 37 58-4-24-20-36-30 0-42 12-8 8-12 24z" fill={INK} />,
    over: (
      <>
        <Earrings fill={MATCHA} />
        <Tika />
      </>
    )
  }
} satisfies Record<string, Relative>;
