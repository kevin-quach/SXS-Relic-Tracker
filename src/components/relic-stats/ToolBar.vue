<script setup>
import BaseButton from '../ui/BaseButton.vue';
import ToolField from '../ui/ToolField.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { useWide } from '../../composables/useWide.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();
const { wide } = useWide();

const VIEWS = [
  { key: 'cards', name: 'Cards', icon: 'grip' },
  { key: 'table', name: 'Table', icon: 'table' },
];

// What each item is for, shown by the "?" after its label.
const HELP = {
  sets: 'Whether set bonuses (complete set, 3-star and awakened) count toward the totals and show in the relic series cards. If you just want to track relics and not sets, switch it off; switch it back on any time.',
  filter: 'Hide disabled folds away the relic series you’ve switched off, so the page only shows the ones you’re tracking: useful for regions your server hasn’t reached yet. Their headers stay, so you can switch them back on. Your totals don’t change.',
  view: 'Cards lists each row’s relics by stat; Table lines the 9 stats up in columns, so you can read one stat down the page. Wide screens only. Just for this browser.',
  iconSize: 'How big the relic and set icons are in the relic series cards and stat details. Just for this browser.',
  totals:
    'How the stat totals card at the top shows: Full, Condensed (one line and a bar per stat) or Hidden. Full and Condensed stay at the top while you scroll. Just for this browser.',
  progress: `Your progress saves automatically in this browser. Export / import gives you a code to keep a copy, share it, or move to another device or browser, and loads a code. Reset goes back to the state of a fresh server: clears every tick and star and turns set bonuses on${
    startRegionsText ? `, with ${startRegionsText} unlocked and every other region hidden and switched off` : ''
  }. It asks first.`,
};

const group = 'inline-flex min-h-10 items-center gap-0.5 rounded-full border border-line bg-surface p-1 text-sm font-semibold';
const seg = (on) => (on ? 'bg-accent-wash text-accent ring-1 ring-accent-rail' : 'text-muted hover:bg-raised hover:text-ink');
</script>

<template>
  <div class="flex flex-wrap items-start gap-x-5 gap-y-3">
    <!-- Toggle buttons: a fixed label, with the state shown by the pressed style (and a check mark). -->
    <ToolField id="set-bonuses" label="Sets" help-title="Set bonuses" :help="HELP.sets">
      <BaseButton icon="layer-group" :pressed="store.state.sb" aria-describedby="set-bonuses-tip" @click="store.toggleSetBonuses()">
        Set bonuses
      </BaseButton>
    </ToolField>
    <ToolField id="filter" label="Filter" help-title="Hide disabled" :help="HELP.filter">
      <BaseButton icon="filter" :pressed="store.hideDisabled" aria-describedby="filter-tip" @click="store.toggleHideDisabled()">
        Hide disabled
      </BaseButton>
    </ToolField>
    <!-- Button groups: one choice is always pressed. Table view needs a wide screen, so it's only offered there. -->
    <ToolField v-if="wide" id="series-view" label="View" help-title="Relic series view" :help="HELP.view">
      <div role="group" aria-labelledby="series-view-label" aria-describedby="series-view-tip" :class="group">
        <button
          v-for="v in VIEWS"
          :key="v.key"
          type="button"
          :aria-pressed="String(store.seriesView === v.key)"
          data-series-view
          class="flex h-8 items-center gap-1.5 rounded-full px-3 transition-colors"
          :class="seg(store.seriesView === v.key)"
          @click="store.setSeriesView(v.key)"
        >
          <FaIcon :icon="v.icon" class="text-[12px]" aria-hidden="true" />
          {{ v.name }}
        </button>
      </div>
    </ToolField>
    <ToolField id="icon-size" label="Icon size" :help="HELP.iconSize">
      <div role="group" aria-labelledby="icon-size-label" aria-describedby="icon-size-tip" :class="group">
        <button
          v-for="s in store.iconSizes"
          :key="s.key"
          type="button"
          :aria-label="s.name"
          :title="s.name"
          :aria-pressed="String(store.iconSize === s.key)"
          data-icon-size
          class="flex h-8 min-w-8 items-center justify-center rounded-full px-2 transition-colors"
          :class="seg(store.iconSize === s.key)"
          @click="store.setIconSize(s.key)"
        >
          {{ s.label }}
        </button>
      </div>
    </ToolField>
    <ToolField id="totals-mode" label="Stat totals" :help="HELP.totals">
      <div role="group" aria-labelledby="totals-mode-label" aria-describedby="totals-mode-tip" :class="group">
        <button
          v-for="m in store.totalsModes"
          :key="m.key"
          type="button"
          :aria-pressed="String(store.totalsMode === m.key)"
          data-totals-mode
          class="flex h-8 items-center rounded-full px-3 transition-colors"
          :class="seg(store.totalsMode === m.key)"
          @click="store.setTotalsMode(m.key)"
        >
          {{ m.name }}
        </button>
      </div>
    </ToolField>
    <ToolField id="progress" label="Progress" help-title="Export / import and Reset" :help="HELP.progress">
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
