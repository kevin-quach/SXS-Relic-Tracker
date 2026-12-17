<script setup>
import { computed } from 'vue';
import StatCell from './StatCell.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  series: { type: Object, required: true },
  row: { type: String, required: true },
});
const store = useTrackerStore();

const type = computed(() => store.data.rowType[props.row]);
const included = computed(() => store.rowIncluded(props.series.id, props.row));

// Row look per "tone" in row-types.json. Add an entry here when adding a tone.
const TONES = {
  m1: { row: 'bg-tone-m1', label: 'font-semibold text-gold' },
  m2: { row: 'bg-tone-m2', label: 'text-muted sm:pl-3' },
  l1: { row: 'bg-tone-l1', label: 'font-semibold text-warn' },
  l2: { row: 'bg-tone-l2', label: 'text-muted sm:pl-3' },
};
const tone = computed(() => TONES[type.value.tone] || { row: '', label: '' });

function onHeading() {
  if (!store.editMode) store.toggleRow(props.series.id, props.row);
}
</script>

<template>
  <div
    class="flex flex-col gap-2 border-b border-line px-4 py-2.5 last:border-b-0 sm:flex-row sm:items-start sm:gap-4"
    :class="[tone.row, { '[&>*]:opacity-40': !included }]"
  >
    <button
      type="button"
      title="Tick or clear this row"
      class="text-left text-sm leading-tight hover:underline hover:decoration-1 hover:underline-offset-2 sm:w-32 sm:shrink-0 sm:py-[7px]"
      :class="tone.label"
      @click="onHeading"
    >
      {{ type.label }}
    </button>
    <div class="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2">
      <StatCell v-for="stat in store.data.stats" :key="stat.key" :series="series" :row-type="type" :stat="stat" />
    </div>
  </div>
</template>
