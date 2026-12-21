import { useEffect, useSyncExternalStore, type CSSProperties, type Ref } from 'react';

const FONT = "800 100px 'Baloo 2'";
const context = document.createElement('canvas').getContext('2d');

/**
 * Width of the text in em, so CSS can size it to fill its box without clipping, and how far it hangs
 * below the line, so what follows sits just under it: बुबा hangs down, मामा does not.
 */
function measure(text: string): string {
  if (!context) return `${text.length * 0.6} 0.35`;
  // Changing the font first makes the canvas notice a web font that has just arrived.
  context.font = '1px serif';
  context.font = `${FONT}, sans-serif`;
  const { width, actualBoundingBoxDescent } = context.measureText(text);
  return `${(width / 100).toFixed(3)} ${(actualBoundingBoxDescent / 100).toFixed(3)}`;
}

function onFontsLoaded(callback: () => void) {
  document.fonts.addEventListener('loadingdone', callback);
  return () => document.fonts.removeEventListener('loadingdone', callback);
}

export function useWordSize(text: string): CSSProperties {
  const [width, descent] = useSyncExternalStore(onFontsLoaded, () => measure(text)).split(' ');
  useEffect(() => {
    void document.fonts.load(FONT, text);
  }, [text]);
  return { '--word-width': width, '--word-descent': descent } as CSSProperties;
}

interface BigWordProps {
  text: string;
  lang?: string;
  testId?: string;
  headingRef?: Ref<HTMLHeadingElement>;
}

/** The page heading as one giant word. Put it inside a .word-box, which sets its size. */
export function BigWord({ text, lang, testId, headingRef }: BigWordProps) {
  return (
    <h1 className="big-word" lang={lang} data-testid={testId} ref={headingRef} tabIndex={-1}>
      {text}
    </h1>
  );
}
