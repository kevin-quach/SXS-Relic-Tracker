<script setup>
import BaseButton from '../ui/BaseButton.vue';
import ToolField from '../ui/ToolField.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import FilterPanel from './FilterPanel.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { useWide } from '../../composables/useWide.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();
const { wide } = useWide();

const VIEWS = [
  { key: 'cards', label: 'Cards', icon: 'grip' },
  { key: 'table', label: 'Table', icon: 'table' },
];
// S / M / L, with the full name for screen readers and as a tooltip.
const SIZES = store.iconSizes.map((s) => ({ key: s.key, label: s.label, name: s.name }));
const TOTALS = store.totalsModes.map((m) => ({ key: m.key, label: m.name }));

// What each item is for, shown by the "?" after its label.
const HELP = {
  sets: 'Whether set bonuses (complete set, 3-star and awakened) count toward the totals and show in the relic series cards. If you just want to track relics and not sets, switch it off; switch it back on any time.',
  filter: 'Choose what the page shows. Hide disabled folds away the relic series you’ve switched off (their headers stay, so you can switch them back on): useful for regions your server hasn’t reached yet. Elements shows only relics and sets of the elements you pick. Reset filters shows everything again. Your totals don’t change. Just for this browser.',
  view: 'Cards lists each row’s relics by stat; Table lines the 9 stats up in columns, so you can read one stat down the page. Wide screens only. Just for this browser.',
  iconSize: 'How big the relic and set icons are in the relic series cards and stat details. Just for this browser.',
  totals:
    'How the stat totals card at the top shows: Full, Condensed (one line and a bar per stat) or Hidden. Full and Condensed stay at the top while you scroll. Each total is the base value of what you’ve collected (as if every relic were 0★) out of the most it can be; the green +% is the extra your relics’ stars add on top. Just for this browser.',
  progress: `Your progress saves automatically in this browser. Export / import gives you a code to keep a copy, share it, or move to another device or browser, and loads a code. Reset goes back to the state of a fresh server: clears what you’ve collected and all stars, and turns set bonuses on${
    startRegionsText ? `, with ${startRegionsText} unlocked and every other region hidden and switched off` : ''
  }. It asks first.`,
};
</script>

<template>
  <div class="flex flex-wrap items-start gap-x-5 gap-y-3">
    <!-- Toggle buttons: a fixed label, with the state shown by the pressed style (and a check mark). -->
    <ToolField id="set-bonuses" label="Sets" help-title="Set bonuses" :help="HELP.sets">
      <BaseButton icon="layer-group" :pressed="store.state.sb" aria-describedby="set-bonuses-tip" @click="store.toggleSetBonuses()">
        Set bonuses
      </BaseButton>
    </ToolField>
    <!-- A menu, so more filters can be added later (FilterPanel). The badge counts the filters that are on. -->
    <ToolField id="filter" label="Filter" :help="HELP.filter">
      <DropdownMenu id="filter-menu" label="Filter">
        <template #trigger="{ open, toggle, attrs }">
          <BaseButton
            icon="filter"
            v-bind="attrs"
            :class="{ 'pressed border': open || store.activeFilters }"
            aria-describedby="filter-tip"
            data-filter-button
            @click="toggle"
          >
            Filter
            <span v-if="store.activeFilters" class="rounded-xs bg-accent px-1 font-mono text-[10px] leading-4 text-surface" data-filter-count>
              {{ store.activeFilters }}
            </span>
            <FaIcon icon="chevron-down" class="text-[10px] transition-transform" :class="{ 'rotate-180': open }" aria-hidden="true" />
          </BaseButton>
        </template>
        <FilterPanel />
      </DropdownMenu>
    </ToolField>
    <!-- Button groups: one choice is always pressed. Table view needs a wide screen, so it's only offered there. -->
    <ToolField v-if="wide" id="series-view" label="View" help-title="Relic series view" :help="HELP.view">
      <SegmentedControl
        :model-value="store.seriesView"
        :options="VIEWS"
        item="series-view"
        aria-labelledby="series-view-label"
        aria-describedby="series-view-tip"
        @update:model-value="store.setSeriesView"
      />
    </ToolField>
    <ToolField id="icon-size" label="Icon size" :help="HELP.iconSize">
      <SegmentedControl
        :model-value="store.iconSize"
        :options="SIZES"
        item="icon-size"
        aria-labelledby="icon-size-label"
        aria-describedby="icon-size-tip"
        @update:model-value="store.setIconSize"
      />
    </ToolField>
    <ToolField id="totals-mode" label="Stat totals" :help="HELP.totals">
      <SegmentedControl
        :model-value="store.totalsMode"
        :options="TOTALS"
        item="totals-mode"
        aria-labelledby="totals-mode-label"
        aria-describedby="totals-mode-tip"
        @update:model-value="store.setTotalsMode"
      />
    </ToolField>
    <ToolField id="progress" label="Progress" help-title="Export / import and Reset" :help="HELP.progress" :status="store.saveStatus">
      <BaseButton aria-haspopup="dialog" aria-describedby="progress-tip" @click="store.exportOpen = true">
        <FaIcon icon="file-export" class="text-[13px]" />
        Export / import
      </BaseButton>
      <BaseButton :disabled="!store.canReset" aria-haspopup="dialog" aria-describedby="progress-tip" @click="store.resetOpen = true">
        <FaIcon icon="rotate-left" class="text-[13px]" />
        Reset
      </BaseButton>
      <!-- Settings only on the admin page, once unlocked (see admin.config.js). -->
      <BaseButton v-if="admin" aria-haspopup="dialog" @click="store.settingsOpen = true">
        <FaIcon icon="sliders" class="text-[13px]" />
        Settings
      </BaseButton>
    </ToolField>
  </div>
</template>
