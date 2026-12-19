<script setup>
/**
 * The awakened star: public/icons/immortal_star.svg, in place of a star icon (the star badge on an awakened box,
 * the popover's Awakened button), with a tiny glow in the awakened colour (--star-6; `glow` false turns it off).
 * Size it with a class, e.g. size-4. Decorative: the box or button has the label.
 */
defineProps({ glow: { type: Boolean, default: true } });
const src = `${import.meta.env.BASE_URL}icons/immortal_star.svg`;
</script>

<template>
  <img
    :src="src"
    alt=""
    width="20"
    height="20"
    class="inline-block shrink-0 object-contain"
    :class="{ 'drop-shadow-[0_0_2px_color-mix(in_oklab,var(--star-6)_80%,transparent)]': glow }"
    data-awakened-star
  />
</template>
