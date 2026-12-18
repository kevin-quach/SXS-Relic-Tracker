<script setup>
/** A row's name: a quality badge for a relic row, plain indented text for a set row (row-tones.js). */
import { computed } from 'vue';
import QualityBadge from '../ui/QualityBadge.vue';
import { toneOf } from './row-tones.js';

const props = defineProps({ rowType: { type: Object, required: true } });
const tone = computed(() => toneOf(props.rowType));
</script>

<template>
  <span class="text-sm leading-tight" :class="tone.label">
    <QualityBadge v-if="tone.quality" :quality="tone.quality" :label="rowType.label" />
    <template v-else>{{ rowType.label }}</template>
  </span>
</template>
