import { memo, useRef, type ReactNode } from 'react';
import { useGaze } from './useGaze.ts';

export type MascotWho =
  | 'man'
  | 'woman'
  | 'hajurbuba'
  | 'hajurama'
  | 'ama'
  | 'maiju'
  | 'mama'
  | 'bhanja'
  | 'bhanji';
export type MascotMood = 'idle' | 'happy' | 'oops' | 'cheer' | 'namaste';

interface MascotProps {
  who: MascotWho;
  mood?: MascotMood;
  className?: string;
}

const INK = '#1d1b16';
const BONE = '#fbf5e6';
const YELLOW = '#f6c94a';
const BUTTER = '#f7d78f';
const PINK = '#f3b7a5';
const MATCHA = '#c9d68f';
const MAGENTA = '#b84a62';
const RED = '#c4432b';
const TEAL = '#4f8a83';
const SILVER = '#e2ddd0';

interface Relative {
  skin: string;
  sleeve: string;
  /** Head half-width, so ears and cheeks follow the face. */
  rx: number;
  behind?: ReactNode;
  body: ReactNode;
  hair: ReactNode;
  over?: ReactNode;
}

const SHOULDERS = 'M34 204V172c0-18 16-28 38-30h36c22 2 38 12 38 30v32z';

/* Every relative is cut flat at the bottom, so they can lean on any top edge. */
const CAST: Record<MascotWho, Relative> = {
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
  bhanja: {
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
  }
};

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer' || mood === 'namaste') {
    return <path d="M61 94q11-17 22 0M97 94q11-17 22 0" fill="none" strokeWidth="5" />;
  }
  // idle looks sideways, happy looks at you, oops looks away and up
  const [dx, dy] = mood === 'idle' ? [4, 2] : mood === 'oops' ? [-4, -4] : [0, 0];
  return (
    <>
      <g className="m-eyes">
        <ellipse cx="72" cy="90" rx="11" ry="13" fill={BONE} />
        <ellipse cx="108" cy="90" rx="11" ry="13" fill={BONE} />
        <g
          className="m-pupils"
          style={{ transform: `translate(var(--look-x, ${dx}px), var(--look-y, ${dy}px))` }}
        >
          <circle cx="72" cy="91" r="5.5" fill={INK} stroke="none" />
          <circle cx="108" cy="91" r="5.5" fill={INK} stroke="none" />
        </g>
      </g>
      {mood === 'idle' ? (
        <path
          className="m-brows"
          d="M60 84q12-5 24 0M96 84q12-5 24 0"
          fill="none"
          strokeWidth="5"
        />
      ) : null}
      {mood === 'oops' ? (
        <path d="M60 74l17-7M120 74l-17-7" fill="none" strokeWidth="5" />
      ) : null}
    </>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  if (mood === 'idle') return <path d="M76 121q16 10 28-3" fill="none" />;
  if (mood === 'oops') return <path d="M74 126q8-9 16-2t16-3" fill="none" />;
  if (mood === 'namaste') return <path d="M76 120q14 11 28 0" fill="none" />;
  return (
    <g className="m-mouth">
      <path d="M71 116q19 6 38 0 0 22-19 22t-19-22z" fill={INK} />
      <path d="M80 133q10-9 20 0-10 8-20 0z" fill={RED} stroke="none" />
    </g>
  );
}

/* An arm is one thick line drawn twice, ink then sleeve, ending in a fist or open hand. */
function Arm({
  side,
  d,
  hand: [x, y, turn],
  skin,
  sleeve
}: {
  side: 'left' | 'right';
  d: string;
  hand: [number, number, number];
  skin: string;
  sleeve: string;
}) {
  return (
    <g className={`m-arm m-arm-${side}`}>
      <path d={d} fill="none" strokeWidth="30" strokeLinecap="butt" />
      <path d={d} fill="none" stroke={sleeve} strokeWidth="22" strokeLinecap="square" />
      <g className="m-hand">
        <path
          transform={`translate(${x} ${y}) rotate(${turn})`}
          d="M-11 8v-14q-9-5-8-11 5-4 12 4l-1-13q4-6 8 0l1 8 1-10q5-5 8 0l0 11 3-7q5-4 7 1l-2 22q-2 10-12 11-12 0-17-2z"
          fill={skin}
        />
      </g>
    </g>
  );
}

/** Namaste: both forearms come in from the elbows, palms pressed together under the chin. */
function Namaste({ skin, sleeve }: { skin: string; sleeve: string }) {
  const arms = 'M44 202Q54 186 82 184M136 202Q126 186 98 184';
  return (
    <g className="m-namaste">
      <path d={arms} fill="none" strokeWidth="30" strokeLinecap="butt" />
      <path d={arms} fill="none" stroke={sleeve} strokeWidth="22" strokeLinecap="square" />
      <path
        d="M90 196c-9 0-13-5-13-12 0-10 4-20 8-27 2-4 4-6 5-6s3 2 5 6c4 7 8 17 8 27 0 7-4 12-13 12z"
        fill={skin}
      />
      <path d="M90 155v37" fill="none" strokeWidth="2.5" />
    </g>
  );
}

/**
 * A relative, drawn from the waist up. The m- groups are the joints that motion.css moves:
 * rise (whole figure), act (bounce), arm, hand, head, back (hair behind), eyes, pupils, mouth.
 * Decorative, so always pair it with real text.
 */
export const Mascot = memo(function Mascot({ who, mood = 'idle', className }: MascotProps) {
  const { skin, sleeve, rx, behind, body, hair, over } = CAST[who];
  const ref = useRef<SVGSVGElement>(null);
  useGaze(ref);
  const left = {
    side: 'left' as const,
    d: 'M50 182Q26 172 25 138', hand: [26, 126, -8] as [number, number, number] };
  const right = {
    side: 'right' as const,
    d: 'M130 182Q154 172 155 138', hand: [154, 126, 8] as [number, number, number] };

  return (
    <svg
      ref={ref}
      className={className ? `mascot ${className}` : 'mascot'}
      data-who={who}
      data-mood={mood}
      viewBox="0 8 180 192"
      aria-hidden="true"
      focusable="false"
      stroke={INK}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g className="m-rise">
        <g className="m-act">
          {behind ? <g className="m-head m-back">{behind}</g> : null}
          {mood === 'cheer' || mood === 'oops' ? (
            <Arm {...left} skin={skin} sleeve={sleeve} />
          ) : null}
          {mood !== 'idle' && mood !== 'namaste' ? (
            <Arm {...right} skin={skin} sleeve={sleeve} />
          ) : null}
          <path d="M76 120h28v28q-14 14-28 0z" fill={skin} />
          {body}
          {mood === 'namaste' ? <Namaste skin={skin} sleeve={sleeve} /> : null}
          <g className="m-head">
            <circle cx={90 - rx} cy="97" r="9" fill={skin} />
            <circle cx={90 + rx} cy="97" r="9" fill={skin} />
            <path
              d={`M${90 - rx} 84C${90 - rx} 30 ${90 + rx} 30 ${90 + rx} 84C${90 + rx} 128 ${90 + rx - 16} 146 90 146S${90 - rx} 128 ${90 - rx} 84Z`}
              fill={skin}
            />
            {hair}
            <Eyes mood={mood} />
            <Mouth mood={mood} />
            <path d="M85 96q-6 12 5 13 11-1 5-13" fill={skin} />
            {over}
          </g>
        </g>
      </g>
    </svg>
  );
});

/** A relative leaning on a line, for above an English heading. */
export function Ledge(props: MascotProps) {
  return (
    <div className="ledge">
      <Mascot {...props} />
    </div>
  );
}
