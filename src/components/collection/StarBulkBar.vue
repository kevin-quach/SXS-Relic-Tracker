<script setup>
/**
 * Bulk edit's actions, in place of the Rows bar over the Collection Tracker's table while any relic is selected (the
 * same height: BAR_H), and gone once none is: how many relics are selected (with "Select
 * all N" once a whole page is, as in Gmail), Collect, Take back, a star level for them all (0★ to 5★, Awakened; it
 * collects them too; a native select where touch is the main input) and Clear selection, on one line (icons in a
 * table under 896px wide). Sticks under the site header while the table scrolls. The page does the change
 * (store.bulkRelics) and keeps the selection, so another action can follow.
 */
import StarIcon from '../ui/StarIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import { hasTouch } from '../../composables/media.js';
import { starLabel } from '../../core/format.js';
import { BAR_H } from './check.js';

const props = defineProps({
  count: { type: Number, required: true }, // selected
  shown: { type: Number, required: true }, // relics the search and filters show
  pageAll: { type: Boolean, default: false }, // every relic on this page is selected
  max: { type: Number, required: true }, // the awakened star level
});
const emit = defineEmits(['collect', 'take-back', 'star', 'clear', 'select-all']);
// The touch select: picking a level sets it, and the select goes back to saying "Stars" (its value never changes,
// so Vue wouldn't put it back).
function pickStars(e) {
  if (e.target.value !== '') emit('star', +e.target.value);
  e.target.value = '';
}

const n = (x) => x.toLocaleString('en-US');
const levels = Array.from({ length: props.max + 1 }, (_, i) => i); // 0★ … 5★, awakened
const btn =
  'flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-ctl border border-line px-1.5 font-mono text-xs font-semibold text-ink transition-colors hover:border-muted hover:bg-raised';
</script>

<template>
  <div
    class="sticky top-(--header-offset) z-20 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-accent-wash px-3 py-2"
    :class="BAR_H"
    role="region"
    aria-label="Bulk edit"
    data-bulk-bar
  >
    <p class="text-sm font-semibold" aria-live="polite">
      {{ n(count) }} selected
    </p>
    <button
      v-if="pageAll && count < shown"
      type="button"
      class="text-sm font-medium underline underline-offset-2 hover:text-ink"
      data-bulk-select-all
      @click="$emit('select-all')"
    >
      Select all {{ n(shown) }}
    </button>
    <div class="ml-auto flex items-center gap-1.5 sm:gap-2">
      <!-- In a narrow table (under 896px: the card is the @container) the buttons are icons, their names kept for screen
           readers, so the bar stays one line. -->
      <BaseButton icon="check" class="h-8 pointer-coarse:h-11 @max-4xl:w-8 @max-4xl:justify-center @max-4xl:px-0 pointer-coarse:@max-4xl:w-11" data-bulk-collect @click="$emit('collect')">
        <span class="@max-4xl:sr-only">Collect</span>
      </BaseButton>
      <BaseButton icon="rotate-left" class="h-8 pointer-coarse:h-11 @max-4xl:w-8 @max-4xl:justify-center @max-4xl:px-0 pointer-coarse:@max-4xl:w-11" data-bulk-take-back @click="$emit('take-back')">
        <span class="@max-4xl:sr-only">Take back</span>
      </BaseButton>
      <span class="mx-1 h-6 w-px bg-line @max-4xl:hidden" aria-hidden="true" />
      <!-- Stars: a button per level with a mouse; where touch is the main input, one native select (its own picker),
           as seven 44px buttons would wrap the bar onto more lines. -->
      <NativeSelect v-if="hasTouch" model-value="" size="lg" class="w-24" aria-label="Set stars for the selected relics" data-bulk-stars @change="pickStars">
        <option value="" disabled>Stars</option>
        <option v-for="s in levels" :key="s" :value="String(s)">{{ s ? starLabel(s, max) : 'No stars' }}</option>
      </NativeSelect>
      <div v-else class="flex items-center gap-1" role="group" aria-label="Set stars">
        <span class="mr-1 text-sm text-muted">Stars</span>
        <button
          v-for="s in levels"
          :key="s"
          type="button"
          :class="btn"
          :aria-label="`Set to ${s ? starLabel(s, max) : 'no stars'}`"
          :title="`Collect at ${s ? starLabel(s, max) : 'no stars'}`"
          :data-bulk-star="s"
          @click="$emit('star', s)"
        >
          <StarIcon v-if="s === max" prismatic class="size-4" />
          <template v-else>{{ s }}<StarIcon class="size-3" /></template>
        </button>
      </div>
      <BaseButton icon="xmark" class="h-8 pointer-coarse:h-11 @max-4xl:w-8 @max-4xl:justify-center @max-4xl:px-0 pointer-coarse:@max-4xl:w-11" data-bulk-clear @click="$emit('clear')">
        <span class="@max-4xl:sr-only">Clear selection</span>
      </BaseButton>
    </div>
  </div>
</template>
