<script setup>
/**
 * The tracker's part of the phone menu: everything the toolbar has (set bonuses, hide disabled, icon size,
 * export / import, reset, settings on the admin page), the stat totals card's view, and how to use it.
 * Choosing an action closes the menu first.
 */
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import UsageHint from './UsageHint.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

function run(open) {
  store.menuOpen = false;
  open();
}

const section = 'mt-6 first:mt-0';
const heading = 'eyebrow mb-2';
const row = 'flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-b-0';
const SIZES = store.iconSizes.map((s) => ({ key: s.key, label: s.name }));
const TOTALS = store.totalsModes.map((m) => ({ key: m.key, label: m.name }));
const action =
  'flex min-h-12 w-full items-center gap-3 border-b border-line py-2 text-left font-semibold last:border-b-0 disabled:opacity-45';
</script>

<template>
  <section :class="section" aria-labelledby="menu-tracker">
    <h3 id="menu-tracker" :class="heading">Tracker</h3>
    <div :class="row">
      <span class="flex-1">
        <span class="block font-semibold">Set bonuses</span>
        <span class="block text-xs text-muted">Count complete-set, 3-star and awakened bonuses.</span>
      </span>
      <ToggleSwitch :model-value="store.state.sb" aria-label="Set bonuses" @update:model-value="store.toggleSetBonuses()" />
    </div>
    <div :class="row">
      <span class="flex-1">
        <span class="block font-semibold">Hide disabled</span>
        <span class="block text-xs text-muted">Fold away relic series you've switched off.</span>
      </span>
      <ToggleSwitch :model-value="store.hideDisabled" aria-label="Hide disabled" @update:model-value="store.toggleHideDisabled()" />
    </div>
    <div class="py-3">
      <span class="mb-2 block font-semibold" id="menu-icon-size">Icon size</span>
      <SegmentedControl
        :model-value="store.iconSize"
        :options="SIZES"
        size="lg"
        item="icon-size"
        aria-labelledby="menu-icon-size"
        @update:model-value="store.setIconSize"
      />
    </div>
  </section>

  <section :class="section" aria-labelledby="menu-totals">
    <h3 id="menu-totals" :class="heading">Stat totals</h3>
    <SegmentedControl
      :model-value="store.totalsMode"
      :options="TOTALS"
      size="lg"
      item="totals-mode"
      aria-labelledby="menu-totals"
      @update:model-value="store.setTotalsMode"
    />
    <p class="mt-2 text-xs text-muted">Full and Condensed stay at the top of the screen while you scroll.</p>
  </section>

  <section :class="section" aria-labelledby="menu-progress">
    <h3 id="menu-progress" :class="heading">Progress</h3>
    <button type="button" :class="action" aria-haspopup="dialog" @click="run(() => (store.exportOpen = true))">
      <FaIcon icon="file-export" class="w-5 text-muted" />
      <span class="flex-1">
        Export / import
        <span class="block text-xs font-normal text-muted">Saved in this browser; use a code to move or share it.</span>
      </span>
    </button>
    <button type="button" :class="action" :disabled="!store.canReset" aria-haspopup="dialog" @click="run(() => (store.resetOpen = true))">
      <FaIcon icon="rotate-left" class="w-5 text-muted" />
      <span class="flex-1">Reset</span>
    </button>
    <button v-if="admin" type="button" :class="action" aria-haspopup="dialog" @click="run(() => (store.settingsOpen = true))">
      <FaIcon icon="sliders" class="w-5 text-muted" />
      <span class="flex-1">Settings</span>
    </button>
  </section>

  <section :class="section" aria-labelledby="menu-how">
    <h3 id="menu-how" :class="heading">How it works</h3>
    <UsageHint />
  </section>
</template>
