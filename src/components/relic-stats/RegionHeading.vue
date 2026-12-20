<script setup>
/**
 * The header of a region card (SeriesList.vue), for one region or two (shared series): its background picture
 * (regions.json "background", or banners.json for a shared banner; files in public/backgrounds/) across the whole
 * banner, with a slightly see-through dark shade behind the name (--color-image-shade) so it reads on any picture.
 * The region's colour sits underneath: shown while the picture loads, or alone for a region without one.
 *
 * The whole banner is one button (inside the heading, as accordions do) that folds the relic series under it away
 * or brings them back; it doesn't change the totals. aria-expanded says which. With a mouse, hovering brightens the
 * picture a little to show it can be clicked (hover: only applies on devices that can hover). A chevron at its right
 * end turns with it (down: open, right: folded), like a relic series header's. Regions the server hasn't reached
 * yet come last, under the "Not yet unlocked" divider (SeriesList.vue).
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
  <h2>
    <button
      type="button"
      class="group relative flex h-16 w-full cursor-pointer items-center overflow-hidden px-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-on-image sm:h-24 sm:px-6"
      :style="{ background: fill }"
      :aria-expanded="String(!hidden)"
      :title="action"
      data-region-toggle
      @click="$emit('toggle', $event.currentTarget)"
    >
      <img
        v-if="pic"
        :src="backgroundUrl(pic.background)"
        alt=""
        loading="lazy"
        class="absolute inset-0 size-full object-cover transition-[filter] duration-200 group-hover:brightness-115"
        :style="{ objectPosition: pic.backgroundPosition || 'center' }"
      />
      <span
        v-if="pic"
        aria-hidden="true"
        class="absolute inset-0 bg-[linear-gradient(to_right,var(--color-image-shade),transparent_75%)]"
        data-banner-shade
      />
      <!-- The same shade from the right, behind the chevron. -->
      <span
        v-if="pic"
        aria-hidden="true"
        class="absolute inset-0 bg-[linear-gradient(to_left,var(--color-image-shade),transparent_30%)]"
      />
      <span class="relative text-xl tracking-tight text-on-image [text-shadow:0_1px_3px_var(--color-image-wash)] sm:text-[1.75rem]">
        {{ name }}
      </span>
      <span class="relative ml-auto shrink-0 pl-3 text-sm text-on-image [filter:drop-shadow(0_1px_2px_var(--color-image-wash))] sm:text-base">
        <FaIcon icon="chevron-down" class="transition-transform" :class="{ '-rotate-90': hidden }" aria-hidden="true" />
      </span>
    </button>
  </h2>
</template>
