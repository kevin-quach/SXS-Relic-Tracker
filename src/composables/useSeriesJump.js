import { nextTick, ref } from 'vue';
import { useTrackerStore } from '../stores/tracker.js';
import { useRelicTip } from './useRelicTip.js';
import { regionKey } from '../core/model.js';
import { reducedMotion } from './media.js';

/**
 * Jumping to a relic series card (from the popover's "From" link): shows its region if its banner folded it away,
 * closes the stat details and the popover, scrolls the card to the middle of the screen below the sticky totals
 * card (or in just below it, if it's too tall to fit), and makes it glow
 * for a few seconds (`flashing`, read by SeriesGroup; the glow is `series-flash` in app.css).
 * The card's element id is seriesAnchor(id).
 * scrollToCard(el, { center }) is the scroll on its own (also used, without center, when a region banner unfolds
 * its region).
 */
const flashing = ref(null); // a series id, or null
let timer = 0;

export const seriesAnchor = (id) => `series-${id}`;
const FLASH_MS = 3000;
const GAP = 12; // px between the card and what covers the top of the screen, when not centred
const CENTRE_MARGIN = 24; // px of room a card needs to spare to be centred
const STEPS = 24; // guesses at the scroll position (each at least halves the error)

export function useSeriesJump() {
  const store = useTrackerStore();
  const { quietWhileScrolling } = useRelicTip();

  /**
   * Scrolls el in just below the sticky totals card (and the site header, when scrolling up brings it back), or with
   * `center`, into the middle of the screen left below them when it fits there (eyes find it more easily).
   * Where the totals card ends up depends on the scroll itself (near the top of the page it isn't stuck yet), so the
   * position is found in a few steps: each guess says where the totals card would be, which gives a better guess.
   */
  function scrollToCard(el, { center = false } = {}) {
    quietWhileScrolling();
    const wrap = document.querySelector('[data-totals]');
    const header = document.querySelector('[data-site-header]')?.offsetHeight ?? 0;
    // The totals card's place in the page when not stuck (measured unstuck for a moment; nothing paints meanwhile).
    let natural = 0;
    if (wrap) {
      wrap.style.position = 'static';
      natural = wrap.getBoundingClientRect().top + window.scrollY;
      wrap.style.position = '';
    }
    const r = el.getBoundingClientRect();
    const elTop = r.top + window.scrollY;
    // The scroll position that puts el below what covers the top of the screen at that position.
    const place = (s) => {
      const head = s < window.scrollY ? header : 0; // scrolling up brings the header back
      const covered = wrap ? Math.max(head, natural - s) + wrap.offsetHeight : head;
      const room = window.innerHeight - covered;
      const gap = center && r.height <= room - CENTRE_MARGIN ? (room - r.height) / 2 : GAP;
      return Math.max(0, elTop - covered - gap); // (the browser stops it at the bottom: a region may still be opening)
    };
    let top = window.scrollY;
    // Each step halves the error at worst (while the totals card isn't stuck, it moves with the scroll).
    for (let i = 0; i < STEPS; i++) top = place(top);
    window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  async function goToSeries(id) {
    const series = store.data.seriesById[id];
    if (!series) return;
    const region = regionKey(series);
    if (store.isRegionHidden(region)) store.toggleRegionHidden(region);
    if (store.isSeriesFolded(id)) store.toggleSeriesFolded(id);
    store.openStat = null;
    quietWhileScrolling();
    await nextTick();
    const el = document.getElementById(seriesAnchor(id));
    if (!el) return;
    scrollToCard(el, { center: true });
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
