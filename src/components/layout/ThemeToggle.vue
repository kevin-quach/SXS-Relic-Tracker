<script setup>
/**
 * The theme, as a switch in the site footer: on is dark. The moon and the sun sit in the track, and the knob covers
 * the one that isn't the current theme, so the free space shows it: the sun in light (knob left), the moon in dark
 * (knob right, as a switch that's on). The two are drawn here, not Font Awesome's: its solid sun reads as a cog at
 * this size, next to the Settings gear.
 */
import { useTheme } from '../../composables/useTheme.js';

const { theme, toggle } = useTheme();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="String(theme === 'dark')"
    aria-label="Dark theme"
    :title="theme === 'dark' ? 'Dark theme (select for light)' : 'Light theme (select for dark)'"
    class="relative flex h-7 w-14 shrink-0 items-center justify-between rounded-ctl border border-line-strong bg-raised px-1.5 text-muted transition-colors hover:text-ink"
    data-theme-toggle
    @click="toggle"
  >
    <svg viewBox="0 0 16 16" class="size-3.5" aria-hidden="true">
      <path d="M13.5 9.6A5.5 5.5 0 0 1 6.4 2.5a5.5 5.5 0 1 0 7.1 7.1z" fill="currentColor" />
    </svg>
    <svg viewBox="0 0 16 16" class="size-3.5" aria-hidden="true">
      <circle cx="8" cy="8" r="3" fill="currentColor" />
      <path
        d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3.05 3.05l1.13 1.13M11.82 11.82l1.13 1.13M3.05 12.95l1.13-1.13M11.82 4.18l1.13-1.13"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </svg>
    <span
      class="absolute top-0.5 left-0.5 size-[22px] rounded-xs border border-line-strong bg-surface shadow-card transition-transform duration-200 ease-out motion-reduce:transition-none"
      :class="{ 'translate-x-7': theme === 'dark' }"
      aria-hidden="true"
    />
  </button>
</template>
