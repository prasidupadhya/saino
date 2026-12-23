import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AskReply } from '../ask/ask.ts';
import { typeOut } from '../utils/typeOut.ts';
import { AskAnswer } from './AskAnswer.tsx';
import { Mascot } from './Mascot.tsx';

/** Long enough to feel read, short enough not to wait for. */
const THINKING = 850;

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface AskRepliesProps {
  replies: AskReply[];
  /** Just asked. Replies from before are already written. */
  isNew: boolean;
  /** A newer question finishes this reply at once. */
  isLatest: boolean;
  /** The answer took the place of the dots. */
  onReveal: () => void;
}

/** Grandmother thinks for a moment, then the answer is written out on its card. */
export function AskReplies({ replies, isNew, isLatest, onReveal }: AskRepliesProps) {
  const [isThinking, setThinking] = useState(() => isNew && !isStill());
  const box = useRef<HTMLDivElement>(null);
  const reveal = useRef(onReveal);
  reveal.current = onReveal;
  const isShown = useRef(!isNew);
  const isWaiting = isThinking && isLatest;

  useEffect(() => {
    if (!isWaiting) return;
    const timer = setTimeout(() => setThinking(false), THINKING);
    return () => clearTimeout(timer);
  }, [isWaiting]);

  useLayoutEffect(() => {
    if (isWaiting || isShown.current) return;
    isShown.current = true;
    reveal.current();
    return isLatest && !isStill() ? typeOut(box.current!) : undefined;
  }, [isWaiting, isLatest]);

  if (isWaiting) {
    return (
      <div className="ask-reply">
        <Mascot who="hajurama" />
        <p className="ask-dots">
          <span className="sr-only">Thinking</span>
          <i />
          <i />
          <i />
        </p>
      </div>
    );
  }
  return (
    <div ref={box} className="ask-replies">
      {replies.map((reply, i) => (
        <AskAnswer key={i} reply={reply} />
      ))}
    </div>
  );
}
