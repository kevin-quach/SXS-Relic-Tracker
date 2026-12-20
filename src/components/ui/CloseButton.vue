<script setup>
/** The × that closes a modal, drawer or sheet. Position it with a class. 36px, or 44px where touch is the main input (the touch-target size guidelines ask for). */
</script>

<template>
  <button
    type="button"
    class="flex size-9 items-center pointer-coarse:size-11 justify-center rounded-ctl text-muted hover:bg-raised hover:text-ink"
    aria-label="Close"
  >
    <FaIcon icon="xmark" class="text-lg" />
  </button>
</template>
