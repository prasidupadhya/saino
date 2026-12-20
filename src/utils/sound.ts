/**
 * Every sound is made here by the browser, so there are no files to download.
 * Times match motion.css: a word lands at once, its bubble pops just after, and a cheer hops twice.
 */
export type Sound =
  | { kind: 'tap' | 'pop' | 'back' | 'ask' | 'oops' | 'right' | 'wrong' | 'win' | 'finish' }
  /** A new word. Each step in the chain plays one note higher. */
  | { kind: 'word'; steps: number };

/** C major pentatonic: any two of these sound good together. */
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];

/**
 * Ears hear low notes as quieter than high ones. This lifts a note so every pitch sounds as loud
 * as 1 kHz, roughly the A-weighting curve that sound meters use.
 */
function evenPitch(frequency: number): number {
  const weight = (f: number) => (f / Math.hypot(f, 108)) * (f / Math.hypot(f, 738));
  return weight(1000) / weight(frequency);
}

/**
 * How loud each sound is, set so a tap sounds about as loud as any other, the click included:
 * about -33 dB on a sound meter, below the middle of the volume range. Measured with Web Audio
 * through an A-weighting curve, taking the loudest tenth of a second.
 */
export const LEVELS: Record<Sound['kind'], number> = {
  tap: 1.54,
  pop: 0.76,
  word: 0.19,
  back: 0.49,
  ask: 0.28,
  oops: 0.34,
  right: 0.19,
  wrong: 0.34,
  win: 0.19,
  finish: 0.19
};

/** Schedules a sound on any audio context, starting at `at` seconds. */
export function schedule(ctx: BaseAudioContext, destination: AudioNode, sound: Sound, at: number) {
  const out = ctx.createGain();
  out.gain.value = LEVELS[sound.kind];
  out.connect(destination);

  function tone(from: number, to: number, start: number, length: number, level: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = at + start;
    const volume = level * evenPitch(Math.sqrt(from * to));
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length);
  }

  /** A wooden bar, like a marimba: one clear note and a short knock above it. */
  function bar(note: number, start: number, volume = 0.3) {
    const pitch = SCALE[Math.min(note, SCALE.length - 1)]!;
    tone(pitch, pitch, start, 0.32, volume);
    tone(pitch * 4, pitch * 4, start, 0.06, volume * 0.3);
  }

  const bubble = (start: number) => tone(300, 720, start, 0.07, 0.2);

  /** Paper scraps: a few dry flicks that thin out. */
  function scraps(count: number) {
    for (let i = 0; i < count; i++) tone(2600 + ((i * 677) % 1900), 1800, 0.06 + i * 0.045, 0.02, 0.035);
  }

  switch (sound.kind) {
    case 'tap':
      return tone(950, 420, 0, 0.035, 0.14);
    case 'pop':
      return bubble(0);
    case 'word':
      bar(sound.steps - 1, 0);
      return bubble(0.09);
    case 'back':
      return tone(520, 260, 0, 0.1, 0.16);
    case 'ask':
      bar(3, 0, 0.2);
      return bar(5, 0.12, 0.2);
    case 'oops':
    case 'wrong':
      tone(330, 290, 0, 0.16, 0.22);
      return tone(247, 190, 0.17, 0.24, 0.22);
    case 'right':
      bar(5, 0);
      bar(8, 0.13);
      return scraps(8);
    case 'win':
      [5, 7, 8, 10].forEach((note, i) => bar(note, i * 0.13));
      return scraps(16);
    case 'finish':
      bar(3, 0);
      return bar(5, 0.16);
  }
}

const KEY = 'saino_sound';
let on = readSetting();
let live: { ctx: AudioContext; out: AudioNode } | null = null;

function readSetting(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export const isSoundOn = () => on;

export function setSoundOn(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(KEY, next ? 'on' : 'off');
  } catch {
    // Storage is off: the choice lasts until the page closes.
  }
}

/**
 * Sounds start this far ahead of the audio clock. Scheduling for "now" can land in the past: the
 * clock moves in steps (coarse in Safari) and a busy page delays the message, so a 35 ms click
 * could be cut short or lost. 25 ms is too short to notice and long enough to play whole.
 */
const LEAD = 0.025;

/** Opens the audio output, or wakes it up after the phone or tab paused it. */
function wake(): typeof live {
  if (!on || typeof AudioContext === 'undefined') return null;
  if (!live) {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    // Leaves room for sounds that overlap, so fast taps never crackle.
    const out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.destination);
    live = { ctx, out };
  }
  if (live.ctx.state !== 'running') void live.ctx.resume().catch(() => {});
  return live;
}

/** Only call this after a tap: browsers keep a page silent until then. */
export function play(sound: Sound) {
  const audio = wake();
  if (audio) schedule(audio.ctx, audio.out, sound, audio.ctx.currentTime + LEAD);
}

/**
 * The small click under every button and link. What it leads to plays on top.
 * Audio wakes on press, so it is ready by the time the click lands. The click is heard while the
 * page is still on its way down, before a new page starts drawing, so fast taps never go quiet.
 */
export function tickOnTap() {
  window.addEventListener('pointerdown', () => wake(), { capture: true, passive: true });
  window.addEventListener(
    'click',
    (event) => {
      if (event.target instanceof Element && event.target.closest('a, button, summary')) {
        play({ kind: 'tap' });
      }
    },
    { capture: true }
  );
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && live) wake();
  });
}
