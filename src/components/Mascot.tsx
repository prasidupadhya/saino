import { memo, useRef, type CSSProperties } from 'react';
import { ELDERS } from './cast/elders.tsx';
import { KIDS } from './cast/kids.tsx';
import { PARENTS } from './cast/parents.tsx';
import { BONE, INK, RED, type Relative } from './cast/parts.tsx';
import { PEERS } from './cast/peers.tsx';
import { useGaze } from './useGaze.ts';

const CAST = { ...ELDERS, ...PARENTS, ...PEERS, ...KIDS };

export type MascotWho = keyof typeof CAST;
export type MascotMood = 'idle' | 'happy' | 'oops' | 'cheer' | 'namaste';

interface MascotProps {
  who: MascotWho;
  mood?: MascotMood;
  className?: string;
}

/* Every relative is cut flat at the bottom, so they can lean on any top edge. */
const relativeOf = (who: MascotWho): Relative => CAST[who];

/** Each relative blinks to their own beat, so a crowd never blinks in unison. */
function blinkOf(who: MascotWho): CSSProperties {
  const seat = Object.keys(CAST).indexOf(who);
  return {
    '--blink-dur': `${7.4 + ((seat * 5) % 9) * 0.25}s`,
    '--blink-delay': `${0.5 + ((seat * 7) % 10) * 0.23}s`
  } as CSSProperties;
}

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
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
  const { skin, sleeve, rx, size = 1, behind, body, hair, over } = relativeOf(who);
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
      style={blinkOf(who)}
      viewBox="0 8 180 192"
      aria-hidden="true"
      focusable="false"
      stroke={INK}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g className="m-rise">
        {/* Children shrink towards the edge they lean on. */}
        <g
          transform={
            size === 1
              ? undefined
              : `translate(${90 * (1 - size)} ${200 * (1 - size)}) scale(${size})`
          }
        >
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
