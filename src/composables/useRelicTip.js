import { ref } from 'vue';

/**
 * The one relic popover on the page (RelicPopover.vue draws it). A box calls show() on hover or focus and
 * hideSoon() when the pointer or focus leaves; the short delay lets the pointer move into the popover,
 * which keeps it open (keep()) so its star buttons can be used. It is drawn outside the cards so they
 * don't clip it.
 */
const tip = ref(null); // { item, row, stat, key, el, rect } or null

let timer = 0;
let listening = false;

function hide() {
  clearTimeout(timer);
  tip.value = null;
}
function keep() {
  clearTimeout(timer);
}
function hideSoon(ms = 150) {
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
    if (!t.el.isConnected || rect.bottom < 0 || rect.top > window.innerHeight) hide();
    else tip.value = { ...t, rect };
  });
}

export function useRelicTip() {
  if (!listening && typeof window !== 'undefined') {
    window.addEventListener('scroll', follow, { passive: true, capture: true });
    window.addEventListener('resize', follow, { passive: true });
    window.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
    // A tap or click anywhere but a relic box or the popover closes it (touch screens have no hover).
    window.addEventListener('pointerdown', (e) => !e.target.closest?.('[data-relic-box], [data-relic-popover]') && hide(), {
      capture: true,
    });
    listening = true;
  }
  return {
    tip,
    /** box: { item, row, stat, key }, el: the element to place the popover next to */
    show(box, el) {
      keep();
      tip.value = { ...box, el, rect: el.getBoundingClientRect() };
    },
    hide,
    hideSoon,
    keep,
  };
}
