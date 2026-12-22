<script setup>
/**
 * The tracker's regions, in page order, each with how much of it you've collected (relics and set bonuses of its
 * counted relic series, like a relic series card's count, unfiltered) and a thin bar: the tracker page's sub-items,
 * nested under its link (PageLinks' `sub` slot) in the sidebar (lg up) and the menu drawer. Selecting one scrolls the page to its banner (SeriesList's `data-region`) and moves focus there; the one
 * in view is marked (aria-current). Regions the server hasn't reached come last, under "Not yet unlocked", with a lock.
 * Emits `jump` before scrolling, so the drawer can close first.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionsOf } from '../../data/index.js';
import { regionKey, seriesProgress } from '../../core/model.js';
import { reducedMotion } from '../../composables/media.js';
import { navCurrent, navItem } from './nav.js';

const emit = defineEmits(['jump']);
const store = useTrackerStore();

const regions = computed(() => {
  const out = [];
  for (const s of store.data.series) {
    const key = regionKey(s);
    if (out.at(-1)?.key !== key) out.push({ key, name: regionsOf(store.data, s).map((r) => r.name).join(' + '), have: 0, total: 0 });
    const p = seriesProgress(store.data, store.state, s);
    out.at(-1).have += p.have;
    out.at(-1).total += p.total;
  }
  const list = out
    .filter((r) => r.name)
    .map((r) => ({ ...r, pct: r.total ? Math.round((100 * r.have) / r.total) : 0, locked: !store.isRegionUnlocked(r.key) }));
  return { open: list.filter((r) => !r.locked), locked: list.filter((r) => r.locked) };
});

// Room left between a region's banner and what sticks to the top of the screen, after a jump.
const GAP_PX = 8;
// The region in view: the last banner at or above this far under what sticks to the top.
const SPY_PX = 48;
const height = (sel) => document.querySelector(sel)?.offsetHeight ?? 0;
// What sticks to the top of the screen: the base totals card, and the site header (below lg) while it shows.
const stuck = (headerShows) => height('[data-totals]') + (headerShows ? height('[data-site-header]') : 0);
const banner = (el) => el.querySelector('[data-region-card]') ?? el;

const active = ref(null);
// The region just jumped to stays marked until you scroll yourself: near the end of the page its banner can't reach
// the line, so the spy alone would mark the one before it.
let pinned = null;
const unpin = () => (pinned = null);
const USER_SCROLL = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
let frame = 0;
function spy() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    if (pinned) return (active.value = pinned);
    const line = (document.querySelector('[data-totals]')?.getBoundingClientRect().bottom ?? 0) + SPY_PX;
    let current = null;
    for (const el of document.querySelectorAll('[data-region]')) if (banner(el).getBoundingClientRect().top <= line) current = el.dataset.region;
    active.value = current;
  });
}
onMounted(() => {
  spy();
  window.addEventListener('scroll', spy, { passive: true });
  for (const e of USER_SCROLL) window.addEventListener(e, unpin, { passive: true, capture: true });
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener('scroll', spy);
  for (const e of USER_SCROLL) window.removeEventListener(e, unpin, { capture: true });
});

async function jump(r) {
  emit('jump');
  await nextTick(); // the drawer has closed (and given focus back), so the page can scroll
  const el = document.querySelector(`[data-region="${CSS.escape(r.key)}"]`);
  if (!el) return;
  pinned = active.value = r.key;
  // Its banner just under the totals card (and the header, which slides back while scrolling up).
  const top = banner(el).getBoundingClientRect().top;
  window.scrollTo({ top: top + window.scrollY - stuck(top < 0) - GAP_PX, behavior: reducedMotion() ? 'auto' : 'smooth' });
  el.querySelector('[data-region-toggle]')?.focus({ preventScroll: true });
}
</script>

<template>
  <nav aria-label="Regions" data-region-nav>
    <div>
      <ul>
        <li v-for="r in regions.open" :key="r.key">
          <button
            type="button"
            :class="[navItem, 'flex-col items-stretch justify-center gap-1 py-1.5', active === r.key && navCurrent]"
            :aria-current="active === r.key ? 'location' : undefined"
            :title="r.name"
            :data-region-link="r.key"
            @click="jump(r)"
          >
            <span class="flex items-baseline gap-2">
              <span class="flex-1 truncate">{{ r.name }}</span>
              <span class="font-mono text-xs text-faint">{{ r.pct }}%<span class="sr-only"> collected</span></span>
            </span>
            <span class="h-0.5 overflow-hidden rounded-xs bg-line" aria-hidden="true">
              <span class="block h-full bg-accent-rail" :style="{ width: `${r.pct}%` }" />
            </span>
          </button>
        </li>
      </ul>
      <template v-if="regions.locked.length">
        <p class="mt-3 mb-1 flex items-center gap-1.5 px-2 text-xs text-faint">
          <FaIcon icon="lock" class="text-[10px]" aria-hidden="true" />Not yet unlocked
        </p>
        <ul>
          <li v-for="r in regions.locked" :key="r.key">
            <button
              type="button"
              :class="[navItem, active === r.key && navCurrent]"
              :aria-current="active === r.key ? 'location' : undefined"
              :title="r.name"
              :data-region-link="r.key"
              @click="jump(r)"
            >
              <span class="flex-1 truncate">{{ r.name }}<span class="sr-only">, not yet unlocked</span></span>
            </button>
          </li>
        </ul>
      </template>
    </div>
  </nav>
</template>
