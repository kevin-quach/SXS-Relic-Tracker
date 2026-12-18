import { onBeforeUnmount, onMounted, ref } from 'vue';

/**
 * The site header's "reveal on scroll up" (as on Medium or GitHub's mobile site): it sticks to the top, slides away
 * while you scroll down, and slides back as soon as you scroll up, so the pages and theme are always one small scroll
 * away without a second bar taking room from the sticky stat totals card.
 * Near the top of the page it always shows. A few px of movement (SLACK) are ignored, so a trackpad's jitter doesn't
 * flicker it. How much of it shows is published as --header-offset on <html> (its height, or 0), for the sticky
 * things below it (the totals card, the table headers) to sit under it.
 *
 *   const { hidden, reveal } = useHeadroom(headerRef);
 */
const SLACK = 8; // px scrolled in one direction before it hides or shows

export function useHeadroom(header) {
  const hidden = ref(false);
  let last = 0;
  let turn = 0; // scrollY where the current scroll direction began
  let down = false;

  const publish = () => {
    const h = hidden.value ? 0 : (header.value?.offsetHeight ?? 0);
    document.documentElement.style.setProperty('--header-offset', `${h}px`);
  };
  const set = (v) => {
    if (hidden.value === v) return;
    hidden.value = v;
    publish();
  };

  function onScroll() {
    const y = window.scrollY;
    const goingDown = y > last;
    if (y !== last && goingDown !== down) {
      down = goingDown;
      turn = last;
    }
    last = y;
    if (y <= (header.value?.offsetHeight ?? 0)) return set(false);
    if (Math.abs(y - turn) > SLACK) set(down);
  }

  const sizer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
  onMounted(() => {
    last = window.scrollY;
    window.addEventListener('scroll', onScroll, { passive: true });
    if (header.value) sizer?.observe(header.value);
    publish();
  });
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll);
    sizer?.disconnect();
  });

  /** Shows it now (e.g. when keyboard focus moves into it). */
  return { hidden, reveal: () => set(false) };
}
