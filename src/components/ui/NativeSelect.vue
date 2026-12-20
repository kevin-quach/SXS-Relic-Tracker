<script setup>
/**
 * A native <select> styled like the other controls (sharp corners, theme colours, a chevron), so phones get their
 * own picker. Put <option> and <optgroup> elements in the slot; use with v-model (a string). Name it with
 * aria-labelledby or aria-label (passed through to the select).
 *   size  "md" or "lg" (taller, for fingers: the phone drawer), like SegmentedControl
 */
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, required: true });
defineProps({ size: { type: String, default: 'md' } });
</script>

<template>
  <span class="relative block">
    <select
      v-model="model"
      v-bind="$attrs"
      class="w-full cursor-pointer appearance-none truncate rounded-ctl border border-line-strong bg-surface pr-9 pl-3 text-sm text-ink hover:border-accent-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      :class="size === 'lg' ? 'h-11' : 'h-9'"
    >
      <slot />
    </select>
    <FaIcon icon="chevron-down" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted" aria-hidden="true" />
  </span>
</template>
