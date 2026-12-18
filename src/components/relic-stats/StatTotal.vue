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
    <template v-if="condensed">
      <span class="flex items-center gap-1 font-sans text-[11px] font-semibold text-muted">
        <span class="min-w-0 truncate">{{ stat.label }}</span><FaIcon icon="chevron-right" :class="chevron" aria-hidden="true" />
      </span>
      <span class="flex items-baseline gap-1">
        <b class="font-display text-[15px] font-semibold text-ink">{{ has ? percent(t.obtained) : '–' }}</b>
        <span v-if="t.bonus > 0" class="truncate font-mono text-[10px] font-semibold text-good">+{{ percent(t.bonus) }}</span>
      </span>
    </template>
    <template v-else>
      <span class="flex items-center gap-1 font-sans text-[12.5px] font-semibold text-muted">
        <span class="min-w-0 truncate">{{ stat.label }}</span><FaIcon icon="chevron-right" :class="chevron" aria-hidden="true" />
      </span>
      <span class="flex items-baseline gap-1.5">
        <b class="font-display text-lg font-semibold text-ink lg:text-xl">{{ has ? percent(t.obtained) : '–' }}</b>
        <span v-if="t.bonus > 0" class="font-mono text-xs font-semibold text-good">+{{ percent(t.bonus) }}</span>
      </span>
      <span class="block truncate font-mono text-[11px] text-muted">
        {{ has ? `${percent(t.total - t.obtained)} left` : 'no value' }}
      </span>
      <span class="hidden truncate font-mono text-[11px] text-faint sm:block">{{ has ? `of ${percent(t.total)}` : '\u00a0' }}</span>
    </template>
    <span class="block overflow-hidden rounded-none bg-raised" :class="condensed ? 'mt-1 h-0.5' : 'mt-1.5 h-1'">
      <i class="block h-full rounded-none bg-accent-rail transition-[width] duration-300" :style="{ width }" />
    </span>
  </button>
</template>
