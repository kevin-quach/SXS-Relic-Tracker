<script setup>
/**
 * An element's icon in place of its name: public/icons/<element>.svg (e.g. "Wind" → wind.svg) used as a mask over
 * the element's gradient (--element-<element> in app.css), so the shape comes from the SVG and the colour from the
 * theme. A soft glow in the element's darker colour (--element-<element>-glow) sits behind it for contrast; it's
 * on the wrapper, since a filter on the masked span would be masked away too. The element's name is the label and tooltip, for screen readers.
 */
import { computed } from 'vue';

const props = defineProps({ element: { type: String, required: true } });

const key = computed(() => props.element.toLowerCase());
const style = computed(() => {
  const mask = `url(${import.meta.env.BASE_URL}icons/${key.value}.svg) center / contain no-repeat`;
  return { mask, WebkitMask: mask, background: `var(--element-${key.value})` };
});
const glow = computed(() => ({ filter: `drop-shadow(0 0 1px var(--element-${key.value}-glow))` }));
</script>

<template>
  <span
    role="img"
    :aria-label="element"
    :title="element"
    :data-element="key"
    class="inline-block size-[1.6em] shrink-0 align-middle"
    :style="glow"
  >
    <span class="block size-full" :style="style" />
  </span>
</template>
