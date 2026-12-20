<script setup>
/** The main line of a relic's or set's details, the thing to read first: large, between two lines, under a label. */
defineProps({ label: { type: String, required: true } });
</script>

<template>
  <div class="mt-4 border-y border-on-image/20 py-3" data-relic-effect>
    <p class="eyebrow text-on-image/50!">{{ label }}</p>
    <p class="mt-1 flex flex-wrap items-baseline gap-x-2 font-display text-xl leading-tight font-semibold"><slot /></p>
  </div>
</template>
