<script setup>
import { computed } from 'vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { percent } from '../../core/format.js';

const props = defineProps({ stat: { type: Object, required: true } });
const store = useTrackerStore();

const t = computed(() => store.totals.stats[props.stat.key]);
const has = computed(() => t.value.total > 0);
const width = computed(() => (has.value ? (t.value.obtained / t.value.total) * 100 : 0) + '%');
</script>

<template>
  <div class="leading-tight whitespace-nowrap" :title="has ? `${percent(t.obtained)} of ${percent(t.total)}` : undefined">
    <h3 class="truncate font-sans text-[12.5px] font-semibold text-muted">{{ stat.label }}</h3>
    <b class="block font-display text-lg font-semibold text-ink lg:text-xl">{{ has ? percent(t.obtained) : '–' }}</b>
    <span class="block font-mono text-[11px] text-muted">
      {{ has ? `${percent(t.total - t.obtained)} left` : 'no value' }}
    </span>
    <span class="hidden font-mono text-[11px] text-faint sm:block">{{ has ? `of ${percent(t.total)}` : '\u00a0' }}</span>
    <div class="mt-1.5 h-1 overflow-hidden rounded-full bg-raised">
      <i class="block h-full rounded-full bg-gold-rail transition-[width] duration-300" :style="{ width }" />
    </div>
  </div>
</template>
