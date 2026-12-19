<script setup>
/**
 * The Settings drawer's content (TrackerDrawer): everything the toolbar has (tracking, view, filters,
 * export / import, reset, admin settings on the admin page) and how to use it. Phones, and touch devices of any
 * size, open it from the floating Settings button. Choosing an action closes the drawer first.
 */
import UsageHint from './UsageHint.vue';
import FilterPanel from './FilterPanel.vue';
import TrackingPanel from './TrackingPanel.vue';
import ViewPanel from './ViewPanel.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

function run(open) {
  store.toolsOpen = false;
  open();
}

// A line above each section's heading but the first, like the gaps between the toolbar's buttons on wide screens.
const section = 'mt-6 border-t border-line pt-6 first:mt-0 first:border-t-0 first:pt-0';
const heading = 'eyebrow mb-3';
const action =
  'flex min-h-12 w-full items-center gap-3 border-b border-line py-2 text-left font-semibold last:border-b-0 disabled:opacity-45';
</script>

<template>
  <section :class="section" aria-labelledby="menu-tracking">
    <h3 id="menu-tracking" :class="heading">Tracking</h3>
    <TrackingPanel id="menu" size="lg" />
  </section>

  <section :class="section" aria-labelledby="menu-view">
    <h3 id="menu-view" :class="heading">View</h3>
    <ViewPanel id="menu" size="lg" />
  </section>

  <section :class="section" aria-labelledby="menu-filter">
    <h3 id="menu-filter" :class="heading">Filter</h3>
    <FilterPanel />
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
      <span class="flex-1">Admin settings</span>
    </button>
  </section>

  <section :class="section" aria-labelledby="menu-how">
    <h3 id="menu-how" :class="heading">How to use</h3>
    <UsageHint />
  </section>
</template>
