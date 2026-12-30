<script setup>
import PageHeader from '../components/layout/PageHeader.vue';
import ToolBar from '../components/relic-stats/ToolBar.vue';
import ExportModal from '../components/relic-stats/ExportModal.vue';
import ShareModal from '../components/share/ShareModal.vue';
import ResetModal from '../components/relic-stats/ResetModal.vue';
import SetRelicsModal from '../components/relic-stats/SetRelicsModal.vue';
import TotalsBar from '../components/relic-stats/TotalsBar.vue';
import StatDetails from '../components/relic-stats/StatDetails.vue';
import SeriesList from '../components/relic-stats/SeriesList.vue';
import ActiveFilters from '../components/relic-stats/ActiveFilters.vue';
import SettingsDrawer from '../components/relic-stats/SettingsDrawer.vue';
import QuickToolbar from '../components/relic-stats/QuickToolbar.vue';
import TrackerDrawer from '../components/relic-stats/TrackerDrawer.vue';
import RelicPopover from '../components/relic-stats/RelicPopover.vue';
import UsageHint from '../components/relic-stats/UsageHint.vue';
import HelpTip from '../components/ui/HelpTip.vue';
import AdminLogin from '../components/admin/AdminLogin.vue';
import { ref, watch } from 'vue';
import { useAdmin } from '../composables/useAdmin.js';
import { useInView } from '../composables/useInView.js';
import { settingsDrawer } from '../composables/media.js';
import { useTrackerStore } from '../stores/tracker.js';
import { data } from '../data/index.js';

const store = useTrackerStore();
// The tracked stats, from stats.json, so the intro always names exactly what's counted.
const labels = data.stats.map((s) => s.label);
const intro = `Select the relics and set bonuses you’ve collected to see the special stats they add up to: ${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}.`;
const toolbar = ref(null);
const toolbarInView = useInView(toolbar);

// Settings (and editing box counts) only on the admin page, once unlocked: leaving it closes them.
const { active: admin } = useAdmin();
watch(admin, (on) => {
  if (on) return;
  store.settingsOpen = false;
  if (store.editMode) store.toggleEditMode();
});
</script>

<template>
  <main>
    <PageHeader
      eyebrow="Tracker"
      title="Relic Special Stat Tracker"
      :intro="intro"
    >
      <!-- Phones: the toolbar and how to use are in the floating Settings button's drawer (TrackerDrawer) instead.
           Where that drawer is used (settingsDrawer), How to use opens it at its How to use section, at the bottom;
           elsewhere it's a card on hover or click. -->
      <template #aside>
        <HelpTip
          id="how-to-use"
          label="How to use"
          title="How to use"
          class="max-sm:hidden"
          :opens="settingsDrawer ? () => store.openTools('how') : null"
        >
          <UsageHint />
        </HelpTip>
      </template>
      <div ref="toolbar" class="mt-5 scroll-mt-4 max-sm:hidden"><ToolBar /></div>
    </PageHeader>
    <div class="wrap">
      <TotalsBar />
      <ActiveFilters />
      <SeriesList />
    </div>
    <SettingsDrawer v-if="admin" />
    <AdminLogin @unlocked="store.settingsOpen = true" />
    <StatDetails />
    <ExportModal />
    <ShareModal />
    <ResetModal />
    <SetRelicsModal />
    <QuickToolbar :show="!toolbarInView" />
    <!-- Its drawer: phones, and touch devices of any size (the floating Settings button, see QuickToolbar). -->
    <TrackerDrawer v-if="settingsDrawer" />
    <RelicPopover />
  </main>
</template>
