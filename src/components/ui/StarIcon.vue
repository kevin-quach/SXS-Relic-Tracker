<script setup>
/**
 * A star: public/icons/star.svg (gold), or with `prismatic` the awakened star, immortal_star.svg. `lit` false greys
 * it out (an unlit star in the popover's rating). No glow: the art carries its own colour. Size it with a class,
 * e.g. size-6. Decorative: the button or box has the label.
 */
const props = defineProps({
  prismatic: { type: Boolean, default: false },
  lit: { type: Boolean, default: true },
});
const base = import.meta.env.BASE_URL;
</script>

<template>
  <img
    :src="`${base}icons/${props.prismatic ? 'immortal_star' : 'star'}.svg`"
    alt=""
    width="20"
    height="20"
    class="inline-block shrink-0 object-contain transition-[opacity,filter]"
    :class="!lit && 'opacity-40 grayscale'"
    :data-star="prismatic ? 'prismatic' : 'gold'"
  />
</template>
