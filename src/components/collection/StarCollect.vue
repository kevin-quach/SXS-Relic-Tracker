<script setup>
/**
 * A relic's collect toggle in the Collection Tracker's Relic column: its icon and its name, in its rarity's colour.
 * Selecting it collects the relic (at 0★) or takes it back. No border and no fill (a fill read as the row being
 * highlighted or selected): the state shows as colour against grey, as a game's collection does, with a check after the
 * name (inline, so it follows the last word when the name wraps): collected, the icon in colour on its rarity's glow, the name in its rarity's colour (same weight either way) and a green check;
 * uncollected, the icon greyed out and the name in muted grey. Under the pointer its background brightens a little
 * (`--color-ctl-hover`, see-through, so it works on any row's background). Screen readers hear "Collected: <name>" or
 * "Uncollected: <name>".
 * A set width (208px, 176px condensed), the name a little smaller than the row's text: it wraps onto two lines (one in
 * condensed rows), and a longer one ends in …, the full name in its tooltip and the row's details.
 *   condensed  a smaller icon (20px, not 40px: ICON_SIZE), for condensed rows
 *   stacked    phone cards, whose name is beside the button: the state in words ("Collected" / "Uncollected") under
 *              the icon instead, with the check after "Collected"
 * Where touch is the main input the button is at least 44px.
 */
import { computed } from 'vue';
import RelicImage from '../relic-stats/RelicImage.vue';
import { qualityGlow } from '../../data/index.js';
import { nameColor } from '../relic-stats/row-names.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  relic: { type: Object, required: true },
  condensed: { type: Boolean, default: false },
  stacked: { type: Boolean, default: false },
});
const store = useTrackerStore();

// The icon's size: 40px, 20px condensed.
const ICON_SIZE = { full: 'size-10', condensed: 'size-5' };
const icon = computed(() => ICON_SIZE[props.condensed ? 'condensed' : 'full']);
// The name: 13px, a step under the row's 14px, so more of it fits; 12px in condensed rows.
const NAME_TEXT = { full: 'text-[13px] leading-tight', condensed: 'text-xs' };
const nameText = computed(() => NAME_TEXT[props.condensed ? 'condensed' : 'full']);
// The name split before its last word, which the check sticks to, so a wrapping name never leaves the check alone on
// the second line.
const nameParts = computed(() => {
  const at = props.relic.name.lastIndexOf(' ') + 1;
  return { head: props.relic.name.slice(0, at), last: props.relic.name.slice(at) };
});
const collected = computed(() => store.relicCollected(props.relic.id));
const layout = computed(() => {
  if (props.stacked) return 'w-[5.75rem] flex-col gap-1 px-1 py-1.5';
  // A set width: the name isn't worth the room, so a long one ends in … (the full name is in the row's details).
  return props.condensed ? 'w-44 gap-2 py-0.5 pr-2.5 pl-1 text-left' : 'w-52 gap-2 py-1 pr-1.5 pl-1 text-left';
});
</script>

<template>
  <button
    type="button"
    class="flex shrink-0 items-center rounded-ctl transition-colors hover:bg-ctl-hover pointer-coarse:min-h-11"
    :class="layout"
    :aria-label="`${collected ? 'Collected' : 'Uncollected'}: ${relic.name}`"
    :title="`${relic.name} (${collected ? 'select to take it back' : 'select to collect it'})`"
    :data-collected="collected"
    data-collect
    @click="store.setRelicCollected(relic.id, !collected)"
  >
    <span class="relative flex shrink-0 items-center justify-center" :class="icon">
      <span
        class="pointer-events-none absolute inset-0 rounded-ctl transition"
        :class="collected ? 'opacity-100' : 'opacity-30 grayscale'"
        :style="{ background: qualityGlow(relic.quality) }"
        aria-hidden="true"
      />
      <RelicImage
        v-if="!relic.noImage"
        :id="relic.id"
        loading="lazy"
        class="relative transition"
        :class="[icon, { 'opacity-45 grayscale': !collected }]"
      />
      <FaIcon v-else icon="gem" class="relative text-faint" />
    </span>
    <span
      v-if="stacked"
      class="flex items-center gap-1 text-xs whitespace-nowrap transition"
      :class="collected ? 'text-ink' : 'text-muted'"
      aria-hidden="true"
    >
      {{ collected ? 'Collected' : 'Uncollected' }}<FaIcon v-if="collected" icon="check" class="text-good" />
    </span>
    <span
      v-else
      class="flex min-w-0 items-center transition"
      :class="[nameText, { 'text-muted': !collected }]"
      aria-hidden="true"
      data-collect-name
    >
      <span class="transition" :class="condensed ? 'truncate' : 'line-clamp-2'" :style="collected ? nameColor(relic.quality) : undefined">{{ nameParts.head
        }}<span class="whitespace-nowrap">{{ nameParts.last
          }}<FaIcon v-if="collected" icon="check" class="ml-1.5 text-good" data-collect-check /></span></span>
    </span>
  </button>
</template>
