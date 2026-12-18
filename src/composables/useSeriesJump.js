import { nextTick, ref } from 'vue';
import { useTrackerStore } from '../stores/tracker.js';
import { useRelicTip } from './useRelicTip.js';
import { regionKey } from '../core/model.js';

/**
 * Jumping to a relic series card (from the popover's "From" link): shows its region if its banner folded it away,
 * closes the stat details and the popover, scrolls the card in below the sticky totals card, and makes it glow
 * for a few seconds (`flashing`, read by SeriesGroup; the glow is `series-flash` in app.css).
 * The card's element id is seriesAnchor(id).
 * scrollToCard(el) is the scroll on its own (also used when a region banner unfolds its region).
 */
const flashing = ref(null); // a series id, or null
let timer = 0;

export const seriesAnchor = (id) => `series-${id}`;
const FLASH_MS = 3000;

export function useSeriesJump() {
  const store = useTrackerStore();
  const { quietWhileScrolling } = useRelicTip();

  /** Scrolls el in just below the sticky totals card (and the site header, when scrolling up brings it back). */
  function scrollToCard(el) {
    quietWhileScrolling();
    const totals = document.querySelector('section[aria-label="Stat totals"]')?.parentElement;
    let top = el.getBoundingClientRect().top + window.scrollY - (totals?.offsetHeight ?? 0) - 12;
    if (top < window.scrollY) top -= document.querySelector('[data-site-header]')?.offsetHeight ?? 0;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  }

  async function goToSeries(id) {
    const series = store.data.seriesById[id];
    if (!series) return;
    const region = regionKey(series);
    if (store.isRegionHidden(region)) store.toggleRegionHidden(region);
    store.openStat = null;
    quietWhileScrolling();
    await nextTick();
    const el = document.getElementById(seriesAnchor(id));
    if (!el) return;
    scrollToCard(el);
    // Restart the glow if the same card is already glowing.
    clearTimeout(timer);
    flashing.value = null;
    await nextTick();
    requestAnimationFrame(() => {
      flashing.value = id;
      timer = setTimeout(() => (flashing.value = null), FLASH_MS);
    });
  }

  return { goToSeries, scrollToCard, flashing };
}
