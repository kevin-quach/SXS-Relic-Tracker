<script setup>
/**
 * A relic's details, in the relic popover or sheet (RelicPopover): name, rarity and element, its effect on the
 * box's stat at its star level (with what the stars add), element stat, set, where it's from (a link that jumps
 * to that relic series card) and its stars (StarRating).
 *   tip: the popover's box (useRelicTip); series: the box's relic series; sheet: shown as the touch sheet (larger
 *   star buttons)
 */
import { computed } from 'vue';
import ElementIcon from '../ui/ElementIcon.vue';
import QualityBadge from '../ui/QualityBadge.vue';
import RelicImage from './RelicImage.vue';
import PopoverEffect from './PopoverEffect.vue';
import StarRating from './StarRating.vue';
import { qualityGlow } from '../../data/index.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { percent } from '../../core/format.js';

const props = defineProps({
  tip: { type: Object, required: true },
  series: { type: Object, default: null },
  sheet: { type: Boolean, default: false },
  closable: { type: Boolean, default: false }, // a close button sits at the top right: the title leaves room
});
const store = useTrackerStore();
const { goToSeries } = useSeriesJump();

const relic = computed(() => props.tip.item.relic);
const star = computed(() => store.star(props.tip.key));
const base = computed(() => store.rate(props.tip.row.key, props.tip.stat.key));
const value = computed(() => store.valueAt(props.tip.row.key, props.tip.stat.key, star.value));
// "Water Affinity 12.5" → "Affinity 12.5": the element itself is shown as its icon. Stars multiply it too.
const element = computed(() => {
  const e = relic.value.elementStat;
  if (!e) return '';
  const v = Math.floor(e.value * (store.data.stars[star.value] ?? 1) * 100) / 100;
  return `${e.name.replace(new RegExp(`^${relic.value.element}\\s+`), '')} ${v}${e.unit}`;
});
</script>

<template>
  <div class="flex items-center gap-3.5" :class="{ 'pr-8': closable }">
    <RelicImage :id="tip.item.id" class="h-14 w-16 shrink-0" :style="{ background: qualityGlow(relic.quality) }" />
    <div class="min-w-0">
      <p class="font-display text-lg leading-tight font-semibold">{{ relic.name }}</p>
      <p class="mt-1.5 flex items-center gap-1.5">
        <QualityBadge :quality="relic.quality" />
        <ElementIcon :element="relic.element" />
      </p>
    </div>
  </div>

  <PopoverEffect label="Effect">
    <template v-if="base != null">
      {{ tip.stat.label }} +{{ percent(value) }}
      <span v-if="star" class="font-mono text-sm text-good">(+{{ percent(value - base) }})</span>
    </template>
    <template v-else>{{ relic.effect }}</template>
  </PopoverEffect>

  <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
    <template v-if="element">
      <dt class="text-muted">Element</dt>
      <dd class="flex items-center gap-1"><ElementIcon :element="relic.element" />{{ element }}</dd>
    </template>
    <template v-if="relic.set">
      <dt class="text-muted">Set</dt>
      <dd>{{ relic.set }}</dd>
    </template>
    <template v-if="relic.from">
      <dt class="text-muted">From</dt>
      <dd>
        <a
          v-if="series"
          :href="`#${seriesAnchor(series.id)}`"
          class="rounded-sm text-accent underline decoration-accent-rail underline-offset-2 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-accent"
          :title="`Go to ${series.name}`"
          @click.prevent="goToSeries(series.id)"
          >{{ relic.from }}</a
        >
        <template v-else>{{ relic.from }}</template>
      </dd>
    </template>
  </dl>

  <div class="mt-4">
    <p class="mb-2 text-xs font-semibold text-muted">Stars</p>
    <StarRating :tick-key="tip.key" :large="sheet" />
  </div>
</template>
