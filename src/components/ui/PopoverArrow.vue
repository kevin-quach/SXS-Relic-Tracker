<script setup>
/**
 * The arrow on a popover card's edge, pointing at what it's about (`points`: up, down, left or right). Its base
 * overlaps the card's border by 1px to hide that bit of border. Place it with classes and a style on the card's
 * edge (e.g. bottom-[calc(100%-1px)] and left: the target's centre); it centres itself on that point.
 */
import { computed } from 'vue';

const props = defineProps({ points: { type: String, default: 'up' } });
const across = computed(() => props.points === 'up' || props.points === 'down');
</script>

<template>
  <svg
    v-if="across"
    aria-hidden="true"
    width="18"
    height="9"
    viewBox="0 0 18 9"
    class="absolute z-10 -translate-x-1/2 overflow-visible fill-surface stroke-line"
    :class="{ 'rotate-180': points === 'down' }"
  >
    <path d="M0 9.5 L9 0.5 L18 9.5" stroke-width="1" stroke-linejoin="round" />
  </svg>
  <svg
    v-else
    aria-hidden="true"
    width="9"
    height="18"
    viewBox="0 0 9 18"
    class="absolute z-10 -translate-y-1/2 overflow-visible fill-surface stroke-line"
    :class="{ '-scale-x-100': points === 'left' }"
  >
    <path d="M-0.5 0 L8.5 9 L-0.5 18" stroke-width="1" stroke-linejoin="round" />
  </svg>
</template>
