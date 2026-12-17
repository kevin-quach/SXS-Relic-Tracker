<script setup>
/** A relic quality (rarity) as a coloured badge: Mythic, Legendary, Epic or Rare. Text defaults to the quality. */
import { computed } from 'vue';
import { QUALITY_COLORS } from '../../data/index.js';

const props = defineProps({
  quality: { type: String, required: true },
  label: { type: String, default: '' },
});

const style = computed(() => {
  const q = QUALITY_COLORS[props.quality];
  return q ? { background: q.color, color: q.text } : { background: 'var(--color-raised)', color: 'var(--color-muted)' };
});
</script>

<template>
  <span
    class="inline-flex items-center rounded-[5px] px-1.5 py-px font-sans text-xs leading-[1.35] font-semibold"
    :style="style"
  >
    {{ label || quality }}
  </span>
</template>
