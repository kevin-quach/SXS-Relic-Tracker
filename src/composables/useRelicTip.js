import { ref } from 'vue';

/**
 * The one relic popover on the page (RelicPopover.vue draws it). A box calls show() on hover or focus and
 * hideSoon() when the pointer or focus leaves; the short delay lets the pointer move into the popover,
 * which keeps it open (keep()) so its star buttons can be used. It is drawn outside the cards so they
 * don't clip it.
 * On a touch screen a tap opens it as a sheet instead (show(..., { sheet: true })), at the bottom of the screen
 * like Google Maps' place sheet. The page stays usable: scrolling keeps it open and a tap on another box shows
 * that one. It closes on its close button, a drag down, Escape, or a tap anywhere else; never on a delay.
 */
const tip = ref(null); // { item, row, stat, key, el, rect, sheet } or null
// Where the popover is drawn: the page body, or an open modal <dialog> (the page outside one is inert).
const host = ref(null);

let timer = 0;
let quiet = false;
// Set when press and hold opens the sheet: the click that ends that press is swallowed. The sheet scrolls the
// box clear of itself, so the finger is over something else by then, which that click would close or tick.
let swallow = false;
let listening = false;

function hide() {
  clearTimeout(timer);
  tip.value = null;
}
/** box: { item, row, stat, key }, el: the element to place the popover next to; sheet: show it as a sheet */
function show(box, el, { sheet = false } = {}) {
  if (quiet) return;
  keep();
  tip.value = { ...box, el, rect: el.getBoundingClientRect(), sheet };
}
function keep() {
  clearTimeout(timer);
}
function hideSoon(ms = 150) {
  if (tip.value?.sheet) return;
  clearTimeout(timer);
  timer = setTimeout(hide, ms);
}

// Follow the box when the page scrolls; close once it's off screen.
let frame = 0;
function follow() {
  if (!tip.value || frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const t = tip.value;
    if (!t) return;
    const rect = t.el.getBoundingClientRect();
    if (!t.el.isConnected || (!t.sheet && (rect.bottom < 0 || rect.top > window.innerHeight))) hide();
    else tip.value = { ...t, rect };
  });
}

export function useRelicTip() {
  if (!listening && typeof window !== 'undefined') {
    window.addEventListener('scroll', follow, { passive: true, capture: true });
    window.addEventListener('resize', follow, { passive: true });
    window.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
    // A press anywhere but a relic box or the popover closes it. The sheet waits for a tap (a click), so a swipe
    // that scrolls the page leaves it open.
    const outside = (e) => !e.target.closest?.('[data-relic-box], [data-relic-popover]');
    window.addEventListener('pointerdown', (e) => !tip.value?.sheet && outside(e) && hide(), { capture: true });
    window.addEventListener('pointerdown', () => (swallow = false), { capture: true }); // a new press
    window.addEventListener(
      'click',
      (e) => {
        if (swallow) {
          swallow = false;
          e.preventDefault();
          e.stopPropagation();
        } else if (tip.value?.sheet && outside(e)) hide();
      },
      { capture: true },
    );
    listening = true;
  }
  return {
    tip,
    host,
    show,
    /** Opens a box's sheet from press and hold (One-tap mode), swallowing the click that ends the press. */
    holdOpen(box, el) {
      swallow = true;
      show(box, el, { sheet: true });
    },
    hide,
    hideSoon,
    /**
     * Hides the popover and opens none until the page stops scrolling (for a jump, so the boxes scrolling
     * under a still pointer don't open theirs).
     */
    quietWhileScrolling() {
      hide();
      quiet = true;
      let done = 0;
      const end = () => {
        clearTimeout(done);
        window.removeEventListener('scrollend', end);
        quiet = false;
      };
      window.addEventListener('scrollend', end);
      done = setTimeout(end, 1500); // in case there was nothing to scroll, or no scrollend event
    },
    keep,
  };
}
