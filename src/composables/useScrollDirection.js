import { ref } from 'vue';

/**
 * Which way the page was last scrolled, shared by everything that reacts to it: the site header hides while scrolling
 * down (useHeadroom), and the phone's floating Toolbar button shrinks to its icon (QuickToolbar), so there's more
 * room to read. A few px of movement one way (SLACK) are ignored, so a trackpad's or finger's jitter doesn't flicker
 * them. `y` is the scroll position, for things that also care how far down the page is.
 */
const SLACK = 8; // px scrolled one way before the direction changes

const down = ref(false);
const y = ref(0);
let listening = false;
let last = 0;
let turn = 0; // where the current scroll direction began
let goingDown = false;

function onScroll() {
  const now = window.scrollY;
  const dir = now > last;
  if (now !== last && dir !== goingDown) {
    goingDown = dir;
    turn = last;
  }
  last = now;
  y.value = now;
  if (Math.abs(now - turn) > SLACK) down.value = goingDown;
}

export function useScrollDirection() {
  if (!listening && typeof window !== 'undefined') {
    last = y.value = window.scrollY;
    window.addEventListener('scroll', onScroll, { passive: true });
    listening = true;
  }
  return { down, y };
}
