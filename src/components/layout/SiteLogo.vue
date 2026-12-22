<script setup>
/**
 * The site's logo and name, linking home: in the header (below lg) and at the top of the sidebar (lg up).
 * compact: just the mark (the sidebar folded to a rail); the name stays for screen readers.
 */
import { SITE_NAME } from '../../router.js';

defineProps({ compact: { type: Boolean, default: false } });
</script>

<template>
  <RouterLink to="/" class="flex items-center gap-2.5 pointer-coarse:py-2 font-display text-xl font-semibold text-ink">
    <svg viewBox="0 0 32 32" class="size-7 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" class="fill-ink" />
      <path d="M16 6l8.5 8.5L16 26 7.5 14.5z" class="fill-accent-rail" />
      <path d="M7.5 14.5h17M16 6l-3.5 8.5L16 26l3.5-11.5z" fill="none" class="stroke-ink" stroke-width="1.3" />
    </svg>
    <span :class="compact && 'sr-only'">{{ SITE_NAME }}</span>
  </RouterLink>
</template>
