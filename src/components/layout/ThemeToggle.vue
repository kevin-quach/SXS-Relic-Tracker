<script setup>
import { useTheme } from '../../composables/useTheme.js';

const { theme, toggle } = useTheme();
</script>

<template>
  <button
    type="button"
    class="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:bg-raised hover:text-ink"
    :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="theme === 'dark' ? 'Light theme' : 'Dark theme'"
    @click="toggle"
  >
    <FaIcon :icon="theme === 'dark' ? 'sun' : 'moon'" class="text-[15px]" />
  </button>
</template>
