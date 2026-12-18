<script setup>
/**
 * A row's name: a quality badge for a relic row, plain indented text for a set row (row-tones.js). A set row
 * with `badge` (it opens its rarity, see opensRarity) shows the rarity badge before its name, not indented.
 */
import { computed } from 'vue';
import QualityBadge from '../ui/QualityBadge.vue';
import { toneOf } from './row-tones.js';

const props = defineProps({ rowType: { type: Object, required: true }, badge: { type: Boolean, default: false } });
const tone = computed(() => toneOf(props.rowType));
</script>

<template>
  <span v-if="badge && !tone.quality" class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm leading-tight text-muted" data-set-badge>
    <QualityBadge :quality="rowType.quality" />
    {{ rowType.label }}
  </span>
  <span v-else class="text-sm leading-tight" :class="tone.label">
    <QualityBadge v-if="tone.quality" :quality="tone.quality" :label="rowType.label" />
    <template v-else>{{ rowType.label }}</template>
  </span>
</template>
