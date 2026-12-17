<script setup>
/**
 * An element's icon in place of its name: public/icons/sxs_<element>_icon.png, e.g. "Wind" → sxs_wind_icon.png,
 * with a slight glow in the element's colour.
 * The element's name is the image's alt text and tooltip, so it still reads for screen readers.
 */
defineProps({ element: { type: String, required: true } });

const GLOW = {
  Fire: '#ff6b3d',
  Water: '#3fa2ff',
  Wind: '#3fd6a0',
  Light: '#ffd34d',
  Dark: '#a66bff',
};
const src = (el) => `${import.meta.env.BASE_URL}icons/sxs_${el.toLowerCase()}_icon.png`;
const glow = (el) =>
  GLOW[el] ? { filter: `drop-shadow(0 0 3px color-mix(in oklab, ${GLOW[el]} 70%, transparent))` } : null;
</script>

<template>
  <img
    :src="src(element)"
    :alt="element"
    :title="element"
    width="124"
    height="124"
    class="inline-block size-[1.35em] shrink-0 align-middle"
    :style="glow(element)"
  />
</template>
