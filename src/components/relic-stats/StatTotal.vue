<script setup>
/**
 * One stat in the totals card; a button that opens its details (StatDetails.vue).
 * Condensed: just a smaller name, the amount and the bar. The faint chevron after the name says it opens
 * something (there's no hover on touch to hint at it).
 */
import { computed } from 'vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { percent } from '../../core/format.js';

const props = defineProps({ stat: { type: Object, required: true }, condensed: { type: Boolean, default: false } });
const store = useTrackerStore();

const t = computed(() => store.totals.stats[props.stat.key]);
const has = computed(() => t.value.total > 0);
const chevron = 'shrink-0 text-[8px] text-faint transition-colors group-hover:text-accent group-focus-visible:text-accent';
const width = computed(() => (has.value ? (t.value.obtained / t.value.total) * 100 : 0) + '%');
</script>

<template>
  <button
    type="button"
    aria-haspopup="dialog"
    class="group -m-1.5 block w-[calc(100%+0.75rem)] min-w-0 cursor-pointer rounded-ctl p-1.5 text-left leading-tight whitespace-nowrap transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-accent"
    :title="`${has ? `${percent(t.obtained)} of ${percent(t.total)}${t.bonus > 0 ? `, +${percent(t.bonus)} from stars` : ''}. ` : ''}Show ${stat.label} details`"
    @click="store.openStat = stat.key"
  >
    <span class="flex items-center gap-1 font-sans font-semibold text-muted" :class="condensed ? 'text-[11px]' : 'text-[12.5px]'">
      <span class="min-w-0 truncate">{{ stat.label }}</span><FaIcon icon="chevron-right" :class="chevron" aria-hidden="true" />
    </span>
    <span class="flex items-baseline" :class="condensed ? 'gap-1' : 'gap-1.5'">
      <b class="font-display font-semibold text-ink" :class="condensed ? 'text-[15px]' : 'text-lg lg:text-xl'">{{ has ? percent(t.obtained) : '–' }}</b>
      <span v-if="t.bonus > 0" class="font-mono font-semibold text-good" :class="condensed ? 'truncate text-[10px]' : 'text-xs'">+{{ percent(t.bonus) }}</span>
    </span>
    <!-- Condensed leaves out what it's out of. -->
    <span v-if="!condensed" class="block truncate font-mono text-[11px] text-muted">{{ has ? `of ${percent(t.total)}` : 'no value' }}</span>
    <span class="block overflow-hidden rounded-none bg-raised" :class="condensed ? 'mt-1 h-0.5' : 'mt-1.5 h-1'">
      <i class="block h-full rounded-none bg-accent-rail transition-[width] duration-300" :style="{ width }" />
    </span>
  </button>
</template>
