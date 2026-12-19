/**
 * Closing a small panel (a menu, a help card) on a press outside `root` or on Escape. Call listen() when it opens
 * and stop() when it closes (stop() is also called on unmount).
 *
 *   const { listen, stop } = useDismiss(root, close, { onEscape: () => button.focus() });
 */
import { onBeforeUnmount } from 'vue';

export function useDismiss(root, close, { onEscape } = {}) {
  const outside = (e) => !root.value?.contains(e.target) && close();
  const key = (e) => {
    if (e.key !== 'Escape') return;
    close();
    onEscape?.();
  };
  function listen() {
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key);
  }
  function stop() {
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key);
  }
  onBeforeUnmount(stop);
  return { listen, stop };
}
