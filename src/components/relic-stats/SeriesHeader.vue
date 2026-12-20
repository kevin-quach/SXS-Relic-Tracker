<script setup>
/**
 * A relic series card's header: name, note, progress and its switch (whether it counts toward the totals; none for
 * a start series, which is always unlocked and always counts). The
 * header (all but the switch) is a button that folds the card to just this header, or opens it again
 * (store.toggleSeriesFolded), with a chevron that turns; it lights up on hover. A press on it that closes the relic
 * sheet or the bottom-right details only closes them (GUARDED in useRelicTip.js).
 */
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
const folded = computed(() => store.isSeriesFolded(props.series.id));
</script>

<template>
  <h2 class="flex items-center transition-colors has-[[data-series-toggle]:hover]:bg-raised">
    <button
      type="button"
      class="flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-2.5 pr-3 pl-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:py-3 sm:pl-4"
      :aria-expanded="String(!folded)"
      :title="folded ? `Show ${series.name}` : `Fold ${series.name}`"
      data-series-toggle
      @click="store.toggleSeriesFolded(series.id)"
    >
      <FaIcon icon="chevron-down" class="text-xs text-muted transition-transform" :class="{ '-rotate-90': folded }" aria-hidden="true" />
      <span class="text-lg sm:text-xl" :class="{ 'text-muted': off }">{{ series.name }}</span>
      <span v-if="series.note" class="font-sans text-sm font-medium text-muted">{{ series.note }}</span>
      <span class="ml-auto rounded-ctl px-2 py-0.5 font-mono text-xs font-medium" :class="done ? 'bg-accent-wash text-accent' : 'text-muted'">
        {{ progress }}
      </span>
    </button>
    <span v-if="store.isSwitchable(series.id)" class="shrink-0 pr-3 sm:pr-4">
      <ToggleSwitch v-model="counted" size="sm" :aria-label="`Include ${series.name}, ${where}, in the base totals`" />
    </span>
  </h2>
</template>
