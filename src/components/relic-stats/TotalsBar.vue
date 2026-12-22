<script setup>
/**
 * The stat totals card, kept at the top while scrolling: frosted glass (a see-through tint over a blur). Full,
 * condensed (one line and a bar per stat) or hidden: a per-browser view preference (store.totalsMode), chosen in
 * the toolbar, the quick toolbar or the phone menu, so the card itself has no controls.
 * The stats are always one row, never wrapping onto more: under 900px you drag it sideways (useDragScroll); a tap still
 * opens a stat's details.
 * From 900px (where Table view is offered: `wide` in media.js) it's one row laid out like the relic series tables: a
 * w-32 label column, then the stats in equal columns padded like the table cells, so each total sits right above its
 * column; names too long for a column wrap onto a second line (StatTotal's `wrap`). Same in List view, so nothing
 * moves when you switch. With more stats than fit (store.tableFits), the columns are sized so whole ones fill
 * the row (statColPx) and the stats are dragged sideways, together with every table (useDragScroll's `shared`), while
 * the label column stays put. The card spans the full width like the region cards; the tables sit inside those, so
 * the card's row is padded by the region card's padding and border (--region-pad + 1px) to line up with them.
 * It sticks just below the site header while that shows (--header-offset, useHeadroom), sliding up with it.
 */
import { computed, ref } from 'vue';
import StatTotal from './StatTotal.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useWidth } from '../../composables/useWidth.js';
import { useDragScroll } from '../../composables/useDragScroll.js';
import { STAT_COL_MIN_PX, statColPx, wide as aligned } from '../../composables/media.js';

const store = useTrackerStore();
const condensed = computed(() => store.totalsMode === 'condensed');
// The lined-up columns are wider than the page: they're dragged sideways.
const overflow = computed(() => aligned.value && !store.tableFits);
const row = ref(null);
const { atStart, atEnd, handlers } = useDragScroll(row, { active: computed(() => !aligned.value || overflow.value), shared: true });
const rowWidth = useWidth(row);
const columns = computed(
  () => `repeat(${store.statsShown.length}, minmax(${overflow.value ? statColPx(rowWidth.value) : STAT_COL_MIN_PX}px, 1fr))`,
);
const fades = computed(() => ({ 'fade-start': !atStart.value, 'fade-end': !atEnd.value }));
</script>

<template>
  <!-- The stat rows clip what spills out of them (they scroll sideways), so each has room above and below (py-1.5,
       taken back with -my-1.5) for a stat's hover and lit background, which reaches 6px past it (StatTotal's -m-1.5). -->
  <!-- No background or blur on this wrapper: a backdrop-filter here would stop the card's own blur from seeing the page. -->
  <div
    v-if="store.totalsMode !== 'hidden'"
    data-totals
    class="sticky top-(--header-offset) z-10 py-2 transition-[top] duration-200 ease-out">
    <section
      aria-label="Base totals"
      class="card flex bg-frost! backdrop-blur-lg backdrop-saturate-150 max-sm:pr-0 max-sm:pl-3"
      :class="[condensed ? 'py-2' : 'py-3', aligned ? 'px-0' : 'px-4']"
    >
      <!-- From 900px: the table's row-name column, then the stats' columns (dragged sideways when they don't fit). -->
      <div v-if="aligned" class="flex min-w-0 flex-1 px-[calc(var(--region-pad)+1px)]">
        <div class="flex w-32 shrink-0 flex-col justify-center pr-2 pl-4" data-totals-lead>
          <span class="font-display leading-tight font-semibold text-ink" :class="condensed ? 'text-[15px]' : 'text-lg'">Base totals</span>
          <span v-if="!condensed" class="mt-1 text-xs leading-snug text-faint">
            At 0★, before stars. Select one for details<template v-if="overflow">; drag for more</template>
          </span>
        </div>
        <div
          ref="row"
          data-stat-row
          class="-my-1.5 grid min-w-0 flex-1"
          :class="[overflow && 'touch-pan-y overflow-x-hidden select-none', fades]"
          :style="{ gridTemplateColumns: columns }"
          v-on="handlers"
        >
          <!-- The stat fills its column's height (the "Base totals" label can make the row taller), content centred; the
               room for its highlight (py-1.5) is the column's own, so the divider runs exactly as tall as the highlight. -->
          <div v-for="stat in store.statsShown" :key="stat.key" class="flex min-w-0 flex-col justify-center border-l border-line/60 px-2 py-1.5">
            <StatTotal :stat="stat" :condensed="condensed" wrap />
          </div>
        </div>
      </div>
      <!-- Under 900px: one row, dragged sideways (overflow hidden, so only the drag moves it), with fades on the sides
           that have more; on phones from the card's left edge to its right edge (a rounded card like on wider screens). About 3½ (Full) or 4½ (Condensed) stats show on
           phones, 5½ or 6½ from 640px. -->
      <div
        v-else
        ref="row"
        data-stat-row
        class="-my-1.5 flex min-w-0 flex-1 touch-pan-y gap-x-4 overflow-x-hidden py-1.5 select-none max-sm:-ml-3 max-sm:pr-1.5 max-sm:pl-3"
        :class="fades"
        v-on="handlers"
      >
        <div
          v-for="stat in store.statsShown"
          :key="stat.key"
          class="min-w-0 shrink-0"
          :class="condensed ? 'w-[22%] sm:w-[15%]' : 'w-[28%] sm:w-[18%]'"
        >
          <StatTotal :stat="stat" :condensed="condensed" />
        </div>
      </div>
    </section>
  </div>
</template>
