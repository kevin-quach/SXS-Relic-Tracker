<script setup>
/** A relic series card's header: name, note, progress and its switch (whether it counts toward the totals). */
import { computed } from 'vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionLabel } from '../../data/index.js';

const props = defineProps({ series: { type: Object, required: true } });
const store = useTrackerStore();

const where = computed(() => regionLabel(store.data, props.series));
const off = computed(() => store.isExcluded(props.series.id));
const counted = computed({
  get: () => !off.value,
  set: (v) => store.setSeriesCounted(props.series.id, v),
});
const p = computed(() => store.totals.series[props.series.id]);
const progress = computed(() => {
  if (p.value.total) return `${p.value.have} / ${p.value.total}`;
  if (off.value) return 'Not counted';
  return store.state.sb ? 'No boxes' : 'Set bonuses off';
});
const done = computed(() => p.value.total > 0 && p.value.have === p.value.total);
</script>

<template>
  <h2 class="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-left sm:px-4 sm:py-3">
    <span class="text-lg sm:text-xl" :class="{ 'text-muted': off }">{{ series.name }}</span>
    <span v-if="series.note" class="font-sans text-sm font-medium text-muted">{{ series.note }}</span>
    <span class="ml-auto rounded-ctl px-2 py-0.5 font-mono text-xs font-medium" :class="done ? 'bg-accent-wash text-accent' : 'text-muted'">
      {{ progress }}
    </span>
    <ToggleSwitch v-model="counted" size="sm" :aria-label="`Include ${series.name}, ${where}, in the base totals`" />
  </h2>
</template>
