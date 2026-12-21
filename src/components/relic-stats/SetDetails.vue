<script setup>
/**
 * A set's details, in the relic popover or sheet (RelicPopover): name and rarity, the bonus this box counts (its
 * row: Complete set, 3-star or Awakened) on the box's stat, the set's four relics and its other bonuses.
 *   tip: the popover's box (useRelicTip); closable: leave room for a close button at the top right
 */
import { computed } from 'vue';
import QualityBadge from '../ui/QualityBadge.vue';
import RelicImage from './RelicImage.vue';
import PopoverEffect from './PopoverEffect.vue';
import { effectLabel, qualityGlow } from '../../data/index.js';
import { useTrackerView } from '../../composables/useTrackerView.js';
import { percent } from '../../core/format.js';

const props = defineProps({
  tip: { type: Object, required: true },
  closable: { type: Boolean, default: false }, // a close button sits at the top right: the title leaves room
});
const view = useTrackerView();

const set = computed(() => props.tip.item.set);
const base = computed(() => view.rate(props.tip.row.key, props.tip.stat.key));
const bonus = computed(() => set.value.bonuses.find((b) => b.label === props.tip.row.label));
const otherBonuses = computed(() => set.value.bonuses.filter((b) => b !== bonus.value));
const relicName = (id) => view.data.relics.relics[id]?.name ?? '';
</script>

<template>
  <p class="font-display text-lg leading-tight font-semibold" :class="closable && 'pr-8 pointer-coarse:pr-10'">{{ set.name }}</p>
  <p class="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
    <QualityBadge :quality="set.quality" />
    <FaIcon icon="layer-group" class="text-[13px]" aria-hidden="true" />
    Set
  </p>

  <PopoverEffect :label="`${tip.row.label} bonus`">
    <template v-if="base != null">{{ effectLabel(tip.stat) }} +{{ percent(base) }}</template>
    <template v-else>{{ bonus?.effect }}</template>
  </PopoverEffect>

  <ul class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
    <li v-for="id in set.relics" :key="id" class="flex min-w-0 items-center gap-2 text-xs">
      <RelicImage :id="id" class="h-7 w-8 shrink-0" :style="{ background: qualityGlow(set.quality, 35) }" />
      <span class="truncate">{{ relicName(id) }}</span>
    </li>
  </ul>

  <template v-if="otherBonuses.length">
    <p class="mt-4 mb-1.5 text-xs font-semibold text-muted">Other set bonuses</p>
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
      <template v-for="b in otherBonuses" :key="b.label">
        <dt class="text-muted">{{ b.label }}</dt>
        <dd>{{ b.effect }}</dd>
      </template>
    </dl>
  </template>
</template>
