/**
 * Writes the text inside an element from start to end, like someone typing. The text is already in
 * place and only painted see-through, so nothing moves, copying works and screen readers get it
 * whole. Browsers without the highlight API show it at once.
 */
export function typeOut(box: HTMLElement): (() => void) | undefined {
  if (typeof Highlight === 'undefined' || !CSS.highlights || typeof Intl.Segmenter === 'undefined') return undefined;

  // Whole characters only: Devanagari vowel signs belong to the letter before them.
  const segmenter = new Intl.Segmenter('ne', { granularity: 'grapheme' });
  const stops: [Text, number][] = [];
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    // What is folded away does not take time to write.
    const fold = node.parentElement?.closest('details:not([open])');
    if (fold && !node.parentElement!.closest('summary')) continue;
    for (const { index } of segmenter.segment(node.data)) stops.push([node, index]);
  }
  if (stops.length === 0) return undefined;

  const unwritten = new Highlight();
  CSS.highlights.set('unwritten', unwritten);
  box.dataset.typing = 'true';
  const length = Math.min(1500, Math.max(350, stops.length * 14));
  let frame = 0;
  let start: number | undefined;

  function stop() {
    cancelAnimationFrame(frame);
    if (CSS.highlights.get('unwritten') === unwritten) CSS.highlights.delete('unwritten');
    delete box.dataset.typing;
  }

  function write(now: number) {
    start ??= now;
    // A frame can carry a time from just before the start.
    const at = Math.max(0, Math.floor(((now - start) / length) * stops.length));
    if (at >= stops.length) return stop();
    const [node, offset] = stops[at]!;
    const rest = new Range();
    // The text may have changed since, when Man or Woman is picked halfway.
    if (!node.isConnected || offset > node.length) return stop();
    rest.setStart(node, offset);
    rest.setEnd(box, box.childNodes.length);
    unwritten.clear();
    unwritten.add(rest);
    frame = requestAnimationFrame(write);
  }

  write(performance.now());
  return stop;
}
