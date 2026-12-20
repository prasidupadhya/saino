import type { ReactNode } from 'react';
import type { Gender } from '../kinship/index.ts';
import { Mascot } from './Mascot.tsx';

/**
 * The person using the site. Nobody has said who is asking: the man and woman stand together
 * and greet you with a namaste, eyes open and blinking like everyone else. Picking one sends the other down behind the line. Both stay mounted, so switching is instant.
 */
export function You({ speaker, children }: { speaker: Gender | null; children?: ReactNode }) {
  return (
    <div className="perch ledge you" data-speaker={speaker ?? 'both'} data-testid="you">
      <Mascot who="man" mood={speaker === 'm' ? 'happy' : speaker ? 'idle' : 'namaste'} />
      <Mascot who="woman" mood={speaker === 'f' ? 'happy' : speaker ? 'idle' : 'namaste'} />
      {children ? <p className="bubble">{children}</p> : null}
    </div>
  );
}

/** One real word that changes with the speaker, so the switch explains itself. */
export function SisterSon({ speaker }: { speaker: Gender | null }) {
  if (speaker === null) return 'Man or woman? Some words change.';
  return (
    <>
      I call my sister’s son <span lang="ne">{speaker === 'm' ? 'भान्जा' : 'छोरा'}</span>{' '}
      {speaker === 'm' ? 'bhanja' : 'chhora'}.
    </>
  );
}
