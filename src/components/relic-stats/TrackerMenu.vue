<script setup>
/**
 * The Settings drawer's content (TrackerDrawer): everything the toolbar has (tracking, view, filters,
 * export / import, reset, admin settings on the admin page) and how to use it. Phones, and touch devices of any
 * size, open it from the floating Settings button. Choosing an action closes the drawer first.
 */
import { nextTick, watch } from 'vue';
import UsageHint from './UsageHint.vue';
import { MENUS, progressActions } from './tools.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

// Opened from a toolbar menu on a touch screen, or How to use (store.openTools): start at that section; otherwise where
// it was left.
watch(
  () => store.toolsOpen,
  async (open) => {
    if (!open || !store.toolsSection) return;
    await nextTick();
    document.getElementById(`menu-${store.toolsSection}`)?.closest('section').scrollIntoView({ block: 'start' });
  },
  { immediate: true },
);

function run(action) {
  store.toolsOpen = false;
  action.open();
}

// A line above each section's heading but the first, like the gaps between the toolbar's buttons on wide screens.
const section = 'scroll-mt-5 mt-6 border-t border-line pt-6 first:mt-0 first:border-t-0 first:pt-0';
const heading = 'eyebrow mb-3';
const action =
  'flex min-h-12 w-full items-center gap-3 border-b border-line py-2 text-left font-semibold last:border-b-0 disabled:opacity-45';
</script>

<template>
  <!-- The toolbar's menus as sections (tools.js), with larger controls for fingers. -->
  <section v-for="m in MENUS" :key="m.key" :class="section" :aria-labelledby="`menu-${m.key}`">
    <h3 :id="`menu-${m.key}`" :class="heading">{{ m.label }}</h3>
    <component :is="m.panel" id="menu" size="lg" />
  </section>

  <section :class="section" aria-labelledby="menu-progress">
    <h3 id="menu-progress" :class="heading">Progress</h3>
    <button
      v-for="a in progressActions(store, admin)"
      :key="a.key"
      type="button"
      :class="action"
      :disabled="a.disabled"
      aria-haspopup="dialog"
      @click="run(a)"
    >
      <FaIcon :icon="a.icon" class="w-5 text-muted" />
      <span class="flex-1">
        {{ a.label }}
        <span v-if="a.hint" class="block text-xs font-normal text-muted">{{ a.hint }}</span>
      </span>
    </button>
  </section>

  <section :class="section" aria-labelledby="menu-how">
    <h3 id="menu-how" :class="heading">How to use</h3>
    <UsageHint />
  </section>
</template>
