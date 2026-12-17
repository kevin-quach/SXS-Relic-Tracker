<script setup>
/**
 * An element's icon in place of its name: public/icons/sxs_<element>_icon.png, e.g. "Wind" → sxs_wind_icon.png.
 * The element's name is the image's alt text and tooltip, so it still reads for screen readers.
 */
defineProps({ element: { type: String, required: true } });

const src = (el) => `${import.meta.env.BASE_URL}icons/sxs_${el.toLowerCase()}_icon.png`;
</script>

<template>
  <img
    :src="src(element)"
    :alt="element"
    :title="element"
    width="124"
    height="124"
    class="inline-block size-[1.35em] shrink-0 align-middle"
  />
</template>
