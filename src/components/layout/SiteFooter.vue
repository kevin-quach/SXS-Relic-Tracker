<script setup>
import { SITE_NAME } from '../../router.js';
</script>

<template>
  <footer class="border-t border-line bg-surface py-5 text-sm text-faint">
    <div class="wrap">{{ SITE_NAME }} · Progress is saved in this browser. Use Export to move it to another device.
      Relic data and icons from
      <a href="https://www.purrwikimania.com/relics" class="underline underline-offset-2 hover:text-ink" target="_blank" rel="noopener">Purrwikimania</a>.
    </div>
  </footer>
</template>
