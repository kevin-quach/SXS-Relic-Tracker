<script setup>
/**
 * The arrow on a popover card's edge, pointing up or down (`points`) at what it's about. Its base overlaps the
 * card's border by 1px to hide that bit of border. Place it with a class and a style on the card's top or bottom
 * edge (e.g. bottom-[calc(100%-1px)] and left: the target's centre); it centres itself on that point.
 */
defineProps({ points: { type: String, default: 'up' } });
</script>

<template>
  <svg
    aria-hidden="true"
    width="18"
    height="9"
    viewBox="0 0 18 9"
    class="absolute z-10 -translate-x-1/2 overflow-visible fill-surface stroke-line"
    :class="{ 'rotate-180': points === 'down' }"
  >
    <path d="M0 9.5 L9 0.5 L18 9.5" stroke-width="1" stroke-linejoin="round" />
  </svg>
</template>
