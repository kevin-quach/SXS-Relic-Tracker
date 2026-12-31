<script setup>
/**
 * A relic's collect toggle in the Collection Tracker's Relic column: its icon and its name, in its rarity's colour.
 * Selecting it collects the relic (at 0★) or takes it back. Collected: the pressed look, the icon in colour on its
 * rarity's glow. Uncollected: a dashed outline in the rows' divider colour
 * (`line`), the icon greyed out. Screen readers hear "Collected: <name>" or "Uncollected: <name>".
 * A set width (176px, 160px condensed): a longer name ends in …, the full name in its tooltip and the row's details.
 *   condensed  a smaller icon (20px, not 40px: ICON_SIZE), for condensed rows
 *   stacked    phone cards, whose name is beside the button: the state in words ("Collected" / "Uncollected") under
 *              the icon instead
 * Where touch is the main input the button is at least 44px.
 */
import { computed } from 'vue';
import RelicImage from '../relic-stats/RelicImage.vue';
import { qualityGlow } from '../../data/index.js';
import { nameColor } from '../relic-stats/row-names.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  relic: { type: Object, required: true },
  condensed: { type: Boolean, default: false },
  stacked: { type: Boolean, default: false },
});
const store = useTrackerStore();

// The icon's size: 40px, 20px condensed.
const ICON_SIZE = { full: 'size-10', condensed: 'size-5' };
const icon = computed(() => ICON_SIZE[props.condensed ? 'condensed' : 'full']);
const collected = computed(() => store.relicCollected(props.relic.id));
const layout = computed(() => {
  if (props.stacked) return 'w-[5.75rem] flex-col gap-1 px-1 py-1.5';
  // A set width: the name isn't worth the room, so a long one ends in … (the full name is in the row's details).
  return props.condensed ? 'w-40 gap-2 py-0.5 pr-2.5 pl-1 text-left' : 'w-44 gap-2.5 py-1 pr-3 pl-1 text-left';
});
</script>

<template>
  <button
    type="button"
    class="flex shrink-0 items-center rounded-ctl border transition-colors pointer-coarse:min-h-11"
    :class="[layout, collected ? 'pressed' : 'border-dashed border-line hover:border-accent-rail hover:bg-raised']"
    :aria-label="`${collected ? 'Collected' : 'Uncollected'}: ${relic.name}`"
    :title="`${relic.name} (${collected ? 'select to take it back' : 'select to collect it'})`"
    :data-collected="collected"
    data-collect
    @click="store.setRelicCollected(relic.id, !collected)"
  >
    <span class="relative flex shrink-0 items-center justify-center" :class="icon">
      <span
        class="pointer-events-none absolute inset-0 rounded-ctl transition"
        :class="collected ? 'opacity-100' : 'opacity-30 grayscale'"
        :style="{ background: qualityGlow(relic.quality) }"
        aria-hidden="true"
      />
      <RelicImage
        v-if="!relic.noImage"
        :id="relic.id"
        loading="lazy"
        class="relative transition"
        :class="[icon, { 'opacity-45 grayscale': !collected }]"
      />
      <FaIcon v-else icon="gem" class="relative text-faint" />
    </span>
    <span
      v-if="stacked"
      class="flex items-center gap-1 text-xs whitespace-nowrap"
      :class="collected ? 'font-semibold text-ink' : 'text-muted'"
      aria-hidden="true"
    >
      {{ collected ? 'Collected' : 'Uncollected' }}
    </span>
    <span v-else class="flex min-w-0 items-center gap-1.5 text-sm font-semibold" aria-hidden="true" data-collect-name>
      <span class="truncate" :style="nameColor(relic.quality)">{{ relic.name }}</span>
    </span>
  </button>
</template>
