<script setup>
/** Page title block: optional eyebrow, a serif title, an intro line, and a slot for actions. The `aside` slot sits at the
 * right end of the eyebrow line (e.g. a "How to use" button). */
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  intro: { type: String, default: '' },
});
</script>

<template>
  <div class="wrap pt-8 pb-5 sm:pt-11">
    <div v-if="eyebrow || $slots.aside" class="mb-2 flex items-center justify-between gap-3">
      <p class="eyebrow">{{ eyebrow }}</p>
      <slot name="aside" />
    </div>
    <h1 class="flex flex-wrap items-center gap-3 text-[34px] tracking-tight sm:text-[44px]">
      {{ title }}
      <slot name="badge" />
    </h1>
    <p v-if="intro" class="mt-2 max-w-[62ch] font-display text-lg text-muted">{{ intro }}</p>
    <slot />
  </div>
</template>
