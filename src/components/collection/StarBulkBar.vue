<script setup>
/**
 * Bulk edit's actions, over the Collection Tracker's table while it's on: how many relics are selected (with "Select
 * all N" once a whole page is, as in Gmail), Collect, Take back, a star level for them all (0★ to 5★, Awakened; it
 * collects them too) and Clear. Sticks under the site header while the table scrolls. The page does the change
 * (store.bulkRelics) and keeps the selection, so another action can follow.
 */
import StarIcon from '../ui/StarIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import { starLabel } from '../../core/format.js';

const props = defineProps({
  count: { type: Number, required: true }, // selected
  shown: { type: Number, required: true }, // relics the search and filters show
  pageAll: { type: Boolean, default: false }, // every relic on this page is selected
  max: { type: Number, required: true }, // the awakened star level
});
defineEmits(['collect', 'take-back', 'star', 'clear', 'select-all']);

const n = (x) => x.toLocaleString('en-US');
const levels = Array.from({ length: props.max + 1 }, (_, i) => i); // 0★ … 5★, awakened
const btn =
  'flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-ctl border border-line px-1.5 font-mono text-xs font-semibold text-ink transition-colors hover:enabled:border-muted hover:enabled:bg-raised disabled:cursor-default disabled:opacity-40 pointer-coarse:h-11 pointer-coarse:min-w-11';
</script>

<template>
  <div
    class="sticky top-(--header-offset) z-20 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-accent-wash px-3 py-2"
    role="region"
    aria-label="Bulk edit"
    data-bulk-bar
  >
    <p class="text-sm font-semibold" aria-live="polite">
      {{ count ? `${n(count)} selected` : 'Select relics with the boxes' }}
      <span v-if="!count" class="font-normal text-muted"> (shift selects a range)</span>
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
    <div class="flex flex-wrap items-center gap-2 sm:ml-auto">
      <BaseButton icon="check" class="h-8 pointer-coarse:h-11" :disabled="!count" data-bulk-collect @click="$emit('collect')">Collect</BaseButton>
      <BaseButton icon="xmark" class="h-8 pointer-coarse:h-11" :disabled="!count" data-bulk-take-back @click="$emit('take-back')">Take back</BaseButton>
      <span class="mx-1 h-6 w-px bg-line max-sm:hidden" aria-hidden="true" />
      <div class="flex flex-wrap items-center gap-1 max-sm:w-full" role="group" aria-label="Set stars">
        <span class="mr-1 text-sm text-muted max-sm:w-full">Stars</span>
        <button
          v-for="s in levels"
          :key="s"
          type="button"
          :class="btn"
          :disabled="!count"
          :aria-label="`Set to ${s ? starLabel(s, max) : 'no stars'}`"
          :title="`Collect at ${s ? starLabel(s, max) : 'no stars'}`"
          :data-bulk-star="s"
          @click="$emit('star', s)"
        >
          <StarIcon v-if="s === max" prismatic class="size-4" />
          <template v-else>{{ s }}<StarIcon class="size-3" /></template>
        </button>
      </div>
      <BaseButton class="h-8 pointer-coarse:h-11" :disabled="!count" data-bulk-clear @click="$emit('clear')">Clear</BaseButton>
    </div>
  </div>
</template>
