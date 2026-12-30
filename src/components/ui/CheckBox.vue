<script setup>
/**
 * A checkbox in the theme's colours, for selecting things (the Collection Tracker's bulk edit): a native
 * <input type="checkbox"> (so keyboards, screen readers and forms work as usual) drawn with sharp corners, a
 * `line-strong` border on `surface`, and when checked filled with `ink` and a check in `surface`, like a primary
 * button (light on dark in the dark theme). `indeterminate` shows a dash instead (some of a group checked).
 * Everything else (aria-label, data-*, @click, @change) goes to the input.
 *   size  "md" (16px) or "lg" (20px, for fingers)
 */
defineOptions({ inheritAttrs: false });
defineProps({
  checked: { type: Boolean, default: false },
  indeterminate: { type: Boolean, default: false },
  size: { type: String, default: 'md' },
});
</script>

<template>
  <span class="relative inline-flex shrink-0" :class="size === 'lg' ? 'size-5' : 'size-4'">
    <input
      v-bind="$attrs"
      type="checkbox"
      :checked="checked"
      :indeterminate="indeterminate"
      class="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-xs border border-line-strong bg-surface transition-colors hover:border-muted checked:border-ink checked:bg-ink indeterminate:border-ink indeterminate:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    />
    <FaIcon
      v-if="indeterminate || checked"
      :icon="indeterminate ? 'minus' : 'check'"
      class="pointer-events-none absolute inset-0 m-auto text-surface"
      :class="size === 'lg' ? 'text-[12px]' : 'text-[10px]'"
      aria-hidden="true"
    />
  </span>
</template>
