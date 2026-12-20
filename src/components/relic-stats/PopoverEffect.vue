<script setup>
/**
 * The main line of a relic's or set's details, the thing to read first: large, between two lines, under a label.
 * The `sub` slot is a smaller line under it (a relic's stars), always its own line so the main one never moves.
 */
defineProps({ label: { type: String, required: true } });
</script>

<template>
  <div class="mt-4 border-y border-detail-rule py-3" data-relic-effect>
    <p class="eyebrow text-detail-label!">{{ label }}</p>
    <p class="mt-1 flex flex-wrap items-baseline gap-x-2 font-display text-xl leading-tight font-semibold"><slot /></p>
    <p v-if="$slots.sub" class="mt-1 text-sm" data-relic-effect-sub><slot name="sub" /></p>
  </div>
</template>
