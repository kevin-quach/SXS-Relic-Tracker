<script setup>
/** Short points as a bulleted list: help cards (the toolbar's "?", How to use). Each item is one line or two. */
defineProps({ items: { type: Array, required: true } });
</script>

<template>
  <ul class="list-disc space-y-1.5 pl-4 marker:text-faint">
    <li v-for="(t, i) in items" :key="i">{{ t }}</li>
  </ul>
</template>
