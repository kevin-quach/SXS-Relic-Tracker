<script setup>
/**
 * A relic's details, in the relic popover or sheet (RelicPopover), kept short: name, rarity and element (its icon,
 * then its element stat), its effect on the box's stat at 0★ (base, like the base totals) with what its stars or
 * awakening add right after it in green, as the totals card shows it (the full figures are in the stat details),
 * where it's from (a link that jumps to that relic series card), its stars (StarRating), then, as the
 * game shows it, its set: the set's relics, this one marked, and its bonuses (SetMembers); left out under Relics only
 * (set bonuses off), and folded to one line in the popover and the sheet (`fold`) until opened.
 *   tip: the popover's box (useRelicTip); series: the box's relic series; sheet: shown as the touch sheet (larger
 *   star buttons)
 */
import { computed } from 'vue';
import ElementIcon from '../ui/ElementIcon.vue';
import QualityBadge from '../ui/QualityBadge.vue';
import RelicImage from './RelicImage.vue';
import PopoverEffect from './PopoverEffect.vue';
import StarRating from './StarRating.vue';
import SetMembers from './SetMembers.vue';
import { qualityGlow } from '../../data/index.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';
import { useTrackerView } from '../../composables/useTrackerView.js';
import { percent } from '../../core/format.js';
import { setOfRelic } from '../../core/model.js';

const props = defineProps({
  tip: { type: Object, required: true },
  series: { type: Object, default: null },
  sheet: { type: Boolean, default: false },
  closable: { type: Boolean, default: false }, // a close button sits at the top right: the title leaves room
  fold: { type: Boolean, default: false }, // the set starts as one line (SetMembers' foldable)
});
const view = useTrackerView();
const { goToSeries } = useSeriesJump();

const setId = computed(() => (view.setBonuses ? setOfRelic(view.data, props.tip.item.id) : null));

const relic = computed(() => props.tip.item.relic);
const star = computed(() => view.star(props.tip.key));
const base = computed(() => view.rate(props.tip.row.key, props.tip.stat.key));
const value = computed(() => view.valueAt(props.tip.row.key, props.tip.stat.key, star.value));
// "Water Affinity 12.5" → "Affinity 12.5": the element itself is shown as its icon. Stars multiply it too.
const element = computed(() => {
  const e = relic.value.elementStat;
  if (!e) return '';
  const v = Math.floor(e.value * (view.data.stars[star.value] ?? 1) * 100) / 100;
  return `${e.name.replace(new RegExp(`^${relic.value.element}\\s+`), '')} ${v}${e.unit}`;
});
</script>

<template>
  <div class="flex items-center gap-3.5" :class="closable && 'pr-8 pointer-coarse:pr-10'">
    <RelicImage :id="tip.item.id" class="h-14 w-16 shrink-0" :style="{ background: qualityGlow(relic.quality) }" />
    <div class="min-w-0">
      <p class="font-display text-lg leading-tight font-semibold">{{ relic.name }}</p>
      <p class="mt-1.5 flex items-center gap-1.5">
        <QualityBadge :quality="relic.quality" />
        <ElementIcon :element="relic.element" />
        <span v-if="element" class="text-[13px] text-ink" data-element-stat>{{ element }}</span>
      </p>
    </div>
  </div>

  <!-- "Base effect" (like a set's "Complete set bonus"): the value the base totals count, then (with stars) what stars
       or awakening add, in green beside it, as in the totals card. -->
  <PopoverEffect :label="base != null ? 'Base effect' : 'Effect'">
    <template v-if="base != null">
      {{ tip.stat.label }} +{{ percent(base) }}
      <span v-if="star" class="font-mono text-sm font-semibold text-good" data-star-extra>+{{ percent(value - base) }}</span>
    </template>
    <template v-else>{{ relic.effect }}</template>
  </PopoverEffect>

  <dl v-if="relic.from" class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
      <dt class="text-muted">From</dt>
      <dd>
        <a
          v-if="series && !view.readonly"
          :href="`#${seriesAnchor(series.id)}`"
          class="rounded-sm text-accent underline decoration-accent-rail underline-offset-2 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-accent"
          :title="`Go to ${series.name}`"
          @click.prevent="goToSeries(series.id)"
          >{{ relic.from }}</a
        >
        <template v-else>{{ relic.from }}</template>
      </dd>
  </dl>

  <!-- No heading: the rating says what it is (screen readers hear its group named Stars). -->
  <div class="mt-4">
    <StarRating :tick-key="tip.key" :large="sheet" />
  </div>

  <SetMembers v-if="setId" :set-id="setId" :title="view.data.relics.sets[setId].name" named :current="tip.item.id" :foldable="fold" />
</template>
