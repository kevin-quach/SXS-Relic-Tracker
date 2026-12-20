<script setup>
/**
 * A small count in the corner of a button (its parent must be `relative`): how many filters are on, on the Settings
 * buttons (the floating one and the phone header's gear). Read out as `label`. `inset`: inside the button's corner
 * rather than over it, for a button against the screen's edge (the header's gear).
 */
defineProps({
  count: { type: Number, required: true },
  label: { type: String, required: true },
  inset: { type: Boolean, default: false },
});
</script>

<template>
  <span
    class="absolute flex h-5 min-w-5 items-center justify-center rounded-xs bg-accent px-1 font-mono text-[11px] text-surface shadow-card"
    :class="inset ? 'top-0.5 right-0.5' : '-top-1.5 -right-1.5'"
    :aria-label="label"
  >
    {{ count }}
  </span>
</template>
