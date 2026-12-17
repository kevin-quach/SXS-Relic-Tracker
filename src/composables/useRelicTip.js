import { ref } from 'vue';

/**
 * The one relic tooltip on the page (RelicTooltip.vue draws it). A box calls show() on hover or focus
 * and hide() when the pointer or focus leaves. It is drawn outside the cards so they don't clip it.
 */
const tip = ref(null); // { item, row, rect } or null

let listening = false;
function hide() {
  tip.value = null;
}

export function useRelicTip() {
  if (!listening && typeof window !== 'undefined') {
    // The tooltip is positioned once, so it goes away when the page moves under it.
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    window.addEventListener('resize', hide, { passive: true });
    listening = true;
  }
  return {
    tip,
    show: (item, row, el) => (tip.value = { item, row, rect: el.getBoundingClientRect() }),
    hide,
  };
}
