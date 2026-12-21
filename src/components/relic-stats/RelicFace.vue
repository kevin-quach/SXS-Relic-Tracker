<script>
import { QUALITY_COLORS } from '../../data/index.js';

// Awakened: the holographic gradient (--star-holo in app.css) as the border, with a glow in --star-6.
const holo = (fill, glow) => ({
  borderColor: 'transparent',
  background: `${fill} padding-box, var(--star-holo) border-box`,
  boxShadow: `0 0 ${glow}`,
});
const rarityColor = (quality) => QUALITY_COLORS[quality]?.color ?? 'var(--color-muted)';
export const itemQuality = (item) => (item.kind === 'relic' ? item.relic.quality : item.set.quality);

/**
 * The style of a box around a RelicFace (its border): a collected box's border in its rarity's colour; an awakened
 * relic's the holographic gradient, with a wash and a glow. Null when not collected (the box's own border shows).
 */
export function faceBoxStyle(item, ticked, awakened) {
  if (!ticked) return null;
  if (awakened) return holo('var(--star-holo-wash)', '10px color-mix(in oklab, var(--star-6) 75%, transparent)');
  return { borderColor: rarityColor(itemQuality(item)) };
}
</script>

<script setup>
/**
 * What a relic box shows inside its border, in the tracker (RelicTick) and on a share (ShareBox) alike: the rarity's
 * glow behind, the relic's icon or the set's four, greyed until collected, and, once collected, a badge at its
 * top right with its stars (a check at 0★; the awakened star, prismatic, in a holographic badge). The box around it
 * is `relative isolate` with its border styled by faceBoxStyle().
 *   item: from boxItem(); ticked: collected; star: its star level; max: the awakened level
 */
import { computed } from 'vue';
import { qualityGlow } from '../../data/index.js';
import StarIcon from '../ui/StarIcon.vue';
import RelicImage from './RelicImage.vue';

const props = defineProps({
  item: { type: Object, required: true },
  ticked: { type: Boolean, default: false },
  star: { type: Number, default: 0 },
  max: { type: Number, required: true },
});
const awakened = computed(() => props.ticked && props.star === props.max);
const glow = computed(() => qualityGlow(itemQuality(props.item)));
const badge = computed(() =>
  awakened.value
    ? {
        ...holo('linear-gradient(var(--color-surface), var(--color-surface))', '6px color-mix(in oklab, var(--star-6) 60%, transparent)'),
        color: 'color-mix(in oklab, var(--star-6) 72%, var(--color-ink))',
      }
    : { color: 'var(--color-ink)', background: 'var(--color-surface)', borderColor: rarityColor(itemQuality(props.item)) },
);
</script>

<template>
  <span
    class="pointer-events-none absolute inset-0 -z-10 rounded-ctl transition-[opacity,filter]"
    :class="ticked ? 'opacity-100' : 'opacity-30 grayscale'"
    :style="{ background: glow }"
    aria-hidden="true"
  />
  <RelicImage
    v-if="item.kind === 'relic'"
    :id="item.id"
    loading="lazy"
    class="size-full p-0.5 transition"
    :class="{ 'opacity-45 grayscale': !ticked }"
  />
  <span v-else class="grid size-4/5 grid-cols-2 grid-rows-2 transition" :class="{ 'opacity-45 grayscale': !ticked }">
    <RelicImage v-for="id in item.set.relics.slice(0, 4)" :id="id" :key="id" loading="lazy" class="size-full min-h-0 min-w-0" />
  </span>
  <span
    v-if="ticked"
    class="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center gap-px rounded-[3px] border px-1 font-mono text-[9px] leading-none font-semibold"
    :style="badge"
    aria-hidden="true"
  >
    <StarIcon v-if="awakened" prismatic class="size-3" />
    <template v-else-if="star">{{ star }}<StarIcon class="size-2.5" :glow="false" /></template>
    <FaIcon v-else icon="check" />
  </span>
</template>
