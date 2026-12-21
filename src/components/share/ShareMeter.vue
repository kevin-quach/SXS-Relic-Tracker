<script setup>
/**
 * A thin progress bar for the share page: `have` of `total`, in the accent colour or `color` (a rarity's). Its numbers
 * are written next to it by whoever uses it; the bar itself is decoration (aria-hidden).
 */
import { computed } from 'vue';

const props = defineProps({
  have: { type: Number, required: true },
  total: { type: Number, required: true },
  color: { type: String, default: '' },
  thick: { type: Boolean, default: false },
});
const width = computed(() => (props.total ? (props.have / props.total) * 100 : 0) + '%');
</script>

<template>
  <span class="block overflow-hidden bg-raised" :class="thick ? 'h-2' : 'h-1'" aria-hidden="true">
    <i class="block h-full" :class="!color && 'bg-accent-rail'" :style="{ width, background: color || undefined }" />
  </span>
</template>
