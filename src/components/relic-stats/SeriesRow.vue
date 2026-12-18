<script setup>
import { computed } from 'vue';
import StatCell from './StatCell.vue';
import RowLabel from './RowLabel.vue';
import { toneOf } from './row-tones.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  series: { type: Object, required: true },
  row: { type: String, required: true },
  badge: { type: Boolean, default: false }, // a set row that opens its rarity (row-tones.js opensRarity)
});
const store = useTrackerStore();

const type = computed(() => store.data.rowType[props.row]);
const included = computed(() => store.rowIncluded(props.series.id, props.row));
const tone = computed(() => toneOf(type.value));
</script>

<template>
  <div
    class="flex flex-col gap-1.5 border-b border-line px-3 py-2 last:border-b-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4 sm:py-2.5"
    :class="[tone.row, { '[&>*]:opacity-40': !included }]"
  >
    <RowLabel :row-type="type" :badge="badge" class="sm:w-32 sm:shrink-0 sm:self-center" />
    <div class="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
      <StatCell v-for="stat in store.data.stats" :key="stat.key" :series="series" :row-type="type" :stat="stat" />
    </div>
  </div>
</template>
