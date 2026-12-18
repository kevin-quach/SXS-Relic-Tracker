<script setup>
/**
 * An element's icon in place of its name: public/icons/sxs_<element>_icon.png, e.g. "Wind" → sxs_wind_icon.png.
 * The element's name is the image's alt text and tooltip, so it still reads for screen readers. It sits on a
 * small black tile (--color-icon-backing), so it stands out on the popover's background picture in either theme.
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
    class="inline-block size-[1.5em] shrink-0 rounded-xs bg-icon-backing p-[0.15em] align-middle"
  />
</template>
