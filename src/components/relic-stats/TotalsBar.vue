<script setup>
/**
 * The stat totals card, kept at the top while scrolling: frosted glass (a see-through tint over a blur). It can be condensed (one line and a bar per stat)
 * or hidden (a slim bar with a Show button, not kept at the top). Both are per-browser view preferences.
 * On phones the stats are one row you drag sideways (useDragScroll); a tap still opens a stat's details.
 * While it's kept at the top, its height is published as --totals-h on <html>, so other sticky things (the
 * relic series table headers) stop just below it.
 */
import { onBeforeUnmount, ref, watch } from 'vue';
import StatTotal from './StatTotal.vue';
import { data } from '../../data/index.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useDragScroll } from '../../composables/useDragScroll.js';

const row = ref(null);
const { atStart, atEnd, handlers } = useDragScroll(row);

const hidden = usePersistentRef('totals-hidden', false);
const condensed = usePersistentRef('totals-condensed', false);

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

const control =
  'flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-accent';
</script>

<template>
  <div v-if="hidden" class="py-2">
    <div class="card flex items-center gap-3 px-4 py-1.5 text-sm">
      <span class="font-semibold text-muted">Stat totals</span>
      <button
        type="button"
        class="ml-auto flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-accent"
        aria-expanded="false"
        @click="hidden = false"
      >
        Show <FaIcon icon="chevron-down" class="text-[11px]" />
      </button>
    </div>
  </div>

  <!-- No background or blur on this wrapper: a backdrop-filter here would stop the card's own blur from seeing the page. -->
  <div v-else ref="stuck" class="sticky top-0 z-10 py-2">
    <section aria-label="Stat totals" class="card flex gap-2 bg-frost! pr-2 pl-4 backdrop-blur-lg backdrop-saturate-150" :class="condensed ? 'py-2' : 'py-3'">
      <!-- Phones: one row, dragged sideways (overflow hidden, so only the drag moves it), from the card's left edge,
           with fades on the sides that have more. Wider: a grid. -->
      <div
        ref="row"
        data-stat-row
        class="min-w-0 flex-1 max-sm:-my-1.5 max-sm:-ml-4 max-sm:flex max-sm:touch-pan-y max-sm:overflow-x-hidden max-sm:py-1.5 max-sm:pr-1.5 max-sm:pl-4 max-sm:select-none sm:grid sm:grid-cols-5 lg:grid-cols-[repeat(var(--stat-count),minmax(0,1fr))]"
        :class="[condensed ? 'gap-x-4 gap-y-2' : 'gap-x-4 gap-y-3', { 'fade-start': !atStart, 'fade-end': !atEnd }]"
        :style="{ '--stat-count': data.stats.length }"
        v-on="handlers"
      >
        <StatTotal
          v-for="stat in data.stats"
          :key="stat.key"
          :stat="stat"
          :condensed="condensed"
          class="max-sm:shrink-0"
          :class="condensed ? 'max-sm:w-[30%]' : 'max-sm:w-[38%]'"
        />
      </div>
      <div class="-my-1 flex shrink-0 flex-col justify-center gap-0.5 border-l border-line pl-1.5">
        <button
          type="button"
          :class="[control, condensed ? 'bg-accent-wash text-accent' : 'text-muted hover:bg-raised hover:text-ink']"
          :aria-pressed="String(condensed)"
          :title="condensed ? 'Show full totals' : 'Condense totals'"
          aria-label="Condensed totals"
          @click="condensed = !condensed"
        >
          <FaIcon :icon="condensed ? 'expand' : 'compress'" />
        </button>
        <button
          type="button"
          :class="[control, 'text-muted hover:bg-raised hover:text-ink']"
          aria-expanded="true"
          title="Hide totals"
          aria-label="Hide totals"
          @click="hidden = true"
        >
          <FaIcon icon="chevron-up" />
        </button>
      </div>
    </section>
  </div>
</template>
