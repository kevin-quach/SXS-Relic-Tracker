<script setup>
/**
 * The filter options: Missing only (only what you're missing), the element filter, the rarity filter (whole rows
 * of the picked rarities), the stat filter (only the picked stats, with Offense and Survival quick picks; all three
 * ChipFilter: All, then one chip each) and Reset filters. Given the room (32rem: the toolbar's wide dropdown, not the
 * Settings drawer), it's two columns, a container query: Missing only, Elements and Rarity, then Stats beside them. In the toolbar's and quick toolbar's Filter menu
 * and the Settings drawer (tools.js). View only: what's shown changes, the totals don't. To add a filter, add its
 * state and its part of activeFilters / resetFilters in the store, and its section here.
 */
import ToggleSwitch from "../ui/ToggleSwitch.vue";
import ElementIcon from "../ui/ElementIcon.vue";
import BaseButton from "../ui/BaseButton.vue";
import ChipFilter from "../ui/ChipFilter.vue";
import FieldGroup from "../ui/FieldGroup.vue";
import ColorSwatch from "../ui/ColorSwatch.vue";
import { useTrackerStore } from "../../stores/tracker.js";
import {
  ELEMENTS,
  QUALITIES,
  QUALITY_COLORS,
  STAT_GROUPS,
  data,
  effectLabel,
} from "../../data/index.js";

const props = defineProps({
  id: { type: String, required: true }, // its element ids' prefix (the toolbar's and the drawer's can both be there)
  size: { type: String, default: "md" },
});
const store = useTrackerStore();
const uid = (part) => `${props.id}-${part}`;
// ATK, DEF, HP, SPD first, then the special stats; stats.json order otherwise, which the totals and tables keep.
const statKeys = [...data.stats.filter((s) => !s.special), ...data.stats.filter((s) => s.special)].map((s) => s.key);
// "ATK", not "ATK%": once flat ATK is tracked, the ATK chip will pick both (effectLabel).
const statLabels = Object.fromEntries(data.stats.map((s) => [s.key, effectLabel(s)]));
</script>

<template>
  <div class="@container space-y-4" data-filter-panel>
    <div class="grid gap-4 @lg:grid-cols-2 @lg:gap-x-6">
      <div class="space-y-4">
        <div class="flex items-center gap-3">
          <span class="flex-1">
            <span class="block font-semibold text-ink">Missing only</span>
            <span class="block text-xs text-muted"
              >Only what you haven't collected shows. What you collect stays until
              you switch this off.</span
            >
          </span>
          <ToggleSwitch
            v-model="store.hideCollected"
            aria-label="Missing only"
            data-hide-collected
          />
        </div>

        <FieldGroup
          :id="uid('elements')"
          group
          title="Elements"
          hint="Show only relics and sets of the elements you pick."
        >
          <ChipFilter
            :options="ELEMENTS"
            :picked="store.elementFilter"
            item="element-filter"
            :size="size"
            @toggle="store.toggleElementFilter"
            @clear="store.elementFilter = []"
          >
            <template #default="{ option }"
              ><ElementIcon :element="option" aria-hidden="true"
            /></template>
          </ChipFilter>
        </FieldGroup>

        <!-- Two to a row, all the same size: "Legendary" needs the width. -->
        <FieldGroup
          :id="uid('rarity')"
          group
          title="Rarity"
          hint="Show only relics and sets of the rarities you pick."
        >
          <ChipFilter
            :options="QUALITIES"
            :picked="store.qualityFilter"
            :per-row="2"
            item="quality-filter"
            :size="size"
            @toggle="store.toggleQualityFilter"
            @clear="store.qualityFilter = []"
          >
            <template #default="{ option }"
              ><ColorSwatch :color="QUALITY_COLORS[option].color"
            /></template>
          </ChipFilter>
        </FieldGroup>
      </div>

      <!-- All, Offense, Survival and Special Stat (STAT_GROUPS), a divider, then the stats, all two to a
           row ("Block Efficiency" needs the width): ATK, DEF, HP, SPD, then the special stats. -->
      <FieldGroup
        :id="uid('stats')"
        group
        title="Stats"
        hint="Show only the stats you pick, such as Offense for a DPS."
      >
        <ChipFilter
          :options="statKeys"
          :picked="store.statFilter"
          :presets="STAT_GROUPS"
          :labels="statLabels"
          :per-row="2"
          item="stat-filter"
          :size="size"
          @toggle="store.toggleStatFilter"
          @set="store.setStatFilter"
          @clear="store.statFilter = []"
        />
      </FieldGroup>
    </div>

    <div
      class="flex items-center justify-between gap-3 border-t border-line pt-3"
    >
      <span class="text-xs text-faint">Base totals don't change.</span>
      <BaseButton
        icon="rotate-left"
        :disabled="!store.activeFilters"
        data-reset-filters
        @click="store.resetFilters()"
      >
        Reset filters
      </BaseButton>
    </div>
  </div>
</template>
