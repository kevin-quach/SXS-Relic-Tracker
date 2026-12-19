<script setup>
/**
 * One row of a relic series card. From 640px: the row's name (RowLabel), then its stats side by side. On phones:
 * a strip down the left edge in the row's rarity colour with its name written vertically (set rows too, e.g.
 * "3-star" in the mythic colour), and the stats stacked one per line.
 */
import { computed } from 'vue';
import StatCell from './StatCell.vue';
import RowLabel from './RowLabel.vue';
import { toneOf } from './row-tones.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { QUALITY_COLORS } from '../../data/index.js';

const props = defineProps({
  series: { type: Object, required: true },
  row: { type: String, required: true },
  badge: { type: Boolean, default: false }, // a set row that opens its rarity (row-tones.js opensRarity)
});
const store = useTrackerStore();

const type = computed(() => store.data.rowType[props.row]);
const included = computed(() => store.rowIncluded(props.series.id, props.row));
const tone = computed(() => toneOf(type.value));
const strip = computed(() => {
  const q = QUALITY_COLORS[type.value.quality];
  return q && { background: q.color, color: q.text };
});
// A set row that opens its rarity says which, e.g. "Epic 3-star".
const stripText = computed(() => (props.badge ? type.value.fullName : type.value.label));
</script>

<template>
  <div
    class="flex border-b border-line last:border-b-0 sm:items-start sm:gap-4 sm:px-4 sm:py-2.5"
    :class="[tone.row, { '[&>*]:opacity-40': !included }]"
  >
    <span class="flex w-6 shrink-0 items-center justify-center py-2 sm:hidden" :style="strip" data-row-strip>
      <span class="rotate-180 font-sans text-[11px] leading-none font-semibold whitespace-nowrap [writing-mode:vertical-rl]">
        {{ stripText }}
      </span>
    </span>
    <div class="hidden sm:block sm:w-32 sm:shrink-0 sm:self-center">
      <RowLabel :row-type="type" :badge="badge" />
    </div>
    <div class="flex min-w-0 flex-1 flex-col gap-2 px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 sm:p-0">
      <StatCell v-for="stat in store.data.stats" :key="stat.key" :series="series" :row-type="type" :stat="stat" />
    </div>
  </div>
</template>
