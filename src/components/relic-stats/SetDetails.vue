<script setup>
/**
 * A set's details, in the relic popover or sheet (RelicPopover), laid out as the game does: name and rarity, the bonus
 * this box counts (its row: Complete set, 3-star or Awakened) on the box's stat, then its relics and its three bonuses
 * (SetMembers). A share shows a set as one box (`tip.tiers`, its bonus boxes): no single bonus then, the list says
 * which it has.
 *   tip: the popover's box (useRelicTip); closable: leave room for a close button at the top right
 */
import { computed } from 'vue';
import QualityBadge from '../ui/QualityBadge.vue';
import PopoverEffect from './PopoverEffect.vue';
import SetMembers from './SetMembers.vue';
import { effectLabel } from '../../data/index.js';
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
</script>

<template>
  <p class="font-display text-lg leading-tight font-semibold" :class="closable && 'pr-8 pointer-coarse:pr-10'">{{ set.name }}</p>
  <p class="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
    <QualityBadge :quality="set.quality" />
    <FaIcon icon="layer-group" class="text-[13px]" aria-hidden="true" />
    Set
  </p>

  <PopoverEffect v-if="!tip.tiers" :label="`${tip.row.label} bonus`">
    <template v-if="base != null">{{ effectLabel(tip.stat) }} +{{ percent(base) }}</template>
    <template v-else>{{ bonus?.effect }}</template>
  </PopoverEffect>

  <SetMembers :set-id="tip.item.id" :tiers="tip.tiers" />
</template>
