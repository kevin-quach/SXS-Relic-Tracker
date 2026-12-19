<script setup>
/** Fades its content in and out (menus, tooltips); with `scale`, it grows from slightly smaller too (floating bars). */
defineProps({ scale: { type: Boolean, default: false } });
</script>

<template>
  <Transition
    :enter-from-class="scale ? 'opacity-0 scale-95' : 'opacity-0'"
    :leave-to-class="scale ? 'opacity-0 scale-95' : 'opacity-0'"
    :enter-active-class="scale ? 'transition duration-150' : 'transition-opacity duration-150'"
    :leave-active-class="scale ? 'transition duration-100' : 'transition-opacity duration-100'"
  >
    <slot />
  </Transition>
</template>
