<script setup>
/**
 * The filter options: Hide collected (only what you're missing), the element filter, the rarity filter (whole rows
 * of the picked rarities; both ChipFilter: All, then one chip each) and Reset. In the toolbar's and quick toolbar's Filter menu
 * and the Settings drawer (tools.js). View only: what's shown changes, the totals don't. To add a filter, add its
 * state and its part of activeFilters / resetFilters in the store, and its section here.
 */
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import ChipFilter from '../ui/ChipFilter.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { ELEMENTS, QUALITIES, QUALITY_COLORS } from '../../data/index.js';

const props = defineProps({
  id: { type: String, required: true }, // its element ids' prefix (the toolbar's and the drawer's can both be there)
  size: { type: String, default: 'md' },
});
const store = useTrackerStore();
const uid = (part) => `${props.id}-${part}`;
</script>

<template>
  <div class="space-y-4" data-filter-panel>
    <div class="flex items-center gap-3">
      <span class="flex-1">
        <span class="block font-semibold text-ink">Hide collected</span>
        <span class="block text-xs text-muted">Show only what you're missing. What you collect stays until you switch this off.</span>
      </span>
      <ToggleSwitch v-model="store.hideCollected" aria-label="Hide collected" data-hide-collected />
    </div>

    <FieldGroup :id="uid('elements')" group title="Elements" hint="Show only relics and sets of the elements you pick.">
      <ChipFilter
        :options="ELEMENTS"
        :picked="store.elementFilter"
        item="element-filter"
        :size="size"
        @toggle="store.toggleElementFilter"
        @clear="store.elementFilter = []"
      >
        <template #default="{ option }"><ElementIcon :element="option" aria-hidden="true" /></template>
      </ChipFilter>
    </FieldGroup>

    <!-- Two to a row: "Legendary" needs the width. -->
    <FieldGroup :id="uid('rarity')" group title="Rarity" hint="Show only relics and sets of the rarities you pick.">
      <ChipFilter
        :options="QUALITIES"
        :picked="store.qualityFilter"
        :per-row="2"
        item="quality-filter"
        :size="size"
        @toggle="store.toggleQualityFilter"
        @clear="store.qualityFilter = []"
      >
        <template #default="{ option }"><ColorSwatch :color="QUALITY_COLORS[option].color" /></template>
      </ChipFilter>
    </FieldGroup>


    <div class="flex items-center justify-between gap-3 border-t border-line pt-3">
      <span class="text-xs text-faint">Base totals don't change.</span>
      <BaseButton icon="rotate-left" :disabled="!store.activeFilters" data-reset-filters @click="store.resetFilters()">
        Reset
      </BaseButton>
    </div>
  </div>
</template>
