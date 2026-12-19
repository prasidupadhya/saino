import { useState } from 'react';
import { isSoundOn, play, setSoundOn } from '../utils/sound.ts';
import { IconSound } from './Icons.tsx';

export function SoundToggle() {
  const [on, setOn] = useState(isSoundOn);

  function toggle() {
    setSoundOn(!on);
    setOn(!on);
    play({ kind: 'pop' });
  }

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label="Sound"
      aria-pressed={on}
      title={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={toggle}
    >
      <IconSound on={on} />
    </button>
  );
}
