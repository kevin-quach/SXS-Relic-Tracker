<script setup>
import PageHeader from '../components/layout/PageHeader.vue';
import ToolBar from '../components/relic-stats/ToolBar.vue';
import ExportModal from '../components/relic-stats/ExportModal.vue';
import ResetModal from '../components/relic-stats/ResetModal.vue';
import TotalsBar from '../components/relic-stats/TotalsBar.vue';
import StatDetails from '../components/relic-stats/StatDetails.vue';
import SeriesList from '../components/relic-stats/SeriesList.vue';
import SettingsDrawer from '../components/relic-stats/SettingsDrawer.vue';
import QuickToolbar from '../components/relic-stats/QuickToolbar.vue';
import RelicPopover from '../components/relic-stats/RelicPopover.vue';
import AdminLogin from '../components/admin/AdminLogin.vue';
import { ref, watch } from 'vue';
import { useAdmin } from '../composables/useAdmin.js';
import { useInView } from '../composables/useInView.js';
import { useTrackerStore } from '../stores/tracker.js';

const store = useTrackerStore();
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
      intro="Tracks the special stats from relics and set bonuses: crit, accuracy, block, DMG boost, DMG RES and healing boost. Effect Hit Rate and Effect RES aren't tracked. Tick what relics you own and sets you have completed to see what each stat adds up to."
    >
      <div ref="toolbar" class="mt-5 scroll-mt-4"><ToolBar /></div>
      <p class="mt-3 text-sm text-faint">
        Select a relic or set to tick it; select a relic again for each new star (after awakened it unticks). Hover a relic, or press and hold it on a touch screen, for its details.
        Switch a relic series off to leave it out of the totals. A region banner's eye button hides or shows its
        relic series. Select a stat total for its details.
        <span role="status" class="text-muted">{{ store.saveStatus }}</span>
      </p>
    </PageHeader>
    <div class="wrap">
      <TotalsBar />
      <SeriesList />
    </div>
    <SettingsDrawer v-if="admin" />
    <AdminLogin @unlocked="store.settingsOpen = true" />
    <StatDetails />
    <ExportModal />
    <ResetModal />
    <QuickToolbar :show="!toolbarInView" />
    <RelicPopover />
  </main>
</template>
