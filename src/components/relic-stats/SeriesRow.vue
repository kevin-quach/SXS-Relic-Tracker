<script setup>
import { computed } from 'vue';
import StatCell from './StatCell.vue';
import QualityBadge from '../ui/QualityBadge.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  series: { type: Object, required: true },
  row: { type: String, required: true },
});
const store = useTrackerStore();

const type = computed(() => store.data.rowType[props.row]);
const included = computed(() => store.rowIncluded(props.series.id, props.row));

// Row look per "tone" in row-types.json. Add an entry here when adding a tone. Relic rows show their
// name as a quality badge; set rows as plain, indented text.
const TONES = {
  m1: { row: 'bg-tone-m1', quality: 'Mythic' },
  m2: { row: 'bg-tone-m2', label: 'text-muted sm:pl-3' },
  l1: { row: 'bg-tone-l1', quality: 'Legendary' },
  l2: { row: 'bg-tone-l2', label: 'text-muted sm:pl-3' },
  e1: { row: 'bg-tone-e1', quality: 'Epic' },
  e2: { row: 'bg-tone-e2', label: 'text-muted sm:pl-3' },
};
const tone = computed(() => TONES[type.value.tone] || { row: '', label: '' });
</script>

<template>
  <div
    class="flex flex-col gap-2 border-b border-line px-4 py-2.5 last:border-b-0 sm:flex-row sm:items-start sm:gap-4"
    :class="[tone.row, { '[&>*]:opacity-40': !included }]"
  >
    <span class="text-sm leading-tight sm:w-32 sm:shrink-0 sm:self-center" :class="tone.label">
      <QualityBadge v-if="tone.quality" :quality="tone.quality" :label="type.label" />
      <template v-else>{{ type.label }}</template>
    </span>
    <div class="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2">
      <StatCell v-for="stat in store.data.stats" :key="stat.key" :series="series" :row-type="type" :stat="stat" />
    </div>
  </div>
</template>
