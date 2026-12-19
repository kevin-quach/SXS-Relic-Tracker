<script setup>
/**
 * The small dark label beside an icon-only button, shown on hover and keyboard focus (IconButton, the quick
 * toolbar's show tab). Put it next to the button inside a `group relative` wrapper. Hidden from screen readers:
 * the button's aria-label says the same.
 *   placement: "right" (default) or "top"
 */
defineProps({ placement: { type: String, default: 'right' } });
</script>

<template>
  <span
    role="tooltip"
    aria-hidden="true"
    class="pointer-events-none absolute z-20 rounded-ctl bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-surface opacity-0 shadow-card transition-opacity duration-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
    :class="placement === 'top' ? 'bottom-full left-1/2 mb-2 -translate-x-1/2' : 'top-1/2 left-full ml-2.5 -translate-y-1/2'"
  >
    <slot />
  </span>
</template>
