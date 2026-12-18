<script setup>
/**
 * Banner above the relic series of one region (or of two regions, for shared series): its background picture
 * (regions.json "background", or banners.json for a shared banner; files in public/backgrounds/) across the whole
 * banner, with a slightly see-through dark shade behind the name (--color-image-shade) so it reads on any picture.
 * The region's colour sits underneath: shown while the picture loads, or alone for a region without one.
 *
 * Its show/hide (eye) button folds the relic series under the banner away or brings them back; it doesn't
 * change the totals. While they're shown, the button is hidden until the banner is hovered (75%), and full
 * strength when hovered itself or focused by keyboard. While they're hidden, it always shows, with "Hidden".
 * Touch screens, which can't hover, always show it at 75%.
 */
import { computed } from 'vue';
import { backgroundUrl, bannerPicture } from '../../data/index.js';

const props = defineProps({
  regions: { type: Array, required: true },
  /** Whether the relic series under the banner are folded away. */
  hidden: { type: Boolean, default: false },
});
defineEmits(['toggle']);

const name = computed(() => props.regions.map((r) => r.name).join(' + '));
const fill = computed(() => {
  const colors = props.regions.map((r) => r.color).filter(Boolean);
  return colors.length > 1 ? `linear-gradient(90deg, ${colors.join(', ')})` : colors[0] || 'var(--color-raised)';
});
const pic = computed(() => bannerPicture(props.regions));
const action = computed(() => `${props.hidden ? 'Show' : 'Hide'} the relic series in ${name.value}`);
</script>

<template>
  <h2
    class="group relative mt-6 mb-1 flex h-16 items-center overflow-hidden rounded-card px-4 shadow-card first:mt-4 sm:mt-9 sm:h-24 sm:px-6 sm:first:mt-5"
    :style="{ background: fill }"
  >
    <img
      v-if="pic"
      :src="backgroundUrl(pic.background)"
      alt=""
      loading="lazy"
      class="absolute inset-0 size-full object-cover"
      :style="{ objectPosition: pic.backgroundPosition || 'center' }"
    />
    <span
      v-if="pic"
      aria-hidden="true"
      class="absolute inset-0 bg-[linear-gradient(to_right,var(--color-image-shade),transparent_75%)]"
      data-banner-shade
    />
    <span class="relative text-xl tracking-tight text-on-image [text-shadow:0_1px_3px_var(--color-image-wash)] sm:text-[1.75rem]">
      {{ name }}
    </span>
    <button
      type="button"
      class="relative ml-auto flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-ctl bg-image-wash px-2.5 font-sans text-sm font-medium text-on-image backdrop-blur-sm transition-opacity hover:opacity-100! focus-visible:opacity-100! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image"
      :class="hidden ? 'opacity-75' : 'opacity-0 group-hover:opacity-75 [@media(hover:none)]:opacity-75'"
      :aria-label="action"
      :aria-expanded="String(!hidden)"
      :title="action"
      @click="$emit('toggle')"
    >
      <span v-if="hidden" aria-hidden="true">Hidden</span>
      <FaIcon :icon="hidden ? 'eye-slash' : 'eye'" />
    </button>
  </h2>
</template>
