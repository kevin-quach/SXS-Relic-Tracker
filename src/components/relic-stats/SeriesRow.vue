<script setup>
/**
 * One row of a relic series card: a neutral strip down its left edge with the row's name in its rarity colour
 * (set rows too, e.g. "3-star" in the mythic colour: the colour says the rarity), then its
 * stats. The name is written vertically in a narrow strip on phones and mid-size screens (in capitals, slightly
 * spaced: easier to read sideways), and across in a wider one from 1024px. On phones the stats are stacked one per line; from 640px they sit side by side.
 */
import { computed } from 'vue';
import StatCell from './StatCell.vue';
import { nameColor, nameText } from './row-names.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  series: { type: Object, required: true },
  row: { type: String, required: true },
  label: { type: String, required: true }, // its name, from rowLabel()
});
const store = useTrackerStore();

const type = computed(() => store.data.rowType[props.row]);
const included = computed(() => store.rowIncluded(props.series.id, props.row));
const strip = computed(() => nameColor(type.value.quality));
</script>

<template>
  <div class="flex border-b border-line last:border-b-0" :class="{ '[&>*]:opacity-40': !included }">
    <span
      class="flex w-6 shrink-0 items-center justify-center border-r border-line bg-raised py-2 sm:w-7 lg:w-32 lg:justify-start lg:px-3"
      :style="strip"
      data-row-strip
    >
      <span
        :class="nameText"
        class="rotate-180 leading-none whitespace-nowrap [writing-mode:vertical-rl] lg:rotate-0 lg:leading-tight lg:whitespace-normal lg:[writing-mode:horizontal-tb]"
      >
        {{ label }}
      </span>
    </span>
    <div
      class="flex min-w-0 flex-1 flex-col gap-2 px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 sm:px-4 sm:py-2.5"
    >
      <StatCell v-for="stat in store.statsShown" :key="stat.key" :series="series" :row-type="type" :stat="stat" />
    </div>
  </div>
</template>
