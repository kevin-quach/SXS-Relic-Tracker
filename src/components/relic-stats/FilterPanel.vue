<script setup>
/**
 * The filter options: Hide disabled, the element filter (one toggle per element; none picked shows everything)
 * and Reset filters. In the toolbar's and quick toolbar's Filter menu (DropdownMenu), and in the phone menu.
 * View only: what's shown changes, the totals don't. To add a filter, add its state and its part of
 * activeFilters / resetFilters in the store, and its section here.
 */
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();
</script>

<template>
  <div class="space-y-4" data-filter-panel>
    <div class="flex items-center gap-3">
      <span class="flex-1">
        <span class="block font-semibold text-ink">Hide disabled</span>
        <span class="block text-xs text-muted">Fold away relic series you've switched off.</span>
      </span>
      <ToggleSwitch :model-value="store.hideDisabled" aria-label="Hide disabled" @update:model-value="store.toggleHideDisabled()" />
    </div>

    <div role="group" aria-labelledby="filter-elements-label">
      <span id="filter-elements-label" class="block font-semibold text-ink">Elements</span>
      <span class="block text-xs text-muted">Show only relics and sets of these. None picked shows all.</span>
      <div class="mt-2 flex flex-wrap gap-1.5">
        <button
          v-for="el in store.elements"
          :key="el"
          type="button"
          :aria-pressed="String(store.elementFilter.includes(el))"
          :data-element-filter="el"
          class="flex items-center gap-1.5 rounded-ctl border py-1 pr-2.5 pl-1.5 text-sm font-medium transition-colors"
          :class="store.elementFilter.includes(el) ? 'pressed' : 'border-line text-muted hover:border-muted hover:text-ink'"
          @click="store.toggleElementFilter(el)"
        >
          <ElementIcon :element="el" aria-hidden="true" />{{ el }}
        </button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-3 border-t border-line pt-3">
      <span class="text-xs text-faint">Totals don't change.</span>
      <BaseButton icon="rotate-left" :disabled="!store.activeFilters" data-reset-filters @click="store.resetFilters()">
        Reset filters
      </BaseButton>
    </div>
  </div>
</template>
