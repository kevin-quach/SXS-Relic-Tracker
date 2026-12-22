<script setup>
/**
 * What the relic details show, wherever they're drawn (RelicPopover's card and sheet, the stat details' side
 * panel): the relic series' region picture faint at the top (fading out by about 58% of the height), RelicDetails
 * (with StarRating) or SetDetails, then the Collect / Collected button, which collects or uncollects either (a collected
 * relic with no lit star is 0★; read-only, a shared collection through useTrackerView, it just says which). Extra content (the sheet's One tap offer) goes in the default slot.
 * The parent draws the box around it, `relative overflow-hidden` with its padding, so the picture fills it.
 *   tip: the box shown (useRelicTip); sheet: larger star buttons; closable: a close button sits at the top right;
 *   fill: fills a taller parent (a flex column with no bottom padding: the foot is its padding), the Collect button
 *         pinned at its foot, so it's in the same place for a
 *   set as for a relic (the stat details' side panel)
 */
import { computed } from "vue";
import {
  backgroundUrl,
  data,
  regionsOf,
  bannerPicture,
} from "../../data/index.js";
import { useTrackerView } from "../../composables/useTrackerView.js";
import { followsRelics, maxStar, seriesOfKey, setOfBox } from "../../core/model.js";
import RelicDetails from "./RelicDetails.vue";
import SetDetails from "./SetDetails.vue";

const props = defineProps({
  tip: { type: Object, required: true },
  sheet: { type: Boolean, default: false },
  closable: { type: Boolean, default: false },
  fill: { type: Boolean, default: false },
});
const view = useTrackerView();
const item = computed(() => props.tip.item);
const ticked = computed(() => view.isTicked(props.tip.key));
// A collected set bonus that follows its relics (all four tracked) can't be taken back here (its relics would collect
// it again): it says what gave it instead of the button. Not collected yet, it has the Collect button like any other.
const follows = computed(() => !view.readonly && !props.tip.tiers && ticked.value && followsRelics(view.data, setOfBox(view.data, props.tip.key)));
const needs = computed(() => {
  const n = view.data.rowType[props.tip.row.key]?.relicStar ?? 0;
  if (!n) return "collected";
  return n === maxStar(view.data) ? "awakened" : `at ${n}★`;
});
const series = computed(() => data.seriesById[seriesOfKey(props.tip.key)]);
const pic = computed(
  () => series.value && bannerPicture(regionsOf(data, series.value)),
);
</script>

<template>
  <!-- The picture is moved up by 30% of the box's height; the fade stays where it is. -->
  <div
    v-if="pic"
    class="pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent_58%)]"
  >
    <img
      :src="backgroundUrl(pic.background)"
      alt=""
      class="size-full -translate-y-[30%] object-cover"
      :style="{ objectPosition: pic.backgroundPosition || 'center' }"
    />
  </div>
  <div class="relative" :class="fill && 'flex flex-1 flex-col'">
    <RelicDetails
      v-if="item.kind === 'relic'"
      :tip="tip"
      :series="series"
      :sheet="sheet"
      :closable="closable"
      :fold="!fill && !view.readonly"
    />
    <SetDetails v-else :tip="tip" :closable="closable" />
    <!-- Says what it does: "Collect", then "Collected" (pressed, with a check) once it is. For screen readers it's one
         toggle named "Collected", pressed or not ("Collect" is in that name, so what's seen matches what's heard). -->
    <!-- Only in a flex column (fill): takes the spare height, so the button sits at the foot. -->
    <span v-if="fill" class="flex-1" aria-hidden="true" />
    <!-- In a panel (fill) the button, or what stands for it, is pinned to the panel's foot (the panel scrolls), so on a
         short window the details scroll above it and it's never out of reach. It's the panel's bottom padding (pb-4;
         the panel has none of its own, so the button sits as far from the edge stuck or not) and covers its sides
         (-mx-4 px-4). A flex column, so the margins above stay inside its background. Elsewhere it's not a box. -->
    <div :class="fill ? 'sticky bottom-0 -mx-4 flex flex-col bg-surface px-4 pb-4' : 'contents'" data-tip-foot>
    <!-- Read-only (a shared collection): no button, just whether it's collected (a set's whole list says that), lit
         like a set's bonuses there (SetDetails): an ink fill when collected, greyed out when not. -->
    <p
      v-if="view.readonly && !tip.tiers"
      class="mt-4 rounded-xs px-2 py-0.5 text-[13px]"
      :class="ticked ? 'bg-ink font-semibold text-surface' : 'bg-ink/6 text-muted'"
      data-collected-status
    >
      {{ ticked ? "Collected" : "Not collected" }}
    </p>
    <!-- A collected set bonus that follows its relics: lit like a collected bonus, saying what gave it. -->
    <p
      v-else-if="follows"
      class="mt-4 rounded-xs bg-ink px-2 py-1 text-[13px] font-semibold text-surface"
      data-collected-status
      data-follows-relics
    >
      Collected: all four relics {{ needs }}
    </p>
    <button
      v-else-if="!view.readonly"
      type="button"
      aria-label="Collected"
      :aria-pressed="String(!!ticked)"
      data-collected
      class="mt-4 flex h-9 w-full pointer-coarse:h-11 items-center justify-center gap-2 rounded-ctl border text-[13px] font-semibold transition-colors"
      :class="
        ticked
          ? 'border-transparent bg-accent text-surface'
          : 'border-line-strong text-muted hover:border-accent-rail hover:text-ink'
      "
      @click="view.setTick(tip.key, !ticked)"
    >
      <FaIcon
        :icon="ticked ? 'check' : item.kind === 'relic' ? 'gem' : 'layer-group'"
        class="text-xs"
      />
      {{ ticked ? "Collected" : "Collect" }}
    </button>
    </div>
    <slot />
  </div>
</template>
