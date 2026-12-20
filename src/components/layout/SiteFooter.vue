<script setup>
/**
 * The site footer: the theme switch first, at the left (where it often is, and clear of the floating Settings button
 * on touch screens), then what the site is, where progress lives and where the data comes from. On phones the switch
 * is in the menu instead (the Settings button would cover it here).
 */
import { SITE_NAME } from '../../router.js';
import ThemeToggle from './ThemeToggle.vue';
</script>

<template>
  <footer class="border-t border-line bg-surface py-5 text-sm text-faint">
    <div class="wrap flex flex-wrap items-center gap-x-6 gap-y-3">
      <ThemeToggle class="max-sm:hidden" />
      <p class="min-w-0 flex-1 basis-72">
        {{ SITE_NAME }} · Progress is saved in this browser. Use Export to move it to another device. Relic data and icons
        from
        <a href="https://www.purrwikimania.com/relics" class="underline underline-offset-2 hover:text-ink" target="_blank" rel="noopener">Purrwikimania</a>.
      </p>
    </div>
  </footer>
</template>
