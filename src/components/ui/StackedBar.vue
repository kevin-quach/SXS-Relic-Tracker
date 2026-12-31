<script setup>
/**
 * A horizontal stacked bar: each segment as wide as its share of the total, in its colour, split from the next by a
 * 2px gap (the row's own background), each named in its tooltip. Empty segments are left out; with nothing at all it's
 * an empty track. Screen readers hear `label` (say what each part holds, e.g. "Mythic: 0★ 3, 1★ 1, …").
 *   segments  [{ key, value, color, title }]
 */
import { computed } from 'vue';

const props = defineProps({
  segments: { type: Array, required: true },
  label: { type: String, required: true },
});
const shown = computed(() => props.segments.filter((s) => s.value > 0));
</script>

<template>
  <span
    class="flex h-3 w-full gap-0.5 overflow-hidden rounded-xs"
    :class="{ 'bg-line': !shown.length }"
    role="img"
    :aria-label="label"
  >
    <span
      v-for="s in shown"
      :key="s.key"
      class="h-full basis-0"
      :style="{ flexGrow: s.value, background: s.color }"
      :title="s.title"
      :data-segment="s.key"
    />
  </span>
</template>
