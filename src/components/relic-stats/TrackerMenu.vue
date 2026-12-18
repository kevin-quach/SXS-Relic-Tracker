<script setup>
/**
 * The tracker's part of the phone menu: everything the toolbar has (set bonuses, hide disabled, icon size,
 * export / import, reset, settings on the admin page), the stat totals card's view, and how to use it.
 * Choosing an action closes the menu first.
 */
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import UsageHint from './UsageHint.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

const TOTALS = [
  { key: 'full', name: 'Full' },
  { key: 'condensed', name: 'Condensed' },
  { key: 'hidden', name: 'Hidden' },
];

function run(open) {
  store.menuOpen = false;
  open();
}

const section = 'mt-6 first:mt-0';
const heading = 'mb-2 font-mono text-[11px] font-medium tracking-[0.12em] text-faint uppercase';
const row = 'flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-b-0';
const seg = (on) =>
  [
    'flex h-9 flex-1 items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors',
    on ? 'bg-accent-wash text-accent ring-1 ring-accent-rail' : 'text-muted',
  ].join(' ');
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
      <div role="group" aria-labelledby="menu-icon-size" class="flex gap-1 rounded-full border border-line p-1">
        <button
          v-for="s in store.iconSizes"
          :key="s.key"
          type="button"
          :aria-pressed="String(store.iconSize === s.key)"
          :class="seg(store.iconSize === s.key)"
          @click="store.setIconSize(s.key)"
        >
          {{ s.name }}
        </button>
      </div>
    </div>
  </section>

  <section :class="section" aria-labelledby="menu-totals">
    <h3 id="menu-totals" :class="heading">Stat totals</h3>
    <div role="group" aria-labelledby="menu-totals" class="flex gap-1 rounded-full border border-line p-1">
      <button
        v-for="t in TOTALS"
        :key="t.key"
        type="button"
        :aria-pressed="String(store.totalsMode === t.key)"
        :class="seg(store.totalsMode === t.key)"
        @click="store.setTotalsMode(t.key)"
      >
        {{ t.name }}
      </button>
    </div>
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
