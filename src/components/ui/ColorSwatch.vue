<script setup>
/** A small square of colour beside a name: a region's colour, a rarity's. Decorative. */
defineProps({ color: { type: String, required: true } });
</script>

<template>
  <span class="inline-block size-2.5 shrink-0 rounded-xs" :style="{ background: color }" aria-hidden="true" />
</template>
