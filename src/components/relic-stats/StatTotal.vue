<script setup>
/**
 * One stat in the totals card; a button that opens its details (StatDetails.vue).
 * Condensed: just a smaller name, the amount and the bar. The faint chevron after the name says it opens
 * something (there's no hover on touch to hint at it).
 * It lights up while a relic or set that adds to it is hovered (or shown in the relic sheet), so you can see which
 * total a box counts toward. When the total changes it counts to the new value (useCountUp, one decimal on the way)
 * and its bar grows or shrinks with it, both green going up and red going down; the green +% from stars and awakening counts too.
 */
import { computed } from 'vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { useCountUp } from '../../composables/useCountUp.js';
import { percent } from '../../core/format.js';

const props = defineProps({
  stat: { type: Object, required: true },
  condensed: { type: Boolean, default: false },
  // In narrow columns (the table-aligned row): the name wraps onto a second line rather than being cut off, and
  // always takes two lines' room, so every column's number sits at the same height. No chevron there: the column
  // needs the room, and the card's lead says to select one.
  // There it also fills its column's height (its highlight as tall as the column's divider), the content centred.
  wrap: { type: Boolean, default: false },
});
const store = useTrackerStore();

const t = computed(() => store.totals.stats[props.stat.key]);
const has = computed(() => t.value.total > 0);
const chevron = 'shrink-0 text-[8px] text-faint transition-colors group-hover:text-accent group-focus-visible:text-accent';

const { tip } = useRelicTip();
const lit = computed(() => tip.value?.stat?.key === props.stat.key);
const obtained = useCountUp(() => t.value.obtained);
const bonus = useCountUp(() => t.value.bonus);
// The bar follows the number as it counts.
const width = computed(() => (has.value ? (obtained.shown.value / t.value.total) * 100 : 0) + '%');
// The colours while a number counts: green up, red down.
const TREND = { up: 'text-good', down: 'text-warn' };
const BAR = { up: 'bg-good', down: 'bg-warn' };
</script>

<template>
  <button
    type="button"
    aria-haspopup="dialog"
    class="group -m-1.5 w-[calc(100%+0.75rem)] min-w-0 cursor-pointer rounded-ctl p-1.5 text-left leading-tight whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-accent"
    :class="[lit ? 'bg-accent-wash' : 'hover:bg-ink/5', wrap ? 'flex flex-1 flex-col justify-center' : 'block']"
    :data-lit="lit || null"
    :title="`${has ? `Base total ${percent(t.obtained)} of ${percent(t.total)}${t.bonus > 0 ? `, +${percent(t.bonus)} from stars and awakening` : ''}. ` : ''}Show ${stat.label} details`"
    @click="store.openStat = stat.key"
  >
    <span
      class="flex gap-1 font-sans font-semibold text-muted"
      :class="[condensed ? 'text-[11px]' : 'text-[12.5px]', wrap ? 'min-h-[2lh] items-start leading-tight whitespace-normal' : 'items-center']"
    >
      <span class="min-w-0" :class="wrap ? 'line-clamp-2 [overflow-wrap:anywhere]' : 'truncate'">{{ stat.label }}</span><FaIcon v-if="!wrap" icon="chevron-right" :class="chevron" aria-hidden="true" />
    </span>
    <span class="flex items-baseline" :class="condensed ? 'gap-1' : 'gap-1.5'">
      <b
        class="font-display font-semibold tabular-nums transition-colors duration-300"
        :class="[condensed ? 'text-[15px]' : 'text-lg lg:text-xl', TREND[obtained.trend.value] ?? 'text-ink']"
        :data-trend="obtained.trend.value"
        >{{ has ? obtained.text() : '–' }}</b
      >
      <span
        v-if="bonus.shown.value > 0.005"
        class="font-mono font-semibold transition-colors duration-300"
        :class="[condensed ? 'truncate text-[10px]' : 'text-xs', bonus.trend.value === 'down' ? 'text-warn' : 'text-good']"
        >+{{ bonus.text() }}</span
      >
    </span>
    <!-- Condensed leaves out what it's out of. -->
    <span v-if="!condensed" class="block truncate font-mono text-[11px] text-muted">{{ has ? `of ${percent(t.total)}` : 'no value' }}</span>
    <span class="block overflow-hidden rounded-none bg-raised" :class="condensed ? 'mt-1 h-0.5' : 'mt-1.5 h-1'">
      <i
        class="block h-full rounded-none transition-colors duration-300"
        :class="BAR[obtained.trend.value] ?? 'bg-accent-rail'"
        :style="{ width }"
        data-total-bar
      />
    </span>
  </button>
</template>
