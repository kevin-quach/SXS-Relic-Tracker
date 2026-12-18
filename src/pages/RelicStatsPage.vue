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
import UsageHint from '../components/relic-stats/UsageHint.vue';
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
      <!-- Phones: the toolbar and the hint are in the menu (MobileMenu) instead. -->
      <div ref="toolbar" class="mt-5 scroll-mt-4 max-sm:hidden"><ToolBar /></div>
      <UsageHint class="mt-3 max-sm:hidden">
        <span role="status" class="text-muted">{{ store.saveStatus }}</span>
      </UsageHint>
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
