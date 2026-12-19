<script setup>
/**
 * The stat totals card, kept at the top while scrolling: frosted glass (a see-through tint over a blur). Full,
 * condensed (one line and a bar per stat) or hidden: a per-browser view preference (store.totalsMode), chosen in
 * the toolbar, the quick toolbar or the phone menu, so the card itself has no controls.
 * On phones the stats are one row you drag sideways (useDragScroll); a tap still opens a stat's details.
 * From 900px (where table view is offered, useWide) it's one row laid out like the relic series tables: a
 * w-32 label column, then the 9 stats in equal columns padded like the table cells, so each total sits right
 * above its column. Same in Cards view, so nothing moves when you switch. The card spans the full width like the
 * region cards; the tables sit inside those, so the card's row is padded by the region card's padding and border
 * (--region-pad + 1px) to line up with them.
 * It sticks just below the site header while that shows (--header-offset, useHeadroom), sliding up with it.
 * While it's kept at the top, its height is published as --totals-h on <html>, so other sticky things (the
 * relic series table headers) stop just below it.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import StatTotal from './StatTotal.vue';
import { data } from '../../data/index.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useDragScroll } from '../../composables/useDragScroll.js';
import { useWide } from '../../composables/useWide.js';

const row = ref(null);
const { atStart, atEnd, handlers } = useDragScroll(row);

const store = useTrackerStore();
const condensed = computed(() => store.totalsMode === 'condensed');
const { wide: aligned } = useWide();

const stuck = ref(null);
// Up to the card's bottom edge: the wrapper's clear bottom padding can sit over whatever sticks below it.
const cardBottom = (el) => (el ? el.offsetHeight - parseFloat(getComputedStyle(el).paddingBottom) : 0);
const setTop = (px) => document.documentElement.style.setProperty('--totals-h', `${px}px`);
const sizer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => setTop(cardBottom(stuck.value))) : null;
watch(stuck, (el, old) => {
  if (old) sizer?.unobserve(old);
  if (el) sizer?.observe(el);
  setTop(cardBottom(el)); // hidden: not at the top, so nothing to stay below
});
onBeforeUnmount(() => {
  sizer?.disconnect();
  setTop(0);
});
</script>

<template>
  <!-- No background or blur on this wrapper: a backdrop-filter here would stop the card's own blur from seeing the page. -->
  <!-- Phones: flush to the top and the screen edges (out of the page margin), square, like an app bar. -->
  <div
    v-if="store.totalsMode !== 'hidden'"
    ref="stuck"
    class="sticky top-(--header-offset) z-10 py-2 transition-[top] duration-200 ease-out max-sm:-mx-3 max-sm:py-0">
    <section
      aria-label="Stat totals"
      class="card flex bg-frost! backdrop-blur-lg backdrop-saturate-150 max-sm:rounded-none max-sm:border-x-0 max-sm:border-t-0 max-sm:pr-0 max-sm:pl-3"
      :class="[condensed ? 'py-2' : 'py-3', aligned ? 'px-0' : 'px-4']"
    >
      <!-- Phones: one row, dragged sideways (overflow hidden, so only the drag moves it), from the card's left edge,
           with fades on the sides that have more. Wider: a grid of 5; from 900px the table-aligned row. -->
      <div
        ref="row"
        data-stat-row
        class="min-w-0 flex-1 max-sm:-my-1.5 max-sm:-ml-3 max-sm:flex max-sm:touch-pan-y max-sm:overflow-x-hidden max-sm:py-1.5 max-sm:pr-1.5 max-sm:pl-3 max-sm:select-none sm:grid"
        :class="[
          aligned
            ? 'grid-cols-[8rem_repeat(var(--stat-count),minmax(0,1fr))] gap-y-0 px-[calc(var(--region-pad)+1px)]'
            : 'gap-x-4 sm:grid-cols-5',
          aligned ? '' : condensed ? 'gap-y-2' : 'gap-y-3',
          { 'fade-start': !atStart, 'fade-end': !atEnd },
        ]"
        :style="{ '--stat-count': data.stats.length }"
        v-on="handlers"
      >
        <!-- The table's row-name column: what this is, and that a stat opens its details. -->
        <div v-if="aligned" class="flex min-w-0 flex-col justify-center pr-2 pl-4" data-totals-lead>
          <span class="font-display leading-tight font-semibold text-ink" :class="condensed ? 'text-[15px]' : 'text-lg'">Stat totals</span>
          <span v-if="!condensed" class="mt-1 text-xs leading-snug text-faint">Select a stat for details</span>
        </div>
        <div
          v-for="stat in data.stats"
          :key="stat.key"
          class="min-w-0 max-sm:shrink-0"
          :class="[condensed ? 'max-sm:w-[22%]' : 'max-sm:w-[28%]', { 'border-l border-line/60 px-1.5 lg:px-3': aligned }]"
        >
          <StatTotal :stat="stat" :condensed="condensed" />
        </div>
      </div>
    </section>
  </div>
</template>
