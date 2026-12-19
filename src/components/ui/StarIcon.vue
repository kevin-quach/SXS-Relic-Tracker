<script setup>
/**
 * A star: public/icons/star.svg (gold), or with `prismatic` the awakened star, immortal_star.svg. `lit` false greys
 * it out (an unlit star in the popover's rating); a lit one has a tiny glow in its colour (`glow` false turns that
 * off, e.g. at badge size). Size it with a class, e.g. size-6. Decorative: the button or box has the label.
 */
const props = defineProps({
  prismatic: { type: Boolean, default: false },
  lit: { type: Boolean, default: true },
  glow: { type: Boolean, default: true },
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
    :class="[
      !lit
        ? 'opacity-40 grayscale'
        : glow &&
          (prismatic
            ? 'drop-shadow-[0_0_2px_color-mix(in_oklab,var(--star-6)_80%,transparent)]'
            : 'drop-shadow-[0_0_2px_color-mix(in_oklab,var(--star-4)_80%,transparent)]'),
    ]"
    :data-star="prismatic ? 'prismatic' : 'gold'"
  />
</template>
