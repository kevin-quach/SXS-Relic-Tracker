<script setup>
/**
 * Banner above the relic series of one region (or of two regions, for shared series): the region's solid
 * colour, with its background picture (regions.json "background", or banners.json for a shared banner; files in public/backgrounds/) fading
 * into it from the right. A region without a picture shows just the colour.
 * Its switch turns every relic series under the banner on or off (v-model:counted: on while any is on).
 * The switch is hidden until the banner is hovered (75%), and full strength when hovered itself or focused
 * by keyboard. Touch screens, which can't hover, always show it at 75%.
 */
import { computed } from 'vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import { backgroundUrl, bannerPicture } from '../../data/index.js';

const props = defineProps({ regions: { type: Array, required: true } });
const counted = defineModel('counted', { type: Boolean, default: true });

const name = computed(() => props.regions.map((r) => r.name).join(' + '));
const fill = computed(() => {
  const colors = props.regions.map((r) => r.color).filter(Boolean);
  return colors.length > 1 ? `linear-gradient(90deg, ${colors.join(', ')})` : colors[0] || 'var(--color-raised)';
});
const pic = computed(() => bannerPicture(props.regions));
</script>

<template>
  <h2
    class="group relative mt-9 mb-1 flex h-20 items-center overflow-hidden rounded-[var(--radius-card)] px-5 shadow-card first:mt-5 sm:h-24 sm:px-6"
    :style="{ background: fill }"
  >
    <img
      v-if="pic"
      :src="backgroundUrl(pic.background)"
      alt=""
      loading="lazy"
      class="absolute inset-y-0 right-0 h-full w-full object-cover [mask-image:linear-gradient(to_right,transparent_25%,#000_75%)] sm:w-4/5 sm:[mask-image:linear-gradient(to_right,transparent,#000_55%)]"
      :style="{ objectPosition: pic.backgroundPosition || 'center' }"
    />
    <span class="relative text-2xl tracking-tight text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.45)] sm:text-[1.75rem]">
      {{ name }}
    </span>
    <ToggleSwitch
      v-model="counted"
      on-dark
      :aria-label="`Include every relic series in ${name} in the totals`"
      class="relative ml-auto rounded-full bg-black/30 px-1.5 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-75 hover:opacity-100! has-[:focus-visible]:opacity-100! [@media(hover:none)]:opacity-75"
    />
  </h2>
</template>
