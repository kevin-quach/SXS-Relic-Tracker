<script setup>
/**
 * A relic series card's header: chevron, name, note and progress. It has no switch: Server progress (Tracking)
 * decides which relic series count, and collecting in one switches it on. The whole header is a button that folds
 * the card to just this header, or opens it again (store.toggleSeriesFolded), with a chevron at its right end that
 * turns, like a region banner's; it lights up on hover. A press on it that closes the relic sheet or the
 * bottom-right details only closes them (GUARDED in useRelicTip.js).
 */
import { computed } from 'vue';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({ series: { type: Object, required: true } });
const store = useTrackerStore();

const off = computed(() => store.isExcluded(props.series.id));
const p = computed(() => store.progressOf(props.series.id));
const progress = computed(() => {
  if (p.value.total) return `${p.value.have} / ${p.value.total}`;
  if (off.value) return 'Not unlocked';
  return store.state.sb ? 'No boxes' : 'Set bonuses off';
});
const done = computed(() => p.value.total > 0 && p.value.have === p.value.total);
const folded = computed(() => store.isSeriesFolded(props.series.id));
</script>

<template>
  <h2>
    <button
      type="button"
      class="flex w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-4 sm:py-3"
      :aria-expanded="String(!folded)"
      :title="folded ? `Show ${series.name}` : `Fold ${series.name}`"
      data-series-toggle
      @click="store.toggleSeriesFolded(series.id)"
    >
      <span class="text-lg sm:text-xl" :class="{ 'text-muted': off }">{{ series.name }}</span>
      <span v-if="series.note" class="font-sans text-sm font-medium text-muted">{{ series.note }}</span>
      <span class="ml-auto flex items-center gap-3">
        <span class="rounded-ctl px-2 py-0.5 font-mono text-xs font-medium" :class="done ? 'bg-accent-wash text-accent' : 'text-muted'">
          {{ progress }}
        </span>
        <FaIcon icon="chevron-down" class="text-xs text-muted transition-transform" :class="{ '-rotate-90': folded }" aria-hidden="true" />
      </span>
    </button>
  </h2>
</template>
