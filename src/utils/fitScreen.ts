/**
 * Keeps an element exactly as tall as what can be seen, also while a phone's keyboard is open.
 * Phones slide the page up instead of making it shorter, which would hide the header and leave a gap.
 */
export function fitScreen(shell: HTMLElement): () => void {
  const view = window.visualViewport;
  if (!view) return () => {};

  function fit() {
    // Zooming in also makes the view smaller, and then the page must stay as it is.
    const hasKeyboard = view!.scale < 1.05 && window.innerHeight - view!.height > 120;
    shell.style.height = hasKeyboard ? `${view!.height}px` : '';
    shell.toggleAttribute('data-keyboard', hasKeyboard);
    if (hasKeyboard) window.scrollTo(0, 0);
  }

  view.addEventListener('resize', fit);
  view.addEventListener('scroll', fit);
  return () => {
    view.removeEventListener('resize', fit);
    view.removeEventListener('scroll', fit);
  };
}
