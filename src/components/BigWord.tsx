import { useEffect, useSyncExternalStore, type CSSProperties, type Ref } from 'react';

const FONT = "800 100px 'Baloo 2'";
const context = document.createElement('canvas').getContext('2d');

/** Width of the text in em, so CSS can size it to fill its box without clipping. */
function measure(text: string): string {
  if (!context) return String(text.length * 0.6);
  // Changing the font first makes the canvas notice a web font that has just arrived.
  context.font = '1px serif';
  context.font = `${FONT}, sans-serif`;
  return (context.measureText(text).width / 100).toFixed(3);
}

function onFontsLoaded(callback: () => void) {
  document.fonts.addEventListener('loadingdone', callback);
  return () => document.fonts.removeEventListener('loadingdone', callback);
}

export function useWordSize(text: string): CSSProperties {
  const width = useSyncExternalStore(onFontsLoaded, () => measure(text));
  useEffect(() => {
    void document.fonts.load(FONT, text);
  }, [text]);
  return { '--word-width': width } as CSSProperties;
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
