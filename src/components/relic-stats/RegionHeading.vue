<script setup>
/** Heading above the series of one region (or of two regions, for shared series). */
defineProps({ regions: { type: Array, required: true } });
</script>

<template>
  <h2 class="mt-9 mb-1 flex items-center gap-3 first:mt-5">
    <span class="flex shrink-0 -space-x-1.5">
      <span
        v-for="r in regions"
        :key="r.id"
        class="flex size-9 items-center justify-center rounded-full border-2 border-ground text-white shadow-sm"
        :style="{ background: r.color }"
      >
        <FaIcon :icon="r.icon" class="text-[15px]" />
      </span>
    </span>
    <span class="text-2xl tracking-tight">{{ regions.map((r) => r.name).join(' + ') }}</span>
    <span class="ml-2 h-px flex-1 bg-line" aria-hidden="true" />
  </h2>
</template>
