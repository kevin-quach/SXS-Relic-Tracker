<script setup>
defineProps({ small: { type: Boolean, default: false } });
</script>

<template>
  <span
    class="inline-flex items-center rounded-full border border-accent/60 bg-accent-wash font-mono font-medium tracking-[0.1em] text-accent uppercase"
    :class="small ? 'px-1.5 text-[9.5px] leading-4' : 'px-2.5 py-0.5 text-xs'"
  >
    WIP
  </span>
</template>
